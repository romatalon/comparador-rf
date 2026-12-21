// Exporta para /tmp/liquidacao-app.json as trocas da carteira de exemplo com início na liquidação. Conferir com liquidacao.py.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage();
// PF e PFcmp são globais do app; o resto vem do motor da Mesa
await p.goto('file://'+path.resolve(__dirname,'..')+'/plataforma/index.html');await p.waitForTimeout(1500);
const out=[];
for(const [idx,taxa,venc,liq,isento] of [['cdi',110,'2030-01-10','2027-01-20',false],['ipca',7.5,'2036-06-16','2027-03-05',true],['pre',14,'2029-12-20','2027-08-02',false]]){
 await p.evaluate(x=>{localStorage.setItem('plataformarf.ofertas.v1',JSON.stringify([{id:'t',nome:'CDB TESTE',tipo:'CDB',...x}]));PF.offer='pfo:t';PF.start='liq';document.querySelector('[data-pfstep="2"]').click()},{idx,taxa,venc,liq,isento});
 await p.click('.pf-steps [data-pfstep="3"]');
 out.push(await p.evaluate(()=>{const C=PFcmp(),P=C.P,I=d=>d?(d instanceof Date?d:dateISO(d)).toISOString().slice(0,10):null,f=v=>v.map(g=>[g.until===Infinity?null:new Date(g.until).toISOString().slice(0,10),g.v]);
  return {base:I(P.base),liq:C.o.liq,venc:I(C.o.maturity),taxa:C.o.rate,isento:!!C.o.exempt,segC:f(segs(P,'cdi')),segI:f(segs(P,'ipca')),
   itens:C.list.filter(x=>x.ok).map(x=>{const R=x.z.R;return {nome:x.nome,taxa:R.rateOrig,sale:x.a.sale,custo:R.cost,app:R.appOk?I(R.app):null,isento:!!x.a.exempt,TP:I(R.TP),T1:I(R.T1),net:x.E.net,trocar:R.swapAtEval,manterNaLiq:R.hold(dateISO(C.o.liq)),inicio:R.swap(R.t0),hoje:R.reinvested}})}}));
}
fs.writeFileSync('/tmp/liquidacao-app.json',JSON.stringify(out));console.log(out.map(o=>o.itens.length+' trocas').join(', '));await b.close()})();
