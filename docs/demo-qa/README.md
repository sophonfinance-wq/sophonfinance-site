# Demo QA — December 12, 2026

Tested from the repository root with `python -m http.server 8781`, using Chromium at 1280×800 and 390×844. The phone tests emulate the requested viewport, not physical iPhone Safari. External Google Fonts were stubbed in the custom sweep to avoid network delays; the repository playback suite used its own local server.

This is a draft with remaining gaps, not a claim that every acceptance criterion passes. No changes to the nine demos' default figures were made.

## Calculation evidence

Amounts below are USD unless marked KHR. Calculations use the source records in `engines/demo-more.js` and integer cents. The 38 new regression assertions also exercise each rate, threshold and month independently. The browser input sweep changed every input of all nine demos after completion and observed finite recalculated output.

| Demo | Independent arithmetic and expected exceptions |
|---|---|
| consol | Third-party revenue = 8,400,000 + 3,100,000×1.27 + 2,600,000×.73 = 14,235,000. Add 1,420,000 IC revenue and remove the matched 1,270,000 = **14,385,000**. NI = 2,920,000 + (3,100,000−1,650,000−1,000,000)×1.27 + (2,600,000−1,900,000−200,000)×.73 = **3,856,500**. Canada fees: 150,000−200,000×.73 = **4,000**, the only failure. |
| lease | PV = 12,000×[1−1.005^-36]/.005 = **394,452.19**. Round each month's interest to cents; subtract payment less interest for 10 months = **291,888.20**. The existing model uses the same amortization for ROU. Only controller sign-off fails. **Accounting discrepancy:** PV/fair value = 394,452.19/400,000 = 98.61%, triggering the code's finance classification, although narration says operating. Finance straight-line ROU would be 394,452.19−round(394,452.19×10/36) = **284,882.14**. The requested 291,888.20 ROU is preserved pending clarification. |
| provision | Permanent differences = 30,000+15,000−40,000 = 5,000. Temporary differences = −420,000+124,000+180,000+90,000 = −26,000. Taxable = 4,979,000. Blended rate = .21+.04×.79 = .2416. Current = **1,202,926.40**; deferred = **6,281.60**; provision = **1,209,208.00**; ETR = 24.18416% → **24.18%**. Less 1,000,000 payments leaves **202,926.40**, the only failure. |
| salestax | WA 158,000×9.2% = 14,536; CA 52,000×8.75% = 4,550; CO 12,500×7.7% = 962.50. Total = **20,048.50**. CO collected 900, short **62.50**. WA, CA, CO and FL exceed thresholds: **4** nexus states. FL is unregistered; both exceptions are expected. |
| commissions | Approved first-year value = 240,000+96,000+180,000+60,000 = 576,000; 10% = **57,600** payable. Long contracts: (240,000+180,000)×10% = **42,000** capitalized; short contracts = 15,600 expensed. D-3104's 31,200 is held, not payable. Opening 1,240,000 + 42,000 − 41,916.66 amortization = 1,240,083.34. |
| stockcomp | RSU-122 value = 3,000×26 = 78,000; prior service 10/48 → **16,250** reversal. Active awards' cumulative-cent differences total **55,610.41**; less reversal = **39,360.41**. Only HR confirmation fails. Fixed later months so a termination reverses only once and a fully vested grant no longer incurs expense. |
| grants | Qualifying spend = 126,000+38,800+5,400+154,000+41,500+19,550 = **385,250**. Total budget 540,000 less spend = **154,750**. Books = 38,800/40,000 = **97.0%**. County indirect = (154,000+41,500)×10% = 19,550. The separate **480** unallowable cost and books warning are expected. |
| inventory | At standard = 1,200×415 + 850×220 + 9,400×12.50 + 5,200×38 + 18,000×6.40 = **1,115,300**. FG-310: 850×(220−195) = **21,250** write-down. RM-041 PPV = 6,000×(13.40−12.50) = **+5,400**. Other PPVs −2,160 and +1,800 yield total **+5,040**. Two expected review checks. |
| nssf | Taxable bases = 7,080,000; 2,925,000; 4,920,000; 2,010,000; 1,012,000; 1,148,000 KHR. Progressive ToS = 533,000+117,500+317,000+26,000+0+0 = **993,500 KHR**. Only Meas Rithy lacks an NSSF number. |

## Remaining limitations

- Expense has no `engines/narration/expense/1-4.mp3` and no narration configuration. Its sound button is hidden. Matching voice assets were unavailable; no substitute voice was introduced.
- The lease's finance classification, operating narration and requested ROU figure conflict as explained above. A clarification was requested; the supplied expected default figures remain unchanged.
- Cambodia Monthly Tax Review is a separate manual walkthrough with CSV source downloads and an HTML reviewer report. It has no shared autoplay player, narration, zoom player or XLSX report. It also explicitly mentions QuickBooks in its explanatory text. Existing wording was preserved under the instruction not to change wording/branding.
- `engines/intercompany.html` is a legacy redirect to a GitHub code repository, not an interactive engine. It is not linked from a hub engine card; `consol.html` is the working consolidation demo.
- Hub workbook fixture validation is distinct from clicking every native download link. The existing apps have different native export formats and labels; a universal “Download Excel report” button was not added to compiled apps. Source/report workbook ZIPs were validated where supplied. This criterion is not fully verified for every hub subject.
- Content/fixture checks found no prohibited brands in the compiled hub apps. No real likeness was identified in inspected player art. Physical Safari and audible speaker quality were not tested.

## Phone screenshots

[Consolidation](consol-phone.png) · [Lease](lease-phone.png) · [Cambodia payroll](nssf-phone.png)

## Fixes and locations

Line numbers refer to the proposed branch.

| Bug | Location | Fix |
|---|---|---|
| Stock compensation reversed a departed grant again in later months; vested grants continued accruing | [demo-more.js:221](../../engines/demo-more.js#L221) | Compute prior expense from capped prior elapsed service and reverse only in the termination month. October figures unchanged. |
| Zero pretax income displayed NaN/Infinity percentages | [demo-more.js:7](../../engines/demo-more.js#L7) | Show an em dash for undefined percentages. Dollar results and checks still calculate. |
| Floating engine progress line stayed at zero although the top line moved | [showcase.js:114](../../engines/showcase.js#L114) | Update both progress lines during the run and at completion. |
| Next could leave an inspected document held/open | [showcase.js:159](../../engines/showcase.js#L159) | Release and dismiss the document before advancing. |
| Engine close-ups could squeeze full text into the phone sheet | [showcase.css:249](../../engines/showcase.css#L249) | Give rows a readable minimum width inside the scroll container; remove ellipsis. Wrap the phone header controls. |
| Floating engine controls covered the last caption lines | [showcase.css:253](../../engines/showcase.css#L253) | Keep captions above the sticky controls; measured non-overlapping caption/control bounds in all three delivered phone screenshots. |
| Hub opened without playing when no hash was supplied | [demo/index.html:170](../../demo/index.html#L170) | Enable autoplay for the default subject as well as direct subject links. |
| Desktop iframe controls could lie below the browser viewport | [demo/index.html:45](../../demo/index.html#L45), [fitPlayer:138](../../demo/index.html#L138) | Fit the player beneath the sticky header and bring the active player into view on both sizes. |
| Alternate recorded-run layouts had no floating player | [tweaks.js:694](../../demo/tweaks.js#L694) | Support pause-run/resume-run/next-document/skip-to-results as well as playback-* controls. Add their speed-clock fallback and stage-based counter. |
| Native slow-mode button says “Quicker”; floating label stayed at 1× | [tweaks.js:724](../../demo/tweaks.js#L724) | Read aria-pressed and recognize Quicker. |
| Proxy controls did not release close-up holds | [tweaks.js:639](../../demo/tweaks.js#L639) | Explicitly end the hold for floating navigation; include native next-document navigation. |
| First speaker tap could unlock sound and immediately switch it off | [narration.js:232](../../demo/narration.js#L232), [tweaks.js:704](../../demo/tweaks.js#L704) | Mark the unlock click and consume it without toggling narration off; avoid consuming a preceding touchend for speaker controls. |
| Accounting and system pages requested nonexistent image manifests | [tweaks.js:554](../../demo/tweaks.js#L554) | Only preload the tax/audit image manifests; accounting uses routes.json. |
| Hub had no step ticks or bottom workflow notice | [tweaks.js](../../demo/tweaks.js) | Add timeline ticks and the requested bottom notice in the shared shell. |
| ASC 606 had no Excel report export | [showcase.js:299](../../engines/showcase.js#L299), [ASC page](../../demo/asc606-hardware/index.html) | Use the existing self-hosted report writer to export current allocation, inventory, inputs, stats and proposed journal text. |
| Existing accounting regression suite crashed before assertions | [accounting.test.mjs:6](../../tests/accounting.test.mjs#L6) | Supply window in the calculation VM. Add 38 regression assertions for the nine newer engines. |

Every HTML consumer of changed shared JS/CSS uses `?v=20261212-qa2`; the dynamic narration loader is bumped too. No framework or build step was added.

## Per-demo matrix

Desktop = 1280×800; phone = 390×844. “UI ✓” means load/autoplay, progress, navigation, completion and viewport checks passed across the initial run plus targeted retests. Sound and export coverage are separate columns. “Fixture ✓” means a native supplied XLSX opens as a valid workbook; it does **not** certify every download button. Scroll means both axes are enabled and move when the document exceeds the container; a fitting PDF needs no scrollbar. “Suite” refers to repository reconciliation/consistency coverage, not an independent hand audit of every hub figure.

| demo | desktop | phone | sound | close-up scroll | Excel | numbers verified | issues found |
|---|---|---|---|---|---|---|---|
| close | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Regression ✓ | Progress, captions, close-up width fixed |
| workpaper | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Regression ✓ | Progress, captions, close-up width fixed |
| investor | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Regression ✓ | Progress, captions, close-up width fixed |
| triangulate | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Regression ✓ | Progress, captions, close-up width fixed |
| expense | UI ✓ | UI ✓ | Missing | ✓ | Download/open ✓ | Regression ✓ | Progress, captions, close-up width fixed; voice missing |
| rollforward | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Regression ✓ | Progress, captions, close-up width fixed |
| budget | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Regression ✓ | Progress, captions, close-up width fixed |
| payroll941 | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Regression ✓ | Progress, captions, close-up width fixed |
| consol | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Hand + regression ✓ | Progress, captions, close-up width fixed |
| lease | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Hand + regression ✓ | Progress, captions, close-up width fixed; classification/narration conflict open |
| provision | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Hand + regression ✓ | Progress, captions, close-up width fixed; undefined ETR fixed |
| salestax | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Hand + regression ✓ | Progress, captions, close-up width fixed |
| commissions | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Hand + regression ✓ | Progress, captions, close-up width fixed |
| stockcomp | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Hand + regression ✓ | Progress, captions, close-up width fixed; repeat reversal/vested accrual fixed |
| grants | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Hand + regression ✓ | Progress, captions, close-up width fixed |
| inventory | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Hand + regression ✓ | Progress, captions, close-up width fixed |
| nssf | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Hand + regression ✓ | Progress, captions, close-up width fixed |
| asc606-hardware | UI ✓ | UI ✓ | Playback ✓ | ✓ | Download/open ✓ | Hand ✓ | Progress, captions, close-up width fixed; Excel added |
| hub/tax-941 | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/tax-excise | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/tax-ui | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/tax-seattle | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/tax-pfml | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/tax-lni | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/tax-940 | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/tax-w2 | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/tax-1099 | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/tax-1120 | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/tax-1040 | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/tax-notice | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/tax-estimates | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/accounting | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed |
| hub/accounting-bankrec | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed |
| hub/accounting-close | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed |
| hub/accounting-payrun | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed |
| hub/accounting-reporting | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed |
| hub/accounting-ar | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed |
| hub/accounting-payroll | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed |
| hub/accounting-fixedassets | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed |
| hub/accounting-wip | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed |
| hub/accounting-cards | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed |
| hub/accounting-cashflow | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed; loaded-suite timeout passed isolated retest |
| hub/accounting-budget | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed |
| hub/accounting-billing | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed; player adapter/manifest fixed |
| hub/audit | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/audit-cash | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/audit-review | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/audit-covenant | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/audit-assets | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/audit-wip | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/audit-ar | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/audit-liabilities | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/audit-payroll | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/audit-controls | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/audit-journals | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/audit-subsequent | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| hub/audit-access | UI ✓ | UI ✓ | Playback ✓ | ✓ | Fixture ✓; link coverage partial | Suite | Viewport, sound unlock, ticks, notice fixed |
| cambodia-tax-review | Loads; manual | Loads; manual | Absent | No player close-up | CSV/HTML only | Separate fixture checks not recomputed | Shared-player/export criteria unmet; QuickBooks references retained |
| engines/intercompany | GitHub redirect | GitHub redirect | N/A | N/A | N/A | N/A | Legacy redirect, not a playable engine |

## Validation

- Static suites: 38 newer-engine, 28 older-accounting, 234 content, 98 consistency and 165 reconciliation assertions passed; all five live calculation test files passed.
- 18 engine/ASC pages × two viewports: 36 UI runs. Every engine/ASC report was downloaded in both sizes and all **36** were opened with ExcelJS, including the ASC export added here. Transient timing failures were rerun individually.
- 18 natural engine/ASC runs: every supplied step MP3 emitted a playing event. Expense has no clips.
- Narration coverage suite: **all 39 hub demos** played their expected cues and closing narration.
- Hub: **78** viewport runs, with targeted retests for the desktop fit change, yielded zero page errors, zero HTTP failures, and no horizontal page overflow. Both scroll axes moved on oversized sheets.
- Existing full playback suite: all **78** cases executed. Six initial desktop cases had pre-fix manifest errors; all six passed retest. Cashflow phone hit a loaded-run completion timeout and passed its isolated retest. These were not reported as a clean initial suite.
- Autoplay-block simulation for Tax 941 and bank reconciliation in both sizes: first speaker tap preserved narration on, cleared blocked state, and advanced the voice. Native and alternate player speed labels switched to 0.6×; the alternate player's clock advanced about 0.6 seconds per real second.
- **235** XLSX source/report fixtures across all **39** hub subjects passed ZIP/workbook validation. Native link-by-link download coverage remains incomplete as noted above.
- Home intro: the isolated phone run observed approximately **3.13 seconds** from visible to hidden; same-session reload hides it (`display:none`). Physical-device timing is not asserted.

The raw run logs and downloaded workbooks are retained in `/workspace/artifacts` in the task environment.
