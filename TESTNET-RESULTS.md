# Recorded Testnet verification — December 17, 2026

Completed run: 12 transactions, 8 successful and 4 expected failures, 4 newly created fixture balances. Actual charged fees: 1,200 stroops (0.0001200 faucet XLM), including 400 stroops for failed controls. These are measured Testnet fees for this recorded run, not USD and not cumulative development fees. Two earlier runs stopped during evidence collection after setup, and another stopped on Horizon response parsing; those development attempts are outside the completed-run total. All accounts and balances used disposable in-memory keys and Friendbot funds; no mainnet assets or other builders' balances were used.

Full inputs, normalized reports, ledger close times, transaction hashes and result codes are in [demo-evidence.json](demo-evidence.json).

| Fixture | Prediction and observed control |
|---|---|
| Exclusive payment | Sender rejected before refund (`op_cannot_claim`); recipient succeeded. |
| Overlapping rights | Recipient succeeded; a second claim by sender returned `op_does_not_exist` because the entire balance was consumed. |
| No future time path | All predicates were false after creation; recipient claim returned `op_cannot_claim`. |
| Relative refund | Relative threshold normalized to creation-ledger close time + 25 seconds. Sender rejected before it and succeeded in a ledger after it. |

Inspect the [failed early relative refund](https://stellar.expert/explorer/testnet/tx/9452b8d3315ff5156121c90c16e84bc083da8c828c5786f3d05aec8ac8b5b740) and [successful later refund](https://stellar.expert/explorer/testnet/tx/24ba9af70979fd949b7632634cd33e9ad86df7ef37eae049d66b8828fb659e54). Testnet explorers and records may disappear after network resets; saved evidence is a dated snapshot.

Also passed: 12 core/XDR tests, including 200 generated Boolean predicate cases compared with independent finite-set calculations; headless local app tests including live Horizon lookup of our closed-path balance, invalid-input and edited-input invalidation, safe text rendering, exported JSON, and 390px mobile layout. The live test caught an account-ID wrapping issue; fixed it and reran successfully. Protocol tests caught the real Horizon ISO/epoch response shape; added a regression case.

These tests validate the covered cases, not all transaction preconditions, network races or production safety. No customer demand or win probability is established. Tests were first completed locally; see [PUBLICATION.md](PUBLICATION.md) for later verified public availability. Hackathon status is separate.

Budget $0 upfront; real cash spent and measured net earnings $0. Estimated net earnings per 30 days uncertain; $0 planning allowance. No real funds exposed within faucet-only Testnet scope. Main downside: unpaid effort and non-selection. No reward address needed.
