# Claim Window Inspector — novelty review

**Decision: conditional GO, narrowly differentiated as transaction-intent preflight.** Review an unsigned classic Stellar `CreateClaimableBalance` operation and show whether all claimant time predicates jointly implement a declared intent, such as recipient-exclusive eligibility followed by sender-exclusive refund eligibility. This is not a world-first claim. Do not broaden into another deadline board or claim bot.

## Comparable capabilities checked

| Source | Capability directly observed | Relevance and limit |
|---|---|---|
| [stellar-resolve-claimant-predicates](https://github.com/hanseartic/stellar-resolve-claimant-predicates) | README documents evaluating a predicate at a supplied date (`getPredicateInformation`) and flattening a predicate for a supplied date (`flattenPredicate`), with `claimable` / `expired` / `upcoming` status and optional bounds. Its example demonstrates a one-hour window at before/during/after timestamps. | Strong overlap in predicate semantics and point-in-time evaluation. The reviewed README does not document joint claimant aggregation or a complete time-domain partition. |
| [StellarKit API](https://github.com/stellarkit-lab-devtools/stellarkit-api) | README documents per-account eligible, upcoming and expired balance classification and an endpoint to evaluate an account against a particular balance. | Status API, not a documented all-claimant interval sweep or intent checker. It is a repository README capability claim, not independent execution verification. |
| [RevyHub issue 461](https://github.com/RevenantLabs/RevyHub/issues/461) | Public repository-event index lists the issue as “Claimable Balance Deadline Board.” I could not retrieve the issue body in this review. | Directly adjacent monitoring proposal. Its detailed scope and implementation are unverified; assume deadline reminders are not differentiation. |
| [Official Stellar claimable-balance guide](https://github.com/stellar/stellar-docs/blob/main/docs/build/guides/transactions/claimable-balances.mdx) | Defines recursive time predicates and the create/claim flow; includes a recipient plus sender fallback example. | Protocol behavior is prior art, not a product. A valid time predicate alone does not guarantee an actual claim: claimant identity, balance existence, asset/account constraints and successful transaction submission also matter. |
| [Colibri core](https://jsr.io/@colibri/core) | Existing library with claim-predicate constructors. | Predicate construction is not the proposed analysis. No evidence reviewed that it provides joint full-timeline analysis. |
| [OrbitEscrow public build](https://dorahacks.io/build/55038) | Public description says milestone funds become claimable after unlock and include sender reclaim after expiry using native claimable balances. | Closest workflow overlap in the observed builder sample. Description does not expose exact predicates or prove a flaw; inspect source or a demo before asserting any specific behavior. |

## Proposed narrow differentiation

For every interval in the classic claim-predicate time domain, compute which claimant predicates are true together; report intervals with zero, one or multiple eligible claimant destinations, exact boundary witnesses and the matching Boolean branches. Compare that result to a user-declared policy, especially recipient-exclusive then sender-exclusive phases. This identifies unintended overlap or a gap before the transaction is signed or funded. Report **time eligibility only** and avoid implying that a claimant can actually receive funds.

Relative predicates need the create ledger’s close time as their reference. Boundary semantics must follow Stellar ledger-time rules, not a wall-clock approximation. The strongest form is a reviewer tool for an unsigned transaction, with exportable findings and explicit assumptions; it should not sign, submit or claim funds.

## Search coverage and access limits

The original sample covered 15 public participant profiles and 35 public build cards, including OrbitEscrow. Two later resolved profiles bring the sample to 17 profiles and 36 cards. Seven further profiles remain unresolved after indexed searches and a public HTTP fallback failed; never count them as empty portfolios. This is a sample, not a census of 1,051 registered participants, a source audit, or proof of market demand. The RevyHub issue page body was inaccessible through the research interface. GitHub README content was searchable, but I did not execute the repositories or verify API behavior. No independent evidence of customer demand, willingness to pay, or adoption was found. These limits make the novelty finding provisional.

## Economics and risk

- Upfront budget: **$0**; no paid services or real funds assumed.
- Estimated earnings per 30 days: **$0 planning allowance**; no measured payments or revenue evidence.
- Direct real-funds-loss risk: **$0** under local/read-only analysis and disposable faucet-only Testnet verification. Main downside is unpaid development time and no user uptake.
- This review does not support adding mainnet signing, submission or claiming controls. Testnet verification uses only fresh project-owned balances; see the separate recorded results.

**Gate:** proceed only with the interval partition plus declared-intent preflight and boundary evidence. Treat a generic timeline, eligibility badge or reminder board as insufficient differentiation. No global uniqueness claim is supported.
