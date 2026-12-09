// Roda o motor do app (v32) numa matriz de casos e grava os resultados detalhados.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///tmp/w/v33.html');await p.waitForTimeout(500);
const out=await p.evaluate(()=>{
 const P0p=params();const t0=P0p.base;const D=n=>new Date(+t0+n*DAY);const Y=y=>months(t0,12*y);
 const base={...P0p,conv:'dc365',reinvType:'pre',reinvRate:10,cdiMode:'fixed',ipcaMode:'fixed'};
 const appDate=D(-400);
 const FL={juros:6,primeiraJuros:null,amort:12,primeiraAmort:null,pcts:null,cupom:null,corrPaga:false};
 const cases=[];
 for(const hFlow of [false,true])for(const hEx of [false,true])for(const dFlow of [false,true])for(const dEx of [false,true])
 for(const [mk,T2y,mode] of [['igual',3,'pos'],['destino mais curto',2,'pos'],['destino mais curto',2,'last'],['destino mais longo',5,'pos'],['destino mais longo',5,'last']]){
  const rH=hEx?10:12,rD=dEx?11:13.5,TP=D(days(t0,Y(3))+75),T2=T2y===3?TP:Y(T2y);
  // posição: aplicada há 400 dias por 100 mil; bullet: curva = 100k capitalizado; com fluxo: curva = principal + juros desde o último cupom
  let curve;
  if(!hFlow)curve=100000*Math.pow(1+rH/100,400/365);
  else{const J=seriesDates(6,null,D(-2000),TP).dates.filter(d=>d<=t0);const Lc=J.length?J[J.length-1]:appDate;const last=Lc<appDate?appDate:Lc;curve=100000*Math.pow(1+rH/100,days(last,t0)/365)}
  const a={name:'Atual',maturity:TP,applied:100000,curve,sale:curve*0.98,rateBuy:{type:'pre',value:rH},exempt:hEx,exemptSet:true,appDate:iso(appDate),flow:hFlow?{...FL}:null};
  const d={maturity:T2,rate:{type:'pre',value:rD},exempt:dEx,flow:dFlow?{...FL}:null,label:'Destino'};
  const P={...base,evalMode:mode};
  const R=simulateAsset(a,P,d,false);
  const evs=L=>L?L.events.map(e=>({date:iso(e.date),juros:e.juros,amort:e.amort,ir:e.ir,net:e.net})):null;
  cases.push({id:cases.length+1,hFlow,hEx,dFlow,dEx,mk,mode,rH,rD,t0:iso(t0),TP:iso(TP),T2:iso(T2),T1:R.ok?iso(R.T1):null,appDate:iso(appDate),curve,sale:a.sale,
   ok:R.ok,reason:R.reason,exitIR:R.exitIR,exitIRrate:R.exitIRrate,reinvested:R.reinvested,hold:R.holdAtEval,swap:R.swapAtEval,diff:R.diff,bps:R.bps,pvDiff:R.pvDiff,
   hs:R.hs,ss:R.ss,holdEv:evs(R.holdLeg),swapEv:evs(R.swapLeg),holdIRrate:R.holdIRrate,newIRrate:R.newIRrate,notes:R.notes});
 }
 return cases});
fs.writeFileSync('/tmp/audit/app.json',JSON.stringify(out,null,1));console.log(out.length,'casos',errs);await b.close()})();
