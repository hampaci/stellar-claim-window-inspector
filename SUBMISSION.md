# Claim Window Inspector

**Tagline:** Check every claimant’s time rights against the payment agreement before a Stellar claimable balance is funded.

## Project

Claim Window Inspector is a preflight tool for Stellar `CreateClaimableBalance` operations. A reviewer can paste claimant predicates from Horizon or inspect a public Testnet balance, then see the exact time intervals in which each claimant is time-eligible. The report highlights gaps, overlaps, unreachable claimants, boundary timestamps, and the Boolean predicate branches behind each result.

Its focused contribution is to combine the complete claimant timeline with an explicit statement of intent. For example, the reviewer can declare that the recipient must be the sole time-eligible claimant before a refund deadline and the sender must be the sole time-eligible claimant from that deadline onward. The inspector compares the actual combined predicates with those exclusive phases and marks every interval that disagrees. This catches a refund race or a blackout that can be easy to miss when predicates are checked one at a time.

The tool reports time eligibility only. It does not establish that a claim will succeed: a prior claim consumes the whole balance, and account, asset, trustline, authorization, capacity, and transaction conditions remain separate. It does not sign, submit, or fund transactions.

## Two-minute judge demo

1. Open the app and choose **Future refund race**. The timeline shows the interval where both recipient and sender are eligible, and flags that overlap against the declared recipient-exclusive phase.
2. Choose **One-hour blackout**. The report exposes the gap and gives its exact start timestamp and predicate branch traces.
3. Choose **Exclusive payment / refund**. Confirm the recipient is the only time-eligible claimant before the deadline and the sender is the only one afterward; show the deadline boundary and export the JSON report.
4. If time permits, paste the public Testnet balance ID from the saved evidence and use the read-only Horizon lookup to inspect its live predicates. No wallet or secret key is needed.

The static app runs locally with `npm ci --ignore-scripts --no-audit --no-fund` and `npm start` (default: `http://127.0.0.1:4183`). The guided walkthrough is in [`demo.html`](demo.html); it links to the examples using `?example=overlap`, `?example=gap`, and `?example=exclusive`.

## Testnet evidence

The recorded verification run completed **12 transactions: 8 successful and 4 expected failures** across four project-created fixture balances. Measured charged fees were **1,200 stroops (0.0001200 faucet XLM)**, including 400 stroops for the failed controls. This is a measured Testnet run total, not USD, not a cumulative development fee total, and not a production result. The saved transaction hashes, inputs, reports, ledger close times, and result codes are in [`demo-evidence.json`](demo-evidence.json); the run summary is in [`TESTNET-RESULTS.md`](TESTNET-RESULTS.md).

The controls covered exclusive recipient/refund rights, overlapping predicates and whole-balance consumption, a path with no future eligible claimant, and a relative refund checked before and after its actual creation-ledger cutoff. The relative refund threshold was normalized to the creation ledger close time plus 25 seconds. Core and XDR tests also checked 200 generated predicate trees against independently calculated integer-time sets, and local browser checks exercised the examples, report export, invalid input, safe rendering, and a 390px mobile layout.

These results demonstrate the recorded cases only. They do not establish production safety, customer demand, adoption, or a win probability. Disposable Friendbot funds were used; no mainnet assets or other builders’ balances were used. Faucet XLM fees are not real-funds exposure.

## Prior art and scope

Stellar’s protocol defines the claimant predicates and claim flow. Existing predicate resolvers already evaluate predicates at selected timestamps and show status or bounds; account APIs classify balances; and public projects describe milestone payments with recipient and sender fallback rights. The bounded review found no documented joint claimant interval sweep paired with a declared exclusive-phase intent check in the sources examined. That is a limited comparison of public descriptions and reviewed repositories, not an exhaustive search, source audit, or global originality claim. See [`NOVELTY-REVIEW.md`](NOVELTY-REVIEW.md) for sources and access limits.

## Economics and risk

Budget: **$0 upfront**. Real cash spent: **$0**. Measured net earnings: **$0**. Estimated earnings per 30 days: **$0 planning allowance** because no paid use or revenue has been measured. Real-funds loss risk in the documented local and faucet-only workflow: **$0**; Testnet fees are faucet XLM, not USD. The main downside is unpaid development time and non-selection. Prize money is not expected income.

## Built with AI

AI tools assisted development of this project. The recorded tests and Testnet evidence describe the checks performed; they are not an independent security audit.

## Links

- **Source repository:** https://github.com/hampaci/stellar-claim-window-inspector *(public; 19 files observed December 17, 2026)*
- **Live app:** https://hampaci.github.io/stellar-claim-window-inspector/ *(HTTP 200 verified December 17, 2026)*
- **Guided demo:** https://hampaci.github.io/stellar-claim-window-inspector/demo.html *(HTTP 200 verified December 17, 2026)*
- **DoraHacks build:** https://dorahacks.io/build/55046 — confirmed in Stellar Full Orbit's Manage Submission panel under Default Track, with no pending changes. This is submission confirmation, not judging or prize confirmation.
- **License:** MIT; see [`LICENSE`](LICENSE).
