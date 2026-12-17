import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Networks, TransactionBuilder, xdr } from '@stellar/stellar-sdk';
import { inspect } from './core.js';

function predicateJSON(p) {
  switch (p.type) {
    case 'claimPredicateUnconditional': return { unconditional: true };
    case 'claimPredicateBeforeAbsoluteTime': return { abs_before: p.absBefore.toString() };
    case 'claimPredicateBeforeRelativeTime': return { rel_before: p.relBefore.toString() };
    case 'claimPredicateNot': return { not: predicateJSON(p.notPredicate) };
    case 'claimPredicateAnd': return { and: p.andPredicates.map(predicateJSON) };
    case 'claimPredicateOr': return { or: p.orPredicates.map(predicateJSON) };
    default: throw Error(`Unsupported Stellar claim predicate: ${p.type}`);
  }
}

export function inspectEnvelope(base64, { createdAt, fromTime, intent } = {}) {
  let envelope;
  try { envelope = xdr.TransactionEnvelope.fromXDR(base64.trim(), 'base64'); }
  catch { throw Error('Invalid Stellar transaction envelope XDR'); }
  if (envelope.type === 'envelopeTypeTxFeeBump') {
    throw Error('Fee-bump envelopes are not supported; import the inner transaction instead');
  }
  let tx;
  try { tx = TransactionBuilder.fromXDR(envelope, Networks.TESTNET); }
  catch (error) { throw Error(`Could not parse transaction envelope: ${error.message}`); }
  const operations = tx.operations.filter(op => op.type === 'createClaimableBalance');
  if (!operations.length) throw Error('Transaction contains no create_claimable_balance operation');
  if (operations.length !== 1) throw Error('Import one create_claimable_balance operation at a time');
  const op = operations[0];
  const claimants = op.claimants.map(c => ({ destination: c.destination, predicate: predicateJSON(c.predicate) }));
  return inspect({ claimants, createdAt, fromTime, intent });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [, , file, creationEpochSeconds] = process.argv;
  if (!file) {
    console.error('Usage: node xdr-input.mjs path-to-envelope.txt [creationEpochSeconds]');
    process.exitCode = 2;
  } else {
    try {
      const result = inspectEnvelope(fs.readFileSync(file, 'utf8'), { createdAt: creationEpochSeconds });
      console.log(JSON.stringify(result, (_, v) => typeof v === 'bigint' ? v.toString() : v, 2));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
