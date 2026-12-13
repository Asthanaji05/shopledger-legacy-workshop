var assert = require('node:assert/strict');
var test = require('node:test');
var ledger = require('../lib/ledger');

function customerFixture() {
  return {
    nextSettlementId: 501,
    customers: [{
      id: 1,
      name: 'Test Customer',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200,
      creditLimit: 5000
    }],
    settlements: []
  };
}

test('numeric-string settlement updates totals numerically and records a number', function () {
  var db = customerFixture();
  var result = ledger.recordSettlement(db, 1, '500', 'upi', 'Test payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(typeof result.customer.totalSettled, 'number');
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
  assert.equal(typeof result.settlement.amount, 'number');
});

test('invalid settlements are rejected without changing the ledger', function () {
  ['0', '-1', 0, -1, '', 'not-a-number', 'Infinity', '1e308', true, {}, []].forEach(function (amount) {
    var db = customerFixture();
    var result = ledger.recordSettlement(db, 1, amount, 'upi', 'Invalid payment');

    assert.equal(result.ok, false, 'amount ' + JSON.stringify(amount) + ' is rejected');
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.customers[0].balance, undefined);
    assert.equal(db.settlements.length, 0);
    assert.equal(db.nextSettlementId, 501);
  });
});
