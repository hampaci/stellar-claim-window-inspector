import{inspect}from'./core.js';
const $=id=>document.getElementById(id);let report;
const before=t=>({abs_before:String(t)}),after=t=>({not:before(t)});
function fixture(name){const t=Math.floor(Date.now()/1000),end=t+86400;let r=before(end),s=after(end);
 if(name==='overlap')s=after(end-3600);if(name==='gap')s=after(end+3600);
 if(name==='dead'){r=before(t+60);s={and:[before(t+60),after(t+60)]};}
 if(name==='islands')r={or:[before(t+3600),{and:[after(t+7200),before(end)]}]};
 return {fromTime:String(t),claimants:[{destination:'Recipient',predicate:r},{destination:'Sender',predicate:s}],intent:{recipient:'Recipient',sender:'Sender',refundAt:String(end)}};
}
function el(tag,text){const e=document.createElement(tag);e.textContent=text;return e;}
function time(v){if(v===null)return '∞';const n=Number(v);return n<8640000000000?`${new Date(n*1000).toISOString()} (${v})`:v+' Unix seconds';}
function analyze(){try{report=inspect(JSON.parse($('input').value));$('error').textContent='';$('results').replaceChildren();const mismatches=report.intervals.filter(i=>i.intentMismatch).length;
 $('summary').textContent=`From ${time(report.fromTime)}: ${report.intervals.length} exact intervals · ${report.findings.length} intervals to review${mismatches?` · ${mismatches} disagree with intent`:''}${report.permanentNoTimePath?' · terminal time-path gap':''}${report.neverEligible.length?` · never eligible in this horizon: ${report.neverEligible.join(', ')}`:''}`;
 for(const i of report.intervals){const a=el('article','');a.className=i.kind;a.append(el('strong',`${i.kind.toUpperCase()}${i.intentMismatch?' · intent mismatch':''}`),el('p',`[${time(i.from)}, ${time(i.until)})`),el('p',`Time-eligible: ${i.eligible.join(', ')||'nobody'}`));if(i.expected)a.append(el('p',`Expected exclusively: ${i.expected[0]}`));const d=el('details','');d.append(el('summary',`Witness and predicate branches at ${i.witness}`),el('pre',i.explanations.map(e=>`${e.destination}: ${e.eligible}\n${e.branches.join('\n')}`).join('\n\n')));a.append(d);$('results').append(a);}$('export').style.display='inline-block';
 }catch(e){report=null;$('error').textContent=e.message;$('summary').textContent='Analysis unavailable: correct the input below.';$('results').replaceChildren();$('export').style.display='none';}}
 $('load').onclick=()=>{$('input').value=JSON.stringify(fixture($('example').value),null,2);analyze();};$('analyze').onclick=analyze;
 $('input').addEventListener('input',()=>{report=null;$('export').style.display='none';$('results').replaceChildren();$('summary').textContent='Input changed. Inspect again to update the report.';});
 $('export').onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='claim-window-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 $('fetch').onclick=async()=>{const id=$('balance').value.trim();if(!/^[0-9a-f]{72}$/i.test(id)){$('error').textContent='Enter a 72-character hexadecimal balance ID.';return;}$('fetch').disabled=true;try{const r=await fetch(`https://horizon-testnet.stellar.org/claimable_balances/${id}`,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(`Horizon ${r.status}: balance unavailable, claimed, or reset.`);const b=await r.json();$('input').value=JSON.stringify({fromTime:String(Math.floor(Date.now()/1000)),claimants:b.claimants},null,2);analyze();}catch(e){$('error').textContent=e.message;}finally{$('fetch').disabled=false;}};
 const example=new URLSearchParams(location.search).get('example');if(['overlap','gap','exclusive','dead','islands'].includes(example))$('example').value=example;$('load').click();
