// Protocol-native seconds, with an unbounded terminal interval. No floating point timestamps.
export const MAX = 9223372036854775807n;
const integer=(v,name)=>{if(!/^(0|[1-9][0-9]*)$/.test(String(v)))throw Error(`${name} must be a nonnegative integer`);const n=BigInt(v);if(n>MAX)throw Error(`${name} exceeds int64`);return n;};
export function normalize(p,createdAt,depth=1){
  if(depth>4)throw Error('Predicate exceeds protocol depth 4');
  // Horizon includes both an ISO display string and the authoritative integer epoch.
  if(p&&typeof p==='object'&&!Array.isArray(p)&&Object.hasOwn(p,'abs_before_epoch')){
    if(Object.keys(p).some(k=>!['abs_before','abs_before_epoch'].includes(k)))throw Error('Conflicting Horizon predicate operators');
    const epoch=integer(p.abs_before_epoch,'abs_before_epoch');
    if(p.abs_before!==undefined){const display=String(p.abs_before),numeric=/^[0-9]+$/.test(display),parsed=Date.parse(display);if(numeric?integer(display,'abs_before')!==epoch:Number.isFinite(parsed)&&BigInt(Math.floor(parsed/1000))!==epoch)throw Error('Horizon absolute time fields disagree');}
    return {abs_before:epoch.toString()};
  }
  if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length!==1)throw Error('Predicate needs exactly one operator');
  const [op]=Object.keys(p),v=p[op];
  if(op==='unconditional'&&v===true)return {unconditional:true};
  if(op==='abs_before')return {abs_before:integer(v,op).toString()};
  if(op==='rel_before'){if(createdAt===undefined||createdAt==='')throw Error('Relative predicates require creation ledger close time');const t=integer(createdAt,'createdAt')+integer(v,op);return {abs_before:(t>MAX?MAX:t).toString()};}
  if(op==='not')return {not:normalize(v,createdAt,depth+1)};
  if((op==='and'||op==='or')&&Array.isArray(v)&&v.length===2)return {[op]:v.map(x=>normalize(x,createdAt,depth+1))};
  throw Error(`Invalid predicate operator or operand: ${op}`);
}
export function evaluate(p,t){
  if(p.unconditional)return true;if(p.abs_before!==undefined)return t<BigInt(p.abs_before);
  if(p.not)return !evaluate(p.not,t);if(p.and)return p.and.every(x=>evaluate(x,t));return p.or.some(x=>evaluate(x,t));
}
function thresholds(p,out){if(p.abs_before!==undefined)out.add(p.abs_before);if(p.not)thresholds(p.not,out);for(const c of p.and??p.or??[])thresholds(c,out);}
function explain(p,t,path='predicate'){
  if(p.unconditional)return [`${path}: unconditional = true`];
  if(p.abs_before!==undefined)return [`${path}: ${t} < ${p.abs_before} = ${evaluate(p,t)}`];
  const op=Object.keys(p)[0],children=op==='not'?[p.not]:p[op];
  return [`${path}.${op} = ${evaluate(p,t)}`,...children.flatMap((c,i)=>explain(c,t,`${path}.${op}[${i}]`))];
}
export function inspect(input){
  const list=input.claimants;if(!Array.isArray(list)||list.length<1||list.length>10)throw Error('Provide 1–10 claimants');
  const claimants=list.map(c=>{if(typeof c.destination!=='string'||!c.destination.trim())throw Error('Missing destination');return {...c,predicate:normalize(c.predicate,input.createdAt)};});
  if(new Set(claimants.map(c=>c.destination)).size!==claimants.length)throw Error('Duplicate claimant destinations');
  const from=integer(input.fromTime??'0','fromTime'),cuts=new Set([from.toString()]);
  claimants.forEach(c=>thresholds(c.predicate,cuts));
  let intent=null;
  if(input.intent){const i=input.intent;const end=integer(i.refundAt,'refundAt');if(i.recipient===i.sender||![i.recipient,i.sender].every(d=>claimants.some(c=>c.destination===d)))throw Error('Intent requires distinct existing recipient and sender');intent={...i,refundAt:end.toString()};cuts.add(end.toString());}
  const points=[...cuts].map(BigInt).filter(t=>t>=from).sort((a,b)=>a<b?-1:a>b?1:0);
  const intervals=points.map((t,i)=>{
    const eligible=claimants.filter(c=>evaluate(c.predicate,t)).map(c=>c.destination);
    const expected=intent?[t<BigInt(intent.refundAt)?intent.recipient:intent.sender]:null;
    return {from:t.toString(),until:points[i+1]?.toString()??null,eligible,kind:eligible.length===0?'gap':eligible.length===1?'exclusive':'overlap',intentMismatch:expected?eligible.length!==1||eligible[0]!==expected[0]:false,expected,witness:t.toString(),explanations:claimants.map(c=>({destination:c.destination,eligible:eligible.includes(c.destination),branches:explain(c.predicate,t)}))};
  });
  return {scope:'Time eligibility only; assumes the balance has not already been claimed. Account, asset, authorization and trustline checks are separate.',fromTime:from.toString(),claimants,intervals,neverEligible:claimants.filter(c=>!intervals.some(i=>i.eligible.includes(c.destination))).map(c=>c.destination),permanentNoTimePath:intervals.at(-1).eligible.length===0,findings:intervals.filter(i=>i.kind!=='exclusive'||i.intentMismatch)};
}
