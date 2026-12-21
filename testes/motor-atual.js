const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+require("path").resolve(__dirname,"..")+'/plataforma/index.html');await p.waitForTimeout(2000);
const out=await p.evaluate(()=>{const P0=params();const I=d=>d?(d instanceof Date?d:dateISO(d)).toISOString().slice(0,10):null;
 const fin=v=>v.map(g=>[g.until===Infinity?null:new Date(g.until).toISOString().slice(0,10),g.v]);
 const cs=clientStore().list,pos=[];const seen=new Set();for(const c of cs)for(const a of c.data.positions||[]){const k=a.name+a.maturity;if(seen.has(k))continue;seen.add(k);pos.push(a)}
 const offs=model.offers.filter((o,i)=>i%11===0);const res=[];
 for(const m of ['pos','last','first']){const P={...P0,evalMode:m};
 pos.forEach((a,i)=>{const A={...a,maturity:dateISO(a.maturity)};offs.forEach((o,j)=>{if((i+j)%3)return;const z=compute(A,o,P);if(!z.R.ok)return;res.push({m,i,j,T1:I(z.R.T1),rein:z.R.reinvested,h:z.R.holdAtEval,s:z.R.swapAtEval,pv:z.R.pvDiff,r:z.R.dest.rate})})})}
 return {base:I(P0.base),P:{reinvType:P0.reinvType,reinvPct:P0.reinvPct,conv:P0.conv,selic:P0.selic,cdi:P0.cdi},segC:fin(segs(P0,'cdi')),segI:fin(segs(P0,'ipca')),pos:pos.map(a=>({...a,flow:a.flow||autoFlow(a)})),offs:offs.map(o=>({...o,raw:undefined,original:undefined,flow:o.flow||autoFlow(o)})),res,
 selicOffers:model.offers.filter(o=>(o.rateMin||o.rate)?.type==='selic').length,FOCUS,dups:model.offers.length-new Set(model.offers.map(o=>o.uid)).size}});
fs.writeFileSync("/tmp/auditoria-app.json",JSON.stringify(out));console.log(out.res.length,out.pos.length,out.offs.length,out.base,out.P,out.selicOffers,out.dups,JSON.stringify(out.segC.slice(-10)),JSON.stringify(out.segI));
await b.close()})();
