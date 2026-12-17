# Claim Window Inspector

[Judge guide: official rubric, target-user workflow and evidence](EVALUATION.md) · [Reproducible checks](https://github.com/hampaci/stellar-claim-window-inspector/actions/workflows/checks.yml)

A Stellar claimable-balance preflight tool: compare the combined time rights of every claimant with the intended recipient/refund agreement before funding. It partitions the selected time horizon exactly, identifies races and blackouts, and supplies counterexample timestamps and predicate branch traces. A simple status endpoint or date slider is not the contribution. See [the bounded novelty review](NOVELTY-REVIEW.md).

## Publication status

The source is published at [github.com/hampaci/stellar-claim-window-inspector](https://github.com/hampaci/stellar-claim-window-inspector) and the live app is available at [hampaci.github.io/stellar-claim-window-inspector/](https://hampaci.github.io/stellar-claim-window-inspector/). The [guided walkthrough](https://hampaci.github.io/stellar-claim-window-inspector/demo.html) links to selected examples with `?example=overlap`, `?example=gap`, and `?example=exclusive`. Public URLs returned HTTP 200 on December 17, 2026, and the live race example showed three intervals with one intent mismatch. Submitted to Stellar Hacks: Full Orbit as [DoraHacks build 55046](https://dorahacks.io/build/55046); the event's Manage Submission panel confirmed Claim Window Inspector under Default Track with no pending changes. Entry is not a judging result or prize award. See [the publication receipt](PUBLICATION.md).

## Run locally

```powershell
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm start
```

Open http://127.0.0.1:4183. The static app itself needs no SDK, wallet, backend or paid API. The SDK dependency is used for reproducible Testnet transactions and unsigned XDR parsing. `npm run demo` creates fresh disposable accounts using Friendbot, tests our own balances, and replaces `demo-evidence.json`. Never supply a secret key: the script generates ephemeral keys in memory and does not persist them.

Paste Horizon-style claimant JSON or load a public Testnet balance ID. `fromTime` is the inclusive Unix-second analysis start (default `0`). `createdAt` is required for relative predicates in drafts and must be the proposed creation ledger's close time. Absolute comparisons are strictly before their thresholds; intervals use `[from, until)` with null `until` meaning unbounded. Horizon's ISO display and `abs_before_epoch` fields are supported. An optional intent has `recipient`, `sender` and `refundAt`, and expects exactly the recipient before the deadline and exactly the sender afterward.

For an unsigned transaction, save its base64 envelope to a text file and run `node xdr-input.mjs envelope.txt 1797460000`, replacing the example epoch with the proposed creation ledger close time. The CLI uses official SDK parsing, accepts exactly one create-claimable-balance operation and explicitly rejects fee-bump envelopes. It never signs or submits. The exported `inspectEnvelope` function also accepts `fromTime` and `intent` options. Envelopes do not encode the network passphrase; parsing with the Testnet passphrase does not establish which network an envelope was intended for.

Examples demonstrate an early refund race, a one-hour blackout, correct exclusive phases, impossible predicates and disconnected recipient windows. An overlap is not automatically a vulnerability: compare it with the actual agreement. Draft destinations may be labels; the core does not validate account IDs, transaction amounts, assets, signatures or transaction-envelope validity.

## Verification

Core tests include strict boundaries, protocol depth and arity validation, duplicate destinations, relative-time saturation, real Horizon response shape, and 200 generated trees checked against independently calculated integer-time sets. Local headless browser tests cover examples, report downloads, invalid input, safe text rendering and mobile overflow. `browser-test.cjs` loads Playwright from `PLAYWRIGHT_MODULE_PATH`, then local `playwright-core`, with a fallback for the original shared workspace. The browser executable can be selected with `BROWSER_EXECUTABLE`. To run it elsewhere, install `playwright-core` locally with `npm install --no-save playwright-core`, provide an installed browser path in `BROWSER_EXECUTABLE`, start the app with `npm start`, then run `npm run test:browser`.

The Testnet runner records transaction hashes, actual ledger close times, measured charged fees, claim outcomes and expected failed controls. It checks exclusive payment rights, overlapping claims and whole-balance consumption, permanently closed time paths, and a relative refund both before and after its actual creation-ledger cutoff. It never uses another builder's balance as our evidence. Development runs can create abandoned faucet balances; evidence describes its recorded run, not a cumulative accounting of every development attempt.

## Scope and limits

- Predicate eligibility assumes the balance still exists. A first successful claim consumes the entire balance; there is no automatic refund.
- Account existence, trustlines, issuer authorization, asset capacity and issuer clawback are outside temporal analysis. A terminal gap does not prove that issuer recovery is impossible.
- Future ledger times cannot be promised from wall-clock time. Draft relative-time results depend on the proposed creation timestamp. Live imports start at the displayed current-time horizon, not the entire history of the balance.
- This is an engineering prototype, not an audited production safety guarantee. No independent customer demand or global originality has been established. Public availability does not establish a DoraHacks submission or award.

## Economics

Budget and real spending: $0 upfront. Measured net earnings $0. Estimated net earnings per 30 days are unknown; planning allowance $0. No real funds are committed or exposed in the faucet-only Testnet workflow. Failed transactions consume faucet XLM, recorded separately from USD. The principal downside is unpaid work and non-selection; prize pools are not expected income. No reward address is needed.
