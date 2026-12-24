# How I used Code0

Screenshots for the five tasks in the [README](../README.md#ai-development-experience), all taken on 24 December 2026 while working on this project.

## 1. Understanding the payment flow

I asked Code0 to trace what happens from clicking "Mark as paid" to the new balances. It listed every file in order, and noticed that `paidRows` was never cleared.

![Code0 finishing the trace and pointing out paidRows](code0/1a-trace-result.jpg)

**What I checked:** I searched `GroupPage.jsx` for `setPaidRows`. There were only two results: where it is created, and where a row is added.

![Search in GroupPage.jsx showing two results](code0/1b-checking-paidrows.jpg)

**Outcome:** the list is cleared after each successful reload.

![The edit made by Code0](code0/1c-paidrows-edit.jpg)

## 2. Stopping a double payment

While planning the first fix, Code0 warned that after a failed reload the button would work again, so the same payment could be recorded twice.

![Code0 explaining the double payment risk](code0/2a-double-payment-warning.jpg)

**What I checked:** in `SettleUp.jsx` the button was only disabled by `busy`, so the warning was right.

![The button before the fix](code0/2b-button-before-fix.jpg)

**Outcome:** the button of a paid row stays disabled.

![The button after the fix](code0/2c-button-after-fix.jpg)

In the same answer, Code0 said the client has no test files. That was wrong: `client/src/utils/format.test.js` has 5 tests.

## 3. Spending by category

Code0 planned and built the feature across the API, React and the tests. I asked for two changes before it started: no percentages, because the rounded values added up to 101%, and no check for zero totals, because an expense can never be zero.

![Two changes to the plan](code0/3a-two-changes-to-the-plan.jpg)

![The files Code0 changed](code0/3b-files-changed.jpg)

**What I checked:** I changed `+` to `-` in `totalsByCategory` and ran the tests. They failed as they should, with -112685 instead of 112685. Then I changed it back.

![The test failing on purpose](code0/3c-test-fails-on-purpose.jpg)

**Outcome:** the group page shows the total for each category, even when the list is filtered.

## 4. Filling test gaps

Code0 added 6 tests for payments with outsiders, invalid edits and removing members.

![Summary of the six new tests](code0/4a-six-new-tests.jpg)

**What I checked:** I commented out the member check in `paymentController.js`.

![The member check commented out](code0/4b-check-removed.jpg)

The new test failed, because the server accepted the payment with 201 instead of refusing it with 400. Then I put the check back.

![The new test failing on purpose](code0/4c-test-fails-on-purpose.jpg)

**Outcome:** 56 tests, all passing.

## 5. Reviewing before the merge

I asked Code0 to review the whole branch before merging. It read the changes itself, brought in its PR Reviewer agent, and compared both results.

![The review request](code0/5a-review-request.jpg)

![Part of the final list of findings](code0/5b-findings.jpg)

**What was decided:** two findings were fixed and three were turned down:

- Buttons still work while the category filter loads. The old rows have valid ids, so nothing can go wrong.
- There is no error boundary. The client and server are deployed together, so this is more than a small app needs.
- The way to skip the opening is not shown. The book opens by itself in about 3 seconds.

**Outcome:** old error messages now clear, and a saved payment is announced to screen readers. One part is still open and is listed under known limitations: keyboard focus is lost after a payment.

![Lint, tests and build after the fixes](code0/5c-fixes-verified.jpg)
