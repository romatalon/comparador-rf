/* ======================= Plataforma de Renda Fixa =======================
   O mesmo motor da Mesa RF, com uma casca nova e um fluxo só:
   1 Entrada (planilhas do dia, carteira do cliente, projeções) → 2 Título novo (oferta ou planilhas do dia)
   → 3 Comparação (o título novo contra cada posição da carteira, mais a árvore de vários clientes) → 4 Proposta.
   A casca da Mesa continua carregada por baixo (base do dia, importação, premissas), mas fica escondida. */
(function(){
'use strict';
const KEY='plataformarf.app.v1',KEY_OF='plataformarf.ofertas.v1';
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const ANB=JSON.parse(document.getElementById('pfAnbima')?.textContent||'null');
const PF=window.PF=Object.assign({step:1,src:'anbima',offer:null,start:'hoje',view:'cart',tab:'ofertas',troc:[],prop:0,minhas:null,q:'',fIdx:'',fIse:false,fDe:'',fAte:''},lsGet(KEY,{}));
PF.arv=null;PF.busy=false;
const persist=()=>lsSet(KEY,{step:PF.step,src:PF.src,offer:PF.offer,start:PF.start,view:PF.view,tab:PF.tab,troc:PF.troc,prop:PF.prop,minhas:PF.minhas,fIdx:PF.fIdx,fIse:PF.fIse,fDe:PF.fDe,fAte:PF.fAte,assessor:PF.assessor});
const h=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brn=(v,d=0)=>Number.isFinite(v)?v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const rs=v=>Number.isFinite(v)?'R$ '+brn(Math.round(v)):'—';
const srs=v=>Number.isFinite(v)?(v>=0?'+':'−')+'R$ '+brn(Math.round(Math.abs(v))):'—';
const pc=(v,d=1)=>Number.isFinite(v)?brn(v*100,d)+'%':'—';
const spc=v=>Number.isFinite(v)?(v>=0?'+':'−')+brn(Math.abs(v)*100,1)+'%':'—';
const dt=d=>{d=d instanceof Date?d:dateISO(d);return d&&Number.isFinite(+d)?d.toLocaleDateString('pt-BR'):'—'};
const yrs=(a,b)=>(+b-+a)/864e5/365.25;
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const G='#0F7B4A',RD='#B3261E',Y='#E0A800',BL='#2D6CDF',MU='#5C5A55';
const COLS=['#1F1F1F','#2E7DD7','#7C3AED','#C2410C','#16A34A','#DB2777','#0891B2','#65A30D','#9333EA','#EA580C','#0F766E','#A16207','#BE123C','#475569','#1D4ED8','#F472B6','#84571B','#4D7C0F'];

/* ---------- 1. projeções: ANBIMA (curva do dia), Focus ou minhas ---------- */
const SRC={anbima:'ANBIMA',focus:'Focus',minhas:'Minhas'};
function anbYears(){if(!ANB)return [];return ANB.cdi.map((c,i)=>({y:ANB.ano0+i,cdi:c,ipca:ANB.ipca[i]??ANB.ipca[ANB.ipca.length-1]}))}
function focusYears(){const ys=Object.keys(FOCUS.selic).map(Number).filter(y=>y>today().getFullYear()).sort((a,b)=>a-b);const last=ys[ys.length-1],out=[];const sp=spread();
 const Q={...params(),...projParams('focus')};for(let y=ys[0];y<ys[0]+9;y++){const k=y<=last?y:last;let c=FOCUS.selic[k]-sp;try{c=avgRate(Q,'cdi',dateISO(y+'-01-01'),dateISO((y+1)+'-01-01'))}catch(_){}out.push({y,cdi:+c.toFixed(2),ipca:FOCUS.ipca[k]})}return out}
function spread(){const s=model.params.cdiSpread;return Number.isFinite(s)?s:.1}
function minhasYears(){if(!PF.minhas||!PF.minhas.length)PF.minhas=(anbYears().length?anbYears():focusYears()).map(r=>({...r}));return PF.minhas}
function srcYears(src){return src==='anbima'?anbYears():src==='focus'?focusYears():minhasYears()}
function srcLabel(src){return src==='anbima'?'ANBIMA · curva de '+(ANB?dt(ANB.data):'—'):src==='focus'?'Focus · '+FOCUS.data:'Minhas projeções'}
function projParams(src){
 if(src==='focus'||(src==='anbima'&&!ANB)){const f=focusRows();return {cdiMode:'copom',copom:f.copom,ipcaMode:'curve',ipcaCurve:f.ipcaCurve,focusV:FOCUS.data,focusAuto:true}}
 const Y=srcYears(src),sp=spread(),t=today(),hist=COPOM_HIST.filter(r=>dateISO(r.d)<=t).map(r=>({...r}));
 const cop=hist.concat(Y.map(r=>({d:r.y+'-01-01',selic:+(r.cdi+sp).toFixed(2)})));
 const y0=Y[0].y,ip=[{until:(y0-1)+'-12-31',v:FOCUS.ipca[y0-1]??Y[0].ipca}].concat(Y.map((r,i)=>({until:i===Y.length-1?null:r.y+'-12-31',v:r.ipca})));
 return {cdiMode:'copom',copom:cop,ipcaMode:'curve',ipcaCurve:ip,focusAuto:false,focusV:null}}
function applyProj(){Object.assign(model.params,projParams(PF.src));try{COPC=null}catch(_){}try{save()}catch(_){}try{MK.P=null}catch(_){}PF.arv=null;CMP=null}
function Pfor(src){return {...params(),...projParams(src),evalMode:'last'}}
function Pnow(){return {...params(),evalMode:'last'}}

/* ---------- 2. títulos novos: ofertas cadastradas + planilhas do dia ---------- */
function ofertas(){return lsGet(KEY_OF,[])}
function ofSave(L){lsSet(KEY_OF,L)}
function ofObj(x){const r={type:x.idx,value:+x.taxa};return {uid:'pfo:'+x.id,pfo:true,source:'Oferta',category:'Oferta',label:x.nome,code:x.tipo,instrument:x.tipo,maturity:x.venc,rate:r,rateMin:r,exempt:!!x.isento,rating:x.rating||'',liq:x.liq||'',emissor:x.emissor||''}}
function allOffers(){return model.offers||[]}
function curOffer(){const u=PF.offer;if(!u)return null;if(u.startsWith('pfo:')){const x=ofertas().find(x=>'pfo:'+x.id===u);return x?ofObj(x):null}return allOffers().find(o=>o.uid===u)||null}
function rateTxt(r){if(!r)return '—';const v=brn(+r.value,2);return r.type==='ipca'?'IPCA + '+v+'%':r.type==='cdi'?v+'% do CDI':r.type==='cdimais'?'CDI + '+v+'%':r.type==='selic'?'Selic + '+v+'%':'Pré '+v+'%'}
function oRate(o){return (bandMax()?o.rateMax||o.rateMin:o.rateMin||o.rateMax)||o.rate}
function bandMax(){return model.params.band==='max'}
function idxOf(r){const t=r?.type;return t==='ipca'?'IPCA':t==='pre'?'Pré':'CDI'}
function shortName(s){return String(s||'').replace(/\s+-\s+/,' · ')}
function grossUp(o){const r=oRate(o);if(!o.exempt||!r)return '';try{const e=irEq(r,true,dateISO(o.maturity),Pnow());return e&&e.gross?rateTxt(e.gross):''}catch(_){return ''}}

/* ---------- 3. comparação: o título novo contra cada posição ---------- */
let CMP=null;window.PFcmp=()=>CMP;
const posOf=a=>({...a,maturity:dateISO(a.maturity)});
function posName(a){return String(a.name||a.code||'Posição').split(' -')[0]}
function cmpAll(){
 const o=curOffer();if(!o)return null;const key=JSON.stringify([o,PF.src,model.clientId,model.positions,PF.start,model.params]);
 if(CMP&&CMP.key===key)return CMP;
 const P=Pnow(),out=[];
 (model.positions||[]).forEach((a0,i)=>{const a=posOf(a0);let z=null;try{z=calc(a,o,P)}catch(e){console.error(e)}
  const it={i,a,a0,z,ok:!!(z&&z.R&&z.R.ok),nome:posName(a0)};
  if(it.ok){const R=z.R;it.E=saidaDe(R);it.dif=R.diff;it.pv=R.pvDiff;it.difp=R.diff/it.E.net;it.T1=R.T1}
  out.push(it)});
 const ok=out.filter(x=>x.ok).sort((a,b)=>b.dif-a.dif);out.forEach(x=>{x.col=COLS[(ok.indexOf(x)+1)%COLS.length]||'#9A978F'});
 CMP={key,o,P,list:out,ok};return CMP}
/* Início na liquidação: a troca acontece no dia dela. Até lá o título atual segue rendendo a taxa contratada, partindo do valor de
   venda de hoje (a mercado). Na liquidação ele é vendido por esse valor, com o IR dessa data, e o líquido entra no título novo.
   Se o título atual vence antes, ele é pago pelo contratado, sem deságio. */
const LQC=new WeakMap();
function calc(a,o,P,ini=PF.start){const z=compute(a,o,P),L=liqDate(o),R=z.R;if(ini!=='liq'||!L||!R.ok||!(L>R.t0)||!(L<R.T2))return z;
 if(LQC.has(z))return LQC.get(z);const cdi={type:'cdi',value:100},cv=+a.curve||0,venceu=+R.TP<=+L;
 const venda=t=>{const v=a.sale*growF(R.rateOrig,P,R.t0,t),d=R.appOk?days(R.app,t):Infinity,lucro=Math.max(0,v-R.cost),iof=lucro*iofRate(d),ir=(lucro-iof)*(a.exempt?0:R.appOk?irRate(d):.15);return {v,iof,ir,net:v-iof-ir}};
 const antes=venceu?R.hold:t=>venda(t).net,S=venceu?{iof:0,ir:Math.max(0,R.holdGross(R.TP)-R.hold(R.TP)),net:R.hold(L)}:venda(L),n1=S.net;
 const sale=venceu?cv:+a.sale,des=cv-sale,E={curve:cv,sale,des,desPct:cv>0?des/cv*100:0,ir:S.ir,iof:S.iof,net:n1,rend:n1+S.ir+S.iof-sale,liq:L,venceu};
 const cx={id:'liq',name:'Caixa',maturity:R.T1,applied:n1,cost:n1,curve:n1,sale:n1,exempt:true,exemptSet:true,rateBuy:cdi,flow:null},r2=compute(cx,o,{...P,base:L,evalMode:'last'}).R;
 if(!r2.ok)return z;const swap=t=>t<L?antes(t<R.t0?R.t0:t):r2.swap(t),sv=swap(R.T1),diff=sv-R.holdAtEval;
 const y={...z,R:{...R,swap,swapAtEval:sv,diff,bps:(Math.pow(sv/R.holdAtEval,1/R.y1)-1)*1e4,pvDiff:diff/growF(cdi,P,R.t0,R.T1),ss:r2.ss,swapLeg:r2.swapLeg,swapSplit:r2.swapSplit,comp:null,liqL:L,saida:E}};
 LQC.set(z,y);return y}
const saidaDe=R=>R.saida||exitInfo(R);
const vale=R=>R.diff/saidaDe(R).net>.01;
// último cruzamento em que o novo passa à frente e não perde mais a vantagem até a data de comparação
function passa(R){if(!(R.diff>0))return null;try{return intersections(R).filter(x=>x.up).pop()||null}catch(_){return null}}
function liqDate(o){return o&&o.liq?dateISO(o.liq):null}
function verdict(it){if(!it.ok)return ['Sem conta','#ECEAE4','#3D3B37'];const p=it.difp;return p>0.01?['Vale trocar','#DDF3E6','#0B5E38']:p>-0.005?['Empate','#FBEBC5','#6B4500']:['Não vale','#F9DEDC','#8C1D18']}
// "Minhas" só conta como projeção própria depois de editada (nasce igual à ANBIMA)
function minhasIgual(){return !PF.minhas||!PF.minhas.length||JSON.stringify(PF.minhas)===JSON.stringify(anbYears())}
function other3(it){const o=CMP.o,ig=ANB&&minhasIgual();return ['anbima','focus','minhas'].map(s=>{if(s==='minhas'&&ig)return {s,dup:true,v:NaN};if(s===PF.src)return {s,v:it.dif};try{const z=calc(it.a,o,{...Pfor(s),evalMode:CMP.P.evalMode});return {s,v:z.R.ok?z.R.diff:NaN}}catch(_){return {s,v:NaN}}})}
function sel3(L){L=L.filter(x=>!x.dup);const n=L.filter(x=>x.v>0).length,m=L.filter(x=>Number.isFinite(x.v)).length;return n===m&&m?['Vale nas '+m,'#DDF3E6','#0B5E38']:n?['Vale em '+n+' de '+m,'#FBEBC5','#6B4500']:['Não vale em nenhuma','#F9DEDC','#8C1D18']}

/* ---------- 4. gráficos: patrimônio (manter × trocar × CDI) e hexágono ---------- */
function chartSVG(R,o,W=760,H=330,small){
 const x0=72,y0=24,w=W-x0-110,hh=H-y0-58,t0=+R.t0,t1=+R.T1,N=90,cdi=cdiLineF(R,R.P||Pnow());
 const S=f=>Array.from({length:N+1},(_,k)=>{const t=t0+(t1-t0)*k/N,d=new Date(t);return [t,f(d)]});
 const hs=S(d=>R.hold(d)),ss=S(d=>R.swap(d)),cs=S(d=>cdi(+d));
 const all=[...hs,...ss,...cs].map(p=>p[1]).filter(Number.isFinite),lo=Math.min(...all)*0.97,hi=Math.max(...all)*1.02;
 const X=t=>x0+(t-t0)/(t1-t0)*w,Yv=v=>y0+hh-(v-lo)/(hi-lo)*hh,pts=L=>L.map(p=>X(p[0]).toFixed(1)+','+Yv(p[1]).toFixed(1)).join(' ');
 let s='<svg viewBox="0 0 '+W+' '+H+'" class="pf-svg" role="img" aria-label="Patrimônio líquido de IR: manter contra trocar">';
 for(let k=0;k<4;k++){const v=lo+(hi-lo)*k/3,y=Yv(v);s+='<line x1="'+x0+'" y1="'+y.toFixed(1)+'" x2="'+(x0+w)+'" y2="'+y.toFixed(1)+'" stroke="#F1EFEA"/><text x="'+(x0-8)+'" y="'+(y+4).toFixed(1)+'" font-size="11" fill="'+MU+'" text-anchor="end">R$ '+brn(v/1000)+' mil</text>'}
 s+='<polygon points="'+pts(ss)+' '+pts(hs.slice().reverse())+'" fill="#16A34A" fill-opacity=".10"/>';
 const mark=(t,lb,col,top)=>{if(!(t>t0&&t<t1))return '';const x=X(t);return '<line x1="'+x.toFixed(1)+'" y1="'+y0+'" x2="'+x.toFixed(1)+'" y2="'+(y0+hh)+'" stroke="'+col+'" stroke-dasharray="3 3"/><text x="'+x.toFixed(1)+'" y="'+(top?y0-8:y0+hh+30)+'" font-size="10.5" font-weight="700" fill="'+col+'" text-anchor="middle">'+h(lb)+'</text>'};
 s+=mark(+R.TP,'Vence o atual '+dt(R.TP),'#5C5A55');s+=mark(+R.T2,'Vence o novo '+dt(R.T2),'#8A5A00');
 {const c=passa(R);if(c)s+=mark(c.when,'Novo supera o atual','#8A5A00',true)}
 const L=liqDate(o);if(PF.start==='liq'&&L)s+=mark(+L,'Liquidação','#2D6CDF',true);
 s+='<polyline points="'+pts(cs)+'" fill="none" stroke="'+BL+'" stroke-width="1.6" stroke-dasharray="6 4"/><polyline points="'+pts(hs)+'" fill="none" stroke="#1F1F1F" stroke-width="2.4"/><polyline points="'+pts(ss)+'" fill="none" stroke="'+Y+'" stroke-width="2.8"/>';
 const eS=ss[N][1],eH=hs[N][1];let yS=Yv(eS)+4,yH=Yv(eH)+4;if(Math.abs(yS-yH)<13){if(yS<yH)yH=yS+13;else yS=yH+13}
 s+='<text x="'+(x0+w+6)+'" y="'+yS.toFixed(1)+'" font-size="11" font-weight="800" fill="#8A5A00">'+rs(eS)+'</text><text x="'+(x0+w+6)+'" y="'+yH.toFixed(1)+'" font-size="11" font-weight="800" fill="#1F1F1F">'+rs(eH)+'</text>';
 s+='<text x="'+x0+'" y="'+(y0+hh+16)+'" font-size="11" fill="'+MU+'">'+dt(R.t0)+'</text><text x="'+(x0+w)+'" y="'+(y0+hh+16)+'" font-size="11" fill="'+MU+'" text-anchor="end">'+dt(R.T1)+'</text>';
 return s+'</svg>'}
const AX=['Garantia','Rating','Líquido até o venc. atual','Líquido até o último venc.','Menos dependente de reinvestimento','Duration menor'],AXK=['g','r','f','l','s','d'];
function hexSVG(items,W=420,H=300,R=92){
 const cx=W/2,cy=H/2+4,pt=(i,r)=>[cx+Math.cos(-Math.PI/2+i*Math.PI/3)*R*r,cy+Math.sin(-Math.PI/2+i*Math.PI/3)*R*r];
 let s='<svg viewBox="0 0 '+W+' '+H+'" class="pf-svg" role="img" aria-label="Hexágono da troca: mais para fora é melhor">';
 [.25,.5,.75,1].forEach(r=>{s+='<polygon points="'+[0,1,2,3,4,5].map(i=>pt(i,r).map(v=>v.toFixed(1)).join(',')).join(' ')+'" fill="'+(r===1?'#FAFAF7':'none')+'" stroke="#E1E1DC"/>'});
 AX.forEach((a,i)=>{const [x,y]=pt(i,1),[lx,ly]=pt(i,1.2);s+='<line x1="'+cx+'" y1="'+cy+'" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="#E1E1DC"/>';
  const anc=Math.abs(lx-cx)<8?'middle':lx>cx?'start':'end',ws=a.split(' '),ln=[];let c='';ws.forEach(w=>{if((c+' '+w).trim().length>15){ln.push(c.trim());c=w}else c+=' '+w});ln.push(c.trim());
  s+='<text x="'+lx.toFixed(1)+'" y="'+(ly-(ln.length-1)*6+4).toFixed(1)+'" text-anchor="'+anc+'" font-size="10.5" font-weight="700" fill="#333">'+ln.map((l,j)=>'<tspan x="'+lx.toFixed(1)+'" dy="'+(j?12:0)+'">'+h(l)+'</tspan>').join('')+'</text>'});
 items.forEach(x=>{const ps=x.v.map((v,i)=>pt(i,v==null?0:v));
  s+='<polygon points="'+ps.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')+'" fill="'+x.c+'" fill-opacity="'+(x.dash?.04:.14)+'" stroke="'+x.c+'" stroke-width="'+(x.w||2.2)+'"'+(x.dash?' stroke-dasharray="5 4"':'')+'/>';
  ps.forEach((p,i)=>{s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3" fill="'+x.c+'"><title>'+h(x.nm+' · '+AX[i]+': '+(x.t?.[i]||''))+'</title></circle>'})});
 return s+'</svg>'}
function radarOf(it){try{const D=MXRD.radarData(it.a,[it.z],CMP.P),R=it.z.R;if(D&&R.liqL){const n=D.it[1],fx=(k,T)=>{const v=R.swap(T);n[k].v=v/D.sale-1;n[k].t=pc(n[k].v)+' · '+rs(v);const hi=Math.max(...D.it.map(x=>x[k].v),1e-9);D.it.forEach(x=>{x[k].n=Math.max(.08,Math.min(1,x[k].v/hi))})};fx('f',D.D1);fx('l',D.D2)}return D}catch(e){console.error(e);return null}}
function hexPair(it){const D=radarOf(it);if(!D)return {svg:'',lead:''};const m=D.it[0],n=D.it[1],vv=x=>AXK.map(k=>x[k].n),tt=x=>AXK.map(k=>x[k].t);
 const better=[],worse=[];AXK.forEach((k,i)=>{const a=m[k].n,b=n[k].n;if(a==null||b==null)return;if(b-a>.04)better.push(AX[i].toLowerCase());else if(a-b>.04)worse.push(AX[i].toLowerCase())});
 return {svg:hexSVG([{v:vv(m),t:tt(m),c:'#1F1F1F',dash:true,nm:'Manter'},{v:vv(n),t:tt(n),c:Y,w:2.6,nm:shortName(CMP.o.label)}]),
  lead:'Troca melhora em <b style="color:'+G+'">'+h(better.join(', ')||'nenhum eixo')+'</b>'+(worse.length?'; piora em <b style="color:'+RD+'">'+h(worse.join(', '))+'</b>':'')+'.',D}}

/* ---------- 5. casca ---------- */
const app=document.createElement('div');app.id='pfApp';document.body.appendChild(app);document.body.classList.add('pf');document.title='Plataforma de Renda Fixa';
const STEPS=['Entrada','Título novo','Comparação','Proposta'];
function topHTML(){const o=curOffer(),n=(model.positions||[]).length;
 return '<header class="pf-top"><div class="pf-in"><div class="pf-brand"><i>RF</i><b>Plataforma de Renda Fixa</b></div><nav class="pf-steps" aria-label="Passos">'+
  STEPS.map((s,i)=>{const k=i+1,dis=(k>=3&&(!o||!n))||(k===2&&!n);return '<button type="button" data-pfstep="'+k+'" class="'+(PF.step===k?'on':k<PF.step?'done':'')+'"'+(dis?' disabled':'')+'>'+(k<PF.step?'✓':k)+' '+s+'</button>'}).join('')+'</nav>'+
  '<div class="pf-chips"><button type="button" data-pfstep="1" class="pf-chip">Planilhas · '+h(baseLbl())+'</button><button type="button" data-pfstep="1" class="pf-chip">Cliente · '+h(model.clientName||'—')+'</button><button type="button" data-pfstep="1" class="pf-chip w">Projeção · '+h(SRC[PF.src])+'</button>'+
  '<button type="button" class="pf-mini" data-pftab="formulas">Fórmulas</button><button type="button" class="pf-mini" data-pftab="versoes">'+h(PF_VER)+'</button></div></div></header>'}
function baseLbl(){const L=allOffers();let best=null;for(const o of L){const d=o.baseApp||(o.importedAt||'').slice(0,10);if(d&&(!best||d>best))best=d}return best?dt(best):'sem planilhas'}
function render(){try{persist();if(PF.step>=2&&!(model.positions||[]).length)PF.step=1;if(PF.step>=3&&!curOffer())PF.step=2;
 const body=PF.step===1?pageEntrada():PF.step===2?pageTitulo():PF.step===3?pageCompara():pageProposta();
 app.innerHTML=topHTML()+'<main class="pf-main">'+body+'</main>';bind()}catch(e){console.error(e);app.innerHTML=topHTML()+'<main class="pf-main"><div class="pf-card">Algo deu errado ao montar a tela: '+h(e.message)+'</div></main>';bind()}}
function go(k){PF.step=k;render();window.scrollTo(0,0)}

/* ---------- 6. passo 1: entrada ---------- */
function pageEntrada(){
 const L=allOffers(),cats={};L.forEach(o=>{const c=o.pfo?'Oferta':o.category||'Outros';const d=o.baseApp||(o.importedAt||'').slice(0,10);cats[c]=cats[c]||{n:0,d:''};cats[c].n++;if(d>cats[c].d)cats[c].d=d});
 const S=(()=>{try{return clientStore()}catch(_){return {list:[]}}})(),cur=model.clientId;
 const yrs=srcYears(PF.src).slice(0,5);
 const c1='<section class="pf-card"><div class="pf-h2"><span class="n">1</span><h2>Planilhas do dia</h2></div><p class="pf-mut">A base do dia já vem carregada. Suba planilhas novas para trocar só a categoria delas.</p>'+
  Object.entries(cats).map(([c,x])=>'<div class="pf-row"><span><b class="ok">✓</b> '+h(c)+' · '+brn(x.n)+' títulos</span><b>'+(x.d?dt(x.d):'—')+'</b></div>').join('')+
  '<label class="pf-drop" id="pfDrop"><input type="file" id="pfFiles" multiple accept=".xlsx,.xls,.csv" hidden>Arraste as planilhas aqui ou <u>escolha os arquivos</u></label><button type="button" class="pf-link" id="pfImpFull">Importação completa e conferência</button></section>';
 const c2='<section class="pf-card"><div class="pf-h2"><span class="n">2</span><h2>Carteira do cliente</h2></div><p class="pf-mut">Escolha um cliente salvo ou cole a posição da plataforma.</p>'+
  '<div class="pf-cli">'+S.list.map(x=>{const p=x.data?.positions||[],v=p.reduce((s,a)=>s+(+a.sale||+a.curve||0),0);return '<button type="button" data-pfcli="'+h(x.id)+'" class="'+(x.id===cur?'on':'')+'"><span><b>'+h(x.name)+'</b><small>'+p.length+' posições · '+rs(v)+'</small></span>'+(x.id===cur?'<em>Escolhido</em>':'')+'</button>'}).join('')+'</div>'+
  '<div class="pf-btns"><button type="button" class="pf-bo" id="pfCliNew">+ Novo cliente</button><button type="button" class="pf-bo" id="pfCliPaste">Colar ou revisar posição</button></div>'+
  pendHTML()+'</section>';
 const c3='<section class="pf-card"><div class="pf-h2"><span class="n">3</span><h2>Projeções e premissas</h2></div><p class="pf-mut">De onde vêm o CDI e o IPCA do futuro. Vale para todas as telas.</p>'+
  '<div class="pf-seg" role="group" aria-label="Fonte das projeções">'+Object.entries(SRC).map(([k,t])=>'<button type="button" data-pfsrc="'+k+'" aria-pressed="'+(PF.src===k)+'">'+t+'</button>').join('')+'</div>'+
  '<p class="pf-mut sm">'+h(srcLabel(PF.src))+(PF.src==='anbima'?'. CDI e IPCA implícitos na curva de juros do dia (taxas a termo de cada ano).':PF.src==='focus'?'. Mediana dos economistas; depois do último ano repete o último.':'. Você define ano a ano.')+'</p>'+
  '<table class="pf-t"><thead><tr><th scope="col">Ano</th><th scope="col" class="r">CDI</th><th scope="col" class="r">IPCA</th></tr></thead><tbody>'+
  (PF.src==='minhas'?minhasYears().slice(0,9).map((r,i)=>'<tr><th scope="row">'+r.y+'</th><td class="r"><input class="pf-num" data-pfmy="cdi" data-i="'+i+'" value="'+brn(r.cdi,2)+'" aria-label="CDI '+r.y+'"></td><td class="r"><input class="pf-num" data-pfmy="ipca" data-i="'+i+'" value="'+brn(r.ipca,2)+'" aria-label="IPCA '+r.y+'"></td></tr>').join('')
   :yrs.map(r=>'<tr><th scope="row">'+r.y+'</th><td class="r">'+brn(r.cdi,2)+'%</td><td class="r">'+brn(r.ipca,2)+'%</td></tr>').join(''))+'</tbody></table>'+
  '<div class="pf-row2"><span>Dinheiro que vence antes é reaplicado a</span><b>'+h(cdiPct(Pnow()))+'</b></div><button type="button" class="pf-link" id="pfPrem">Mais premissas (data-base, IR, reinvestimento)</button></section>';
 return '<div class="pf-h1"><h1>Antes de começar, confira três coisas</h1><p>Tudo fica salvo neste computador. Na próxima vez, a plataforma abre direto no passo 2.</p></div><div class="pf-g3">'+c1+c2+c3+'</div>'+
  '<div class="pf-end"><button type="button" class="pf-bp" data-pfstep="2"'+((model.positions||[]).length?'':' disabled')+'>Continuar: escolher o título novo →</button></div>'}
function pendHTML(){const P=model.positions||[];if(!P.length)return '<div class="pf-warn">Este cliente ainda não tem posições. Use "Colar ou revisar posição".</div>';
 const bad=P.filter(a=>!(+a.sale>0));return bad.length?'<div class="pf-warn"><b>Conferir:</b> '+bad.length+' posição(ões) sem valor de venda ('+h(bad.slice(0,3).map(posName).join(', '))+'). Elas aparecem na comparação sem conta.</div>':'<div class="pf-okbox">'+P.length+' posições prontas para comparar.</div>'}

/* ---------- 7. passo 2: título novo ---------- */
function pageTitulo(){
 const tabs='<div class="pf-seg big" role="group" aria-label="De onde vem o título"><button type="button" data-pftabt="ofertas" aria-pressed="'+(PF.tab==='ofertas')+'">Ofertas</button><button type="button" data-pftabt="base" aria-pressed="'+(PF.tab==='base')+'">Planilhas do dia</button></div>';
 const o=curOffer();
 const start=o?'<section class="pf-card pf-flex"><b>O título novo começa</b><div class="pf-seg" role="group" aria-label="Início do título novo"><button type="button" data-pfstart="hoje" aria-pressed="'+(PF.start!=='liq')+'">Hoje · '+dt(today())+'</button><button type="button" data-pfstart="liq" aria-pressed="'+(PF.start==='liq')+'"'+(liqDate(o)?'':' disabled title="Informe a data de liquidação na oferta"')+'>Na liquidação'+(liqDate(o)?' · '+dt(liqDate(o)):'')+'</button></div><span class="pf-mut" style="flex:1 1 300px">'+(liqDate(o)?'A troca acontece na liquidação. Até lá, o título atual segue rendendo a taxa dele sobre o valor de venda de hoje.':'Títulos das planilhas começam hoje.')+'</span><span>Escolhido: <b>'+h(shortName(o.label))+'</b></span><button type="button" class="pf-bp" data-pfstep="3">Comparar com a carteira →</button></section>':'';
 return '<div class="pf-h1 pf-flex"><div style="flex:1"><h1>Qual título novo você quer comparar com a carteira de '+h(model.clientName||'')+'?</h1><p>Escolha um título só. A próxima tela compara ele com cada posição da carteira.</p></div>'+tabs+'</div>'+start+(PF.tab==='ofertas'?ofertasHTML():baseHTML())}
function quick(o){const P=Pnow(),ini=PF.offer===o.uid?PF.start:'liq';let n=0,m=0,best=-Infinity;(model.positions||[]).forEach(a=>{try{const z=calc(posOf(a),o,P,ini);if(z.R.ok){m++;if(vale(z.R))n++;best=Math.max(best,z.R.diff)}}catch(_){}});return {n,m,best}}
function ofertasHTML(){const L=ofertas();
 const cards=L.map(x=>{const o=ofObj(x),q=quick(o),sel=PF.offer===o.uid;return '<div class="pf-oc'+(sel?' on':'')+'"><div class="pf-flex sp"><small>'+h(x.tipo)+' · '+(x.isento?'ISENTO':'COM IR')+'</small><small>'+(x.liq?'Liquida '+dt(x.liq):'')+'</small></div><b class="nm">'+h(x.nome)+'</b><b class="tx">'+h(rateTxt(o.rate))+'</b><span class="pf-mut sm">Vence '+dt(x.venc)+(x.rating?' · '+h(x.rating):'')+' · '+(fgcCovered(o)?'com FGC':'sem FGC')+'</span>'+
  '<div class="pf-res">'+(q.m?'<b style="color:'+G+'">'+q.n+' de '+q.m+' posições</b> valem a troca · melhor <b>'+srs(q.best)+'</b>':'Sem posições calculáveis')+'</div><div class="pf-flex"><button type="button" class="pf-bp sm" data-pfpick="'+h(o.uid)+'">'+(sel?'Escolhida ✓':'Escolher')+'</button><button type="button" class="pf-link" data-pfofdel="'+h(x.id)+'">Apagar</button></div></div>'}).join('');
 const form='<form class="pf-card pf-of" id="pfOfForm"><h2 class="pf-h3">Cadastrar oferta</h2><div class="pf-fg">'+
  '<label>Nome<input name="nome" required placeholder="DEB RUMO - OUT/2033"></label><label>Tipo<select name="tipo">'+['DEB','CRA','CRI','CDB','LCA','LCI','LCD','LF','NTN-B','LTN','LFT'].map(t=>'<option>'+t+'</option>').join('')+'</select></label>'+
  '<label>Indexador<select name="idx"><option value="ipca">IPCA + taxa</option><option value="cdi">% do CDI</option><option value="cdimais">CDI + taxa</option><option value="pre">Prefixado</option></select></label><label>Taxa (%)<input name="taxa" required inputmode="decimal" placeholder="8,12"></label>'+
  '<label>Vencimento<input name="venc" type="date" required></label><label>Liquidação<input name="liq" type="date"></label><label>Rating<input name="rating" placeholder="AAA"></label><label class="ck"><input type="checkbox" name="isento" checked> Isento de IR (confira em debênture)</label></div>'+
  '<p class="pf-mut sm">Juros considerados no vencimento. Para cupons, use o título das planilhas do dia ou ajuste o fluxo no modo completo da Mesa.</p><button class="pf-bp sm" type="submit">Salvar e escolher</button></form>';
 return '<div class="pf-g3">'+cards+(L.length?'':'<div class="pf-card pf-mut">Nenhuma oferta cadastrada ainda. Cadastre ao lado ou escolha um título das planilhas do dia.</div>')+form+'</div>'}
function baseRows(){const q=norm(PF.q||''),t=today(),de=PF.fDe?dateISO(PF.fDe):null,ate=PF.fAte?dateISO(PF.fAte):null;
 return allOffers().filter(o=>{const m=dateISO(o.maturity);if(!(m>t))return false;if(q&&!norm([o.label,o.code,o.emissor,o.instrument].join(' ')).includes(q))return false;
  if(PF.fIdx&&idxOf(oRate(o))!==PF.fIdx)return false;if(PF.fIse&&!o.exempt)return false;if(de&&m<de)return false;if(ate&&m>ate)return false;return true})}
function baseHTML(){const L=baseRows(),show=L.slice(0,150);
 return '<section class="pf-card"><div class="pf-flex"><label class="pf-srch"><span class="vh">Buscar título</span><input id="pfQ" type="search" value="'+h(PF.q)+'" placeholder="Buscar por nome, emissor ou código (ex.: RUMO, CRA, NTN-B 2035)"></label>'+
  '<label class="pf-sel">Indexador <select id="pfFi"><option value="">Todos</option>'+['IPCA','CDI','Pré'].map(x=>'<option'+(PF.fIdx===x?' selected':'')+'>'+x+'</option>').join('')+'</select></label>'+
  '<label class="pf-sel"><input type="checkbox" id="pfFise"'+(PF.fIse?' checked':'')+'> Só isentos</label><label class="pf-sel">Vence de <input type="date" id="pfFde" value="'+h(PF.fDe)+'"></label><label class="pf-sel">até <input type="date" id="pfFate" value="'+h(PF.fAte)+'"></label></div>'+
  '<p class="pf-mut sm">'+brn(L.length)+' títulos'+(L.length>show.length?' · mostrando os 150 primeiros: refine a busca':'')+'. Clique para escolher.</p>'+
  '<div class="pf-tw"><table class="pf-t pf-tb"><thead><tr><th scope="col" style="width:34%">Título</th><th scope="col" style="width:15%">Taxa '+(bandMax()?'máxima':'mínima')+'</th><th scope="col" style="width:11%">Vence</th><th scope="col" style="width:10%">Imposto</th><th scope="col" style="width:12%">Rating · risco</th><th scope="col" style="width:12%">Origem</th><th scope="col" style="width:6%"><span class="vh">Escolher</span></th></tr></thead><tbody>'+
  show.map(o=>'<tr class="'+(PF.offer===o.uid?'on':'')+'"><th scope="row">'+h(shortName(o.label))+'</th><td>'+h(rateTxt(oRate(o)))+'</td><td>'+dt(o.maturity)+'</td><td>'+(o.exempt?'Isento':'Com IR')+'</td><td>'+h((o.rating||'—')+(o.risk?' · '+o.risk:''))+'</td><td>'+h(o.category||'')+'</td><td><button type="button" class="pf-bp sm" data-pfpick="'+h(o.uid)+'">'+(PF.offer===o.uid?'✓':'Escolher')+'</button></td></tr>').join('')+'</tbody></table></div></section>'}

/* ---------- 8. passo 3: comparação ---------- */
function headOffer(o){const r=oRate(o),gu=grossUp(o);
 return '<section class="pf-card pf-off"><div class="pf-flex sp"><small class="pf-k">TÍTULO NOVO · '+(o.pfo?'OFERTA':'PLANILHAS DO DIA')+'</small><button type="button" class="pf-bo sm" data-pfstep="2">Trocar de título</button></div><h1>'+h(shortName(o.label))+'</h1>'+
  '<div class="pf-kv"><div><small>Taxa</small><b>'+h(rateTxt(r))+'</b></div><div><small>Vence</small><b>'+dt(o.maturity)+'</b></div><div><small>Imposto</small><b style="color:'+(o.exempt?G:'inherit')+'">'+(o.exempt?'Isento':'Com IR')+'</b></div><div><small>Rating'+(o.risk?' · risco':'')+'</small><b>'+h((o.rating||'—')+(o.risk?' · '+o.risk:''))+'</b></div>'+(gu?'<div><small>Equivalente com IR (no venc.)</small><b>'+h(gu)+'</b></div>':'')+'</div>'+
  (liqDate(o)?'<div class="pf-flex"><b>Começa</b><div class="pf-seg"><button type="button" data-pfstart="hoje" aria-pressed="'+(PF.start!=='liq')+'">Hoje</button><button type="button" data-pfstart="liq" aria-pressed="'+(PF.start==='liq')+'">Na liquidação · '+dt(liqDate(o))+'</button></div></div>':'')+'</section>'}
function pageCompara(){const C=cmpAll(),o=C.o;
 const ok=C.ok,best=ok[0],nv=ok.filter(x=>vale(x.z.R)).length,nbad=C.list.length-ok.length;
 const side='<section class="pf-card pf-dark"><div class="pf-flex sp"><small class="pf-k y">CARTEIRA DO CLIENTE</small><button type="button" class="pf-chip" data-pfstep="1">'+h(model.clientName||'')+' ▾</button></div>'+
  (best&&!nv?'<div class="big">Nenhuma posição ganha mais de 1% com este título. A mais próxima é <span class="y">'+h(best.nome)+'</span>: '+srs(best.dif)+' até '+dt(best.T1)+'.</div>':best?'<div class="big">A melhor posição para sair é <span class="y">'+h(best.nome)+'</span>: <span class="g">'+srs(best.dif)+'</span> até '+dt(best.T1)+'.</div>':'<div class="big">Nenhuma posição calculável.</div>')+
  '<div class="pf-g3s"><div><b>'+C.list.length+'</b><small>posições</small></div><div><b class="g">'+nv+'</b><small>valem a troca</small></div><div><b>'+nbad+'</b><small>sem conta</small></div></div><small class="pf-mut2">Líquido de IR. Projeção: '+h(srcLabel(PF.src))+'.</small></section>';
 const views='<div class="pf-flex sp"><div class="pf-seg big" role="group" aria-label="Visão"><button type="button" data-pfview="cart" aria-pressed="'+(PF.view!=='arv')+'">Carteira de '+h(model.clientName||'')+'</button><button type="button" data-pfview="arv" aria-pressed="'+(PF.view==='arv')+'">Árvore · todos os clientes</button></div></div>';
 if(PF.view==='arv')return '<div class="pf-g2">'+headOffer(o)+side+'</div>'+views+arvHTML();
 const chips='<div class="pf-jump"><span class="pf-mut sm">Ir para</span>'+ok.map((x,k)=>'<a href="#pfp'+x.i+'"><b>'+(k+1)+' · '+h(x.nome)+'</b><span style="color:'+(x.dif>0?G:RD)+'">'+srs(x.dif)+'</span><small>'+spc(x.difp)+' · '+verdict(x)[0]+'</small></a>').join('')+'<a href="#pfAll" class="dk">Todos juntos ↓</a></div>';
 const blocks=ok.map((x,k)=>bloco(x,k+1)).join('')+C.list.filter(x=>!x.ok).map(x=>'<section class="pf-card pf-flex" id="pfp'+x.i+'"><b>'+h(x.nome)+'</b><span class="pf-tag" style="background:#ECEAE4">Sem conta</span><span class="pf-mut">'+h(x.z?.R?.reason||'Confira a posição (valor de venda, vencimento ou carência).')+'</span></section>').join('');
 return '<div class="pf-g2">'+headOffer(o)+side+'</div>'+views+chips+blocks+todosHTML()}
function kv(l,v,i,c){return '<div class="pf-kvr"><span>'+l+(i?'<small>'+i+'</small>':'')+'</span><b'+(c?' style="color:'+c+'"':'')+'>'+v+'</b></div>'}
function bloco(x,n){const R=x.z.R,E=x.E,o=CMP.o,v=verdict(x),hx=hexPair(x),o3=other3(x),s3=sel3(o3),cr=passa(R);
 const r=x.a.rateBuy||x.a.rateSell;
 return '<section class="pf-card pf-blk" id="pfp'+x.i+'"><div class="pf-flex"><span class="pf-n">'+n+'</span><h2>'+h(x.nome)+' <span class="pf-mut">→</span> '+h(shortName(o.label))+'</h2><span class="pf-tag" style="background:'+v[1]+';color:'+v[2]+'">'+v[0]+'</span><span style="flex:1"></span><span class="pf-mut">'+h(rateTxt(r))+' · '+(x.a.exempt?'Isento':'Tributado')+' · vence '+dt(x.a.maturity)+(x.a.rating?' · '+h(x.a.rating):'')+'</span></div>'+
  '<div class="pf-g4b">'+
  '<div class="pf-box"><small class="pf-k">'+(E.liq?'QUANTO CUSTA SAIR EM '+dt(E.liq):'QUANTO CUSTA SAIR HOJE')+'</small>'+kv('Valor na curva hoje (bruto)',rs(E.curve))+(E.venceu?kv('Vence antes da liquidação','em '+dt(x.a.maturity),'recebe o contratado, sem deságio'):kv('Venda hoje (bruto)',rs(E.sale))+kv(E.des>=0?'Deságio':'Ágio',(E.des>0.5?'− ':'')+rs(Math.abs(E.des)),E.curve>0?brn(Math.abs(E.desPct),2)+'% '+(E.des>=0?'de perda por vender antes':'de ganho'):'',E.des>0.5?RD:null))+(E.liq?kv('Rendimento até a liquidação',(E.rend<0?'− ':'+ ')+rs(Math.abs(E.rend)),E.venceu?'do título e, depois do vencimento, do reinvestimento':'o título atual segue rendendo '+h(rateTxt(r))):'')+kv('IR'+(E.iof>0?' e IOF':'')+' na venda',E.ir+E.iof>0?'− '+rs(E.ir+E.iof):'R$ 0')+'<div class="pf-kvr t"><span>Líquido para o novo</span><b>'+rs(E.net)+'</b></div></div>'+
  '<div class="pf-box"><small class="pf-k">COMPARAÇÃO EM '+dt(R.T1)+'</small>'+kv('Manter e reaplicar',rs(R.holdAtEval))+kv('Trocar pelo novo',rs(R.swapAtEval))+kv('100% do CDI sobre a troca',rs(cdiLineF(R,CMP.P)(+R.T1)))+kv('Diferença a valor presente',srs(R.pvDiff))+
   '<div class="pf-kvr t"><span>Diferença<small>'+spc(x.difp)+' sobre o líquido · '+(cr?'novo supera em '+dt(new Date(cr.when)):R.diff>0?'novo supera desde o início':'novo não supera até essa data')+'</small></span><b style="color:'+(R.diff>0?G:RD)+';font-size:17px">'+srs(R.diff)+'</b></div></div>'+
  '<div class="pf-box"><div class="pf-flex sp"><small class="pf-k">OUTRAS PROJEÇÕES</small><span class="pf-tag" style="background:'+s3[1]+';color:'+s3[2]+'">'+s3[0]+'</span></div><div class="pf-g3m">'+o3.map(q=>'<div><small>'+SRC[q.s]+'</small>'+(q.dup?'<span class="pf-mut sm">não editada</span>':'<b style="color:'+(q.v>0?G:RD)+'">'+srs(q.v)+'</b>')+'</div>').join('')+'</div></div>'+
  '<div class="pf-act"><button type="button" class="pf-bp" data-pfprop="'+x.i+'">Gerar proposta</button><p class="pf-mut sm">Abre a proposta de 1 página desta troca, sem ROA, pronta para imprimir ou salvar em PDF.</p></div></div>'+
  '<div class="pf-g12"><div class="c7"><div class="pf-flex sp"><b>Patrimônio líquido de IR</b><button type="button" class="pf-bo sm" data-pffull="pfc'+x.i+'">Tela cheia</button></div><div id="pfc'+x.i+'" class="pf-fs">'+chartSVG(R,o)+'</div>'+
  '<div class="pf-leg"><span>━ Manter '+h(x.nome)+'</span><span style="color:#8A5A00">━ '+h(shortName(o.label))+'</span><span style="color:'+BL+'">┅ 100% do CDI sobre a troca</span><span style="color:#0B5E38">▇ vantagem da troca</span></div></div>'+
  '<div class="c5"><b>Hexágono · mais para fora = melhor</b>'+hx.svg+'<div class="pf-leg"><span>┅ Manter</span><span style="color:#8A5A00">━ '+h(shortName(o.label))+'</span></div><p class="pf-sm">'+hx.lead+'</p></div></div></section>'}

/* antes e depois + todos juntos */
function setorOf(x,isPos){const cc=creditClass(isPos?{label:x.name,instrument:x.instrument,source:''}:x);if(cc==='gov')return 'Soberano';if(cc==='fgc')return 'Bancário';let b=null;try{b=isPos?issuerBase(x,null):issuerBase(null,x)}catch(_){}return (b&&b[2])||'Crédito privado'}
function emOf(x,isPos){let b=null;try{b=isPos?issuerBase(x,null):issuerBase(null,x)}catch(_){}if(b&&b[0])return b[0];const n=String(isPos?x.name:x.label||'');if(/TESOURO|NTN|LTN|LFT/i.test(n))return 'Tesouro Nacional';return n.split(' -')[0].replace(/^(CDB|LCA|LCI|LCD|LF|DEB|CRA|CRI|RDB|LC)\s+/i,'').replace(/\s+\d{4}$/,'').trim()||'—'}
function cartRows(swapIdx){const C=CMP,o=C.o,rows=[];let mv=0;
 C.list.forEach(it=>{const a=it.a0,val=+a.sale||+a.curve||0;if(swapIdx.includes(it.i)&&it.ok){mv+=it.E.net;return}
  rows.push({v:val,em:emOf(a,true),se:setorOf(a,true),ix:idxOf(a.rateBuy||a.rateSell),pz:Math.max(0,yrs(today(),dateISO(a.maturity))),ise:!!a.exempt,fgc:fgcCovered(a)})});
 if(mv>0)rows.push({v:mv,em:emOf(o,false),se:setorOf(o,false),ix:idxOf(oRate(o)),pz:yrs(today(),dateISO(o.maturity)),ise:!!o.exempt,fgc:fgcCovered(o)});return rows}
function aggr(rows,k){const t=rows.reduce((s,r)=>s+r.v,0),d={};rows.forEach(r=>d[r[k]]=(d[r[k]]||0)+r.v);return {t,it:Object.entries(d).sort((a,b)=>b[1]-a[1])}}
const BC={CDI:'#2E7DD7',IPCA:'#E0A800','Pré':'#C2410C','Bancário':'#2E7DD7','Soberano':'#7C3AED','Crédito privado':'#9A978F'};const BCX=['#16A34A','#DB2777','#0891B2','#65A30D','#EA580C'];
function barH(rows,k){const A=aggr(rows,k);if(!A.t)return '';let j=0;const col=n=>BC[n]||BCX[(j++)%BCX.length],cs=A.it.map(([n])=>col(n));
 return '<div class="pf-bar">'+A.it.map(([n,v],i)=>'<i style="width:'+(v/A.t*100).toFixed(1)+'%;background:'+cs[i]+'"></i>').join('')+'</div><div class="pf-bl">'+A.it.map(([n,v],i)=>'<span><b style="color:'+cs[i]+'">■</b> '+h(n)+' '+pc(v/A.t,0)+'</span>').join('')+'</div>'}
function ind(rows){const t=rows.reduce((s,r)=>s+r.v,0)||1,E=aggr(rows,'em').it[0]||['—',0],by={};rows.filter(r=>r.fgc).forEach(r=>by[r.em]=(by[r.em]||0)+r.v);
 return {em:E[0],emp:E[1]/t,fgc:Object.values(by).reduce((s,v)=>s+Math.min(v,250000),0),pz:rows.reduce((s,r)=>s+r.v*r.pz,0)/t,ise:rows.filter(r=>r.ise).reduce((s,r)=>s+r.v,0)/t}}
function antesHTML(){const C=CMP;let sw=PF.troc.filter(i=>C.ok.some(x=>x.i===i));if(!PF.trocSet){sw=C.ok[0]&&C.ok[0].dif>0?[C.ok[0].i]:[];}
 const A0=cartRows([]),A1=cartRows(sw),I0=ind(A0),I1=ind(A1),o=C.o;
 const warn=[];if(I1.emp>0.3)warn.push(h(I1.em)+' passa a ser '+pc(I1.emp,0)+' da carteira');if(I1.fgc<I0.fgc-1)warn.push('a parte coberta pelo FGC cai de '+rs(I0.fgc)+' para '+rs(I1.fgc));
 return '<section class="pf-card"><div class="pf-flex sp"><div><h2 class="pf-h3">Carteira antes e depois da troca</h2><p class="pf-mut sm">Marque as posições que sairiam para entrar em '+h(shortName(o.label))+'.</p></div><div class="pf-flex">'+
  C.ok.map(x=>'<button type="button" class="pf-tg" data-pftroc="'+x.i+'" aria-pressed="'+sw.includes(x.i)+'">'+(sw.includes(x.i)?'☑':'☐')+' '+h(x.nome)+'</button>').join('')+'</div></div>'+
  '<div class="pf-g12"><div class="c7 pf-g2b"><div><b class="sm">Indexador · antes</b>'+barH(A0,'ix')+'</div><div><b class="sm">Indexador · depois</b>'+barH(A1,'ix')+'</div><div><b class="sm">Setor · antes</b>'+barH(A0,'se')+'</div><div><b class="sm">Setor · depois</b>'+barH(A1,'se')+'</div></div>'+
  '<div class="c5"><table class="pf-t"><thead><tr><th scope="col" style="width:40%">Indicador</th><th scope="col" class="r" style="width:30%">Antes</th><th scope="col" class="r" style="width:30%">Depois</th></tr></thead><tbody>'+
  '<tr><th scope="row">Maior emissor</th><td class="r">'+h(I0.em)+' · '+pc(I0.emp,0)+'</td><td class="r b"'+(I1.emp>0.3?' style="color:'+RD+'"':'')+'>'+h(I1.em)+' · '+pc(I1.emp,0)+'</td></tr>'+
  '<tr><th scope="row">Coberto pelo FGC</th><td class="r">'+rs(I0.fgc)+'</td><td class="r b"'+(I1.fgc<I0.fgc-1?' style="color:'+RD+'"':'')+'>'+rs(I1.fgc)+'</td></tr>'+
  '<tr><th scope="row">Prazo médio</th><td class="r">'+brn(I0.pz,1)+' anos</td><td class="r b">'+brn(I1.pz,1)+' anos</td></tr>'+
  '<tr><th scope="row">Isento de IR</th><td class="r">'+pc(I0.ise,0)+'</td><td class="r b">'+pc(I1.ise,0)+'</td></tr></tbody></table>'+
  (warn.length?'<div class="pf-warn"><b>Atenção:</b> '+warn.join(' e ')+'.</div>':'')+'</div></div></section>'}
function chartAll(){const C=CMP,ok=C.ok;if(!ok.length)return '';const W=1000,H=360,x0=60,y0=20,w=W-x0-270,hh=H-60,t0=Math.min(...ok.map(x=>+x.z.R.t0)),t1=Math.max(...ok.map(x=>+x.z.R.T1)),N=80;
 const ser=ok.map(x=>{const R=x.z.R,b=R.hold(R.t0)||1,end=+R.T1;return {x,c:x.col,nm:x.nome,p:Array.from({length:N+1},(_,k)=>{const t=t0+(Math.min(t1,end)-t0)*k/N;return [t,R.hold(new Date(t))/b-1]}),mt:+R.TP,mv:R.hold(R.TP)/b-1}});
 const R0=ok[0].z.R,nb=R0.swap(R0.t0),np=Array.from({length:N+1},(_,k)=>{const t=t0+(Math.min(t1,+R0.T1)-t0)*k/N;return [t,R0.swap(new Date(t))/nb-1]});
 const cf=cdiLineF(R0,C.P),cp=Array.from({length:N+1},(_,k)=>{const t=t0+(Math.min(t1,+R0.T1)-t0)*k/N;return [t,cf(t)/nb-1]});
 const vals=[...ser.flatMap(s=>s.p.map(p=>p[1])),...np.map(p=>p[1]),...cp.map(p=>p[1])].filter(Number.isFinite),hi=Math.max(...vals)*1.05,lo=Math.min(0,...vals);
 const X=t=>x0+(t-t0)/(t1-t0)*w,Yv=v=>y0+hh-(v-lo)/(hi-lo)*hh,pts=L=>L.map(p=>X(p[0]).toFixed(1)+','+Yv(p[1]).toFixed(1)).join(' ');
 let s='<svg viewBox="0 0 '+W+' '+H+'" class="pf-svg" role="img" aria-label="Retorno acumulado líquido de cada posição e do título novo">';
 for(let k=0;k<5;k++){const v=lo+(hi-lo)*k/4,y=Yv(v);s+='<line x1="'+x0+'" y1="'+y.toFixed(1)+'" x2="'+(x0+w)+'" y2="'+y.toFixed(1)+'" stroke="#F1EFEA"/><text x="'+(x0-8)+'" y="'+(y+4).toFixed(1)+'" font-size="11" fill="'+MU+'" text-anchor="end">'+brn(v*100)+'%</text>'}
 const y0y=new Date(t0).getFullYear(),y1y=new Date(t1).getFullYear(),stp=Math.max(1,Math.ceil((y1y-y0y)/9));for(let y=y0y+1;y<=y1y;y+=stp){const t=+new Date(y,0,1);s+='<text x="'+X(t).toFixed(1)+'" y="'+(y0+hh+18)+'" font-size="11" fill="'+MU+'" text-anchor="middle">'+y+'</text>'}
 const lab=[];s+='<polyline points="'+pts(cp)+'" fill="none" stroke="'+BL+'" stroke-width="1.6" stroke-dasharray="6 4"/>';lab.push([cp[N][1],'100% do CDI',BL]);
 ser.forEach(q=>{s+='<polyline points="'+pts(q.p)+'" fill="none" stroke="'+q.c+'" stroke-width="2"/>';if(q.mt>t0&&q.mt<t1)s+='<circle cx="'+X(q.mt).toFixed(1)+'" cy="'+Yv(q.mv).toFixed(1)+'" r="4" fill="#fff" stroke="'+q.c+'" stroke-width="2"/>';lab.push([q.p[N][1],q.nm,q.c])});
 s+='<polyline points="'+pts(np)+'" fill="none" stroke="'+Y+'" stroke-width="3.4"/>';lab.push([np[N][1],shortName(C.o.label)+' (novo)','#8A5A00']);
 lab.sort((a,b)=>b[0]-a[0]);let last=-99;lab.forEach(([v,n,c])=>{const y=Math.max(Yv(v)+4,last+14);last=y;s+='<text x="'+(x0+w+8)+'" y="'+y.toFixed(1)+'" font-size="11" font-weight="800" fill="'+c+'">'+h(n.length>30?n.slice(0,29)+'…':n)+' · '+brn(v*100)+'%</text>'});
 return s+'</svg>'}
function hexAll(){const C=CMP,ok=C.ok,Ds=ok.map(x=>({x,D:radarOf(x)})).filter(q=>q.D);if(!Ds.length)return '';
 const raw=Ds.map(q=>q.D.it[0]),nw=Ds[0].D.it[1],all=[...raw,nw],mf=Math.max(...all.map(x=>x.f.v).filter(Number.isFinite),1e-9),ml=Math.max(...all.map(x=>x.l.v).filter(Number.isFinite),1e-9);
 const nz=x=>[x.g.v/3,x.r.v==null?null:Math.max(.08,x.r.v/20),Math.max(.08,Math.min(1,x.f.v/mf)),Math.max(.08,Math.min(1,x.l.v/ml)),Math.max(.08,Math.min(1,1-x.s.v)),Math.max(.08,Math.min(1,1-x.d.v/12))];
 return hexSVG(Ds.map((q,i)=>({v:nz(raw[i]),c:q.x.col,dash:true,w:1.8,nm:q.x.nome,t:AXK.map(k=>raw[i][k].t)})).concat([{v:nz(nw),c:Y,w:3,nm:shortName(C.o.label),t:AXK.map(k=>nw[k].t)}]),440,330,104)}
function todosHTML(){const C=CMP,o=C.o;
 const rows=C.list.map(x=>{if(!x.ok)return '<tr><th scope="row"><i class="dot" style="background:#C9C5BB"></i>'+h(x.nome)+'</th><td>'+h(rateTxt(x.a.rateBuy||x.a.rateSell))+'<small>'+dt(x.a.maturity)+'</small></td><td>'+rs(+x.a0.curve)+'</td>'+'<td>—</td>'.repeat(8)+'<td class="l"><span class="pf-tag" style="background:#ECEAE4">Sem conta</span></td></tr>';
  const R=x.z.R,E=x.E,v=verdict(x),s3=sel3(other3(x));return '<tr><th scope="row"><i class="dot" style="background:'+x.col+'"></i>'+h(x.nome)+'</th><td>'+h(rateTxt(x.a.rateBuy||x.a.rateSell))+'<small>'+dt(x.a.maturity)+'</small></td><td>'+rs(E.curve)+'</td><td>'+rs(E.sale)+'</td><td'+(E.des>0.5?' style="color:'+RD+'"':'')+'>'+(E.des>0.5?'− ':'')+rs(Math.abs(E.des))+'</td><td>'+(E.ir+E.iof>0?'− '+rs(E.ir+E.iof):'R$ 0')+'</td><td class="b">'+rs(E.net)+(E.liq?'<small>em '+dt(E.liq)+'</small>':'')+'</td><td>'+dt(R.T1)+'</td><td>'+rs(R.holdAtEval)+'</td><td>'+rs(R.swapAtEval)+'</td><td class="b" style="color:'+(R.diff>0?G:RD)+'">'+srs(R.diff)+'<small>'+spc(x.difp)+'</small></td><td class="l"><span class="pf-tag" style="background:'+v[1]+';color:'+v[2]+'">'+v[0]+'</span><small style="color:'+s3[2]+'">'+s3[0]+'</small></td></tr>'}).join('');
 return '<section id="pfAll" class="pf-sec"><h2 class="pf-h2b">Todos juntos · carteira atual × '+h(shortName(o.label))+'</h2>'+antesHTML()+
  '<div class="pf-g12"><section class="pf-card c8"><b>Retorno acumulado líquido de cada título</b><p class="pf-mut sm">Cada posição mantida até o vencimento (●) e depois reaplicada pela premissa. Em %, para comparar valores diferentes.</p><div id="pfcAll" class="pf-fs">'+chartAll()+'</div><button type="button" class="pf-bo sm" data-pffull="pfcAll">Tela cheia</button></section>'+
  '<section class="pf-card c4"><b>Hexágono · todos os atuais + o novo</b>'+hexAll()+'<div class="pf-leg">'+C.ok.map(x=>'<span style="color:'+x.col+'">┅ '+h(x.nome)+'</span>').join('')+'<span style="color:#8A5A00">━ '+h(shortName(o.label))+'</span></div></section></div>'+
  '<section class="pf-card pf-tw"><b>Números fundamentais de todas as posições</b><table class="pf-t pf-tall"><thead><tr><th scope="col">Posição</th><th scope="col">Taxa · vence</th><th scope="col">Na curva</th><th scope="col">Venda hoje</th><th scope="col">Deságio</th><th scope="col">IR venda</th><th scope="col">Líquido p/ novo</th><th scope="col">Compara em</th><th scope="col">Manter</th><th scope="col">Trocar</th><th scope="col">Diferença</th><th scope="col" class="l">Veredito · projeções</th></tr></thead><tbody>'+rows+'</tbody></table></section></section>'}

/* ---------- 9. árvore: clientes → posições → títulos novos ---------- */
function arvHTML(){const A=PF.arv;
 const ctl='<section class="pf-card pf-flex"><b>Mostrar</b><div class="pf-seg"><button type="button" data-pfarvm="top" aria-pressed="'+(PF.arvM!=='so')+'">Título novo + 2 melhores da base</button><button type="button" data-pfarvm="so" aria-pressed="'+(PF.arvM==='so')+'">Só o título novo</button></div><span class="pf-mut sm" style="flex:1">% = ganho sobre o líquido de saída, líquido de IR. Os 2 melhores vêm das planilhas, vencem até a data do título novo (para comparar no mesmo horizonte) e respeitam os filtros de risco das premissas.</span>'+(A&&!PF.busy?'<button type="button" class="pf-bo sm" id="pfArvGo">Recalcular</button>':'')+'</section>';
 if(!A||PF.busy)return ctl+'<section class="pf-card"><p id="pfArvMsg">'+(PF.busy?h(PF.busyMsg||'Calculando…'):'')+'</p>'+(PF.busy?'':'<button type="button" class="pf-bp" id="pfArvGo">Montar a árvore de todos os clientes</button>')+'</section>';
 return ctl+A.map(c=>'<section class="pf-card pf-tree"><div class="pf-tc"><b>'+h(c.name)+'</b><small>'+c.pos.length+' posições · '+rs(c.tot)+'</small></div><div class="pf-tl"></div><div class="pf-tps">'+
  c.pos.map(p=>'<div class="pf-tp"><div class="pf-tl"></div><div class="pf-tpos"><b>'+h(p.nome)+'</b><small>'+h(p.sub)+'</small></div><div class="pf-tl"></div><div class="pf-tls">'+
   (p.leafs.length?p.leafs.map(l=>'<div class="pf-tlf"><div class="pf-tl"></div><div class="pf-leaf'+(l.novo?' novo':'')+(l.keep?' keep':'')+'"><div><b>'+h(l.nome)+(l.novo?' <em>TÍTULO NOVO</em>':'')+'</b><small>'+h(l.sub)+'</small><div class="pf-tags">'+l.tags.map(t=>'<span class="pf-tag '+t[1]+'">'+h(t[0])+'</span>').join('')+'</div></div><div class="pf-lv" style="color:'+l.col+'"><b>'+l.rs+'</b><small>'+l.pc+'</small></div></div></div>').join('')
    :'<div class="pf-tlf"><div class="pf-tl"></div><div class="pf-leaf keep"><div><b>'+h(p.why||'Sem conta')+'</b></div></div></div>')+'</div></div>').join('')+'</div></section>').join('')}
function tagsFor(a,o,R,E){const T=[];const dy=yrs(a.maturity,dateISO(o.maturity));T.push([(dy>=0?'+':'−')+brn(Math.abs(dy),1)+' anos',Math.abs(dy)<0.1?'n':dy<0?'b':'n']);
 const r0=ratingScore(a.rating),r1=ratingScore(o.rating),g0=creditClass({label:a.name,instrument:a.instrument,source:''}),g1=creditClass(o);
 if(g1==='gov'&&g0!=='gov')T.push(['Vai para o Tesouro','b']);else if(g0==='gov'&&g1!=='gov')T.push(['Tesouro → empresa','a']);
 else if(Number.isFinite(r0)&&Number.isFinite(r1)){if(r1<r0)T.push(['Melhora rating','b']);else if(r1>r0)T.push(['Piora rating','r'])}
 const f0=fgcCovered(a),f1=fgcCovered(o);if(f0&&!f1)T.push(['Sai do FGC','a']);else if(!f0&&f1)T.push(['Ganha FGC','b']);else if(f0&&f1)T.push(['Mantém FGC','b']);
 if(o.exempt&&!a.exempt)T.push(['Passa a isento','b']);else if(!o.exempt&&a.exempt)T.push(['Passa a pagar IR','r']);
 if(E&&E.des>0.5)T.push(['Deságio '+rs(E.des),'a']);if(idxOf(oRate(o))!==idxOf(a.rateBuy||a.rateSell))T.push([idxOf(a.rateBuy||a.rateSell)+' → '+idxOf(oRate(o)),'a']);return T}
async function arvBuild(){if(PF.busy)return;PF.busy=true;PF.arv=null;render();const C=cmpAll(),o=C.o,P=C.P,S=clientStore(),out=[];
 const oM=dateISO(o.maturity);const base=allOffers().filter(x=>{try{const m=dateISO(x.maturity);return sourceAllowed(x.source)&&m>today()&&m<=oM}catch(_){return false}});
 const tick=()=>new Promise(r=>setTimeout(r,0));let k=0;const tot=S.list.reduce((s,c)=>s+(c.data?.positions?.length||0),0);
 for(const c of S.list){const pos=[];for(const a0 of (c.data?.positions||[])){k++;PF.busyMsg='Calculando '+c.name+' · posição '+k+' de '+tot+'…';const m=document.getElementById('pfArvMsg');if(m)m.textContent=PF.busyMsg;await tick();
  const a=posOf(a0),nm=posName(a0),sub=rateTxt(a0.rateBuy||a0.rateSell)+' · '+rs(+a0.sale||+a0.curve);let zN=null;try{zN=calc(a,o,P)}catch(_){}
  if(!zN||!zN.R.ok){pos.push({nome:nm,sub,leafs:[],why:'Sem conta: '+(zN?.R?.reason||'confira a posição')});continue}
  let alts=[];if(PF.arvM!=='so'){for(const b of base){if(b.uid===o.uid)continue;try{if(!offerAllowed(a,b,P))continue;const z=compute(a,b,P);if(z.R.ok)alts.push(z)}catch(_){}}alts.sort((p,q)=>q.R.diff-p.R.diff);alts=alts.slice(0,2)}
  const L=[zN,...alts].map(z=>({z,novo:z===zN})).sort((p,q)=>q.z.R.diff-p.z.R.diff);const E=saidaDe(zN.R);
  const leafs=L.map(({z,novo},j)=>{const R=z.R,net=saidaDe(R).net,tg=tagsFor(a,z.o,R,E);if(j===0&&R.diff>0)tg.unshift(['Melhor','b']);return {nome:shortName(z.o.label),novo,sub:rateTxt(z.rr||oRate(z.o))+' · '+(z.o.exempt?'isento':'com IR')+' · vence '+dt(z.o.maturity),tags:tg,rs:srs(R.diff),pc:spc(R.diff/net)+' no período',col:R.diff>net*0.01?G:R.diff>-net*0.005?'#8A5A00':RD}});
  if(L.every(q=>q.z.R.diff<=0))leafs.unshift({nome:'Manter a posição',keep:true,sub:'Nenhum título calculado rende mais',tags:[['Melhor','b']],rs:'R$ 0',pc:'0% no período',col:MU});
  pos.push({nome:nm,sub,leafs})}
  out.push({name:c.name,pos,tot:(c.data?.positions||[]).reduce((s,a)=>s+(+a.sale||+a.curve||0),0)})}
 PF.arv=out;PF.busy=false;render()}

/* ---------- 10. passo 4: proposta ---------- */
function pageProposta(){const C=cmpAll(),o=C.o,x=C.list.find(x=>x.i===PF.prop&&x.ok)||C.ok[0];if(!x)return '<section class="pf-card">Nenhuma posição calculável para a proposta.</section>';
 const R=x.z.R,E=x.E,hx=hexPair(x),s3=sel3(other3(x)),T=tagsFor(x.a,o,R,E),r=x.a.rateBuy||x.a.rateSell;
 const att=[];if(fgcCovered(x.a)&&!fgcCovered(o))att.push(['a','Sai da garantia do FGC: o título novo depende da saúde financeira do emissor.']);
 const dy=yrs(x.a.maturity,dateISO(o.maturity));if(dy>0.5)att.push(['n','Prazo maior: o dinheiro fica aplicado até '+dt(o.maturity)+'. Vender antes pode ter deságio.']);else if(dy<-0.5)att.push(['b','Prazo menor: o dinheiro volta antes, em '+dt(o.maturity)+'.']);
 if(idxOf(oRate(o))==='IPCA')att.push(['n','Rende IPCA + taxa: se a inflação ficar abaixo da projeção, o ganho diminui.']);if(idxOf(oRate(o))==='Pré')att.push(['n','Prefixado: se os juros subirem, vender antes pode ter perda.']);
 if(E.des>0.5)att.push(['a','Sair hoje custa '+rs(E.des)+' de deságio, já descontado nas contas.']);if(o.exempt)att.push(['b','Isento de IR'+(o.rating?' e com rating '+o.rating:'')+'.']);
 const opts=C.ok.map(y=>'<option value="'+y.i+'"'+(y.i===x.i?' selected':'')+'>'+h(y.nome)+'</option>').join('');
 return '<div class="pf-flex sp noprint"><div class="pf-flex"><label class="pf-sel">Posição <select id="pfPropSel">'+opts+'</select></label><button type="button" class="pf-bo sm" data-pfstep="3">← Voltar à comparação</button></div><div class="pf-flex"><button type="button" class="pf-bp" id="pfPrint">Imprimir ou salvar em PDF</button></div></div>'+
  '<article class="pf-a4" id="pfProp"><div class="pf-ph"><div><small class="pf-k">PROPOSTA DE TROCA · RENDA FIXA</small><h1>'+h(model.clientName||'')+'</h1></div><div class="pf-mut sm r">'+dt(today())+'<br>Assessor: <span contenteditable="true" class="pf-ed" id="pfAss">'+h(PF.assessor||'[seu nome]')+'</span></div></div>'+
  '<div class="pf-g2a"><div class="pf-box"><small class="pf-k">SAI</small><b class="nm">'+h(x.nome)+'</b><span class="sm">'+h(rateTxt(r))+' · '+(x.a.exempt?'Isento':'Tributado')+' · vence '+dt(x.a.maturity)+(fgcCovered(x.a)?' · FGC':'')+'</span></div><div class="pf-box y"><small class="pf-k">ENTRA</small><b class="nm">'+h(shortName(o.label))+'</b><span class="sm">'+h(rateTxt(oRate(o)))+' · '+(o.exempt?'Isento':'Com IR')+' · vence '+dt(o.maturity)+(o.rating?' · '+h(o.rating):'')+'</span></div></div>'+
  '<p class="pf-lead">Trocando, a estimativa é de <b style="color:'+(R.diff>0?G:RD)+'">'+rs(Math.abs(R.diff))+'</b> '+(R.diff>0?'a mais':'a menos')+' até '+dt(R.T1)+' ('+spc(x.difp)+' sobre o valor aplicado), já descontado o imposto. '+(s3[0].startsWith('Vale nas')?'O ganho se mantém nas '+other3(x).filter(q=>!q.dup).length+' projeções de juros e inflação que usamos.':s3[0].startsWith('Não vale')?'A troca não compensa em nenhuma das projeções de juros e inflação que usamos.':'Atenção: o resultado muda conforme a projeção de juros e inflação ('+h(s3[0].toLowerCase())+').')+'</p>'+
  '<div class="pf-g4">'+[['Líquido aplicado',rs(E.net)],['Mantendo, em '+dt(R.T1).slice(-4),rs(R.holdAtEval)],['Trocando, em '+dt(R.T1).slice(-4),rs(R.swapAtEval)],['Custo de sair hoje',E.des>0.5?'− '+rs(E.des):'Sem deságio']].map(([a,b])=>'<div><small>'+a+'</small><b>'+b+'</b></div>').join('')+'</div>'+
  '<b class="sm">Como o patrimônio evolui (líquido de IR)</b>'+chartSVG(R,o,700,250)+'<div class="pf-leg"><span>━ Mantendo</span><span style="color:#8A5A00">━ Trocando</span><span style="color:'+BL+'">┅ 100% do CDI</span></div>'+
  '<div class="pf-g2a"><div><b class="sm">O que melhora e o que piora</b>'+hx.svg+'</div><div class="pf-att"><b class="sm">Pontos de atenção</b>'+att.map(a=>'<div class="'+a[0]+'">'+h(a[1])+'</div>').join('')+'</div></div>'+
  '<p class="pf-disc">Simulação com projeções '+h(srcLabel(PF.src))+'; resultados futuros não são garantidos. Valores líquidos de IR pela tabela regressiva. Taxas de oferta sujeitas a alteração até a liquidação. Não é recomendação individual de investimento.</p></article>'}

/* ---------- 11. fórmulas e versões (discretas) ---------- */
const FORM=[['Quanto custa sair hoje','<b>Deságio</b> = valor na curva − valor de venda (bruto). <b>IR na venda</b> = (venda − valor aplicado) × alíquota pelo prazo desde a aplicação (22,5% até 180 dias, 20% até 360, 17,5% até 720, 15% depois); isentos não pagam. <b>Líquido para o novo</b> = venda − IR − IOF. É a base de todas as contas da troca.'],
 ['Manter','A posição segue até o vencimento pela taxa de compra, com o IR do prazo total. O que vence antes da data de comparação é reaplicado pela premissa (padrão 100% do CDI) com o IR de cada reaplicação.'],
 ['Trocar','O líquido para o novo é aplicado no título novo pela taxa mínima da planilha (ou pela taxa da oferta). Cupons e amortizações seguem o fluxo do título e são reaplicados pela premissa. O IR é o do prazo do título novo; isentos não pagam.'],
 ['Data de comparação','A troca é comparada no vencimento mais longo entre a posição e o título novo. Quem vence antes é reaplicado até essa data, então os dois lados ficam no mesmo dia.'],
 ['Diferença','<b>Diferença</b> = patrimônio trocando − patrimônio mantendo, na data de comparação, líquido de IR. <b>%</b> = diferença ÷ líquido para o novo. <b>Valor presente</b> = a diferença trazida para hoje pelo CDI da projeção.'],
 ['Veredito','<b>Vale trocar</b>: a diferença passa de 1% do líquido para o novo. <b>Empate</b>: entre −0,5% e +1%. <b>Não vale</b>: abaixo de −0,5%. A contagem de posições que valem usa a mesma regra em todas as telas.'],
 ['Título com IR equivalente','Quanto um título com IR precisaria pagar para deixar o mesmo líquido que o isento. Projeta o rendimento total com CDI e IPCA, divide pelo que sobra depois do IR do prazo e volta para a taxa. Considera tudo pago no vencimento. Não é a taxa ÷ 0,85: o IR incide também sobre a inflação (sobe a equivalente) e só é pago no fim (baixa, em prazos longos).'],
 ['Linha de 100% do CDI','O mesmo líquido para o novo aplicado a 100% do CDI da projeção, com IR regressivo. Serve de régua: acima dela, a troca rende mais que o CDI.'],
 ['Hexágono','Seis eixos, mais para fora é melhor: garantia (Tesouro 3, FGC 2, crédito privado 1), rating (de D a AAA), líquido até o vencimento atual e até o último vencimento (proporção do maior), menos dependente de reinvestimento (parte do ganho que vem de reaplicar) e duration menor (de 0 a 12 anos).'],
 ['Projeções','<b>ANBIMA</b>: CDI e IPCA de cada ano tirados da curva de juros do dia (ETTJ). Para o ano k, taxa a termo = (1 + taxa até k)<sup>k</sup> ÷ (1 + taxa até k−1)<sup>k−1</sup> − 1, usando os vértices de 252, 504, 756… dias úteis da curva pré (CDI) e da inflação implícita (IPCA). Selic = CDI + 0,10 p.p. <b>Focus</b>: Selic de fim de ano, com os cortes distribuídos ao longo do ano, e IPCA anual do boletim. A tabela mostra o CDI médio de cada ano. <b>Minhas</b>: valores digitados ano a ano.'],
 ['Outras projeções','A mesma troca refeita com as outras duas fontes. "Vale nas 3" quando a diferença é positiva em todas. "Minhas" só entra depois que você editar algum ano: até lá ela é uma cópia da ANBIMA.'],
 ['Liquidação da oferta','Se o título começa na liquidação, a troca acontece nesse dia. Valor de saída = venda de hoje (a mercado) × rendimento contratado do título atual até a liquidação. Desse valor sai o IR da data da liquidação, e o líquido entra no título novo, que começa a contar prazo e IR ali. Se o título atual vence antes, ele paga o contratado, sem deságio, e fica no reinvestimento até a liquidação.'],
 ['Carteira antes e depois','Antes: valor de venda de cada posição. Depois: as posições marcadas saem e o líquido delas entra no título novo. FGC coberto = soma por emissor, limitada a R$ 250 mil cada (só emissão bancária com FGC). Prazo médio ponderado pelo valor.'],
 ['Árvore','Para cada cliente e posição: o título novo e os 2 títulos da base com maior diferença em R$, respeitando os filtros de risco das premissas. Selos comparam prazo, rating, FGC, imposto, deságio e indexador.']];
function modalHTML(kind){if(kind==='formulas')return '<h2>Fórmulas: como a plataforma faz as contas</h2>'+FORM.map(([t,d])=>'<details open><summary>'+t+'</summary><p>'+d+'</p></details>').join('')+'<button type="button" class="pf-link" id="pfCalc">Abrir os cálculos detalhados do motor (planilha de conferência)</button>';
 let log='';try{const b=atob(PF_LOG),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i)^'xp'.charCodeAt(i%2);log=new TextDecoder().decode(u)}catch(_){}return '<h2>Versões</h2><div class="pf-log">'+log+'</div>'}
function openModal(kind){let d=document.getElementById('pfDlg');if(!d){d=document.createElement('dialog');d.id='pfDlg';d.className='pf-dlg';document.body.appendChild(d)}
 d.innerHTML='<button type="button" class="pf-x" aria-label="Fechar">✕</button><div class="pf-dlgb">'+modalHTML(kind)+'</div>';d.querySelector('.pf-x').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};
 const c=d.querySelector('#pfCalc');if(c)c.onclick=()=>{try{const b=atob(PF_CALC),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const url=URL.createObjectURL(new Blob([u],{type:'text/html'}));window.open(url,'_blank')}catch(e){console.error(e)}};d.showModal()}

/* ---------- 12. eventos ---------- */
function bind(){
 app.querySelectorAll('[data-pfstep]').forEach(b=>b.onclick=()=>go(+b.dataset.pfstep));
 app.querySelectorAll('[data-pftab]').forEach(b=>b.onclick=()=>openModal(b.dataset.pftab));
 app.querySelectorAll('[data-pfsrc]').forEach(b=>b.onclick=()=>{PF.src=b.dataset.pfsrc;applyProj();render()});
 app.querySelectorAll('[data-pfmy]').forEach(inp=>inp.onchange=()=>{const v=numberBR(inp.value);if(Number.isFinite(v)&&v<100){minhasYears()[+inp.dataset.i][inp.dataset.pfmy]=v;applyProj();render()}});
 app.querySelectorAll('[data-pfcli]').forEach(b=>b.onclick=()=>{try{clientOpen(b.dataset.pfcli)}catch(e){console.error(e)}closeLegacy();CMP=null;PF.trocSet=false;render()});
 const nw=$('pfCliNew');if(nw)nw.onclick=()=>{const n=prompt('Nome do cliente');if(!n)return;try{clientNew(n)}catch(e){console.error(e)}CMP=null;openLegacy()};
 const ps=$('pfCliPaste');if(ps)ps.onclick=()=>openLegacy();const fu=$('pfImpFull');if(fu)fu.onclick=()=>openLegacy();
 const pr=$('pfPrem');if(pr)pr.onclick=()=>{try{openPrem()}catch(_){}showLegacy()};
 const fi=$('pfFiles'),dr=$('pfDrop');if(fi){fi.onchange=async()=>{await doImport([...fi.files])}}
 if(dr){dr.ondragover=e=>{e.preventDefault();dr.classList.add('ov')};dr.ondragleave=()=>dr.classList.remove('ov');dr.ondrop=async e=>{e.preventDefault();e.stopPropagation();dr.classList.remove('ov');await doImport([...e.dataTransfer.files])}}
 app.querySelectorAll('[data-pftabt]').forEach(b=>b.onclick=()=>{PF.tab=b.dataset.pftabt;render()});
 app.querySelectorAll('[data-pfpick]').forEach(b=>b.onclick=()=>{PF.offer=b.dataset.pfpick;const o=curOffer();if(!liqDate(o))PF.start='hoje';else PF.start='liq';CMP=null;PF.arv=null;PF.trocSet=false;render()});
 app.querySelectorAll('[data-pfofdel]').forEach(b=>b.onclick=()=>{if(!confirm('Apagar esta oferta?'))return;ofSave(ofertas().filter(x=>x.id!==b.dataset.pfofdel));if(PF.offer==='pfo:'+b.dataset.pfofdel)PF.offer=null;render()});
 const F=$('pfOfForm');if(F)F.elements.tipo.onchange=e=>{F.elements.isento.checked=/^(DEB|CRA|CRI|LCA|LCI|LCD)$/.test(e.target.value)};if(F)F.onsubmit=e=>{e.preventDefault();const f=F.elements,x={id:String(Date.now()),nome:f.nome.value.trim(),tipo:f.tipo.value,idx:f.idx.value,taxa:numberBR(f.taxa.value),venc:f.venc.value,liq:f.liq.value,rating:f.rating.value.trim(),isento:f.isento.checked};
  if(!x.nome||!Number.isFinite(x.taxa)||!x.venc)return;const L=ofertas();L.push(x);ofSave(L);PF.offer='pfo:'+x.id;PF.start=x.liq?'liq':'hoje';CMP=null;PF.arv=null;render()};
 const q=$('pfQ');if(q){let t;q.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{PF.q=q.value;render();const n=$('pfQ');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)}}
 const fx=$('pfFi');if(fx)fx.onchange=()=>{PF.fIdx=fx.value;render()};const fs=$('pfFise');if(fs)fs.onchange=()=>{PF.fIse=fs.checked;render()};
 const fd1=$('pfFde');if(fd1)fd1.onchange=()=>{PF.fDe=fd1.value;render()};const fd2=$('pfFate');if(fd2)fd2.onchange=()=>{PF.fAte=fd2.value;render()};
 app.querySelectorAll('[data-pfstart]').forEach(b=>b.onclick=()=>{PF.start=b.dataset.pfstart;CMP=null;PF.arv=null;render()});
 app.querySelectorAll('[data-pfview]').forEach(b=>b.onclick=()=>{PF.view=b.dataset.pfview;render();if(PF.view==='arv'&&!PF.arv&&!PF.busy)arvBuild()});
 app.querySelectorAll('[data-pfarvm]').forEach(b=>b.onclick=()=>{PF.arvM=b.dataset.pfarvm;PF.arv=null;arvBuild()});
 const ag=$('pfArvGo');if(ag)ag.onclick=()=>arvBuild();
 app.querySelectorAll('[data-pftroc]').forEach(b=>b.onclick=()=>{const i=+b.dataset.pftroc;if(!PF.trocSet){PF.troc=CMP.ok[0]&&CMP.ok[0].dif>0?[CMP.ok[0].i]:[];PF.trocSet=true}PF.troc=PF.troc.includes(i)?PF.troc.filter(x=>x!==i):[...PF.troc,i];const y=window.scrollY;render();window.scrollTo(0,y)});
 app.querySelectorAll('[data-pfprop]').forEach(b=>b.onclick=()=>{PF.prop=+b.dataset.pfprop;go(4)});
 const psel=$('pfPropSel');if(psel)psel.onchange=()=>{PF.prop=+psel.value;render()};
 const as=$('pfAss');if(as)as.onblur=()=>{PF.assessor=as.textContent.trim();persist()};const pp=$('pfPrint');if(pp)pp.onclick=()=>window.print();
 app.querySelectorAll('[data-pffull]').forEach(b=>b.onclick=()=>{const el=$(b.dataset.pffull);if(el&&el.requestFullscreen)el.requestFullscreen()});
}
async function doImport(files){if(!files.length)return;try{await importFiles(files)}catch(e){console.error(e)}CMP=null;PF.arv=null;render()}
/* importação e premissas completas: a tela da Mesa abre por cima e volta para cá */
function showLegacy(){document.body.classList.add('pf-legacy');let b=$('pfBack');if(!b){b=document.createElement('button');b.id='pfBack';b.type='button';b.textContent='← Voltar para a Plataforma';b.onclick=closeLegacy;document.body.appendChild(b)}}
function openLegacy(){try{$('mxChImp').click()}catch(_){}showLegacy()}
function closeLegacy(){document.body.classList.remove('pf-legacy');try{const x=$('mxOvX');const ov=$('mxOv');if(ov&&!ov.hidden&&x)x.click()}catch(_){}try{document.querySelectorAll('dialog[open]').forEach(d=>{if(d.id!=='pfDlg')d.close()})}catch(_){}CMP=null;PF.arv=null;render()}
/* ---------- 13. início ---------- */
function start(){try{const ov=$('mxOv');if(ov&&!ov.hidden){const x=$('mxOvX');if(x)x.click()}}catch(_){}
 try{applyProj()}catch(e){console.error(e)}
 if(PF.step>1&&!(model.positions||[]).length)PF.step=1;else if(PF.step===1&&(model.positions||[]).length&&lsGet(KEY,null))PF.step=2;
 render()}
if(document.readyState==='complete')setTimeout(start,60);else window.addEventListener('load',()=>setTimeout(start,60));
})();
