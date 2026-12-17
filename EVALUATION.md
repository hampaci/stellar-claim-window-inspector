# Claim Window Inspector: judge guide

[App](https://hampaci.github.io/stellar-claim-window-inspector/) · [Interactive walkthrough](https://hampaci.github.io/stellar-claim-window-inspector/demo.html) · [Submission](https://dorahacks.io/build/55046) · [Testnet evidence](demo-evidence.json)

## Fit to the official Full Orbit rubric

Source: [Stellar Hacks: Full Orbit](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail), checked December 17, 2026. Working product 30 points; innovation 25; market fit 25; code quality 20. A video is optional. Only work completed during the hackathon is scored. This project was implemented and its synthetic Testnet evidence recorded December 17, 2026; protocol primitives and cited prior work are not claimed as our invention.

| Criterion | Verifiable evidence | Remaining limit |
|---|---|---|
| Working product (30) | Static browser app, draft/Horizon input, exact joint intervals, intent mismatches, witnesses, JSON export, read-only Testnet import and separate unsigned-XDR CLI. Twelve chain transactions cover successful and failed controls. | Browser does not parse XDR, sign or fund. CLI accepts one create operation; network and account/asset validity are separate. |
| Innovation (25) | Joint all-claimant interval partition plus comparison with declared exclusive recipient/refund phases; explains a future race or gap before funding. | Predicate evaluation, fallback payments and intervals have prior art. Bounded comparison only; no global originality claim. |
| Market fit (25) | A defined developer/reviewer workflow below: inspect a draft refundable payment against the actual agreement and retain a reproducible report. | No interviews, users, revenue or willingness-to-pay measured. |
| Code quality (20) | Exact integer-time arithmetic, strict recursive predicate validation, independent generated truth-set checks, official-SDK XDR parsing, locked dependencies and documented test/run commands. | Prototype, not an independent security audit; account, asset and transaction checks remain outside scope. |

## Target user and concrete job

**Primary user:** a Stellar payments developer or reviewer preparing a recipient-plus-sender-refund claimable balance. A wallet or payout integration can create individually valid predicates that fail the intended agreement when evaluated together.

**Before:** the reviewer manually checks predicates at selected dates. An early sender refund can leave a one-hour interval where both parties can consume the whole balance, or a late refund can leave neither party eligible.

**With the tool:** paste draft/Horizon JSON (or use the unsigned-XDR CLI), specify the recipient, sender and refund timestamp, inspect every reported interval and branch witness, correct the draft in the originating integration, then rerun and export the report. The tool does not edit or submit the payment. Actual claim success requires separate transaction checks.

**Why Stellar:** native claimable balances have recursive time predicates, relative deadlines anchored to creation-ledger close time and whole-balance consumption. The tool checks these protocol semantics directly without requiring a new Soroban escrow contract or mainnet funds.

This is a plausible developer need, not validated demand. A next $0 validation step would be consent-based usability sessions with payments developers: give each the same seeded race/gap/correct fixtures and observe whether they identify the mismatch, explain the cutoff and export a useful review artifact. No such sessions or results are claimed here.

## Judge replay and boundary evidence

1. [Refund race](https://hampaci.github.io/stellar-claim-window-inspector/?example=overlap): inspect the overlap and declared-intent mismatch.
2. [One-hour blackout](https://hampaci.github.io/stellar-claim-window-inspector/?example=gap): inspect exact gap boundaries and Boolean traces.
3. [Exclusive phases](https://hampaci.github.io/stellar-claim-window-inspector/?example=exclusive): verify recipient before T and sender at/after T, then export JSON.
4. Read [TESTNET-RESULTS.md](TESTNET-RESULTS.md) and [demo-evidence.json](demo-evidence.json). Twelve transactions: eight successful, four expected failures. Rechecked through Horizon on December 17: all matched saved status, ledger time and fee.

The relative fixture was created at 00:13:09 UTC; +25 seconds gives 00:13:34. The sender failed at 00:13:14 and succeeded at 00:13:39. These chain observations bracket the cutoff; exact equality is tested deterministically. Fees were 1,200 faucet stroops including 400 for failed controls, excluding development attempts. Consumed balances disappearing is expected; Testnet resets can invalidate live links, so the saved evidence is a dated snapshot.

## Reproduction and next milestones

Use Node 22: `npm ci --ignore-scripts --no-audit --no-fund`, `npm test`, `npm start`; open `http://127.0.0.1:4183`. Repository CI runs the 12 core/XDR tests without keys or transactions. Browser-layout checks and live-chain observations are separately documented; CI does not claim to rerun those.

Planned, not completed: browser XDR import with explicit network/creation-time assumptions; multi-operation transaction handling; developer feedback on intent templates; independent review before integration into a funding workflow. Existing local CLI support is not represented as a browser feature. [Prior-art review](NOVELTY-REVIEW.md) documents the actual comparison and search limits.

## Budget

$0 upfront/spent/committed, $0 measured net earnings, uncertain estimated earnings per 30 days with $0 planning allowance. No real funds exposed in this read-only/faucet-only workflow. Main downside: unpaid work and non-selection. No adoption, score or win probability is inferred from test results.
