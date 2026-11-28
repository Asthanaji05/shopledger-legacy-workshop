var assert = require('node:assert/strict');
var test = require('node:test');
var orders = require('../lib/orders');

function orderFixture() {
  return {
    orders: [
      { id: 1001, date: '28/12/2021' },
      { id: 1004, date: '30/01/2022' },
      { id: 1005, date: '02/02/2022' },
      { id: 1007, date: '28/02/2022' },
      { id: 1008, date: '15/03/2022' },
      { id: 1009, date: '02/02/2022' }
    ]
  };
}

test('orders sort newest-first by calendar date, with higher IDs first on the same date', function () {
  var result = orders.list(orderFixture(), { status: 'all' });

  assert.deepEqual(result.map(function (order) { return order.id; }), [
    1008, 1007, 1009, 1005, 1004, 1001
  ]);
});

test('date range includes both boundaries and excludes dates outside the range', function () {
  var result = orders.list(orderFixture(), {
    status: 'all',
    from: '2022-01-30',
    to: '2022-02-28'
  });
  var ids = result.map(function (order) { return order.id; });

  assert.deepEqual(ids, [1007, 1009, 1005, 1004]);
  assert.equal(ids.indexOf(1001), -1, 'order before the start date is excluded');
  assert.equal(ids.indexOf(1008), -1, 'order after the end date is excluded');
});

test('date range accepts the stored DD/MM/YYYY format as filter input', function () {
  var result = orders.list(orderFixture(), {
    status: 'all',
    from: '30/01/2022',
    to: '02/02/2022'
  });

  assert.deepEqual(result.map(function (order) { return order.id; }), [
    1009, 1005, 1004
  ]);
});
