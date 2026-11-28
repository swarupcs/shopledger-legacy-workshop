const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');

function mixedHsnOrder() {
  return {
    id: 1001,
    items: [
      {
        id: 8,
        sku: 'BEV-001',
        name: 'Assam CTC Masala Chai 250g',
        hsn: '0902',
        price: 140,
        qty: 2
      },
      {
        id: 2,
        sku: 'GRN-002',
        name: 'Unpolished Toor Dal 1kg',
        hsn: '0713',
        price: 165,
        qty: 2
      }
    ],
    coupon: '',
    subtotal: 610,
    discount: 0,
    tax: 66.9,
    total: 676.9
  };
}

function save10Order() {
  return {
    id: 1002,
    items: [
      {
        id: 1,
        sku: 'GRN-001',
        name: 'Indrayani Basmati Rice 5kg',
        hsn: '1006',
        price: 640,
        qty: 1
      },
      {
        id: 4,
        sku: 'OIL-001',
        name: 'Cold-Pressed Sunflower Oil 1L',
        hsn: '1512',
        price: 190,
        qty: 2
      }
    ],
    coupon: 'SAVE10',
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    total: 963.9
  };
}

function cappedSave10Order() {
  return {
    id: 1004,
    items: [
      {
        id: 5,
        sku: 'OIL-002',
        name: 'Cold-Pressed Groundnut Oil 5L',
        hsn: '1508',
        price: 1120,
        qty: 2
      }
    ],
    coupon: 'SAVE10',
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    total: 2194.5
  };
}

test('invoice uses HSN GST slabs for mixed-rate orders and matches the ledger', () => {
  const order = mixedHsnOrder();
  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.subtotal, 610);
  assert.equal(figures.discount, 0);
  assert.equal(figures.tax, 66.9);
  assert.equal(figures.total, 676.9);
  assert.deepEqual(figures.rows.map((row) => row.gstPercent), [18, 5]);
  assert.deepEqual(figures.rows.map((row) => row.lineTax), [50.4, 16.5]);
});

test('invoice applies SAVE10 before GST and matches the checkout ledger', () => {
  const order = save10Order();
  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.subtotal, 1020);
  assert.equal(figures.discount, 102);
  assert.equal(figures.tax, 45.9);
  assert.equal(figures.cgst, 22.95);
  assert.equal(figures.sgst, 22.95);
  assert.equal(figures.total, 963.9);
  assert.deepEqual(figures.rows.map((row) => row.gstPercent), [5, 5]);
  assert.deepEqual(figures.rows.map((row) => row.lineTax), [28.8, 17.1]);
});

test('invoice honors the SAVE10 maximum discount cap', () => {
  const order = cappedSave10Order();
  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.subtotal, 2240);
  assert.equal(figures.discount, 150);
  assert.equal(figures.tax, 104.5);
  assert.equal(figures.total, 2194.5);
  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.rows[0].lineTax, 104.5);
});

test('rendered invoice omits the reconciliation warning when invoice and ledger match', () => {
  const html = invoice.render(save10Order());

  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
  assert.match(html, /₹963\.90/);
});
