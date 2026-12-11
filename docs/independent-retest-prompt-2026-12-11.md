Independently retest the deployed Sophon Finance fictional demos. Do not edit or deploy anything. Use fresh browser contexts, disable cache, and append a unique ?retest= timestamp before any # fragment. Do not trust previous test reports. Report PASS, FAIL, or UNVERIFIED with exact evidence; never count unavailable tooling as a pass.

URLs:
https://sophonfinance.com/engines/workpaper.html
https://sophonfinance.com/engines/investor.html
https://sophonfinance.com/engines/close.html
https://sophonfinance.com/engines/triangulate.html
https://sophonfinance.com/engines/expense.html
https://sophonfinance.com/engines/rollforward.html
https://sophonfinance.com/demo/asc606-hardware/
https://sophonfinance.com/demo/#tax-941
https://sophonfinance.com/demo/#tax-1120
https://sophonfinance.com/demo/#accounting
https://sophonfinance.com/demo/#audit

Use four independent checks (split among agents if available):

1. Accounting and input mutation
- Recompute every displayed row, subtotal, difference and control result independently. No nonzero check difference or unresolved exception may say Passed. A raw variance within an explicit tolerance may pass only the excess-over-tolerance test; the raw variance must remain visible.
- Workpaper October: opening assets 164,000 + GL activity 126,000 = unadjusted TB 290,000. Unadjusted accrual liabilities = 0. Proposed warranty -12,400 and freight -5,850; conditional if-approved adjusted liabilities -18,250. Two proposals remain awaiting approval, so overall FAIL. Assets and liabilities have separate subtotals. Threshold 6000: proposed -12,400; held, not proposed -5,850; adjusted -12,400. Held amounts must be excluded. Test thresholds 0, 5850, 6000, 12400 and 20000 (inclusive >=). Any date in Oct/Nov uses that month's snapshot; Sep 30 and Dec 31 fail with no monetary figures and a red Source availability failure. Verify both after Reset and after a successful run.
- Investor: at 50% October income 64,200; distribution 10,000; opening 642,000; ending 696,200. At ownership 0, 33.33, 50 and 100%, independently recompute cents. November opening must equal October's computed ending at the same ownership. Opening investment is distinct from proportional JV equity. Source checks must use independent fictional source figures, not compare a formula with itself.
- Close: 6/8 complete and 2 awaiting approval. October payroll 86,410 on screen AND CSV; November 90,000. Warranty 12,400 + freight 5,850 = 18,250; proposed debits = credits 18,250. Journals name Warranty expense / Warranty reserve and Freight expense / Accrued freight (RNI). Threshold 20000 leaves zero eligible proposals. Pending approval remains visible.
- Triangulate October: default 5 checked, 4 passed, 1 bank mismatch. Zero tolerance: 3 passed, 2 exceptions. Tolerance 20 permits the raw $20 inventory variance (inclusive <=), with 4 passed / 1 exception. Tie-out cards show source amounts and raw variance, not just exception counts. Overall unresolved status literally says FAIL in red.
- Expense: approved 330.40 + held 151.97 = 482.37. Cap 151.97 clears the meal; cap 151.96 holds it; cap 200 clears it. Wording is Manager approved, not posting approval.
- Rollforward: signed prior debit/credit totals 2,573,000 each; activity debit/credit totals 3,911,000 each; ending debit/credit totals 4,053,000 each. Sum actual account rows independently. Credit activity is signed negative; prior + signed debits + signed credits = ending. Show PP&E gross movement 173,000; apply threshold to every active account, not only PP&E, and list each account requiring approval. Default has 10 mapping-review exceptions. Check PP&E at 173000 and 180000, and check other accounts too. Per-account endings must compare to independent source TB figures.
- Mutate every visible input, including supported/unsupported months, zero, negative, empty, boundary and excessive values. Invalid input names the offending field. Never show -$0.00.

2. Browser interaction and layout
- Set and verify actual viewports 1440x900 and 390x844. Record window.innerWidth and screenshots. Each engine has no horizontal page scrolling; all data columns and statuses remain readable (stacked labelled records are fine).
- For each engine: Run -> sequential steps -> output; Run again; Reset; Reset during a run; wait beyond completion and confirm no late output. Old Complete badges must not remain during reruns or invalid/no-source runs. Failure steps say Failed or Review required.
- Hub cold loads and in-page switching: #tax-941, #tax-1120, #accounting and #audit. Frame stays full height (at least about 70vh on phones), including during a run. Cards and nonsticky footer follow below and are reached by page scrolling. #tax-1120 still selects Form 1120; start its recorded run and prove the step count advances. Form 941 must visibly render and its Prepare button must work. Test switching 1120 -> 941 -> 1120 and cold reloads.
- In the mobile Stop This Run? dialog, narration captions must not overlap the Stop Run button. Check replay controls, chips and deep links still work.
- ASC 606 at 390: visit all three tabs and return to the workbench. Total has 5 cells: empty Pattern, Allocated $225,000, Recognized $191,250, Remaining $33,750. Hardware rollforward rows match all 3 headers. Months 2->6 gives recognized 204,750; Reset, then shipped units 10->5 gives 110,250. Recalculate works and no page overflow occurs.

3. Real downloaded CSVs
- Download all six files; open actual files, not DOM text or simulated data. Compare every exported row/cell, signed amount, input, check, difference, result and reason with the current screen. Recompute the figures independently. Repeat for a changed input and a no-source run. A no-source export is deliberately allowed to document the failed Source availability check; it must contain no fabricated money figures or stale successful rows. Invalid inputs must disable export.
- Every CSV's final line must be exactly, with no trailing blank line:
Sophon Finance Systems LLC © 2026 — All Rights Reserved

4. Network, metadata and presentation
- Capture console errors, request failures and HTTP failures on all routes, including while running/resetting and downloading. /favicon.ico and linked favicons must return 200. Verify /contact.html and /contact/ load and email is consistently contact@sophonfinance.com.
- Verify unique title, og:title and og:description in the actual document head. Hub title must identify the demo hub.
- Footer identity and QR remain intact; independently decode QR to https://sophonfinance.com/demo/ exactly.
- Measure cold mobile load with cache disabled: latency 150ms, download 1.6Mbps, upload 750Kbps, and explicitly state CPU throttle used. Report actual first useful paint and whether under 3 seconds; mark UNVERIFIED if tooling cannot do it. No cinematic opening video is expected.

Return a readiness verdict, per-route desktop/mobile/run/accounting/CSV/network results, screenshots and CSV evidence, exact reproduction steps for every failure, and limitations. State the tested deployment revision or cache-busting token. Do not mix figures from older fixtures or cached versions with the current screens.
