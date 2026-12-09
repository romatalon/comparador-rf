const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file:///tmp/w/v33.html');await p.waitForTimeout(400);
const out=await p.evaluate(()=>{const P0p=params(),t0=P0p.base,D=n=>new Date(+t0+n*DAY),TP=D(days(t0,months(t0,36))+75);
 const P={...P0p,conv:'dc365',reinvType:'pre',reinvRate:10,evalMode:'pos'};const res=[];
 for(const dEx of [false,true])for(const cup of [10,13,15]){
  const curve=100000*Math.pow(1.12,400/365);
  const a={name:'A',maturity:TP,applied:100000,curve,sale:curve*.98,rateBuy:{type:'pre',value:12},exempt:false,exemptSet:true,appDate:iso(D(-400)),flow:null};
  const d={maturity:TP,rate:{type:'pre',value:13},exempt:dEx,flow:{juros:6,primeiraJuros:null,amort:0,primeiraAmort:null,pcts:null,cupom:cup,corrPaga:false},label:'D'};
  const R=simulateAsset(a,P,d,false);res.push({dEx,cup,t0:iso(t0),TP:iso(TP),reinvested:R.reinvested,swap:R.swapAtEval,ev:R.swapLeg.events.map(e=>({date:iso(e.date),juros:e.juros,amort:e.amort,ir:e.ir,net:e.net})),notes:R.swapLeg.notes})}
 return res});
fs.writeFileSync('/tmp/audit/app2.json',JSON.stringify(out,null,1));await b.close()})();
