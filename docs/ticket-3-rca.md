# Ticket 3: Order history dates and Khata settlement balances

## Root-cause analysis

### Order history

Order dates are stored and displayed as `DD/MM/YYYY`, while date inputs submit `YYYY-MM-DD`. `lib/dates.js` converts input dates back to `DD/MM/YYYY`, and `lib/orders.js` compares those strings lexicographically for both filtering and newest-first sorting. That compares day/month text rather than calendar dates, so dates across month and year boundaries are ordered or filtered incorrectly.

### Khata settlements

The browser sends the settlement amount from an `<input>` as a string. `routes/customers.js` passes it through to `lib/ledger.js`, where `amount <= 0` coerces it numerically, but `c.totalSettled + amount` does not. Thus `1200 + "500"` becomes `"1200500"`; subtracting that coerces the concatenated value back to a number and produces the incorrect negative balance.

## Acceptance criteria

1. Orders are sorted by actual calendar date, newest first, across month and year boundaries. For orders on the same date, the higher order ID appears first.
2. Date filtering accepts the UI’s `YYYY-MM-DD` values and stored-style `DD/MM/YYYY` values; the start and end dates are inclusive.
3. A valid positive numeric or numeric-string settlement increments `totalSettled` arithmetically, keeps it numeric, stores the settlement amount as a number, and recalculates the balance to two decimal places.
4. Zero, negative, empty, non-numeric, and non-finite settlements are rejected without changing the customer, settlement list, or settlement ID counter.
5. Regression tests use isolated in-memory fixtures and do not read or write `data/db.json`.

## Regression test cases

| Area | Case | Expected result |
| --- | --- | --- |
| Sorting | Dates spanning Dec 2021–Mar 2022 | Descending calendar order, not string order |
| Sorting | Two orders on the same date | Higher order ID first |
| Filtering | Jan 30 through Feb 28, 2022 | Both boundaries included; Dec 28 and Mar 15 excluded |
| Filtering | Date bounds supplied as `DD/MM/YYYY` | Same inclusive calendar result |
| Settlement | Add `"500"` to a settled total of `1200` | Numeric total `1700`; balance `732.01` for the fixture |
| Settlement | Zero, negative, empty, non-numeric, or infinite amount | Rejected; no ledger mutation |

## Red/green verification

- Before the fix, all five regression tests failed against the original logic. The settlement test reproduced `"1200500"`; the sorting and both filtering tests failed on cross-month/year dates; the invalid-string case was accepted.
- After the fix, `npm test` passes all five regression tests.

## Scope

The implementation should be limited to date parsing/comparison, order-list sorting/filtering, settlement amount validation/arithmetic, and focused regression tests. No production JSON records should be used as test fixtures or modified.
