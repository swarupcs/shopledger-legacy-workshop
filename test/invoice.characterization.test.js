const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');

function order1001() {
  return {
    id: 1001,
    date: '28/12/2021',
    customer: 'Meera Joshi',
    paymentMode: 'khata',
    status: 'completed',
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

function order1002() {
  return {
    id: 1002,
    date: '05/01/2022',
    customer: 'Anil Kulkarni',
    paymentMode: 'upi',
    status: 'completed',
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

function order1004() {
  return {
    id: 1004,
    date: '30/01/2022',
    customer: 'Kalyani Foods (Wholesale)',
    paymentMode: 'khata',
    status: 'completed',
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

function order1008() {
  return {
    id: 1008,
    date: '15/03/2022',
    customer: 'Walk-in',
    paymentMode: 'cash',
    status: 'completed',
    items: [
      {
        id: 8,
        sku: 'BEV-001',
        name: 'Assam CTC Masala Chai 250g',
        hsn: '0902',
        price: 140,
        qty: 1
      },
      {
        id: 12,
        sku: 'BEV-003',
        name: 'Kokum Sherbet Concentrate 750ml',
        hsn: '2106',
        price: 180,
        qty: 2
      }
    ],
    coupon: '',
    subtotal: 500,
    discount: 0,
    tax: 90,
    total: 590
  };
}

test('UPDATED BEHAVIOUR: mixed-HSN order without coupon uses HSN GST slabs', () => {
  const figures = invoice.computeInvoiceFigures(order1001());

  assert.equal(figures.subtotal, 610);
  assert.equal(figures.discount, 0);
  assert.equal(figures.tax, 66.9);
  assert.equal(figures.cgst, 33.45);
  assert.equal(figures.sgst, 33.45);
  assert.equal(figures.total, 676.9);
  assert.deepEqual(figures.rows.map((row) => row.gstPercent), [18, 5]);
  assert.deepEqual(figures.rows.map((row) => row.lineTax), [50.4, 16.5]);
});

test('UPDATED BEHAVIOUR: SAVE10 is applied before GST like checkout pricing', () => {
  const figures = invoice.computeInvoiceFigures(order1002());

  assert.equal(figures.subtotal, 1020);
  assert.equal(figures.discount, 102);
  assert.equal(figures.tax, 45.9);
  assert.equal(figures.total, 963.9);
  assert.deepEqual(figures.rows.map((row) => row.gstPercent), [5, 5]);
  assert.deepEqual(figures.rows.map((row) => row.lineTax), [28.8, 17.1]);
});

test('UPDATED BEHAVIOUR: SAVE10 invoice discount honors the configured maximum cap', () => {
  const figures = invoice.computeInvoiceFigures(order1004());

  assert.equal(figures.subtotal, 2240);
  assert.equal(figures.discount, 150);
  assert.equal(figures.tax, 104.5);
  assert.equal(figures.total, 2194.5);
  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.rows[0].lineTax, 104.5);
});

test('CONTROL BEHAVIOUR: all-18% order without coupon matches the order ledger', () => {
  const order = order1008();
  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.subtotal, order.subtotal);
  assert.equal(figures.discount, order.discount);
  assert.equal(figures.tax, order.tax);
  assert.equal(figures.total, order.total);
  assert.deepEqual(figures.rows.map((row) => row.gstPercent), [18, 18]);
});

test('UPDATED BEHAVIOUR: rendered matching invoice omits the accountant reconciliation notice', () => {
  const html = invoice.render(order1002());

  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
  assert.match(html, /₹963\.90/);
});
