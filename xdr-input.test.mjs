import test from 'node:test';
import assert from 'node:assert/strict';
import { Account, Asset, Claimant, Keypair, Networks, Operation, TransactionBuilder } from '@stellar/stellar-sdk';
import { inspectEnvelope } from './xdr-input.mjs';

const account = () => Keypair.random().publicKey();
function envelope(claimants, extra = []) {
  const source = account();
  const op = Operation.createClaimableBalance({ asset: Asset.native(), amount: '1', claimants });
  const builder = new TransactionBuilder(new Account(source, '0'), { fee: '100', networkPassphrase: Networks.TESTNET })
    .addOperation(op);
  for (const item of extra) builder.addOperation(item);
  const tx = builder.setTimeout(0).build();
  return tx.toEnvelope().toXDR('base64');
}

test('imports official SDK XDR and checks exclusive recipient/refund phases', () => {
  const recipient = account(), sender = account();
  const blob = envelope([
    new Claimant(recipient, Claimant.predicateAnd(
      Claimant.predicateNot(Claimant.predicateBeforeRelativeTime(7 * 86400)),
      Claimant.predicateBeforeRelativeTime(14 * 86400),
    )),
    new Claimant(sender, Claimant.predicateNot(Claimant.predicateBeforeRelativeTime(14 * 86400))),
  ]);
  const result = inspectEnvelope(blob, { createdAt: '1000000', fromTime: '1000000', intent: { recipient, sender, refundAt: '2209600' } });
  assert.equal(result.claimants.length, 2);
  assert.deepEqual(result.intervals.map(i => i.eligible), [[], [recipient], [sender]]);
  assert.equal(result.intervals.at(-1).from, '2209600');
  assert.equal(result.findings.length, 1);
});

test('relative predicates require creation ledger close-time anchor', () => {
  const blob = envelope([new Claimant(account(), Claimant.predicateBeforeRelativeTime(60))]);
  assert.throws(() => inspectEnvelope(blob), /creation ledger close time/);
});

test('rejects a transaction without create-claimable-balance', () => {
  const source = account();
  const tx = new TransactionBuilder(new Account(source, '0'), { fee: '100', networkPassphrase: Networks.TESTNET })
    .addOperation(Operation.bumpSequence({ bumpTo: '1' })).setTimeout(0).build();
  assert.throws(() => inspectEnvelope(tx.toEnvelope().toXDR('base64')), /no create_claimable_balance/);
});
