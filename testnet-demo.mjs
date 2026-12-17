import assert from'node:assert/strict';import{writeFile}from'node:fs/promises';
import{Asset,BASE_FEE,Claimant,Horizon,Keypair,Networks,Operation,TransactionBuilder}from'@stellar/stellar-sdk';import{inspect,normalize}from'./core.js';
const server=new Horizon.Server('https://horizon-testnet.stellar.org'),source=Keypair.random(),recipient=Keypair.random();
const records=[],cases=[];let totalFees=0n;
const evidence=()=>({createdAt:new Date().toISOString(),network:'testnet',realFundsSpentUSD:0,testnetFeeStroops:totalFees.toString(),transactions:records,cases,keys:'Ephemeral in-memory Testnet keys; not persisted. Friendbot funds only.',scope:'All fixtures are ours. Failed claim attempts and their charged fees are included. No mainnet calls.'});
async function save(){await writeFile(new URL('./demo-evidence.json',import.meta.url),JSON.stringify(evidence(),null,2)+'\n');}
async function send(signer,ops,label,expected){
 const account=await server.loadAccount(signer.publicKey());const builder=new TransactionBuilder(account,{fee:BASE_FEE,networkPassphrase:Networks.TESTNET});ops.forEach(op=>builder.addOperation(op));const tx=builder.setTimeout(120).build();tx.sign(signer);let response,failure;
 try{response=await server.submitTransaction(tx);}catch(e){failure=e;if(!(e.response?.data??e.response)?.extras?.result_codes)throw e;}
 const hash=Buffer.from(tx.hash()).toString('hex');const stored=await server.transactions().transaction(hash).call();const ledger=await stored.ledger();totalFees+=BigInt(stored.fee_charged);const codes=(failure?.response?.data??failure?.response)?.extras?.result_codes;
 records.push({label,hash,successful:stored.successful,feeStroops:String(stored.fee_charged),ledger:stored.ledger_attr,closeTime:ledger.closed_at,resultCodes:codes??null,explorer:`https://stellar.expert/explorer/testnet/tx/${hash}`});await save();
 if(expected){assert.equal(stored.successful,false);assert.ok(codes.operations.includes(expected),JSON.stringify(codes));}else{assert.equal(stored.successful,true);if(failure)throw failure;}
 console.log(`${label}: ${stored.successful?'success':codes.operations.join(', ')} (${hash})`);return {hash,response,stored,closed:BigInt(Math.floor(Date.parse(ledger.closed_at)/1000))};
}
const b=t=>Claimant.predicateBeforeAbsoluteTime(String(t)),a=t=>Claimant.predicateNot(b(t));
async function create(label,p,q){const sent=await send(source,[Operation.createClaimableBalance({asset:Asset.native(),amount:'1',claimants:[new Claimant(recipient.publicKey(),p),new Claimant(source.publicKey(),q)]})],label);const effects=await server.effects().forTransaction(sent.hash).call();const id=effects.records.find(e=>e.type==='claimable_balance_created')?.balance_id;assert.ok(id,'creation effect balance ID');const balance=await server.claimableBalances().claimableBalance(id).call();const analysis=inspect({claimants:balance.claimants,fromTime:String(sent.closed)});const row={label,balanceId:id,creationCloseTime:String(sent.closed),claimants:balance.claimants,analysis};cases.push(row);await save();return row;}
async function claim(signer,row,label,expected){return send(signer,[Operation.claimClaimableBalance({balanceId:row.balanceId})],label,expected);}
const faucet=await fetch(`https://friendbot.stellar.org/?addr=${source.publicKey()}`,{signal:AbortSignal.timeout(30000)});if(!faucet.ok)throw Error(`Friendbot HTTP ${faucet.status}`);await faucet.json();
await send(source,[Operation.createAccount({destination:recipient.publicKey(),startingBalance:'5'})],'Fund our recipient');
// A very distant threshold prevents timing uncertainty during the negative control.
const far=BigInt(Math.floor(Date.now()/1000))+3600n;
const exclusive=await create('Exclusive recipient before refund',b(far),a(far));assert.equal(exclusive.analysis.findings.length,0);
await claim(source,exclusive,'Sender cannot claim before refund boundary','op_cannot_claim');await claim(recipient,exclusive,'Recipient claims exclusive payment');
const past=BigInt(Math.floor(Date.now()/1000))-60n;
const race=await create('Overlapping rights',a(past),a(past));assert.equal(race.analysis.intervals[0].kind,'overlap');await claim(recipient,race,'Recipient wins overlap');await claim(source,race,'Second claimant cannot consume same balance','op_does_not_exist');
const dead=await create('No future time path',b(past),b(past));assert.equal(dead.analysis.permanentNoTimePath,true);await claim(recipient,dead,'Closed predicate cannot claim','op_cannot_claim');
// Relative predicates become absolute at the actual creation ledger close time.
const relative=await create('Relative exclusive refund boundary',Claimant.predicateBeforeRelativeTime('25'),Claimant.predicateNot(Claimant.predicateBeforeRelativeTime('25')));
const cutoff=BigInt(relative.creationCloseTime)+25n;assert.equal(normalize(relative.claimants[0].predicate).abs_before,String(cutoff));assert.equal(relative.analysis.intervals[1].from,String(cutoff));
await claim(source,relative,'Relative refund rejected before boundary','op_cannot_claim');
console.log('Waiting for a Testnet ledger at or after relative refund cutoff…');
const deadline=Date.now()+90000;let latest;
do{latest=(await server.ledgers().order('desc').limit(1).call()).records[0];if(BigInt(Math.floor(Date.parse(latest.closed_at)/1000))>=cutoff)break;if(Date.now()>deadline)throw Error('Timed out waiting for refund ledger');await new Promise(r=>setTimeout(r,3000));}while(true);
const refund=await claim(source,relative,'Sender claims after relative refund boundary');assert.ok(refund.closed>=cutoff);
await save();console.log(JSON.stringify({cases:cases.length,transactions:records.length,failedControls:records.filter(r=>!r.successful).length,testnetFeeStroops:String(totalFees),realFundsSpentUSD:0},null,2));
