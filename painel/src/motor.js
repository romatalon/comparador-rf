/* Painel RF: recursos de cálculo e tabelas que vieram da Mesa RF (mesa/src/mesa.js), sem a casca da Mesa. */
const MX={};
function decorate(){}
const roaF=o=>{const v=roaVal(o);return Number.isFinite(v)?v.toLocaleString('pt-BR',{maximumFractionDigits:2})+'%':'—'};
{const _mc=mkChartsHTML;mkChartsHTML=function(){let s=_mc.apply(this,arguments);const U=new Map(model.offers.map(o=>[esc(o.uid),o]));
 s=s.replace('<th class="r">Risco</th><th>FGC</th></tr></thead>','<th class="r">Risco</th><th class="r" title="'+esc(LIQ_TIP)+'">Liquidez</th><th class="r">ROA</th><th>FGC</th></tr></thead>');const X=new Map((MK.P?mkRows(MK.P):[]).map(x=>[esc(x.o.uid),x]));
 s=s.replace(/(<tr data-mkrow="([^"]*)"[^>]*>(?:(?!<\/tr>)[\s\S])*?)(<td>(?:Sim|—)<\/td><\/tr>)/g,(m,a,u,b)=>{const x=X.get(u);return a+'<td class="r"'+(x?' title="'+esc(liqBucket(x))+'"':'')+'>'+(x?liqTxt(x):'—')+'</td><td class="r">'+roaF(U.get(u))+'</td>'+b});return s}}
// linha do tempo do título: valor da cota na curva (bruto), que acumula juros e cai a cada cupom ou amortização
{const _tl=mkTimeline;mkTimeline=function(P){let h=_tl.apply(this,arguments);if(!h)return h;try{
 const L=mkRows(P),x=L.find(z=>z.o.uid===MK.sel);if(!x)return h;const amt=MK.amt>0?MK.amt:10000,{leg,ev}=mkFlow(x,P,amt);if(!leg||!leg.gross)return h;
 const rRe=rReOf(P),t0=+P.base,t1=+x.mat,D=864e5;
 const cota=t=>{let r=0;for(const e of ev){if(+e.date>t)break;r+=e.net*growF(rRe,P,e.date,new Date(t))}return leg.gross(new Date(t))-r};
 const ts=new Set();for(let k=0;k<=90;k++)ts.add(Math.round(t0+(t1-D-t0)*k/90));for(const e of ev){const d=+e.date;if(d>t0&&d<t1){ts.add(d-D);ts.add(d)}}ts.add(t1-D);
 const pts=[...ts].filter(t=>t>=t0&&t<t1).sort((a,b)=>a-b).map(t=>[t,cota(t)]).filter(p=>Number.isFinite(p[1]));if(pts.length<2)return h;
 const W=1120,H=190,Lm=78,Rr=W-20,T=14,B=H-26,X=t=>Lm+(t-t0)/(t1-t0||1)*(Rr-Lm),COL='#0a7d4f';
 let lo=Math.min(...pts.map(p=>p[1])),hi=Math.max(...pts.map(p=>p[1]));if(hi-lo<amt*.02){const m=(hi+lo)/2;lo=m-amt*.01;hi=m+amt*.01}
 const raw=(hi-lo)/4,mag=Math.pow(10,Math.floor(Math.log10(raw))),st=[1,2,2.5,5,10].map(k=>k*mag).find(s=>s>=raw);lo=Math.floor(lo/st)*st;hi=Math.ceil(hi/st)*st;
 const Y=v=>B-(v-lo)/(hi-lo)*(B-T);let g='';
 for(let v=lo;v<=hi+st/2;v+=st)g+='<line x1="'+Lm+'" x2="'+Rr+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#ececec"/><text x="'+(Lm-8)+'" y="'+(Y(v)+4)+'" text-anchor="end" font-size="11" fill="#666">'+kMoney(v).replace('R$ ','')+'</text>';
 const y0=P.base.getUTCFullYear(),y1=x.mat.getUTCFullYear(),stp=Math.max(1,Math.ceil((y1-y0)/12));
 for(let y=y0+1;y<=y1;y+=stp){const tt=Date.UTC(y,0,1);if(tt>t1)break;g+='<line x1="'+X(tt)+'" x2="'+X(tt)+'" y1="'+B+'" y2="'+(B+4)+'" stroke="#999"/><text x="'+X(tt)+'" y="'+(B+17)+'" text-anchor="middle" font-size="11" fill="#666">'+y+'</text>'}
 g+='<line x1="'+Lm+'" x2="'+Rr+'" y1="'+B+'" y2="'+B+'" stroke="#999"/>';
 if(amt>=lo&&amt<=hi)g+='<line x1="'+Lm+'" x2="'+Rr+'" y1="'+Y(amt)+'" y2="'+Y(amt)+'" stroke="#bbb" stroke-dasharray="2 3"/><text x="'+(Lm+12)+'" y="'+(Y(amt)-5)+'" font-size="10.5" fill="#777">aplicado hoje '+kMoney(amt)+'</text>';
 g+='<polyline fill="none" stroke="'+COL+'" stroke-width="2.4" stroke-linejoin="round" points="'+pts.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ')+'"><title>Valor da cota na curva, bruto</title></polyline>';
 ev.filter(e=>+e.date>t0&&+e.date<t1).forEach(e=>{const d=+e.date,a1=cota(d-D),a2=cota(d);g+='<g><title>'+esc(fd(e.date)+': cota '+money(a1)+' → '+money(a2)+' (pagou '+money(e.juros+e.amort)+')')+'</title><circle cx="'+X(d)+'" cy="'+Y(a2)+'" r="3" fill="#fff" stroke="'+COL+'" stroke-width="1.6"/></g>'});
 const e0=pts[0],e1=pts[pts.length-1];g+='<circle cx="'+X(e0[0])+'" cy="'+Y(e0[1])+'" r="3.5" fill="'+COL+'"><title>Hoje: '+money(e0[1])+'</title></circle>'+
  '<circle cx="'+X(e1[0])+'" cy="'+Y(e1[1])+'" r="3.5" fill="'+COL+'"/><text x="'+(X(e1[0])-6)+'" y="'+(Y(e1[1])+(Y(e1[1])<T+20?14:-6))+'" text-anchor="end" font-size="11" font-weight="700" fill="'+COL+'">véspera do vencimento '+kMoney(e1[1])+'</text>';
 const drops=ev.filter(e=>+e.date>t0&&+e.date<t1).length;
 const why=drops?'Sobe com os juros e cai no dia de cada cupom ou amortização ('+drops+' '+(drops===1?'pagamento':'pagamentos')+' antes do vencimento; passe o mouse nos círculos).':'Este título não paga nada antes do vencimento: a cota acumula os juros até o fim.';
 const panel='<p class="mk-sec" style="margin-top:10px">Valor da cota ao longo do tempo <span style="font-weight:500;letter-spacing:0;text-transform:none;color:#5c5c5c">· bruto, na curva, para '+esc(kMoney(amt))+' aplicados hoje</span></p><div class="plotwrap"><svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Valor da cota ao longo do tempo">'+g+'</svg></div><p class="mk-note" style="margin:2px 0 0">'+why+'</p>';
 const k=h.indexOf('<p class="mk-sec" style="margin-top:10px">');if(k<0)return h;h=h.slice(0,k)+panel+h.slice(k);
}catch(e){console.error(e)}return h}}
/* ---------- 6b. LIQUIDEZ: carência restante (ou já passada) ---------- */
const LIQ_ORD=['Já tem liquidez','Até 30 dias','31 a 90 dias','91 a 180 dias','181 dias a 1 ano','Mais de 1 ano','Só no vencimento ou a mercado'];
const LIQ_TIP='Dias até poder resgatar antes do vencimento, contados da data-base. Carência em dias conta a partir da data de emissão (se a planilha trouxer) ou de hoje; carência em data vale como está. Só o Tesouro Selic (LFT) tem liquidez diária; NTN-B, LTN e NTN-F saem a preço de mercado, então não contam como liquidez. Sem carência na planilha: o título só sai no vencimento ou vendendo a mercado.';
function liqDays(x){if(x.liqD!==undefined)return x.liqD;const o=x.o||{},P=MK.P||params(),base=P.base;let r=null;
 if(x.cat==='Público'){r=(x.tipo==='LFT'||x.rr&&x.rr.type==='selic')?0:null}else{const c=String(o.carencia||'').trim();
  if(c){let end=o.carenciaDate?new Date(o.carenciaDate):(dateBR(c)||null);
   if(!end){const n=numberBR(c);if(Number.isFinite(n)){if(n<=0)end=new Date(+base);else{const st=o.emissao?new Date(o.emissao):new Date(+base);end=new Date(+st+n*DAY)}}}
   if(end&&Number.isFinite(+end))r=Math.max(0,Math.ceil((+end-+base)/DAY))}}
 return x.liqD=r}
function liqBucket(x){const d=liqDays(x);return d==null?LIQ_ORD[6]:d<=0?LIQ_ORD[0]:d<=30?LIQ_ORD[1]:d<=90?LIQ_ORD[2]:d<=180?LIQ_ORD[3]:d<=365?LIQ_ORD[4]:LIQ_ORD[5]}
function liqTxt(x){const d=liqDays(x);return d==null?(x.cat==='Público'?'a mercado':'só no venc.'):d<=0?'já':'em '+d+' d'}
{const _mf=mkFilter;mkFilter=function(L,idx,skip){const R=_mf(L,idx,skip),f=MK.f.liq||[];return skip!=='liq'&&f.length?R.filter(x=>f.includes(liqBucket(x))):R}}
{const _fa=mkFacetAHTML;mkFacetAHTML=function(L){const f=MK.f.liq||[];
 const ch=mkFacetVals(L,'liq',liqBucket,f,LIQ_ORD).map(([v,n])=>{const h=mkChip('data-mkliq',v,f.includes(v),v+' ('+n+')');return n?h:h.replace('class="chip"','class="chip zero"')}).join('');
 return _fa.apply(this,arguments)+'<div class="mk-row"><span class="mk-lb" title="'+esc(LIQ_TIP)+'">Liquidez <span class="mx-q">?</span></span><div class="chips">'+ch+'</div></div>'}}
{const _bf=mkBindFilters;mkBindFilters=function(root){_bf.apply(this,arguments);root.querySelectorAll('[data-mkliq]').forEach(b=>b.onclick=()=>{const f=MK.f.liq=MK.f.liq||[],v=b.dataset.mkliq,i=f.indexOf(v);if(i<0)f.push(v);else f.splice(i,1);mkFacetsRefresh();mkRedraw()})}}
/* ---------- 6c. GANHO SOBRE x% DO CDI: cupons reaplicados na premissa (igual ao fluxo) ---------- */
// Antes: taxa da planilha como se fosse bullet (cupons rendendo a própria taxa). Agora: cada cupom líquido de IR é reaplicado a rReOf(P).
function nvNF(x,P){if(!x||x.cup==='No vencimento'||!x.cup)return x.nF;const k=MX.nfK;if(!k||k.P!==P){const s=MX.nfK={P,m:new Map()},o=MK.reinv;MK.reinv=true;try{for(const z of mkRows(P))s.m.set(z.o.uid,z.nF)}finally{MK.reinv=o}}
 const v=MX.nfK.m.get(x.o.uid);return Number.isFinite(v)?v:x.nF}
nvGain=function(x,v,P){const c=nvCdiNet(x,P),f=nvNF(x,P);return Number.isFinite(c)&&Number.isFinite(f)?v*(f-c):NaN};
nvExcess=function(x,P){const c=nvCdiNet(x,P),f=nvNF(x,P);return c>0&&f>0?Math.pow(f/c,1/Math.max(x.yrs,.08))-1:NaN};
{const _tl2=mkTimeline;mkTimeline=function(P){const o=MK.reinv;MK.reinv=true;let h;try{h=_tl2.apply(this,arguments)}finally{MK.reinv=o}if(!h)return h;h=h.replace(' Para ver sem reinvestir, mude "Cupons" no topo.','').replace('Para ver sem reinvestir, mude "Cupons" no topo.','');try{
 const x=mkRows(P).find(z=>z.o.uid===MK.sel);if(!x)return h;const amt=MK.amt>0?MK.amt:10000,f=nvNF(x,P),c=nvCdiNet(x,P),pct=cdiLinePct(),rv=x.cup&&x.cup!=='No vencimento';
 const msg='<div class="mx-gainchk"><b>Ganho sobre '+pct+'% do CDI no vencimento ('+fd(x.mat)+'), líquido de IR dos dois lados:</b> título '+money(amt*f)+' − '+pct+'% do CDI '+money(amt*c)+' = <b class="'+(f>=c?'mx-pos':'mx-neg')+'">'+signed(amt*(f-c))+'</b>'+
  (rv?'. Os cupons e amortizações entram reaplicados a '+esc(cdiPct(P))+' (premissa), com IR em cada pagamento: é o mesmo número da tabela e dos cartões. O gráfico "Acumulado" acima também reaplica os cupons: no modo "Líquido de IR" o fim das duas linhas dá exatamente estes valores; no modo "Bruto" mostra antes do IR.':'. Título sem cupom: o gráfico e o número usam a mesma conta (no modo Bruto o gráfico mostra antes do IR).')+'</div>';
 return h+msg}catch(e){console.error(e);return h}}}
/* ---------- 7b. Diferença no vencimento atual e no vencimento do título novo ---------- */
const DAT=new WeakMap();
function dAt(a,z,which){if(!z||!z.R||!z.R.ok)return NaN;const R=z.R,P=R.P||params(),nm=+dateISO(z.o.maturity),cm=+R.TP;
 const mode=which==='cur'?'pos':(nm>cm?'last':nm<cm?'first':'pos');const cur=['first','last'].includes(P.evalMode)?P.evalMode:'pos';if(mode===cur)return R.diff;
 let M=DAT.get(P);if(!M){M=new Map();DAT.set(P,M)}const k=mode+'|'+String(a.id)+'|'+z.o.uid;if(M.has(k))return M.get(k);
 let v=NaN;try{const z2=compute0(a,z.o,{...P,evalMode:mode});v=z2.R&&z2.R.ok?z2.R.diff:NaN}catch(e){}M.set(k,v);return v}
const DLAB={cur:'Dif. no venc. atual',nw:'Dif. no venc. novo'};
const DTIT={cur:'Trocar líquido − Manter líquido no vencimento do título atual',nw:'Trocar líquido − Manter líquido no vencimento do título novo (o atual fica marcado na curva até lá, ou o dinheiro do novo é reinvestido até o vencimento do atual)'};
{const _st=setupTable;setupTable=function(id,cols,cb){if(id==='rank'||id==='over'){const k=cols.findIndex(c=>c.k==='nom');if(k>=0&&!cols.some(c=>c.k==='nomN')){
  const getA=id==='rank'?(z=>[currentPosition(),z]):(x=>[x.a,x.best]);
  cols=cols.slice();cols[k]={...cols[k],label:DLAB.cur,title:DTIT.cur,get:r=>{const [a,z]=getA(r);return dAt(a,z,'cur')}};
  cols.splice(k+1,0,{k:'nomN',label:DLAB.nw,type:'num',dflt:-1,title:DTIT.nw,get:r=>{const [a,z]=getA(r);return dAt(a,z,'new')}})}}
 return _st.call(this,id,cols,cb)};try{setupTables()}catch(e){console.error(e)}}
const sgnTd=(v,base)=>'<td class="num '+(v>0?'positive':v<0?'negative':'')+'">'+(Number.isFinite(v)?signed(v):'—')+'</td>';
function diffCells(){try{
 const ths=[...($('rankHead')?.rows[0]?.cells||[])],ci=ths.findIndex(th=>th.textContent.includes(DLAB.cur));
 if(ci>=0){const a=currentPosition();[...$('ranking').rows].forEach((tr,i)=>{const z=ranked[i];if(!z||tr.cells.length<ci+1||tr.dataset.dx)return;tr.dataset.dx=1;
  const c=tr.cells[ci],n=document.createElement('td');c.outerHTML=sgnTd(dAt(a,z,'cur'));tr.cells[ci].after(n);n.outerHTML=sgnTd(dAt(a,z,'new'))})}
 const oh=[...($('overHead')?.rows[0]?.cells||[])],oi=oh.findIndex(th=>th.textContent.includes(DLAB.cur));
 if(oi>=0&&Array.isArray(overShown)){[...$('overallRows').rows].forEach((tr,i)=>{const x=overShown[i];if(!x||tr.cells.length<oi+1||tr.dataset.dx)return;tr.dataset.dx=1;
  const c=tr.cells[oi],n=document.createElement('td');c.outerHTML=sgnTd(dAt(x.a,x.best,'cur'));tr.cells[oi].after(n);n.outerHTML=sgnTd(dAt(x.a,x.best,'new'))})}
}catch(e){console.error(e)}}
{const _r0=render;render=function(){const r=_r0.apply(this,arguments);diffCells();return r}}
{const _ro=renderOverview;renderOverview=function(){const r=_ro.apply(this,arguments);diffCells();return r}}
/* ---------- 8. Equilíbrio: deslocamento da curva das premissas (Focus), por indexador ---------- */
// choque em janela [from,to) somado à projeção (só daqui para frente), sem mexer em model.params
{const _sa=scnApply;scnApply=function(P,kind,rows){let out=_sa(P,kind,rows);const W=P.mxWin;if(W&&W[kind])out=winShift(out,+W.from,+W.to,W[kind]);return out}}
function winShift(rows,a,b,s){const out=[];let prev=-Infinity;for(const g of rows){const cuts=[prev,...[a,b].filter(x=>x>prev&&x<g.until),g.until];
  for(let i=1;i<cuts.length;i++){const x0=cuts[i-1],x1=cuts[i],inW=x0>=a&&x1<=b;out.push({until:x1,v:g.v+(inW?s:0)})}prev=g.until}return out}
function eqDiff(a,P,D,W){const z=simulateAsset(a,{...P,mxWin:W},D,false);return z.ok?z.diff:NaN}
function eqSolve(a,P,D,kinds,from,to){const f=s=>{const W={from,to};kinds.forEach(k=>W[k]=s);return eqDiff(a,P,D,W)};const v=bisect(f,-12,25);if(v==null)return null;return {s:v,up:f(v+.25)>0}}
const ppf=v=>(v>=0?'+':'−')+Math.abs(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' p.p.';
const LBL={cdi:'CDI',ipca:'IPCA'};
function eqBlock(a,P,R,kinds){const D=R.dest,t0=+R.t0,T1=+R.T1,mid=t0+(T1-t0)/2,name=kinds.map(k=>LBL[k]).join(' e '),src=(()=>{try{return focusIsOn(P)?'Focus '+String(FOCUS.data).slice(0,5):'projeção das premissas'}catch(_){return 'projeção'}})();
 const all=eqSolve(a,P,D,kinds,t0,T1),beg=eqSolve(a,P,D,kinds,t0,mid),end=eqSolve(a,P,D,kinds,mid,T1);
 const shocks=kinds.includes('cdi')&&!kinds.includes('ipca')?[-2,-1,1,2]:[-2,-1,1,2];
 const cell=(s,f,t)=>{const W={from:f,to:t};kinds.forEach(k=>W[k]=s);const d=eqDiff(a,P,D,W);return Number.isFinite(d)?'<td class="'+(d>=0?'mx-pos':'mx-neg')+'">'+signed(d)+'</td>':'<td>—</td>'};
 const be=x=>x?ppf(x.s):'não empata';
 let need,lead;
 if(!all){need=R.diff>0?'ganha em qualquer '+name:'perde em qualquer '+name;lead='Dentro de '+ppf(-12)+' a '+ppf(25)+' sobre a '+src+' a troca não empata.'}
 else{const winsAbove=all.up,sgn=all.s;need=name+' '+(winsAbove?'acima de ':'até ')+src+' '+ppf(sgn);
  const folga=R.diff>0?Math.abs(sgn):0;
  lead='A troca empata se '+(kinds.length>1?'o CDI e o IPCA ficarem':'o '+name+' ficar')+' <b>'+Math.abs(sgn).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' p.p. '+(sgn>=0?'acima':'abaixo')+'</b> '+(/^Focus/.test(src)?'do ':'da ')+esc(src)+' em todo o prazo, de hoje até '+fd(R.T1)+'. '+(R.diff>0?'Hoje a troca ganha: '+(winsAbove?'só perde se ficar abaixo disso.':'só perde se passar disso.'):'Hoje a troca perde: '+(winsAbove?'só ganha se ficar acima disso.':'só ganha se ficar abaixo disso.'));
  need+='<span>'+(R.diff>0?'folga de '+folga.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' p.p.':'falta '+Math.abs(sgn).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' p.p.')+'</span>'}
 const chart=kinds.length===1&&all?eqChart(P,kinds[0],t0,T1,all.s,src):'';
 return '<div class="mx-card mx-eq"><h3>'+(kinds.length>1?'CDI e IPCA juntos':name)+': quanto a curva pode andar</h3><div class="big"><div class="need"><small>PRECISA DE</small><b>'+need.replace(/<span>.*$/,'')+'</b>'+(need.match(/<span>.*$/)||[''])[0]+'</div><div class="lead">'+lead+'</div></div>'+chart+
  '<table><thead><tr><th>Choque no '+esc(name)+'</th><th>O prazo todo<small>'+fd(new Date(t0))+' a '+fd(new Date(T1))+'</small></th><th>Só no começo<small>até '+fd(new Date(mid))+'</small></th><th>Só no fim<small>depois de '+fd(new Date(mid))+'</small></th></tr></thead><tbody>'+
  '<tr><td>Base ('+esc(src)+')</td><td colspan="3" style="text-align:left" class="'+(R.diff>=0?'mx-pos':'mx-neg')+'">'+signed(R.diff)+' em '+fd(R.T1)+' (trocar − manter, líquido de IR)</td></tr>'+
  shocks.map(s=>'<tr><td>'+esc(name)+' '+ppf(s)+'</td>'+cell(s,t0,T1)+cell(s,t0,mid)+cell(s,mid,T1)+'</tr>').join('')+
  '<tr class="be"><td>Empata com</td><td>'+be(all)+'</td><td>'+be(beg)+'</td><td>'+be(end)+'</td></tr></tbody></table>'+
  (beg&&end?'<p class="mx-note">Leitura: o momento importa. Se a mudança vier só no começo, a troca empata com '+ppf(beg.s)+'; só no fim, com '+ppf(end.s)+'.</p>':'')+
  '<details><summary>Como é calculado</summary><p>O app parte da projeção das premissas ('+esc(src)+'). No empate, sobe ou desce a curva inteira pelo mesmo valor, só de hoje em diante, até manter e trocar darem o mesmo patrimônio líquido em '+fd(R.T1)+'. Na tabela, o choque vale só no trecho indicado e o resto segue a projeção. Tudo líquido de IR, com cupons reinvestidos a '+esc(cdiPct(P))+'. É o mesmo motor do "Precisa de" das tabelas, que agora mostra esse deslocamento em p.p.</p></details></div>'}
function eqChart(P,k,t0,T1,s,src){const pts=[];const W=920,H=230,L=48,Rr=16,Tp=14,B=30;const n=48;
 for(let i=0;i<=n;i++){const t=t0+(T1-t0)*i/n,g=segs(P,k).find(g=>g.until>t);pts.push({t,v:g?g.v:NaN})}
 const vs=pts.map(p=>p.v).filter(Number.isFinite);if(!vs.length)return '';let lo=Math.min(...vs,...vs.map(v=>v+s))-.5,hi=Math.max(...vs,...vs.map(v=>v+s))+.5;
 const x=t=>L+(t-t0)/(T1-t0)*(W-L-Rr),y=v=>Tp+(hi-v)/(hi-lo)*(H-Tp-B);
 const path=off=>pts.filter(p=>Number.isFinite(p.v)).map((p,i)=>(i?'L':'M')+x(p.t).toFixed(1)+' '+y(p.v+off).toFixed(1)).join(' ');
 let ax='';const st=Math.max(.5,Math.round((hi-lo)/5*2)/2);for(let v=Math.ceil(lo/st)*st;v<=hi;v+=st)ax+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#eee"/><text x="'+(L-6)+'" y="'+(y(v)+4)+'" font-size="11" text-anchor="end" fill="#666">'+v.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%</text>';
 const y0=new Date(t0).getFullYear(),y1=new Date(T1).getFullYear();for(let yy=y0+1;yy<=y1;yy++){const t=+new Date(yy,0,1);ax+='<text x="'+x(t)+'" y="'+(H-10)+'" font-size="11" text-anchor="middle" fill="#666">'+yy+'</text>'}
 return '<div class="mx-card" style="padding:10px 12px;margin:8px 0"><div class="mk-hd" style="margin:0"><b style="font-size:13.5px">'+LBL[k]+': projeção × curva de empate</b></div><svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+LBL[k]+' projetado e curva de empate">'+ax+
  '<path d="'+path(0)+'" fill="none" stroke="#1a1a1a" stroke-width="2.2"/><path d="'+path(s)+'" fill="none" stroke="#E07B00" stroke-width="2.2" stroke-dasharray="6 4"/></svg>'+
  '<div class="mk-leg"><span><i style="background:#1a1a1a"></i>'+esc(src)+' (premissa)</span><span><i style="background:#E07B00"></i>empate: '+esc(ppf(s))+'</span></div></div>'}
function eqRender(){mkCSS();const el=$('mxEq');if(!el)return;const z=lastFocus;if(!z||!z.R||!z.R.ok){el.innerHTML='<div class="mx-card"><p class="mx-note">Escolha uma alternativa em Alternativas para ver o equilíbrio.</p></div>';return}
 const a=currentPosition(),P=params(),R=z.R,ko=idxKind((a.rateBuy||a.rateSell)?.type),kn=idxKind(R.dest.rate.type),K=[...new Set([ko,kn])].filter(k=>k!=='pre');
 const key=JSON.stringify([index,z.o.uid,+P.base,P.evalMode,SCN,model.params.cdiMode,model.params.ipcaMode,(model.params.copom||[]).length,(model.params.ipcaCurve||[]).length,R.diff]);if(el.dataset.k===key)return;
 el.innerHTML='<p class="mx-note">Calculando o equilíbrio…</p>';
 setTimeout(()=>{let h='<div class="mx-note" style="margin:0 0 8px">Troca <b>'+esc(a.name.split(' -')[0])+'</b> → <b>'+esc(z.o.label)+'</b>, comparando em '+fd(R.T1)+'.</div>';
  try{if(!K.length)h+='<div class="mx-card"><h3>Pré × pré</h3><p>As duas pontas são prefixadas: a troca não depende do CDI nem do IPCA (só do reinvestimento dos cupons, se houver).</p></div>';
   else{K.forEach(k=>h+=eqBlock(a,P,R,[k]));if(K.length>1)h+=eqBlock(a,P,R,K)}}catch(e){console.error(e);h+='<p class="mx-note">Não foi possível calcular o equilíbrio desta troca.</p>'}
  el.innerHTML=h;el.dataset.k=key;0},20)}
// "Precisa de" nas tabelas: deslocamento da curva em p.p. (não "médio")
{const _rq=requirement;requirement=function(a,P,D,R){const r=_rq.apply(this,arguments);if(r&&r.var&&(r.var==='cdi'||r.var==='ipca')&&Number.isFinite(r.level)&&Number.isFinite(r.base)){
  const sh=r.level-r.base,lb=r.var==='cdi'?'CDI':'IPCA',up=/≥/.test(r.text);let src='projeção';try{src=focusIsOn(P)?'Focus':'projeção'}catch(_){}
  r.text=lb+' '+(up?'≥ ':'≤ ')+src+' '+ppf(sh).replace(' p.p.','')+' p.p.';r.shift=sh}return r};try{ZC.m.clear()}catch(_){}}
{const _sb=scnBreak;scnBreak=function(R,kind){const r=_sb.apply(this,arguments);if(r&&Number.isFinite(r.lvl)&&Number.isFinite(r.base)){const lab=kind==='cdi'?'CDI':'IPCA';let src='projeção';try{src=focusIsOn(R.P||params())?'Focus':'projeção'}catch(_){}
  r.txt='A troca compensa enquanto o '+lab+' ficar '+(r.up?'acima':'abaixo')+' de '+src+' '+ppf(r.lvl-r.base)+' em todo o prazo até '+fd(R.T1)+' (deslocamento da curva inteira; o detalhe está no quadro de equilíbrio abaixo).'}return r}}



/* ---------- 6d. FILTROS RÁPIDOS (balões no topo da Nova alocação) ---------- */
const QUICK=[['rt','Resgate trabalhado','LCI, LCA e LCD acima de 86% do CDI, vencendo a partir de 01/01/2030'],['ld','Liquidez diária','carência de até 1 dia (inclui Tesouro Selic)']];
function quickOk(k,x){if(k==='rt')return ['LCI','LCA','LCD'].includes(x.tipo)&&x.rr&&x.rr.type==='cdi'&&x.rr.value>86&&+x.mat>=Date.UTC(2030,0,1);
 if(k==='ld'){const d=liqDays(x);return d!=null&&d<=1}return true}
{const _mf=mkFilter;mkFilter=function(L,idx,skip){const R=_mf(L,idx,skip),q=MK.f.quick||[];return skip!=='quick'&&q.length?R.filter(x=>q.every(k=>quickOk(k,x))):R}}
function quickHTML(){const q=MK.f.quick||[],L=model.offers.length?mkRows(MK.P||params()):[],B=mkFilter(L,'all','quick');
 return '<div class="mx-quick"><span class="t">FILTROS RÁPIDOS</span>'+QUICK.map(([k,lb,tip])=>{const n=B.filter(x=>quickOk(k,x)).length;return '<button type="button" class="mx-qb" data-quick="'+k+'" aria-pressed="'+q.includes(k)+'" title="'+esc(tip)+'">'+esc(lb)+' <small>'+n+'</small></button>'}).join('')+'<span class="nt">Passe o mouse para ver a regra. Valem junto com os outros filtros, em todos os blocos.</span></div>'}
