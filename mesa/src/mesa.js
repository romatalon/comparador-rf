/* ======================= Mesa RF 2.0: o mesmo motor do Comparador RF (v57), em 3 usos =======================
   Nova alocação (1 tela) · Realocação (1 tela) · Completo (todas as análises, uma tela por assunto, sem abas).
   Comum aos três: barra do topo com busca, premissas, importação, cliente e um painel de filtros único.
   Premissas e importação abrem por cima da tela e fecham no mesmo lugar. */
(function(){
'use strict';
const MX=window.MX={page:null,comp:'mercado',filtOpen:false,rl:null};
const KEY_MODE='mesarf.mesa.modo.v1',KEY_COLS='mesarf.mesa.colunas.v4',KEY_FILT='mesarf.mesa.filtros.v1',KEY_NV='mesarf.mesa.novo.v1';
const MODES=[['realoc','Realocação · Carteira','trocar títulos da carteira'],['completo','Completo · Nova alocação','mercado do dia e todas as análises']];
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
MX.mode=lsGet(KEY_MODE,'realoc');if(MX.mode==='novo'){MX.mode='completo';MX.comp='mercado'}if(!MODES.some(m=>m[0]===MX.mode))MX.mode='realoc';
const ico=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const IC={
 carteira:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 calculos:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M9 13l2 2 4-4"/><path d="M8 18h3"/>',
 troca:'<path d="M7 7h13l-3-3"/><path d="M17 17H4l3 3"/>',
 mapa:'<circle cx="7" cy="15" r="3"/><circle cx="16" cy="8" r="4"/><circle cx="18" cy="18" r="2"/><path d="M3 21h18"/>',
 conc:'<path d="M12 3v9h9"/><path d="M21 12a9 9 0 1 1-9-9"/>',
 mercado:'<path d="M3 3v18h18"/><circle cx="8" cy="14" r="1.6"/><circle cx="12" cy="9" r="1.6"/><circle cx="16" cy="12" r="1.6"/><circle cx="19" cy="6" r="1.6"/>',
 simulador:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
 proposta:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'};
const COMP=[['mercado','Nova alocação'],['carteira','Carteira'],['troca','Troca'],['mapa','Mapa'],['conc','Concentração e risco'],['simulador','Simulador'],['proposta','Proposta'],['calculos','Cálculos']];
const COMPT={carteira:'Resumo da carteira',troca:'Troca',mapa:'Mapa da carteira',conc:'Concentração, risco de juros e saída',mercado:'Nova alocação · Mercado do dia',simulador:'Simulador de COE e títulos',proposta:'Proposta para o cliente',calculos:'Cálculos: como o app faz as contas'};

/* ---------- 0. desfaz a tela de escolha e os modos antigos ---------- */
function undoOld(){document.body.classList.remove('smode','nmode');const s=$('simple');if(s)s.hidden=true;const n=$('novo');if(n)n.hidden=true;if($('modal')?.open&&$('modalBody')?.querySelector('.s-grid3,.s-choose'))$('modal').close()}
undoOld();
isNovo=function(){return false};NV_APPLIED=true;
document.title='Mesa RF';document.body.classList.add('mx');

/* ---------- 1. casca: topo comum + menu curto do Completo ---------- */
const nav=document.createElement('nav');nav.id='mxNav';nav.setAttribute('aria-label','Análises do modo Completo');
nav.innerHTML='<div class="g">COMPLETO</div>'+COMP.map(([k,t])=>'<button type="button" data-mxc="'+k+'">'+ico(IC[k]||IC.carteira)+'<span>'+t+'</span></button>').join('')+'<div class="sp"></div><div class="ft">Para quem analisa a fundo: cada item é uma tela inteira.</div>';
document.body.prepend(nav);
const top=document.createElement('div');top.id='mxTop';
top.innerHTML='<div class="r1"><div class="brand"><i>RF</i><b>Mesa RF</b><button type="button" class="mx-ver" id="mxVer" title="Ver o que mudou em cada versão">'+MX_VER+'</button></div>'+
 '<div class="mx-mode" role="group" aria-label="Uso">'+MODES.map(([k,t,s])=>'<button type="button" data-mxmode="'+k+'" title="'+s+'"><b>'+t+'</b><small>'+s+'</small></button>').join('')+'</div>'+
 '<div class="srch">'+ico(IC.search)+'<input id="mxQ" type="search" placeholder="Buscar título ou código" autocomplete="off" aria-label="Buscar título ou código"><div class="dd" id="mxQdd" hidden></div></div></div>'+
 '<div class="r2"><button type="button" class="mx-chip" id="mxChPrem" title="Abrir as premissas"></button><button type="button" class="mx-chip scn" id="mxChScn" hidden title="Cenário de juros ligado"></button>'+
 '<button type="button" class="mx-chip" id="mxChImp" title="Abrir importação e origens"></button><button type="button" class="mx-chip" id="mxChCli" title="Trocar de cliente ou criar nova análise"></button><div class="mx-band" role="group" aria-label="Taxa da planilha usada nas contas" title="Qual taxa da planilha as contas usam como principal (a outra aparece embaixo, em cinza)"><span>Taxa da planilha</span><button type="button" data-band="min">Mínima</button><button type="button" data-band="max">Máxima</button></div></div>'+
 '';
nav.after(top);
const side=document.createElement('aside');side.id='mxSide';side.setAttribute('aria-label','Filtros');
side.innerHTML='<button type="button" class="rail-open" id="mxRailOpen" title="Mostrar filtros"><span>Filtros</span><b id="mxRailN"></b></button><div class="rail-in"><div id="mxSideCar" hidden></div><div id="mxFilt"><div class="sum" id="mxFsum"></div><div class="body" id="mxFbody"></div></div></div>';
top.after(side);
{const lay=()=>document.documentElement.style.setProperty('--mxTopH',top.offsetHeight+'px');new ResizeObserver(lay).observe(top);window.addEventListener('resize',lay);setTimeout(lay,0)}
const head=document.createElement('div');head.id='mxHead';top.after(head);
const page=document.createElement('div');page.id='mxPage';page.hidden=true;$('overview').before(page);
const ov=document.createElement('div');ov.id='mxOv';ov.hidden=true;ov.innerHTML='<div class="ovh"><b>Importação e origens</b><span class="muted">vale para os três usos</span><span style="flex:1"></span><button type="button" id="mxOvX">Fechar e voltar ✕</button></div><div class="ovb" id="mxOvB"></div>';
document.body.appendChild(ov);$('mxOvB').appendChild($('srcView'));

/* ---------- 2. filtros: um painel só ---------- */
// risco (trocas) — os mesmos campos da barra antiga, movidos para o painel (ids e eventos preservados)
const rk=document.createElement('div');rk.className='rk';rk.innerHTML='<span class="h">VALEM PARA TUDO (trocas e Nova alocação)</span>';
{const fb=$('filterBar');[...fb.querySelectorAll('label')].forEach(l=>rk.appendChild(l));
 const w=$('winners')?.closest('label');}
const rk2=document.createElement('div');rk2.className='rk';rk2.innerHTML='<span class="h">SÓ NAS TROCAS</span>';
function moveRiskOnly(){['fExtra','fSame'].forEach(id=>{const l=rk.querySelector('#'+id)?.closest('label');if(l)rk2.appendChild(l)});const w=$('winners')?.closest('label');if(w){rk2.appendChild(w)}}
moveRiskOnly();
const mkBox=document.createElement('div');mkBox.className='mk';mkBox.innerHTML='<div id="mkFilt"></div>';
const scope=document.createElement('p');scope.className='scope';
scope.textContent='Cada filtro aparece uma vez só e vale nos três usos (trocas, Mercado e Nova alocação). A busca do topo filtra o Mercado e a Nova alocação; nas trocas ela só serve para achar a posição.';
$('mxFbody').append(rk,rk2,mkBox,scope);
// winners vira filtro persistente (padrão: o mesmo de antes, desligado)
{const w=$('winners');if(w){w.checked=!!lsGet(KEY_FILT,{}).winners;w.addEventListener('change',()=>{const s=lsGet(KEY_FILT,{});s.winners=w.checked;lsSet(KEY_FILT,s);mxAfterFilter(true)})}}
// liga rating/público/escopo entre P (trocas) e MK.f (mercado)
function syncPtoMK(){const P=model.params,f=MK.f;f.rtMin=P.minRating||'';f.pub=P.qualified===false?'geral':'all';f.fgc=P.scope==='fgcOnly'?'sim':P.scope==='sem'?'nao':'all'}
{const s=$('fScope');if(s){s.innerHTML='<option value="all">Todos</option><option value="fgc">FGC ou Tesouro</option><option value="fgcOnly">Só com FGC</option><option value="sem">Sem FGC</option>';s.title='Único filtro de garantia: vale nas trocas, no Mercado e na Nova alocação.';const l=s.closest('label');if(l&&l.firstChild&&l.firstChild.nodeType===3)l.firstChild.textContent='Garantia ';s.value=model.params.scope||'all'}}
['fScope','fRating','fExtra','fSame','fQual'].forEach(id=>{const el=$(id);if(el)el.addEventListener('change',()=>{setTimeout(()=>{syncPtoMK();mxPanelMk();mxAfterFilter(true)},0)})});
syncPtoMK();
// Nova alocação: "Só FGC e Tesouro" e "não qualificado" do pedido escrevem nos mesmos filtros
{const _na=nvApply;nvApply=function(){_na.apply(this,arguments);const S=nvState(),P=model.params;P.scope=S.fgcOnly?'fgc':P.scope==='fgc'&&!S.fgcOnly?'all':P.scope;P.qualified=!S.geral;syncFilters();syncPtoMK();save()}}
// mkFilter: o escopo "Só FGC e Tesouro" vale também no Mercado
{const _mf=mkFilter;mkFilter=function(L,idx,skip){const R=_mf(L,idx,skip);return model.params.scope==='fgc'?R.filter(x=>x.fgc||x.cat==='Público'):R}}
// o painel do mercado (facetas cruzadas) vive no topo; o gráfico vive na página
function mxP(){if(!MK.P||MK.P.base+''!==dateISO(model.params.base)+'')MK.P=params();return MK.P}
function mxPanelMk(){const box=$('mkFilt');if(!box)return;const L=model.offers.length?mkRows(mxP()):[];
 if(!L.length){box.innerHTML='<p class="mx-note" style="margin:4px 2px">Sem planilhas do dia: os filtros de título aparecem depois da importação.</p>';return}
 if(!MK.idx||!L.some(x=>x.ik===MK.idx)&&MK.idx!=='all')MK.idx=mkDefIdx(L);
 box.innerHTML=mkFilterHTML(L);mkBindFilters(box)}
mkRender=function(){mxP();if($('mkBody')&&!$('mkCharts'))$('mkBody').innerHTML='<div class="mk"><div id="mkCharts"></div></div>';mxPanelMk();mkRedraw()};
mkRedraw=function(){const ch=$('mkCharts');if(MX.page==='mercado'&&ch&&MK.P){const y=window.scrollY;mkKpis();ch.innerHTML=mkChartsHTML(MK.P);mkBindCharts(ch);window.scrollTo(0,y)}if(MX.page!=='mercado')mxAfterFilter(false)};
{const _pk=mkPick;mkPick=function(u){if(MX.page==='novo'){MK.sel=u;novoRender();return}return _pk.apply(this,arguments)}}
// os filtros de título valem nas trocas (menos a busca, que só acha posições)
let OKC={k:null,ok:null,known:null};
function mxOkSet(){const P=mxP(),f=MK.f,ix=MK.idxUser&&MK.idx?MK.idx:'all',k=(MK.reinv?1:0)+'|'+(+P.base)+'|'+model.offers.length+'|'+JSON.stringify({...f,q:''})+'|'+model.params.scope+'|'+ix;
 if(OKC.k===k)return OKC;const L=mkRows(P),q=f.q;f.q='';let R;try{R=mkFilter(L,ix)}finally{f.q=q}
 OKC={k,ok:new Set(R.map(x=>x.o.uid)),known:new Set(L.map(x=>x.o.uid))};return OKC}
{const _oa=offerAllowed;offerAllowed=function(a,o,P){if(!_oa(a,o,P))return false;if(!o||!o.uid||o.fii||o.coe)return true;try{const S=mxOkSet();return !S.known.has(o.uid)||S.ok.has(o.uid)}catch(e){return true}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mkidx]');if(!b)return;MK.idxUser=b.dataset.mkidx!=='all';setTimeout(()=>{if(MX.page!=='mercado'&&MX.page!=='realoc'){OKC.k=null;try{mxAfterFilter(false)}catch(_){}}},0)},true);
// resumo do painel
function fActive(){const P=model.params,f=MK.f,t=[];
 if(P.scope==='fgc')t.push('FGC ou Tesouro');if(P.scope==='fgcOnly')t.push('Só com FGC');if(P.scope==='sem')t.push('Sem FGC');if(P.minRating)t.push('Rating ≥ '+P.minRating);if(P.qualified===false)t.push('Não qualificado');
 if(Number.isFinite(P.maxExtra))t.push('Até '+String(P.maxExtra).replace('.',',')+' ano(s) além');if(P.sameIdx)t.push('Mesmo indexador');if($('winners')?.checked)t.push('Só ganhos positivos');
 if(f.cats.length)t.push('Origem: '+f.cats.join(', '));if(f.kinds.length)t.push('Tipo: '+f.kinds.join(', '));if(f.setores.length)t.push('Setor: '+f.setores.slice(0,3).join(', ')+(f.setores.length>3?'…':''));
 if(f.em.length)t.push((f.emMode==='excl'?'Sem ':'Só ')+f.em.length+' emissor(es)');if(f.cup&&f.cup.length)t.push('Juros: '+f.cup.join(', '));if(f.liq&&f.liq.length)t.push('Liquidez: '+f.liq.join(', '));if(f.quick&&f.quick.length)t.push(...f.quick.map(k=>QUICK.find(q=>q[0]===k)[1]));if(f.grpF)t.push(f.grpF.lb+': '+f.grpF.k);
 if(f.yMin||f.yMax)t.push('Prazo '+(f.yMin?'de '+f.yMin+' ':'')+(f.yMax?'até '+f.yMax+' anos':'anos'));if(f.riskMax)t.push('Risco ≤ '+f.riskMax);
 if(f.ex!=='all')t.push(f.ex==='ex'?'Só isentos':'Só tributados');if(!f.noRt&&P.minRating)t.push('Sem "sem rating"');
 return t}
function mxFsum(){const t=fActive(),q=MK.f.q;
 $('mxFsum').innerHTML='<div class="hd"><b>Filtros</b>'+(t.length?'<span class="n">'+t.length+'</span>':'')+'<span style="flex:1"></span>'+(t.length||q?'<button type="button" class="lk" id="mxFclr">Limpar</button>':'')+'<button type="button" id="mxFtg" title="Recolher a coluna de filtros" aria-label="Recolher filtros">◂</button></div>'+
  '<div class="tg">'+(t.length?t.map(x=>'<span class="t on">'+esc(x)+'</span>').join(''):'<span class="muted">Nenhum filtro: todos os títulos das origens ligadas.</span>')+(q?'<span class="t on">Busca: '+esc(q)+'</span>':'')+'</div>';
 $('mxFtg').onclick=()=>mxFilt(false);const c=$('mxFclr');if(c)c.onclick=mxClearAll;const rn=$('mxRailN');if(rn)rn.textContent=t.length?String(t.length):''}
function mxFilt(open){MX.filtOpen=open;lsSet('mesarf.mesa.trilho.v1',open);document.body.classList.toggle('mx-railoff',!open);if(open)mxPanelMk();mxFsum()}
$('mxRailOpen').onclick=()=>mxFilt(true);
function mxClearAll(){Object.assign(model.params,{scope:'all',minRating:'',maxExtra:null,sameIdx:false,qualified:true});syncFilters();
 MK.f={cats:[],kinds:[],setores:[],em:[],rtMin:'',noRt:true,riskMax:'',ex:'all',fgc:'all',pub:'all',yMin:'',yMax:'',q:'',cup:[],emMode:'only'};$('mxQ').value='';
 if($('winners'))$('winners').checked=false;lsSet(KEY_FILT,{});save();mxPanelMk();mxAfterFilter(true)}
// depois de mudar um filtro: refaz o que está na tela
let afT=null;
function mxAfterFilter(now){mxFsum();clearTimeout(afT);afT=setTimeout(()=>{
 const pg=MX.page;try{
  if(pg==='novo')novoRender();
  else if(pg==='realoc')rlPage(true);
  else if(pg==='carteira')renderOverview();
  else if(pg==='troca'){limit=10;render()}
  else if(pg==='mapa')mapaPage();
  else if(pg==='conc')concPage();
  else if(pg==='proposta')propostaPage();
 }catch(e){console.error(e)}},now?0:200)}


/* ---------- 3. topo: premissas, cenário, importação, cliente ---------- */
const EVL={pos:'venc. do título atual',first:'1º vencimento',last:'último vencimento'};
function mxChips(){const P=params();let src='';
 try{src=(focusIsOn(P)?'Focus '+String(FOCUS.data).slice(0,5):'projeção editada')}catch(_){src='projeção'}
 $('mxChPrem').innerHTML='<i></i>Premissas: <b>'+esc(src)+'</b> · reinv. '+esc(cdiPct(P))+' · compara no '+esc(EVL[P.evalMode]||EVL.pos);
 const sc=$('mxChScn');sc.hidden=!scnOn();if(scnOn())sc.innerHTML='<i></i>⚑ Cenário: '+esc(scnLabel());
 const all=allSources(),on=all.filter(sourceAllowed),no=model.offers.filter(o=>sourceAllowed(o.source)).length;
 const ci=$('mxChImp');ci.classList.toggle('warn',(MX.mode==='realoc'&&!model.positions.length)||!on.length);
 ci.innerHTML='<i></i>Importação: '+(MX.mode==='novo'?'':'<b>'+(model.positions.length?model.positions.length+' posições':'sem carteira')+'</b> · ')+(on.length?'<b>'+no.toLocaleString('pt-BR')+' títulos</b> de '+on.length+' planilha'+(on.length>1?'s':''):'sem planilhas');
 $('mxChCli').hidden=MX.mode==='novo';$('mxChCli').innerHTML='Cliente: <b>'+esc(model.clientName||'nenhum')+'</b> ▾';
 top.querySelectorAll('[data-mxmode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mxmode===MX.mode)))}
$('mxChPrem').onclick=()=>openPrem();$('mxChImp').onclick=()=>openWizard();$('mxChCli').onclick=()=>clientsModal();
$('mxChScn').onclick=()=>{if(model.positions.length){setMode2('completo');mxGo('troca')}};
top.querySelectorAll('[data-mxmode]').forEach(b=>b.onclick=()=>{setMode2(b.dataset.mxmode);mxGo(MX.mode==='completo'?MX.comp:MX.mode)});
nav.querySelectorAll('[data-mxc]').forEach(b=>b.onclick=()=>mxGo(b.dataset.mxc));
function setMode2(m){MX.mode=m;lsSet(KEY_MODE,m);document.body.classList.toggle('mx-comp',m==='completo')}
// premissas: janela por cima (a mesma de sempre) + data de comparação
function openPrem(){document.querySelector('[data-open="config"]').onclick();setTimeout(()=>{try{rtPremRender()}catch(_){}},0)}
{const f=$('settings'),box=document.createElement('div');box.className='mx-evbox';
 box.innerHTML='<b>Data de comparação</b> <small class="muted">vale para todas as trocas, o resumo e a proposta</small><div class="mx-evalseg" role="radiogroup" aria-label="Data de comparação"><button type="button" role="radio" data-eval="pos"><b>No vencimento do título atual</b><small>padrão</small></button><button type="button" role="radio" data-eval="first"><b>No primeiro vencimento</b><small>o que vencer antes</small></button><button type="button" role="radio" data-eval="last"><b>No último vencimento</b><small>o que vencer depois</small></button></div>';
 f.prepend(box);
 const sync=()=>{const m=['first','last'].includes(model.params.evalMode)?model.params.evalMode:'pos';box.querySelectorAll('[data-eval]').forEach(x=>x.setAttribute('aria-checked',String(x.dataset.eval===m)))};
 box.querySelectorAll('[data-eval]').forEach(b=>b.onclick=()=>{model.params.evalMode=b.dataset.eval;save();sync();try{resetView()}catch(_){}mxRefresh();message('Data de comparação alterada para todas as trocas.')});
 $('config').addEventListener('close',()=>setTimeout(()=>{mxChips();mxRefresh()},0));
 document.addEventListener('click',e=>{if(e.target.closest('[data-open="config"]'))setTimeout(sync,0)});sync()}
// importação: por cima da tela atual
const _src=showSources;
showSources=function(){const st=VIEWS.map(v=>[v,$(v)?.hidden]),mh=document.querySelector('main')?.hidden;_src.apply(this,arguments);st.forEach(([v,h])=>{if($(v))$(v).hidden=h});const m=document.querySelector('main');if(m)m.hidden=mh;$('srcView').hidden=false;ov.hidden=false;document.body.classList.add('mx-ovopen')};
function closeOv(){if(ov.hidden)return;ov.hidden=true;document.body.classList.remove('mx-ovopen');mxRefresh(true)}
$('mxOvX').onclick=closeOv;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden&&!document.querySelector('dialog[open]'))closeOv()});

/* ---------- 4. busca do topo ---------- */
{const q=$('mxQ'),dd=$('mxQdd');let t=null;
 const run=()=>{const v=q.value.trim(),n=norm(v);MK.f.q=v;mxFsum();
  if(MX.page==='novo')novoRender();else if(MX.page==='mercado'){mxPanelMk();mkRedraw()}else if(MX.page==='realoc')rlList();
  if(!n){dd.hidden=true;return}
  const pos=MX.mode==='novo'?[]:model.positions.map((a,i)=>({a,i})).filter(({a})=>norm(a.name+' '+(a.code||'')).includes(n)).slice(0,6);
  let mk=[];try{if(model.offers.length)mk=mkFilter(mkRows(mxP()),'all').slice(0,8)}catch(_){}
  const mkLab=MX.mode==='realoc'?(MX.rl!=null&&model.positions[MX.rl]?'NO MERCADO · clique para comparar com '+esc(short0(model.positions[MX.rl].name)):'NO MERCADO DO DIA'):'NO MERCADO DO DIA';
  dd.innerHTML=(pos.length?'<small>NA CARTEIRA</small>'+pos.map(({a,i})=>'<button type="button" data-qpos="'+i+'">'+esc(short0(a.name))+' <span class="muted">'+esc(a.code||'')+'</span></button>').join(''):'')+
   (mk.length?'<small>'+mkLab+'</small>'+mk.map(x=>'<button type="button" data-qmk="'+esc(x.o.uid)+'"><i class="mk-dot" style="background:'+mkCol(x.cat)+'"></i>'+esc(mkShort(x.o.label,44))+' <span class="muted">'+esc(x.o.code||'')+' · '+fd(x.mat)+'</span></button>').join(''):'')+
   (!pos.length&&!mk.length?'<small>NADA ENCONTRADO COM OS FILTROS ATUAIS</small>':'');
  dd.hidden=false;
  const clearQ=()=>{dd.hidden=true;q.value='';MK.f.q='';mxFsum()};
  dd.querySelectorAll('[data-qpos]').forEach(b=>b.onclick=()=>{clearQ();const i=+b.dataset.qpos;if(MX.mode==='completo'){index=i;focused=null;mxGo('troca')}else{MX.rl=i;mxGo('realoc')}});
  dd.querySelectorAll('[data-qmk]').forEach(b=>b.onclick=()=>{const u=b.dataset.qmk;clearQ();
   if(MX.mode==='realoc'&&MX.rl!=null&&model.positions[MX.rl]){const id=String(model.positions[MX.rl].id);model.sPick=model.sPick||{};model.sPick[id]=u;save();clientStoreLater();mxGo('realoc');message('Comparando a posição com o título escolhido.')}
   else if(MX.mode==='completo'){mxGo('mercado');setTimeout(()=>mkPick(u),60)}else{MK.sel=u;mxGo('mercado')}})};
 q.oninput=()=>{clearTimeout(t);t=setTimeout(run,220)};q.onfocus=()=>{if(q.value.trim())run()};
 q.onkeydown=e=>{if(e.key==='Escape'){dd.hidden=true;q.blur()}if(e.key==='ArrowDown'){const f=dd.querySelector('button');if(f){e.preventDefault();f.focus()}}};
 document.addEventListener('click',e=>{if(!e.target.closest('.srch'))dd.hidden=true})}

/* ---------- 5. roteador ---------- */
const VIEWS=['overview','simView','novo','mxPage'];
function showOnly(id){VIEWS.forEach(v=>{const e=$(v);if(e)e.hidden=v!==id});const m=document.querySelector('main');if(m)m.hidden=id!=='main';overviewVisible=id==='overview'}
function mxGo(pg){if(pg==='novo')pg='mercado';
 if($('modal')?.open)$('modal').close();
 if(['carteira','troca','mapa','conc','mercado','simulador','proposta','calculos'].includes(pg)){if(MX.mode!=='completo')setMode2('completo');MX.comp=pg}
 else if(pg==='novo'||pg==='realoc'){if(MX.mode!==pg)setMode2(pg)}
 MX.page=pg;document.body.dataset.mxpage=pg;page.className='';rankHome();if(pg!=='realoc'){$('mxSideCar').hidden=true;$('mxSideCar').innerHTML=''}
 try{switch(pg){
  case 'novo':showOnly('mxPage');novoPage();break;
  case 'realoc':showOnly('mxPage');rlPage();break;
  case 'carteira':if(!model.positions.length){showOnly('overview');_so();break}showOnly('overview');renderOverview();break;
  case 'troca':rankHome();if(!model.positions.length){MX.page='carteira';showOnly('overview');_so();break}showOnly('main');$('home').hidden=false;render();trocaExtras();break;
  case 'mapa':showOnly('mxPage');mapaPage();break;
  case 'conc':showOnly('mxPage');concPage();break;
  case 'mercado':showOnly('mxPage');mercadoPage();break;
  case 'simulador':_ss();showOnly('simView');break;
  case 'proposta':showOnly('mxPage');propostaPage();break;
  case 'calculos':showOnly('mxPage');calcPage();break;
 }}catch(e){console.error(e)}
 mxChrome();window.scrollTo(0,0)}
MX.go=mxGo;
function mxRefresh(soft){const pg=MX.page;try{
 if(pg==='novo')novoRender();else if(pg==='realoc')rlPage(true);else if(pg==='carteira')renderOverview();else if(pg==='troca'){render();trocaExtras()}
 else if(pg==='mapa')mapaPage();else if(pg==='conc')concPage();else if(pg==='mercado')mercadoPage();else if(pg==='proposta')propostaPage()}catch(e){console.error(e)}mxChips()}
function mxChrome(){const pg=MX.page;
 nav.querySelectorAll('[data-mxc]').forEach(b=>{if(b.dataset.mxc===pg)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 let h='';
 if(MX.mode==='completo'){let extra='';
  if(pg==='carteira'&&model.positions.length){let tot=0;try{tot=model.positions.reduce((s,a)=>s+(+a.curve||0),0)}catch(_){}extra='<small>'+esc(kMoney(tot))+' na curva · '+model.positions.length+' posições</small>'}
  if(pg==='troca'&&model.positions.length){const n=model.positions.length;
   extra='<span class="sp"></span><select id="mxPosSel" aria-label="Posição">'+model.positions.map((p,i)=>'<option value="'+i+'"'+(i===index?' selected':'')+'>'+(i+1)+'. '+esc(short0(p.name))+'</option>').join('')+'</select>'+
   '<button type="button" id="mxPrev"'+(index<=0?' disabled':'')+'>‹ anterior</button><span class="muted" style="font-size:13px">'+(index+1)+' de '+n+'</span><button type="button" id="mxNext"'+(index>=n-1?' disabled':'')+'>próxima ›</button>'}
  h='<div class="tt"><h1>'+esc(COMPT[pg]||'')+'</h1>'+extra+'</div>'}
 head.innerHTML=h;head.hidden=!h;
 if($('mxPosSel')){$('mxPosSel').onchange=e=>{index=+e.target.value;limit=10;focused=null;mxGo('troca')};$('mxPrev').onclick=()=>{index=Math.max(0,index-1);focused=null;mxGo('troca')};$('mxNext').onclick=()=>{index=Math.min(model.positions.length-1,index+1);focused=null;mxGo('troca')}}
 document.body.classList.toggle('mx-comp',MX.mode==='completo');
 mxChips();mxFsum();if(MX.filtOpen)mxPanelMk();requestAnimationFrame(decorate)}

// as funções antigas de navegação passam pelo roteador
const _so=showOverview,_ss=showSim,_op=openPosition;
showOverview=function(){closeOv();if(MX.inGo)return _so.apply(this,arguments);MX.inGo=true;try{mxGo(MX.mode==='completo'?'carteira':MX.mode)}finally{MX.inGo=false}};
showSim=function(){_ss.apply(this,arguments);if(MX.mode!=='completo')setMode2('completo');MX.page=MX.comp='simulador';document.body.dataset.mxpage='simulador';showOnly('simView');mxChrome()};
openPosition=function(i,uid){if(MX.mode!=='completo'){MX.rl=i;if(uid){const id=String(model.positions[i].id);model.sPick=model.sPick||{};model.sPick[id]=uid;save()}mxGo('realoc');return}
 _op.apply(this,arguments);MX.page=MX.comp='troca';document.body.dataset.mxpage='troca';page.hidden=true;trocaExtras();mxChrome()};
fullMap=function(){mxGo('mapa')};fullConc=function(){mxGo('conc')};fullMkt=function(){mxGo('mercado')};
{const _ex=exitSim;exitSim=function(i){if(i!=null&&i!=='')EXS.i=+i;return _ex.apply(this,arguments)}}
{const _co=clientOpen;clientOpen=function(){const r=_co.apply(this,arguments);undoOld();MX.rl=null;setTimeout(()=>mxGo(MX.page||MX.mode),0);return r}}
{const _sv=saveNow;saveNow=function(){const r=_sv.apply(this,arguments);try{mxChips()}catch(_){}return r}}
setMode=function(m){const k=m==='simple'?'realoc':'completo';setMode2(k);undoOld();mxGo(m==='novo'?'mercado':k==='completo'?MX.comp:k)};
chooseScreen=function(){};
function inPage(host,fn){const _m=window.modal;window.modal=function(title,html){host.innerHTML='<h2 class="mx-h2" style="display:none">'+title+'</h2>'+html;return host};try{fn()}finally{window.modal=_m}}

{const _mc=mkChartsHTML;mkChartsHTML=function(){let s=_mc.apply(this,arguments);const U=new Map(model.offers.map(o=>[esc(o.uid),o]));
 s=s.replace('<th class="r">Risco</th><th>FGC</th></tr></thead>','<th class="r">Risco</th><th>Juros</th><th class="r">Duration</th><th>Setor</th><th class="r" title="Líquido de IR ao ano, com cupons reaplicados na premissa">Líq. a.a.</th><th class="r" title="Ganho líquido sobre '+cdiLinePct()+'% do CDI no prazo do título, para o valor do pedido, com cupons reaplicados na premissa">Ganho × CDI</th><th class="r" title="'+esc(LIQ_TIP)+'">Liquidez</th><th class="r">ROA</th><th>FGC</th></tr></thead>');const X=new Map((MK.P?mkRows(MK.P):[]).map(x=>[esc(x.o.uid),x]));
 s=s.replace(/(<tr data-mkrow="([^"]*)"[^>]*>(?:(?!<\/tr>)[\s\S])*?)(<td>(?:Sim|—)<\/td><\/tr>)/g,(m,a,u,b)=>{const x=X.get(u),g=x?nvGain(x,MK.amt>0?MK.amt:100000,MK.P):NaN;const la=x?Math.pow(Math.max(nvNF(x,MK.P),1e-9),1/Math.max(x.yrs,.08))-1:NaN;return a+'<td>'+esc(x?x.cup||'—':'—')+'</td><td class="r">'+(x&&x.dur?x.dur.toLocaleString('pt-BR',{maximumFractionDigits:1}):'—')+'</td><td>'+esc(x?mkShort(x.setor||'—',18):'—')+'</td><td class="r">'+pctF(la*100)+'</td><td class="r '+(g>=0?'mx-pos':'mx-neg')+'">'+(Number.isFinite(g)?signed(g):'—')+'</td><td class="r"'+(x?' title="'+esc(liqBucket(x))+'"':'')+'>'+(x?liqTxt(x):'—')+'</td><td class="r">'+roaF(U.get(u))+'</td>'+b});return s}}
// Mercado: sem o gráfico de vértices do Tesouro (pedido do Rodrigo, 14/12)
{const _mc2=mkChartsHTML;mkChartsHTML=function(){let s=_mc2.apply(this,arguments);const a=s.indexOf('<div class="mk-card"><div class="mk-hd"><h3>Vértices do Tesouro'),b=s.indexOf('<div class="mk-card"><div class="mk-hd"><h3>Lista');if(a>=0&&b>a)s=s.slice(0,a)+s.slice(b);
 const g=MK.f.grpF;if(g)s=s.replace('<p class="mk-note" style="margin-top:0">','<p class="mk-note" style="margin-top:0"><span class="mx-grpf">Filtro da faixa: <b>'+esc(g.lb+' = '+g.k)+'</b> <button type="button" class="mx-link" data-grpfx>tirar</button></span> ');return s}}
// Faixas: clicar numa barra filtra os títulos por aquele grupo (emissor, ano, prazo, rating, tipo, setor, origem)
function grpKey(x,by){return by==='emissor'?x.em:by==='ano'?String(x.mat.getUTCFullYear()):by==='prazo'?mkPrazo(x.yrs):by==='rating'?(x.cat==='Público'?'Soberano':x.rating||'Sem rating'):by==='tipo'?x.tipo:by==='setor'?x.setor:x.cat}
{const _mf=mkFilter;mkFilter=function(L,idx,skip){const R=_mf(L,idx,skip),g=MK.f.grpF;return g&&skip!=='grpF'?R.filter(x=>grpKey(x,g.by)===g.k):R}}
{const _mg=mkGroups;mkGroups=function(R,idx,by){if(MK.f.grpF&&MK.P){R=mkFilter(mkRows(MK.P),idx,'grpF')}return _mg.call(this,R,idx,by)}}
{const _bc=mkBindCharts;mkBindCharts=function(root){_bc.apply(this,arguments);const g=MK.f.grpF;
 root.querySelectorAll('.mk-grp').forEach(el=>{const tt=el.querySelector('title')?.textContent||'',k=tt.slice(0,tt.indexOf(': '));if(!k)return;el.style.cursor='pointer';
  {const r0=el.querySelector('rect'),svg=el.ownerSVGElement,vb=svg&&svg.viewBox.baseVal;if(r0&&vb&&!el.querySelector('.mx-hit')){const x=+r0.getAttribute('x'),w=+r0.getAttribute('width'),hit=document.createElementNS('http://www.w3.org/2000/svg','rect');hit.setAttribute('class','mx-hit');hit.setAttribute('x',x-8);hit.setAttribute('width',w+16);hit.setAttribute('y',0);hit.setAttribute('height',vb.height-40);hit.setAttribute('fill','transparent');el.insertBefore(hit,el.querySelector('title').nextSibling)}}
  if(g&&g.by===MK.grp&&g.k===k)el.classList.add('on');
  el.addEventListener('click',e=>{if(e.target.closest('.mk-pt'))return;const by=MK.grp,lb=(MK_GRP.find(q=>q[0]===by)||[,by])[1];MK.f.grpF=g&&g.by===by&&g.k===k?null:{by,k,lb};mkFacetsRefresh();mkRedraw();mxFsum();try{mxAfterFilter(true)}catch(_){}})});
 root.querySelectorAll('[data-grpfx]').forEach(b=>b.onclick=()=>{MK.f.grpF=null;mkFacetsRefresh();mkRedraw();mxFsum()})}}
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
/* ---------- 6. NOVA ALOCAÇÃO: uma tela ---------- */
{const _ms=mkScatter;mkScatter=function(R,idx){let s=_ms.apply(this,arguments);if(idx==='all')s=s.replace(/<polyline[^>]*stroke="#f47230"[^>]*><title>Curva do Tesouro[^<]*<\/title><\/polyline>/,'');return s}}
function nvS(){const S=lsGet(KEY_NV,null)||{amt:100000,yrs:'',pct:null};return S}
function novoPage(){mkCSS();const S=nvS();MK.idx='all';MK.amt=S.amt;
 page.innerHTML='<section class="mx-ask"><span class="t">O QUE O CLIENTE QUER</span>'+
  '<label>Valor a aplicar<input type="text" inputmode="decimal" id="nvA" value="'+esc(money(S.amt).replace(/,00$/,''))+'"></label>'+
  '<label>Comparar com (% do CDI)<input type="number" min="1" step="1" id="nvC" value="'+cdiLinePct()+'"></label>'+
  '<span class="nt">Prazo, garantia e público ficam no painel de filtros, à esquerda. O % do CDI é o mesmo das Premissas.</span></section><div id="nvQuick"></div><div id="nvBody"></div>';
 const ch=()=>{const S=nvS(),a=numberBR($('nvA').value);if(a>0){S.amt=a;MK.amt=a;$('nvA').value=money(a).replace(/,00$/,'')}
  const c=+$('nvC').value;if(c>0){model.params.cdiLinePct=c;model.params.cdiLine=true}
  syncFilters();syncPtoMK();lsSet(KEY_NV,S);save();mxPanelMk();novoRender();mxFsum()};
 ['nvA','nvC'].forEach(id=>$(id).onchange=ch);
 novoRender()}
function novoRender(){const box=$('nvBody');if(!box)return;const P=MK.P=params(),L=model.offers.length?mkRows(P):[];{const qb=$('nvQuick');if(qb){qb.innerHTML=L.length?quickHTML():'';quickBind(qb)}}
 if(!L.length){box.innerHTML='<div class="mx-empty"><p><b>Ainda não há planilhas do dia.</b> Importe Crédito Privado, Emissão Bancária e Títulos Públicos.</p><button type="button" class="mx-btn y" id="nvImp">Importar planilhas</button></div>';$('nvImp').onclick=()=>openWizard(2);return}
 if(!MK.idx||MK.idx!=='all'&&!L.some(x=>x.ik===MK.idx))MK.idx='all';const IX=MK.idx,R=mkFilter(L,IX),S=nvS(),amt=S.amt||100000,pct=cdiLinePct();
 const C=R.map(x=>({x,e:nvExcess(x,P),g:nvGain(x,amt,P),la:Math.pow(Math.max(nvNF(x,P),1e-9),1/Math.max(x.yrs,.08))-1})).filter(c=>Number.isFinite(c.e)).sort((a,b)=>b.e-a.e);
 if(MK.sel&&!R.some(x=>x.o.uid===MK.sel))MK.sel=null;if(!MK.sel&&C.length)MK.sel=C[0].x.o.uid;
 const sel=C.find(c=>c.x.o.uid===MK.sel),win=C.filter(c=>c.e>0).length,top=C.slice(0,12);
 const _unused=c=>{const x=c.x;return '<tr data-nvp="'+esc(x.o.uid)+'" class="'+(x.o.uid===MK.sel?'on':'')+'"><td><i class="mk-dot" style="background:'+mkCol(x.cat)+'"></i><b>'+esc(mkShort(x.o.label,40))+'</b></td><td>'+fd(x.mat)+'</td><td>'+esc(rateLabel(x.rr))+(x.ex?' <small class="mx-tag">isento</small>':'')+'</td><td class="r">'+pctF(c.la*100)+'</td><td class="r '+(c.g>=0?'mx-pos':'mx-neg')+'">'+signed(c.g)+'</td></tr>'};
 let h='<div class="mx-kp"><div><small>Títulos nos filtros</small><b>'+R.length+'</b><i>de '+L.length+' no dia</i></div><div><small>Rendem mais que '+pct+'% do CDI</small><b>'+win+'</b><i>líquido de IR, até o vencimento</i></div>'+
  (C[0]?'<div><small>Maior ganho sobre '+pct+'% do CDI</small><b class="mx-pos">'+signed(C[0].g)+'</b><i>'+esc(mkShort(C[0].x.o.label,30))+'</i></div>':'')+'<div><small>Valor do pedido</small><b>'+esc(kMoney(amt))+'</b><i>'+(MK.f.yMax?'até '+esc(MK.f.yMax)+' anos':'qualquer prazo')+'</i></div></div>';
 h+='<div class="mx-card"><div class="mk-hd"><h3>Todos os títulos: prazo × taxa</h3>'+mkCdiCtl()+'</div><div class="mk-leg">'+MK_CAT.filter(([c])=>R.some(x=>x.cat===c)).map(([c,col])=>'<span><i style="background:'+col+';border-radius:50%"></i>'+c+'</span>').join('')+'<span><i class="ring" style="border:2.5px solid #777"></i>isento</span></div>'+mkScatter(R,IX,P)+'<p class="mx-note">Taxas de indexadores diferentes convertidas em % a.a. pela projeção das premissas, '+mkYTag()+'. Clique num ponto ou numa linha da tabela para ver o título.</p></div>';
 h+=nvTable(C,amt,pct);
 if(sel){const x=sel.x;h+='<div class="mx-card mx-det"><div class="mk-hd"><h3><i class="mk-dot" style="background:'+mkCol(x.cat)+'"></i>'+esc(x.o.label)+'</h3><span class="muted">'+esc([x.o.code,x.em,x.tipo].filter(Boolean).join(' · '))+'</span></div>'+
  '<div class="mx-kp"><div><small>Taxa da planilha</small><b>'+esc(rateLabel(x.rr))+'</b><i>vence '+fd(x.mat)+' · '+x.yrs.toLocaleString('pt-BR',{maximumFractionDigits:1})+' anos</i></div><div><small>Líquido de IR a.a.</small><b>'+pctF(sel.la*100)+'</b><i>'+(x.ex?'isento':'IR '+irPct(x.ir)+' no prazo')+'</i></div>'+
  '<div><small>'+(x.ex?'Bruto equivalente (gross-up)':'Taxa como na planilha')+'</small><b>'+esc(mkFmt(mkVal(x,IX),IX))+'</b><i>'+(x.ex?'quanto um tributado precisaria pagar':'tributado: sem ajuste')+'</i></div>'+
  '<div><small>Ganho sobre '+pct+'% do CDI</small><b class="'+(sel.g>=0?'mx-pos':'mx-neg')+'">'+signed(sel.g)+'</b><i>em '+esc(kMoney(amt))+', líquido dos dois lados'+(sel.x.cup&&sel.x.cup!=='No vencimento'?', cupons a '+esc(cdiPct(P)):'')+'</i></div>'+
  '<div><small>Garantia</small><b>'+(x.fgc?'FGC':x.cat==='Público'?'Tesouro':'Sem FGC')+'</b><i>'+esc(x.rating?'rating '+x.rating:x.cat==='Público'?'risco soberano':'sem rating')+'</i></div></div>'+
  (x.fgc&&amt>250000?'<p class="mx-warn">Acima de R$ 250 mil por instituição: o que passar do limite fica sem cobertura do FGC.</p>':'')+
  '<div id="mkTlBox">'+mkTimeline(P)+'</div></div>'}
 const sy=box.querySelector('.mk-tw')?.scrollTop||0;box.innerHTML=h;const tw=box.querySelector('.mk-tw');if(tw)tw.scrollTop=sy;
 box.querySelectorAll('[data-nvs]').forEach(th=>th.onclick=()=>{const k=th.dataset.nvs;MX.nvSort=MX.nvSort&&MX.nvSort[0]===k?[k,-MX.nvSort[1]]:[k,-1];novoRender()});
 mkBindCharts(box);box.querySelectorAll('[data-nvp]').forEach(r=>r.onclick=()=>{MK.sel=r.dataset.nvp;novoRender();setTimeout(()=>box.querySelector('.mx-det')?.scrollIntoView({behavior:'smooth',block:'nearest'}),40)});
 requestAnimationFrame(decorate)}
// a mesma tabela de títulos do Completo (Lista do Mercado do dia), com ganho sobre o CDI e ROA
const roaF=o=>{const v=roaVal(o);return Number.isFinite(v)?v.toLocaleString('pt-BR',{maximumFractionDigits:2})+'%':'—'};
function nvTable(C,amt,pct){const S=MX.nvSort||['g',-1],k=S[0],d=S[1];
 const G={t:c=>c.x.o.label,em:c=>c.x.em,mat:c=>+c.x.mat,eixo:c=>mkVal(c.x,MK.idx||'all'),la:c=>c.la,g:c=>c.g,roa:c=>roaVal(c.x.o),rt:c=>c.x.rating||'',risk:c=>c.x.risk,liq:c=>{const d=liqDays(c.x);return d==null?1e9:d}};
 const get=G[k]||G.g,rows=[...C].sort((a,b)=>{const va=get(a),vb=get(b);if(typeof va==='string'||typeof vb==='string')return d*String(vb??'').localeCompare(String(va??''));return d*((Number.isFinite(va)?va:-1e15)-(Number.isFinite(vb)?vb:-1e15))});
 const th=(key,lab,r)=>'<th'+(r?' class="r"':'')+' data-nvs="'+key+'" style="cursor:pointer" title="Ordenar">'+lab+(k===key?(d<0?' ▾':' ▴'):'')+'</th>';
 return '<div class="mk-card mx-card"><div class="mk-hd"><h3>Títulos para '+esc(kMoney(amt))+'</h3><span class="mk-note" style="margin:0">'+C.length+' títulos nos filtros · clique no cabeçalho para ordenar · ganho líquido sobre '+pct+'% do CDI no prazo de cada título</span></div><div class="tablewrap mk-tw" style="max-height:560px"><table class="mk-t" data-mxid="nv"><thead><tr>'+
  th('t','Título')+'<th>Origem</th>'+th('em','Emissor')+th('mat','Vencimento')+th('liq','Liquidez',1)+'<th>Taxa da planilha</th>'+th('eixo',(MK.y==='gross'?'Equivalente tributado<br><small>tudo no vencimento</small>':MK.y==='net'?'Líquida':'Eixo'),1)+th('la','Líq. a.a.',1)+th('g','Ganho × CDI',1)+th('roa','ROA',1)+'<th>IR</th>'+th('rt','Rating')+th('risk','Risco',1)+'<th>FGC</th></tr></thead><tbody>'+
  rows.slice(0,400).map(c=>{const x=c.x;return '<tr data-nvp="'+esc(x.o.uid)+'" class="'+(x.o.uid===MK.sel?'on':'')+'"><td><i class="mk-dot" style="background:'+mkCol(x.cat)+'"></i><b>'+esc(mkShort(x.o.label,40))+'</b>'+(x.o.code?' <small>'+esc(x.o.code)+'</small>':'')+'</td><td>'+esc(x.cat+' · '+x.tipo)+'</td><td>'+esc(mkShort(x.em,24))+'</td><td>'+fd(x.mat)+'</td><td class="r" title="'+esc(liqBucket(x))+'">'+liqTxt(x)+'</td><td>'+esc(rateLabel(x.rr))+'</td><td class="r"><b>'+esc(mkFmt(mkVal(x,MK.idx||'all'),MK.idx||'all'))+'</b></td><td class="r">'+pctF(c.la*100)+'</td><td class="r '+(c.g>=0?'mx-pos':'mx-neg')+'"><b>'+signed(c.g)+'</b></td><td class="r">'+roaF(x.o)+'</td><td>'+(x.ex?'Isento':'Tributado')+'</td><td>'+esc(x.rating||(x.cat==='Público'?'Soberano':'—'))+'</td><td class="r">'+(Number.isFinite(x.risk)?x.risk:'—')+'</td><td>'+(x.fgc?'Sim':'—')+'</td></tr>'}).join('')+'</tbody></table></div></div>'}
const pctF=v=>Number.isFinite(v)?v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%':'—';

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
/* ---------- 6d. FILTROS RÁPIDOS (balões no topo da Nova alocação) ---------- */
const QUICK=[['rt','Resgate trabalhado','LCI, LCA e LCD acima de 86% do CDI, vencendo a partir de 01/01/2030'],['ld','Liquidez diária','carência de até 1 dia (inclui Tesouro Selic)'],['ec','Apenas emissores comuns','tira BRB, Digimais e Caixa (CEF)']];
const RARE=/\bBRB\b|BANCO DE BRAS[IÍ]LIA|DIGIMAIS|\bCEF\b|CAIXA ECON/i;
function quickOk(k,x){if(k==='rt')return ['LCI','LCA','LCD'].includes(x.tipo)&&x.rr&&x.rr.type==='cdi'&&x.rr.value>86&&+x.mat>=Date.UTC(2030,0,1);
 if(k==='ld'){const d=liqDays(x);return d!=null&&d<=1}if(k==='ec')return !RARE.test([x.em,x.o.label,x.o.emissor,x.o.code].filter(Boolean).join(' '));return true}
{const _mf=mkFilter;mkFilter=function(L,idx,skip){const R=_mf(L,idx,skip),q=MK.f.quick||[];return skip!=='quick'&&q.length?R.filter(x=>q.every(k=>quickOk(k,x))):R}}
function quickHTML(){const q=MK.f.quick||[],L=model.offers.length?mkRows(MK.P||params()):[],B=mkFilter(L,'all','quick');
 return '<div class="mx-quick"><span class="t">FILTROS RÁPIDOS</span>'+QUICK.map(([k,lb,tip])=>{const n=B.filter(x=>quickOk(k,x)).length;return '<button type="button" class="mx-qb" data-quick="'+k+'" aria-pressed="'+q.includes(k)+'" title="'+esc(tip)+'">'+esc(lb)+' <small>'+n+'</small></button>'}).join('')+'<span class="nt">Passe o mouse para ver a regra. Valem junto com os filtros da esquerda.</span></div>'}
function quickBind(root){root.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>{const q=MK.f.quick=MK.f.quick||[],k=b.dataset.quick,i=q.indexOf(k);if(i<0)q.push(k);else q.splice(i,1);mxPanelMk();if(MX.page==='mercado')mkRender(true);else novoRender();mxFsum()})}
/* ---------- 6e. CONSOLIDAÇÃO (2.4): cada controle num lugar só ---------- */
// taxa dos títulos com cupom: deixa claro que só muda a TAXA mostrada; ganhos e trocas sempre usam a premissa
{const _fa=mkFacetAHTML;mkFacetAHTML=function(L){let h=_fa.apply(this,arguments);
 h=h.replace('<span class="mk-lb">Taxa</span>','<span class="mk-lb">Taxa mostrada</span>');
 h=h.replace('<span class="mk-lb">Cupons</span>','<span class="mk-lb">Títulos com cupom</span>');
 h=h.replace('>Como taxa da planilha</button>','>Taxa como na planilha</button>').replace(/>Reinvestidos a ([^<]*)<\/button>/,'>Taxa com cupons reaplicados a $1</button>');
 h=h.replace(/(<div class="segs" role="group" aria-label="Reinvestimento dos cupons">[\s\S]*?<\/div>)/,'$1<span class="mk-note mx-reinvnote" style="margin:0">Só muda a taxa mostrada no gráfico, na lista e nas faixas. Ganho sobre o CDI, trocas e gráficos acumulados <b>sempre</b> reaplicam os cupons a '+esc(cdiPct(MK.P||params()))+' (Premissas).</span>');
 return h}}
// Premissas: % do CDI de comparação (único lugar fora da Nova alocação) e explicação do reinvestimento
function premExtras(){const f=$('settings');if(!f||f.querySelector('#mxCdiPct'))return;const rs=f.querySelector('select[name="reinvType"]');const lab=rs&&rs.closest('label');if(!lab)return;
 const hint=document.createElement('span');hint.className='hint';hint.textContent='Vale para todas as trocas, o ganho sobre o CDI (cartões e tabelas) e os gráficos acumulados. No Mercado, a taxa dos títulos com cupom só usa isso se você escolher "Taxa com cupons reaplicados" no painel de filtros.';lab.appendChild(hint);
 const L2=document.createElement('label');L2.innerHTML='Comparar com (% do CDI)<input id="mxCdiPct" type="number" min="1" step="1"><span class="hint">A linha tracejada de todos os gráficos e o "Ganho sobre x% do CDI". É o mesmo campo do topo da Nova alocação.</span>';
 const host=lab.nextElementSibling||lab;host.after(L2);const rl=$('reinvLbl');if(rl&&/^% do CDI$|^Taxa do reinvestimento$/.test(rl.textContent.trim()))rl.textContent='Reinvestir a (% do CDI)';const i=L2.querySelector('input');i.value=cdiLinePct();
 i.onchange=()=>{const v=Number(i.value);if(v>0){model.params.cdiLinePct=v;model.params.cdiLine=true;save();setTimeout(()=>{try{MX.go(MX.page)}catch(e){}},0)}}}
{const _op=openPrem;openPrem=function(){_op.apply(this,arguments);setTimeout(()=>{premExtras();const i=$('mxCdiPct');if(i)i.value=cdiLinePct()},0)}}
// Troca: a data de comparação é escolhida em Premissas; aqui só aparece qual está valendo
{const _er=evalRender;evalRender=function(a,focus,P){_er.apply(this,arguments);try{const box=document.querySelector('main .evalbox');if(!box)return;let ln=box.querySelector('.mx-evline');
 if(!ln){ln=document.createElement('div');ln.className='mx-evline';box.prepend(ln)}
 const m=['first','last'].includes(P.evalMode)?P.evalMode:'pos',lb={pos:'no vencimento do título atual',first:'no primeiro vencimento (o que vencer antes)',last:'no último vencimento (o que vencer depois)'}[m];
 ln.innerHTML='<b>Comparando '+lb+'</b> <button type="button" class="mx-link" data-mxprem>mudar em Premissas</button><span class="mx-note" style="margin:0 0 0 8px">As tabelas mostram as duas datas: "Dif. no venc. atual" e "Dif. no venc. novo".</span>';
 ln.querySelector('[data-mxprem]').onclick=()=>openPrem()}catch(e){console.error(e)}}}
/* ---------- 7. REALOCAÇÃO: uma tela (carteira à esquerda, troca à direita) ---------- */
let RLI=null;
function rlPage(keep){if(!model.positions.length){page.innerHTML='<div class="mx-empty"><p><b>Esta análise ainda não tem carteira.</b> Cole a carteira da plataforma e importe as planilhas do dia.</p><button type="button" class="mx-btn y" id="rlImp">Importar carteira e planilhas</button></div>';$('rlImp').onclick=()=>openWizard(1);return}
 RLI=sItems();const it=RLI;if(MX.rl==null||!model.positions[MX.rl]){let b=0,v=-Infinity;it.forEach((x,i)=>{const d=x.best?.R?.pvDiff;if(Number.isFinite(d)&&d>v){v=d;b=x.i??i}});MX.rl=b}
 const w=it.filter(x=>x.best&&x.best.R.diff>.005),gain=w.reduce((s,x)=>s+x.best.R.diff,0),gpv=w.reduce((s,x)=>s+x.best.R.pvDiff,0),pend=it.filter(x=>!x.best).length;
 page.innerHTML='<div class="mx-kp mx-rlk"><div><small>Posições com troca que ganha</small><b>'+w.length+' de '+it.length+'</b><i>'+(pend?pend+' sem dado para calcular':'todas calculadas')+'</i></div><div><small>Ganho somado na data de cada troca</small><b class="mx-pos">'+signed(gain)+'</b><i>líquido de IR</i></div><div><small>Ganho somado a valor presente</small><b class="mx-pos">'+signed(gpv)+'</b><i>trazido a hoje pelo CDI</i></div>'+
  '<div class="acts"><button type="button" class="mx-btn y" data-pex="pdf">Proposta em PDF</button><button type="button" class="mx-btn" data-pex="png">Imagem</button></div></div>'+
  '<div class="mx-rl"><div class="mx-rl-d" id="rlDet"></div></div>';
 const car=$('mxSideCar');car.hidden=false;car.innerHTML='<div class="lh"><b>Carteira</b><span class="muted">'+it.length+' posições</span></div>'+curveBanner()+'<div class="rlctl"><label>Ordenar<select id="rlSort"><option value="g">Maior ganho</option><option value="v1">Vence antes</option><option value="v2">Vence depois</option><option value="n">Nome</option></select></label><label>Vence de<input id="rlV0" type="number" min="2000" max="2100" placeholder="ano"></label><label>até<input id="rlV1" type="number" min="2000" max="2100" placeholder="ano"></label></div><div id="rlList"></div>';
 curveBind(car);{const s=$('rlSort'),v0=$('rlV0'),v1=$('rlV1');s.value=MX.rlSort||'g';v0.value=MX.rlV0||'';v1.value=MX.rlV1||'';s.onchange=()=>{MX.rlSort=s.value;rlList()};v0.oninput=()=>{MX.rlV0=v0.value;rlList()};v1.oninput=()=>{MX.rlV1=v1.value;rlList()}}
 page.querySelectorAll('[data-pex]').forEach(b=>b.onclick=()=>propExport(b.dataset.pex));
 rlList();rlDet()}
// sair na curva: títulos ~100% do CDI (95 a 105%), Selic ou de resgate trabalhado (LCI/LCA/LCD acima de 86% do CDI) sem preço de saída
function curveOk(a){if(!a||!(a.saleNA||!(+a.sale>0))||!(+a.curve>0))return false;const r=a.rateBuy||a.rateSell||{},tp=concTipo(a);
 if(r.type==='selic')return true;if(r.type!=='cdi')return false;return (r.value>=95&&r.value<=105)||(['LCI','LCA','LCD'].includes(tp)&&r.value>86)}
function exitCurve(list){let n=0;for(const i of list){const a=model.positions[i];if(!curveOk(a))continue;a.sale=+a.curve;a.saleNA=false;a.saleCurve=true;n++}
 if(n){save();try{clientStoreLater()}catch(_){}try{resetView()}catch(_){}mxRefresh(true);if(MX.page==='realoc')rlPage(true);message(n+' posição(ões) com saída pelo valor na curva (resgate sem deságio).')}}
function curveBanner(){const ids=model.positions.map((a,i)=>curveOk(a)?i:-1).filter(i=>i>=0);if(!ids.length)return '';
 return '<div class="mx-curvebn"><span><b>'+ids.length+' posição(ões) sem preço de saída</b> rendem cerca de 100% do CDI ou são de resgate trabalhado: dá para considerar a saída pelo valor na curva.</span><button type="button" class="mx-btn y" data-curveall>Sair na curva</button></div>'}
function curveBind(root){root.querySelectorAll('[data-curveall]').forEach(b=>b.onclick=()=>exitCurve(model.positions.map((a,i)=>i)));root.querySelectorAll('[data-curve1]').forEach(b=>b.onclick=()=>exitCurve([+b.dataset.curve1]))}
function rlList(){const el=$('rlList');if(!el||!RLI)return;const q=norm(MK.f.q||'');
 const yr=a=>{const d=a.maturity instanceof Date?a.maturity:dateISO(a.maturity);return d?d.getUTCFullYear():null},mt=a=>{const d=a.maturity instanceof Date?a.maturity:dateISO(a.maturity);return d?+d:9e15};
 const y0=+MX.rlV0||0,y1=+MX.rlV1||0,so=MX.rlSort||'g';
 const L=RLI.map((x,k)=>({...x,i:x.i??k})).filter(x=>(!q||norm(x.a.name+' '+(x.a.code||'')).includes(q))&&(!y0||yr(x.a)>=y0)&&(!y1||yr(x.a)<=y1)).sort(so==='v1'?(a,b)=>mt(a.a)-mt(b.a):so==='v2'?(a,b)=>mt(b.a)-mt(a.a):so==='n'?(a,b)=>String(a.a.name).localeCompare(String(b.a.name),'pt-BR'):(a,b)=>(b.best?.R.pvDiff??-1e12)-(a.best?.R.pvDiff??-1e12));
 el.innerHTML=L.map(x=>{const R=x.best?.R,g=R?R.diff:null,st=!x.best?'falta':g>.005?'ganha':'manter';
  return '<button type="button" class="rli '+st+(x.i===MX.rl?' on':'')+'" data-rl="'+x.i+'"><span class="n"><b>'+esc(short0(x.a.name))+'</b><small>'+esc(rateText(x.a.rateBuy||x.a.rateSell||{}).replace(/\.$/,''))+' · vence '+fd(x.a.maturity)+'</small></span><span class="g">'+(st==='falta'?'<em>falta dado</em>':st==='ganha'?'<b>'+signed(g)+'</b><small>'+esc(mkShort(x.best.o.label,22))+'</small>':'<em>manter</em><small>'+signed(g)+'</small>')+'</span></button>'}).join('')||'<p class="mx-note" style="padding:10px">Nenhuma posição com essa busca.</p>';
 el.querySelectorAll('[data-rl]').forEach(b=>b.onclick=()=>{MX.rl=+b.dataset.rl;el.querySelectorAll('.rli').forEach(x=>x.classList.toggle('on',x===b));rlDet();if(window.scrollY>200)window.scrollTo({top:0,behavior:'smooth'})})}
function rlDet(){const el=$('rlDet');if(!el)return;const i=MX.rl,x=(RLI||[]).find((y,k)=>(y.i??k)===i);if(!x){el.innerHTML='';return}
 const a=x.a,P=params(),z=x.best;
 if(!z){el.innerHTML='<div class="mx-card"><h2 class="mx-h">'+esc(short0(a.name))+'</h2><p class="mx-warn">Falta um dado para calcular: '+esc(x.reason||'')+'</p>'+(curveOk(a)?'<button type="button" class="mx-btn y" data-curve1="'+i+'">Sair na curva ('+money(+a.curve)+')</button> ':'')+'<button type="button" class="mx-btn'+(curveOk(a)?'':' y')+'" id="rlFix">Completar agora</button></div>';curveBind(el);$('rlFix').onclick=()=>{index=i;focused=null;$('revise').click()};return}
 const R=z.R,alts=sAlts(i),pk=(model.sPick||{})[String(a.id)],need=needsFor(a,z,P),tdy=t=>((+t-+R.t0)/864e5/365.25).toLocaleString('pt-BR',{maximumFractionDigits:1});
 let h='<div class="mx-card mx-sw"><div class="mx-swr"><div class="a"><small>SAIR DE</small><b>'+esc(short0(a.name))+'</b><span>'+esc(rateText(R.rateOrig||a.rateBuy).replace(/\.$/,''))+' · vence '+fd(R.TP)+'</span></div><div class="arw">→</div><div class="b"><small>'+(pk?'COMPRAR (escolhido por você)':'COMPRAR (maior ganho a.a.)')+'</small><b>'+esc(z.o.label)+'</b><span>'+esc(rateLabel(z.rr))+(z.o.exempt?' · isento':'')+' · vence '+fd(dateISO(z.o.maturity))+'</span></div></div>'+
  '<div class="mx-kp"><div><small>Manter até '+fd(R.T1)+'</small><b>'+money(R.holdAtEval)+'</b><i>líquido de IR</i></div><div><small>Trocar hoje</small><b>'+money(R.swapAtEval)+'</b><i>líquido de IR, na mesma data</i></div>'+
  '<div><small>No venc. atual ('+fd(R.TP)+')</small><b class="'+(dAt(a,z,'cur')>=0?'mx-pos':'mx-neg')+'">'+signed(dAt(a,z,'cur'))+'</b><i>'+(R.bps>0?'+':'')+Math.round(R.bps)+' bps ao ano</i></div><div><small>No venc. novo ('+fd(dateISO(z.o.maturity))+')</small><b class="'+(dAt(a,z,'new')>=0?'mx-pos':'mx-neg')+'">'+signed(dAt(a,z,'new'))+'</b><i>diferença líquida nessa data</i></div><div><small>A valor presente</small><b class="'+(R.pvDiff>=0?'mx-pos':'mx-neg')+'">'+signed(R.pvDiff)+'</b><i>trazido a hoje pelo CDI</i></div>'+
  '<div><small>Precisa de</small><b style="font-size:15px">'+(need?esc(need.text):'—')+'</b><i>empate da troca</i></div></div></div>';
 h+='<div class="mx-card mx-chart">'+sChart(R)+'</div>';
 h+='<div class="mx-card mx-rank"><div class="mk-hd"><h3>Todas as opções para esta posição <small class="muted">a mesma tabela do Completo · marque "Comparar" para trocar a escolha</small></h3>'+(pk?'<button type="button" class="mx-btn" id="rlBest">Voltar para a de maior ganho</button>':'')+'</div><div id="rlRank"></div></div>';
 h+='<p class="mx-more"><button type="button" class="mx-btn" id="rlComp">Analisar a fundo no Completo →</button> <span class="muted">cenários, equilíbrio pelo Focus, valores e IR, saída antecipada</span></p>';
 rankHome();el.innerHTML=h;rlRankMount(i,z.o.uid);
 const bb=$('rlBest');if(bb)bb.onclick=()=>{delete model.sPick[String(a.id)];save();clientStoreLater();rlPage(true)};
 $('rlComp').onclick=()=>{index=i;focused=null;model.selection[String(model.positions[i].id)]=[z.o.uid];setMode2('completo');mxGo('troca')};
 requestAnimationFrame(decorate)}

// a seção de Alternativas do motor é emprestada para a Realocação e devolvida ao Completo
const RANKSEC=$('ranking').closest('section'),RANKMARK=document.createComment('mx-rank');RANKSEC.after(RANKMARK);
function rankHome(){if(RANKSEC.nextSibling!==RANKMARK)RANKMARK.before(RANKSEC)}
function rlRankMount(i,uid){const box=$('rlRank');if(!box)return;MX.rlUid=uid;if(index!==i){index=i;limit=10}focused=null;
 try{MX.inRl=true;render()}catch(e){console.error(e)}finally{MX.inRl=false}box.appendChild(RANKSEC);rlRankFix()}
function rlRankFix(){if(MX.page!=='realoc')return;const th=$('rankHead')?.querySelector('th');if(th)th.textContent='Usar';
 $('ranking').querySelectorAll('[data-pick]').forEach(c=>{const z=ranked[+c.dataset.pick];c.disabled=!z?.R?.ok;c.checked=!!z&&z.o.uid===MX.rlUid;c.closest('tr')?.classList.toggle('on',c.checked)})}
RANKSEC.addEventListener('change',e=>{if(MX.page!=='realoc')return;const el=e.target;if(el.dataset.pick==null)return;e.stopImmediatePropagation();
 const z=ranked[+el.dataset.pick],a=model.positions[MX.rl];if(!z||!a)return;const id=String(a.id);model.sPick=model.sPick||{};
 let best=null;ranked.forEach(y=>{if(y.R&&y.R.ok&&(!best||y.R.bps>best.R.bps))best=y});
 if(!el.checked||(best&&best.o.uid===z.o.uid))delete model.sPick[id];else model.sPick[id]=z.o.uid;save();clientStoreLater();rlPage(true)},true);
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
const RXC=[{k:'xEm',label:'Emissor',type:'text',f:x=>x?x.em:''},{k:'xLiq',label:'Liquidez',type:'num',f:x=>x?liqDays(x):null,show:x=>x?liqTxt(x):'—'},{k:'xCup',label:'Juros',type:'text',f:x=>x?x.cup||'':''},{k:'xDur',label:'Duration',type:'num',f:x=>x?x.dur:null,show:x=>x&&x.dur?x.dur.toLocaleString('pt-BR',{maximumFractionDigits:1}):'—'}];
function rxOf(o){const m=MX.rxM;const P=mxP();if(!m||m.P!==P){MX.rxM={P,m:new Map(mkRows(P).map(x=>[x.o.uid,x]))}}return o?MX.rxM.m.get(o.uid):null}
{const _st2=setupTable;setupTable=function(id,cols,cb){if(id==='rank'&&!cols.some(c=>c.k==='xEm')){cols=cols.concat(RXC.map(c=>({k:c.k,label:c.label,type:c.type,get:z=>c.f(rxOf(z.o))})))}return _st2.call(this,id,cols,cb)};try{setupTables()}catch(e){console.error(e)}}
function extraCells(){try{const ths=[...($('rankHead')?.rows[0]?.cells||[])];if(!ths.some(th=>th.textContent.trim()==='Emissor'))return;
 [...$('ranking').rows].forEach((tr,i)=>{const z=ranked[i];if(!z||tr.dataset.xc)return;tr.dataset.xc=1;const x=rxOf(z.o);RXC.forEach(c=>{const td=document.createElement('td');td.textContent=c.show?c.show(x):(c.f(x)||'—');if(c.type==='num')td.className='num';tr.appendChild(td)})})}catch(e){console.error(e)}}
function diffCells(){try{
 const ths=[...($('rankHead')?.rows[0]?.cells||[])],ci=ths.findIndex(th=>th.textContent.includes(DLAB.cur));
 if(ci>=0){const a=currentPosition();[...$('ranking').rows].forEach((tr,i)=>{const z=ranked[i];if(!z||tr.cells.length<ci+1||tr.dataset.dx)return;tr.dataset.dx=1;
  const c=tr.cells[ci],n=document.createElement('td');c.outerHTML=sgnTd(dAt(a,z,'cur'));tr.cells[ci].after(n);n.outerHTML=sgnTd(dAt(a,z,'new'))})}
 const oh=[...($('overHead')?.rows[0]?.cells||[])],oi=oh.findIndex(th=>th.textContent.includes(DLAB.cur));
 if(oi>=0&&Array.isArray(overShown)){[...$('overallRows').rows].forEach((tr,i)=>{const x=overShown[i];if(!x||tr.cells.length<oi+1||tr.dataset.dx)return;tr.dataset.dx=1;
  const c=tr.cells[oi],n=document.createElement('td');c.outerHTML=sgnTd(dAt(x.a,x.best,'cur'));tr.cells[oi].after(n);n.outerHTML=sgnTd(dAt(x.a,x.best,'new'))})}
}catch(e){console.error(e)}}
{const _r0=render;render=function(){const r=_r0.apply(this,arguments);diffCells();extraCells();return r}}
{const _ro=renderOverview;renderOverview=function(){const r=_ro.apply(this,arguments);diffCells();return r}}
{const _ro2=renderOverview;renderOverview=function(){const r=_ro2.apply(this,arguments);try{const ov=$('overview');if(ov){let b=$('mxCurveBn');if(!b){b=document.createElement('div');b.id='mxCurveBn';const h=ov.querySelector('h2,h1');(h?h.parentElement:ov).after?((h?h.closest('div')||h:ov.firstElementChild).after(b)):ov.prepend(b)}b.innerHTML=curveBanner();curveBind(b)}}catch(e){console.error(e)}return r}}
/* ---------- 8. COMPLETO ---------- */
const mainEl=document.querySelector('main');
{const sec=mainEl.querySelector(':scope>div>section');
 const ex=document.createElement('div');ex.id='mxExitBoxes';$('kpis').after(ex);
 const pk=document.createElement('div');pk.id='mxPick';ex.after(pk);
 const eq=document.createElement('div');eq.id='mxEq';const sb=$('scnBox'),rs=$('ranking')?.closest('section');const wrap=document.createElement('div');wrap.id='mxScnEq';wrap.innerHTML='<h2 class="mx-h" style="margin-top:22px">Cenários de juros e equilíbrio pelo Focus</h2>';if(rs){RANKMARK.after(wrap);wrap.append(sb,eq)}else sb.after(eq);
 const ad=$('audit')?.closest('details');
 const card=document.createElement('div');card.className='mx-card';card.id='mxPlotCard';
 $('evChips').closest('.line').before(card);[$('evChips').closest('.line'),$('plot'),$('legend'),$('chartNotes')].forEach(e=>e&&card.appendChild(e))
 // painel: gráfico e data de comparação à esquerda, saída, riscos e origem do rendimento à direita
 const dash=document.createElement('div');dash.className='mx-dash';const dl=document.createElement('div');dl.className='mx-dl';const dr=document.createElement('div');dr.className='mx-dr';dash.append(dl,dr);pk.after(dash);
 [$('evalModeSel').closest('.line'),sec.querySelector('.evalbox'),card,$('valuesButton').closest('.line'),ad,$('areaBox')].forEach(e=>e&&dl.appendChild(e));
 [pk,ex].forEach(e=>e&&dr.appendChild(e));const spl=$('split');if(spl){spl.classList.add('mx-card','mx-splitw');dash.after(spl)}}
function trocaExtras(){if(MX.page!=='troca'||!model.positions.length)return;const a=currentPosition(),z=lastFocus;
 $('mxExitBoxes').innerHTML='';pickRender(a,z);eqRender();requestAnimationFrame(decorate)}
function pickRender(a,z){const el=$('mxPick');if(!el)return;if(!z||!z.o){el.innerHTML='';return}
 const id=String(model.positions[index].id),pk=(model.sPick||{})[id],isPk=pk===z.o.uid,R=z.R;let best=null;try{(ranked||[]).forEach(y=>{if(y.R&&y.R.ok&&(!best||y.R.bps>best.R.bps))best=y})}catch(_){}const isBest=best&&best.o.uid===z.o.uid;
 el.innerHTML=(R&&R.ok?'<div class="mx-pick" style="gap:18px"><span>Ganho na data ('+fd(R.T1)+'): <b class="'+(R.diff>=0?'mx-pos':'mx-neg')+'">'+signed(R.diff)+'</b></span><span>A valor presente: <b class="'+(R.pvDiff>=0?'mx-pos':'mx-neg')+'">'+signed(R.pvDiff)+'</b></span><span>Ganho a.a.: <b>'+(R.bps>0?'+':'')+Math.round(R.bps)+' bps</b></span></div>':'')+
  '<div class="mx-pick"><span>Em foco: <b>'+esc(z.o.label)+'</b>.</span><span class="muted">'+(pk?(isPk?'É a escolhida para a Realocação, o resumo e a proposta.':'A Realocação e a proposta usam outra, escolhida por você.'):isBest?'É a de maior ganho a.a., a mesma da Realocação e da proposta.':'A Realocação e a proposta usam a de maior ganho a.a.')+'</span><span style="flex:1"></span>'+
  (isPk?'<button type="button" data-mxpk="0">Voltar para a de maior ganho</button>':isBest&&!pk?'':'<button type="button" data-mxpk="1">Usar esta na Realocação e na proposta</button>')+'</div>';
 el.querySelectorAll('[data-mxpk]').forEach(b=>b.onclick=()=>{model.sPick=model.sPick||{};if(b.dataset.mxpk==='1')model.sPick[id]=z.o.uid;else delete model.sPick[id];save();clientStoreLater();pickRender(a,z)})}
{const _r=render;render=function(){const r=_r.apply(this,arguments);if(MX.page==='realoc'&&!MX.inRl)rlRankFix();if(MX.page==='troca'){try{trocaExtras()}catch(e){console.error(e)}}return r}}
function mapaPage(){mapCSS();let sel=MX.mapSel??(model.positions.length&&assetProblems(currentPosition(),params()).length?'all':String(index));
 if(!model.positions.length){page.innerHTML='<div class="mx-empty">Importe a carteira primeiro.</div>';return}
 page.innerHTML='<div class="mx-card mx-mapcard"><div class="mx-acts" style="justify-content:flex-end;margin-bottom:6px"><span id="mxMapPick"></span></div><div id="mxMapBody"></div></div>';
 const draw=()=>{$('mxMapPick').innerHTML=mapPicker(sel);$('mxMapBody').innerHTML=sel==='all'?mapSVG(mapData()):posMapSVG(+sel);
  $('mxMapPick').querySelector('#mapSel').onchange=e=>{sel=MX.mapSel=e.target.value;draw()};
  page.querySelectorAll('[data-pos],[data-mapalt]').forEach(g=>{const go=()=>{if(g.dataset.mapalt)openPosition(+sel,g.dataset.mapalt);else openPosition(+g.dataset.pos,g.dataset.uid||undefined)};g.onclick=go;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});requestAnimationFrame(decorate)};
 draw()}
function calcPage(){page.innerHTML='<div class="mx-card mx-calc"><iframe id="mxCalcF" title="Cálculos da Mesa RF" style="width:100%;border:0;display:block;height:80vh"></iframe></div>';
 const f=$('mxCalcF'),b=Uint8Array.from(atob(MX_CALC),ch=>ch.charCodeAt(0));f.srcdoc=new TextDecoder().decode(b);
 const fit=()=>{try{const d=f.contentDocument;if(d&&d.documentElement)f.style.height=Math.max(400,d.documentElement.scrollHeight)+'px'}catch(e){}};f.onload=()=>{fit();setTimeout(fit,400);try{new ResizeObserver(fit).observe(f.contentDocument.body)}catch(e){}}}
function concPage(){if(!model.positions.length){page.innerHTML='<div class="mx-empty">Importe a carteira primeiro.</div>';return}
 concCSS();page.innerHTML='<div class="mx-card" id="concBody"></div>';const el=$('concBody');el.innerHTML=concHTML();concBind(el)}
function propostaPage(){let h=null;try{h=propHTML()}catch(e){console.error(e)}
 page.innerHTML='<div class="mx-acts" style="margin-bottom:12px"><b>Proposta (1 página)</b><button type="button" class="p" data-pex="pdf">PDF</button><button type="button" data-pex="png">Imagem</button><span style="flex:1"></span><b>Todas as trocas</b><button type="button" data-pall="pdf">PDF</button><button type="button" data-pall="png">Imagem</button></div>'+
  (h?'<div class="mx-proposal">'+h+'</div>':'<div class="mx-empty">Importe a carteira para montar a proposta.</div>');
 page.querySelectorAll('[data-pex]').forEach(b=>b.onclick=()=>propExport(b.dataset.pex));page.querySelectorAll('[data-pall]').forEach(b=>b.onclick=()=>$(b.dataset.pall==='pdf'?'expAllPdf':'expAllPng').click())}
function mercadoPage(){mkCSS();const P=MK.P=params(),L=model.offers.length?mkRows(P):[],S=nvS();MK.amt=S.amt;
 if(!L.length){page.innerHTML='<div class="mx-empty"><p><b>Ainda não há planilhas do dia.</b> Importe Crédito Privado, Emissão Bancária e Títulos Públicos.</p><button type="button" class="mx-btn y" id="mxImpGo">Importar planilhas</button></div>';$('mxImpGo').onclick=()=>openWizard(2);return}
 if(!MK.idx||!L.some(x=>x.ik===MK.idx)&&MK.idx!=='all')MK.idx='all';
 if(!MK.vx){const has=k=>L.some(x=>x.cat==='Público'&&(k==='pos'?x.ik==='cdimais':x.ik===k));MK.vx=['ipca','pre','pos'].find(has)||'ipca'}
 if(MK.sel&&!L.some(x=>x.o.uid===MK.sel))MK.sel=null;
 page.innerHTML='<section class="mx-ask"><span class="t">O QUE O CLIENTE QUER</span>'+
  '<label>Valor a aplicar<input type="text" inputmode="decimal" id="nvA" value="'+esc(money(S.amt).replace(/,00$/,''))+'"></label>'+
  '<label>Comparar com (% do CDI)<input type="number" min="1" step="1" id="nvC" value="'+cdiLinePct()+'"></label>'+
  '<span class="nt">Prazo, garantia e público ficam no painel de filtros, à esquerda. O % do CDI é o mesmo das Premissas. '+L.length.toLocaleString('pt-BR')+' títulos das planilhas · data-base '+fd(P.base)+'.</span></section><div id="nvQuick"></div><div id="mxMkKpi"></div><div id="mkBody"><div class="mk"><div id="mkCharts"></div></div></div>';
 const ch=()=>{const S=nvS(),a=numberBR($('nvA').value);if(a>0){S.amt=a;MK.amt=a;$('nvA').value=money(a).replace(/,00$/,'')}
  const c=+$('nvC').value;if(c>0){model.params.cdiLinePct=c;model.params.cdiLine=true}lsSet(KEY_NV,S);save();mkRender(true);mxFsum()};
 ['nvA','nvC'].forEach(id=>$(id).onchange=ch);
 mkRender(false)}
function mkKpis(){const box=$('mxMkKpi'),qb=$('nvQuick');if(!box||MX.page!=='mercado')return;const P=MK.P,L=mkRows(P);if(qb){qb.innerHTML=quickHTML();qb.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>{const q=MK.f.quick=MK.f.quick||[],k=b.dataset.quick,i=q.indexOf(k);if(i<0)q.push(k);else q.splice(i,1);mkRender(true);mxFsum()})}
 const IX=MK.idx||'all',R=mkFilter(L,IX),amt=MK.amt>0?MK.amt:100000,pct=cdiLinePct();
 const C=R.map(x=>({x,e:nvExcess(x,P),g:nvGain(x,amt,P)})).filter(c=>Number.isFinite(c.e)).sort((a,b)=>b.g-a.g),win=C.filter(c=>c.e>0).length;
 box.innerHTML='<div class="mx-kp"><div><small>Rendem mais que '+pct+'% do CDI</small><b>'+win+'</b><i>líquido de IR, até o vencimento</i></div>'+
  (C[0]?'<div><small>Maior ganho sobre '+pct+'% do CDI</small><b class="mx-pos">'+signed(C[0].g)+'</b><i>'+esc(mkShort(C[0].x.o.label,30))+'</i></div>':'')+'<div><small>Valor do pedido</small><b>'+esc(kMoney(amt))+'</b><i>'+(MK.f.yMax?'até '+esc(MK.f.yMax)+' anos':'qualquer prazo')+'</i></div></div>'}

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
  el.innerHTML=h;el.dataset.k=key;requestAnimationFrame(decorate)},20)}
// "Precisa de" nas tabelas: deslocamento da curva em p.p. (não "médio")
{const _rq=requirement;requirement=function(a,P,D,R){const r=_rq.apply(this,arguments);if(r&&r.var&&(r.var==='cdi'||r.var==='ipca')&&Number.isFinite(r.level)&&Number.isFinite(r.base)){
  const sh=r.level-r.base,lb=r.var==='cdi'?'CDI':'IPCA',up=/≥/.test(r.text);let src='projeção';try{src=focusIsOn(P)?'Focus':'projeção'}catch(_){}
  r.text=lb+' '+(up?'≥ ':'≤ ')+src+' '+ppf(sh).replace(' p.p.','')+' p.p.';r.shift=sh}return r};try{ZC.m.clear()}catch(_){}}
{const _sb=scnBreak;scnBreak=function(R,kind){const r=_sb.apply(this,arguments);if(r&&Number.isFinite(r.lvl)&&Number.isFinite(r.base)){const lab=kind==='cdi'?'CDI':'IPCA';let src='projeção';try{src=focusIsOn(R.P||params())?'Focus':'projeção'}catch(_){}
  r.txt='A troca compensa enquanto o '+lab+' ficar '+(r.up?'acima':'abaixo')+' de '+src+' '+ppf(r.lvl-r.base)+' em todo o prazo até '+fd(R.T1)+' (deslocamento da curva inteira; o detalhe está no quadro de equilíbrio abaixo).'}return r}}



/* ---------- 10. Tela cheia em todo gráfico + colunas das tabelas ---------- */
function fsBtn(el){if(!el||el.querySelector(':scope>.mx-fsb'))return;const b=document.createElement('button');b.type='button';b.className='mx-fsb';b.textContent='Tela cheia';b.title='Ver em tela cheia (Esc fecha)';
 b.onclick=()=>{if(document.fullscreenElement){document.exitFullscreen();return}(el.requestFullscreen||el.webkitRequestFullscreen).call(el)};el.prepend(b)}
document.addEventListener('fullscreenchange',()=>{document.querySelectorAll('.mx-fsb').forEach(b=>b.textContent=document.fullscreenElement&&b.parentElement===document.fullscreenElement?'Sair da tela cheia':'Tela cheia')});
const COLDEF={cc:['Emissor','Tipo','FGC'],over:['Manter líquido','Trocar líquido'],rank:['% via reinvest.','Risco','Isento','Rating','Emissor','Liquidez','Juros','Duration'],mk:['Origem','Risco','IR','Juros','Duration','Setor','Líq. a.a.'],nv:['Origem','Risco','Emissor','IR'],rankrl:['% via reinvest.','Risco','Isento','Rating','Diferença (VP)','Ganho a.a.','Emissor','Liquidez','Juros','Duration']};
function colKey(t){let s=t.textContent||'';t.querySelectorAll?.('[data-ind]').forEach(e=>{if(e.textContent)s=s.replace(e.textContent,'')});return s.replace(/[?▲▼▴▾↑↓]/g,'').replace(/\s+/g,' ').trim()}
function colsFor(table,id,where){if(!table)return;const ths=[...(table.tHead?.rows[0]?.cells||[])];if(ths.length<6)return;
 const st=lsGet(KEY_COLS,{}),hid=new Set(st[id]||COLDEF[id]||[]),tkOn=lsGet('mesarf.mx.ticker.v1',{});hid.delete('Ticker');if(!tkOn[id])hid.add('Ticker');table.classList.toggle('mx-tkon',!!tkOn[id]);table.dataset.mxcols=id;
 let css='';ths.forEach((th,i)=>{if(hid.has(colKey(th))&&i>0)css+='table[data-mxcols="'+id+'"] tr>:nth-child('+(i+1)+'){display:none}'});
 let s=$('mxColCss-'+id);if(!s){s=document.createElement('style');s.id='mxColCss-'+id;document.head.appendChild(s)}s.textContent=css;
 let bar=document.querySelector('.mx-colsbar[data-for="'+id+'"]');const wrap=table.closest('.tablewrap,.mk-tw,.cc-tw,div[style*="overflow"]')||table;if(!bar||!bar.isConnected||bar.nextElementSibling!==wrap){bar?.remove();bar=document.createElement('div');bar.className='mx-colsbar';bar.dataset.for=id;wrap.before(bar)}
 const sig=ths.map(th=>colKey(th)).join('|')+'#'+[...hid].join('|');if(bar.dataset.sig===sig&&bar.querySelector('details'))return;bar.dataset.sig=sig;const open=bar.querySelector('details')?.open;
 bar.innerHTML='<details class="mx-cols"'+(open?' open':'')+'><summary>Adicionar ou tirar colunas ▾</summary><div>'+ths.map((th,i)=>i?'<label><input type="checkbox" data-c="'+esc(colKey(th))+'"'+(hid.has(colKey(th))?'':' checked')+'> '+esc(colKey(th))+'</label>':'').join('')+'<small class="muted">Colunas escondidas continuam no motor e nas exportações.</small></div></details>';
 bar.querySelectorAll('[data-c]').forEach(c=>c.onchange=()=>{if(c.dataset.c==='Ticker'){const T=lsGet('mesarf.mx.ticker.v1',{});T[id]=c.checked;lsSet('mesarf.mx.ticker.v1',T);colsFor(table,id,where);return}const S=lsGet(KEY_COLS,{}),H=new Set(S[id]||COLDEF[id]||[]);if(c.checked)H.delete(c.dataset.c);else H.add(c.dataset.c);S[id]=[...H];lsSet(KEY_COLS,S);colsFor(table,id,where)})}
// Lista do Mercado: ordenar (clique no cabeçalho) e filtrar (linha de filtros), igual às tabelas das trocas
function cellVal(s){s=(s||'').replace(/\s+/g,' ').trim();if(!s||s==='—')return null;let m=s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);if(m)return Date.UTC(+m[3],+m[2]-1,+m[1]);
 m=s.replace(/R\$|bps|%|a\.a\.|d\b/g,'').match(/[−+-]?\s?\d[\d.]*(,\d+)?/);if(m&&/^[−+\-\s\dR$.,%a-zA-Z]*$/.test(s)&&!/[A-Za-z]{3,}/.test(s.replace(/IPCA|CDI|Pré|em|dias?|já/g,'')))return Number(m[0].replace(/\s/g,'').replace('−','-').replace(/\./g,'').replace(',','.'));
 m=s.match(/[−+-]?\d[\d.]*,\d+/);if(m&&/^(IPCA|CDI|Pré|\d)/.test(s))return Number(m[0].replace('−','-').replace(/\./g,'').replace(',','.'));return s.toLowerCase()}
function tblEnh(table,key){if(!table||!table.tHead||table.dataset.enh)return;table.dataset.enh=1;const hr=table.tHead.rows[0],ths=[...hr.cells],body=table.tBodies[0];if(!body)return;
 const S=(MX.tS=MX.tS||{})[key]||null,F=(MX.tF=MX.tF||{})[key]||{};const lab=th=>th.textContent.replace(/[▾▴?]/g,'').trim();
 const rows=[...body.rows].filter(r=>r.cells.length===ths.length||r.dataset.mkrow);if(!rows.length)return;
 const num=ths.map((th,i)=>rows.slice(0,8).some(r=>typeof cellVal(r.cells[i]?.textContent)==='number'));
 if(!table.tHead.querySelector('.mx-frow')){const fr=document.createElement('tr');fr.className='mx-frow';ths.forEach((th,i)=>{const c=document.createElement('th');const inp=document.createElement('input');inp.placeholder=num[i]?'≥':'contém';inp.dataset.fl=lab(th);inp.value=F[lab(th)]||'';
   inp.oninput=()=>{(MX.tF[key]=MX.tF[key]||{})[inp.dataset.fl]=inp.value;clearTimeout(MX.tfT);MX.tfT=setTimeout(()=>tblApply(table,key),200)};inp.onclick=e=>e.stopPropagation();c.appendChild(inp);fr.appendChild(c)});table.tHead.appendChild(fr)}
 ths.forEach((th,i)=>{th.style.cursor='pointer';th.title=th.title||'Clique para ordenar';const L=lab(th);th.dataset.srt=(S&&S.l===L)?(S.d>0?'▴':'▾'):'';
  th.onclick=()=>{const cur=MX.tS[key];MX.tS[key]={l:L,d:cur&&cur.l===L?-cur.d:(num[i]?-1:1)};ths.forEach(h=>h.dataset.srt=lab(h)===L?(MX.tS[key].d>0?'▴':'▾'):'');tblApply(table,key)}});
 tblApply(table,key)}
function tblApply(table,key){const ths=[...table.tHead.rows[0].cells],lab=th=>th.textContent.replace(/[▾▴?]/g,'').trim(),S=MX.tS[key],F=MX.tF[key]||{},body=table.tBodies[0];
 const rows=[...body.rows];const idx=l=>ths.findIndex(th=>lab(th)===l);
 const fs=Object.entries(F).filter(([l,v])=>v&&v.trim()).map(([l,v])=>[idx(l),v.trim()]).filter(([i])=>i>=0);
 rows.forEach(r=>{let ok=true;for(const [i,v] of fs){const tx=r.cells[i]?.textContent||'',cv=cellVal(tx),n=numberBR(v)??NaN;
  if(typeof cv==='number'&&Number.isFinite(n)){if(!(cv>=n))ok=false}else if(!norm(tx).includes(norm(v)))ok=false;if(!ok)break}r.hidden=!ok});
 if(S){const i=idx(S.l);if(i>=0){rows.sort((a,b)=>{const x=cellVal(a.cells[i]?.textContent),y=cellVal(b.cells[i]?.textContent);if(x==null)return 1;if(y==null)return -1;return typeof x==='number'&&typeof y==='number'?S.d*(x-y):S.d*String(x).localeCompare(String(y),'pt-BR')});rows.forEach(r=>body.appendChild(r))}}}
function decorate(){try{
 document.querySelectorAll('#mxPage .mk-card,#mxPage .cc-card,#mxPage .mx-card,#mxPlotCard,#mxPage .mx-mapcard,#mxEq .mx-card .mx-card,#rtPrem,#areaBox:not(:empty),#mxExs .mx-card,#coePayoff:not(:empty)').forEach(el=>{if(el.querySelector('svg,canvas'))fsBtn(el)});
 const ov=$('overallRows')?.closest('table');if(ov)colsFor(ov,'over',ov.closest('section'));
 const rt=$('ranking')?.closest('table');if(rt){const rid=MX.page==='realoc'?'rankrl':'rank';document.querySelectorAll('.mx-colsbar[data-for="'+(rid==='rank'?'rankrl':'rank')+'"]').forEach(b=>b.remove());colsFor(rt,rid,rt.closest('section'))}
 document.querySelectorAll('#mxPage .cc-t').forEach(t=>colsFor(t,'cc',t.parentElement));document.querySelectorAll('#mxPage .mk-t').forEach((t,k)=>{const c=t.closest('.mk-card,.mx-card');if(!c)return;const hd=t.tHead?.textContent||'';const id=t.dataset.mxid||(/Ganho × CDI/.test(hd)?'mk':'mk'+k);colsFor(t,id,c);if(id==='mk')tblEnh(t,'mk')})}catch(e){console.error(e)}}
new MutationObserver(()=>{clearTimeout(MX.decT);MX.decT=setTimeout(decorate,120)}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.fullscreenElement)document.exitFullscreen()});



// botão de fechar (×) em todas as janelas
function dlgX(d){if(!d||d.querySelector(':scope>.mx-dlgx'))return;const b=document.createElement('button');b.type='button';b.className='mx-dlgx';b.setAttribute('aria-label','Fechar');b.title='Fechar (Esc)';b.textContent='×';
 b.onclick=()=>{if(d.id==='modal'&&typeof modalClose==='function'){try{modalClose();return}catch(_){}}d.close()};d.prepend(b)}
document.querySelectorAll('dialog').forEach(dlgX);
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1){if(n.tagName==='DIALOG')dlgX(n);n.querySelectorAll?.('dialog').forEach(dlgX)}}).observe(document.body,{childList:true,subtree:true});
/* ---------- 10b. tela inicial: importação + premissas (como no Painel) ---------- */
const _srcV=$('srcView');ov.classList.add('mx-entry');
ov.innerHTML='<div class="ovh"><div class="brand"><i>RF</i><b>Mesa RF</b></div><span class="mx-step on"><i>1</i>Importação e premissas</span><span class="mx-sdash">—</span><span class="mx-step"><i>2</i>Análise</span><span style="flex:1"></span><button type="button" id="mxOvX">Ir para a análise →</button></div>'+
 '<div class="mx-ew"><div><h1>Antes de começar</h1><p class="muted">Suba a carteira do cliente e as planilhas de títulos do dia, e confira a projeção de juros que todas as contas usam. Você volta aqui quando quiser pelos botões <b>Premissas</b> e <b>Importação</b> no topo.</p></div>'+
 '<section class="mx-ec mx-ecli" id="mxECli"></section>'+
 '<div class="mx-eg"><section class="mx-ec" id="mxEImp"><div id="mxOvB"></div></section>'+
 '<section class="mx-ec" id="mxEPrem"><h2>Premissas e juros futuros</h2><p class="muted">O gráfico mostra a Selic e o IPCA históricos e a projeção aplicada (Boletim Focus, a menos que você edite). Valem para os dois usos. Clique em <b>Salvar premissas</b> para refazer as contas.</p><div id="mxERt"></div><div id="mxEForm"></div></section></div>'+
 '<section class="mx-ec"><h2>O que você vai fazer?</h2><div class="mx-emodes">'+MODES.map(([k,tt,s])=>'<button type="button" class="mx-emode" data-emode="'+k+'"><i></i><span><b>'+tt+'</b><small>'+s+'</small></span></button>').join('')+'<button type="button" class="mx-ego" id="mxEGo">Ir para a análise →</button></div></section></div>';
$('mxOvB').appendChild(_srcV);
{const f=$('settings');$('mxEForm').appendChild(f);f.querySelectorAll('[data-close]').forEach(b=>b.remove());const sb=f.querySelector('button.primary');if(sb)sb.textContent='Salvar premissas';
 f.addEventListener('submit',()=>setTimeout(()=>{try{entryPrem();mxChips();message('Premissas salvas. Todas as contas foram refeitas.')}catch(e){console.error(e)}},0))}
function entryModes(){ov.querySelectorAll('[data-emode]').forEach(b=>b.classList.toggle('on',b.dataset.emode===MX.mode))}
ov.querySelectorAll('[data-emode]').forEach(b=>b.onclick=()=>{setMode2(b.dataset.emode);entryModes()});
function entryGo(){try{flushSaves()}catch(_){}closeOv();mxGo(MX.mode==='completo'?MX.comp:MX.mode)}
$('mxOvX').onclick=entryGo;$('mxEGo').onclick=entryGo;
function entryPrem(){const F=$('settings').elements;
 for(const [k,v] of Object.entries(model.params)){const f=F.namedItem(k);if(f&&!Array.isArray(v)&&!(f instanceof RadioNodeList))f.value=v??''}
 try{if(!model.params.reinvType)F.reinvType.value='cdi';reinvUI()}catch(_){}try{curveEditor('cdi');curveEditor('ipca')}catch(_){}
 try{rtPremRender()}catch(e){console.error(e)}const rp=$('rtPrem');if(rp&&rp.parentNode!==$('mxERt'))$('mxERt').appendChild(rp)}
function entryCli(){const el=$('mxECli');if(!el)return;const S=clientStore(),cur=model.clientId,L=[...S.list].sort((p,q)=>q.updated<p.updated?-1:1);
 el.innerHTML='<h2>Cliente</h2><div class="mx-cli"><label>Análise aberta <select id="mxECliSel">'+L.map(x=>'<option value="'+esc(x.id)+'"'+(x.id===cur?' selected':'')+'>'+esc(x.name)+' · '+(x.data?.positions?.length||0)+' posições</option>').join('')+'</select></label>'+
  '<span class="mx-cli-or">ou</span><input id="mxECliNew" placeholder="Nome do cliente para nova análise"><button type="button" class="primary" id="mxECliGo">+ Nova análise</button><button type="button" class="mx-link" id="mxECliAll">Gerenciar clientes</button></div>'+
  '<p class="muted" style="margin:6px 0 0">Cada cliente guarda a própria carteira, as trocas marcadas e os COEs. As planilhas do dia e as premissas valem para todos.</p>';
 const refresh=()=>setTimeout(()=>{try{showSources();entryCli();mxChips()}catch(e){console.error(e)}},60);
 $('mxECliSel').onchange=e=>{if(e.target.value!==model.clientId){clientOpen(e.target.value);refresh()}};
 const go=()=>{const v=$('mxECliNew').value.trim();if(!v)return $('mxECliNew').focus();clientNew(v);refresh()};
 $('mxECliGo').onclick=go;$('mxECliNew').onkeydown=e=>{if(e.key==='Enter')go()};$('mxECliAll').onclick=()=>clientsModal()}
function openEntry(sec){showSources();entryPrem();entryModes();entryCli();
 setTimeout(()=>{const el=sec==='prem'?$('mxEPrem'):sec==='imp'?$('mxEImp'):null;if(el)ov.scrollTo({top:el.offsetTop-80,behavior:'smooth'});else ov.scrollTo(0,0)},60)}
openPrem=function(){openEntry('prem')};
$('mxChPrem').onclick=()=>openEntry('prem');
document.addEventListener('click',e=>{const b=e.target.closest('[data-open="config"]');if(b&&!b.closest('#mxEPrem')){e.preventDefault();e.stopImmediatePropagation();openEntry('prem')}},true);
/* ---------- 10c. base padrão: planilhas do dia embutidas no app ---------- */
// Valem até o usuário subir uma planilha da mesma categoria. Nunca substituem planilhas do usuário.
const BASE=(()=>{try{const e=$('mesaBase');return e?JSON.parse(e.textContent):null}catch(e){console.error(e);return null}})();
const KEY_BASE='mesarf.mesa.base.v1';
function isBaseOffer(o){return !!o.baseApp||/^Exemplo ·/.test(o.source||'')}
function baseApply(force){if(!BASE||!BASE.offers?.length)return false;
 const cur=lsGet(KEY_BASE,'');if(!force&&cur===BASE.data&&model.offers.length)return false;
 const user=model.offers.filter(o=>!isBaseOffer(o)),uc=new Set(user.filter(o=>o.source!=='Cadastro manual'&&!o.manual).map(o=>o.category));
 const add=BASE.offers.filter(o=>!uc.has(o.category)).map(o=>structuredClone(o));
 model.offers=[...user,...add];model.sources=null;try{enrichPositions()}catch(_){}try{MKC=new WeakMap();MKCR=new WeakMap()}catch(_){}save();lsSet(KEY_BASE,BASE.data);return true}
try{if(baseApply(false)){try{resetView()}catch(_){}}}catch(e){console.error(e)}
// data das planilhas em uso, por categoria (a mais recente de cada)
function baseDates(){const by={};for(const o of model.offers){if(!sourceAllowed(o.source))continue;const c=o.category||'Outros',t=(o.importedAt||'').slice(0,10);if(t&&(!by[c]||t>by[c].t))by[c]={t,base:!!o.baseApp}}return by}
function baseDateLbl(){const by=baseDates(),ds=[...new Set(Object.values(by).map(x=>x.t))].sort();if(!ds.length)return {txt:'',old:false};
 const f=d=>d.slice(8,10)+'/'+d.slice(5,7),hoje=iso(today()),old=ds[0]<hoje;
 return {txt:'planilhas de '+(ds.length===1?f(ds[0]):f(ds[0])+' a '+f(ds.at(-1))),old,all:Object.entries(by).map(([c,x])=>c+': '+x.t.split('-').reverse().join('/')+(x.base?' (base do app)':'')).join(' · ')}}
{const _mc=mxChips;mxChips=function(){_mc.apply(this,arguments);try{const ci=$('mxChImp'),L=baseDateLbl();if(!L.txt)return;const h=ci.innerHTML,nh=h.replace(/(<\/b>) de \d+ planilhas?/,'$1 · <b class="mx-bdate'+(L.old?' old':'')+'">'+esc(L.txt)+'</b>');ci.innerHTML=nh!==h?nh:h+' · <b class="mx-bdate'+(L.old?' old':'')+'">'+esc(L.txt)+'</b>';ci.title=L.all+(L.old?' · há planilha anterior a hoje: suba as de hoje para atualizar':'');if(L.old)ci.classList.add('warn')}catch(e){console.error(e)}}}
/* ---------- 10d. tabelas de títulos no formato do site do banco ---------- */
// taxa Mín/Máx empilhada, selo de isento ao lado do nome, risco em quadrado colorido
function riskCls(v){return v<=5?'lo':v<=29?'md':'hi'}
function skinTables(){let M=null;const off=uid=>{if(!M){M=new Map();for(const o of model.offers)M.set(o.uid,o)}return M.get(uid)};
 document.querySelectorAll('#mxPage .mk-t,#mxPage .cc-t,#ranking,#overallRows').forEach(tb=>{const table=tb.tagName==='TABLE'?tb:tb.closest('table');if(!table||!table.tHead)return;table.classList.add('mx-bk');
  const hs=[...table.tHead.rows[0].cells].map(th=>th.textContent.replace(/[▾▴?]/g,'').trim());
  const iT=hs.findIndex(h=>/^Taxa/.test(h)),iR=hs.findIndex(h=>/^Risco/.test(h));const iX=hs.map((h,i)=>/^(Origem|Emissor|Setor)/.test(h)?i:-1).filter(i=>i>=0);
  for(const tr of table.tBodies[0]?.rows||[]){if(tr.dataset.sk)continue;tr.dataset.sk=1;
   const uid=tr.dataset.mkrow||tr.dataset.nvp||tr.querySelector('[data-editrank]')?.dataset.editrank;const o=uid?off(uid):null;
   iX.forEach(i=>tr.cells[i]?.classList.add('mx-tx'));
   if(o){const nc=tr.cells[0]?.querySelector('b')?tr.cells[0]:tr.cells[1];if(nc)nc.classList.add('mx-tcol');const b=nc&&nc.querySelector('b');
    if(b&&!b.closest('.mx-nm')){const w=document.createElement('span');w.className='mx-nm';b.before(w);w.appendChild(b);if(o.exempt)w.insertAdjacentHTML('beforeend','<i class="mx-isen" title="Isento de IR">$</i>');const sm=w.nextElementSibling;if(sm&&sm.tagName==='SMALL'&&nc.dataset.sm!=='1'){nc.dataset.sm='1';sm.classList.add('mx-code')}}
    const c=iT>=0&&tr.cells[iT];if(c&&o.rateMin&&o.rateMax&&(o.rateMin.value!==o.rateMax.value||o.rateMin.type!==o.rateMax.type)){const sw=bandNow()==='max'&&MX.page!=='realoc',r1=sw?o.rateMax:o.rateMin,r2=sw?o.rateMin:o.rateMax;c.innerHTML='<b>'+esc(rateLabel(r1))+'</b><span class="mx-tmax"> '+esc(rateLabel(r2))+'</span>';c.title=sw?'Em cima: taxa máxima da planilha. Embaixo: taxa mínima.':'Em cima: taxa mínima da planilha. Embaixo: taxa máxima.'}}
   const rc=iR>=0&&tr.cells[iR];if(rc){const v=numberBR(rc.textContent);if(Number.isFinite(v))rc.innerHTML='<span class="mx-risk '+riskCls(v)+'">'+v+'</span>'}}})}
{const _d=decorate;decorate=function(){_d.apply(this,arguments);try{skinTables()}catch(e){console.error(e)}}}
/* ---------- 10e. versões, explicação das colunas de taxa e colunas reordenáveis ---------- */
function verOpen(){const body=modal('Mesa RF '+MX_VER+' · o que mudou','<form class="mx-verf"><label>Código <input name="code" autocomplete="off" style="width:90px"></label> <button type="submit" class="primary">Ver log</button></form><div class="mx-verb"></div>');
 const f=body.querySelector('form'),out=body.querySelector('.mx-verb');setTimeout(()=>f.elements.code.focus(),30);
 f.onsubmit=e=>{e.preventDefault();const k=f.elements.code.value.trim().toLowerCase();if(k!=='xp'){out.innerHTML='<p class="muted">Código incorreto.</p>';return}
  const b=Uint8Array.from(atob(MX_LOG),ch=>ch.charCodeAt(0)).map((x,i)=>x^k.charCodeAt(i%2));out.innerHTML=new TextDecoder().decode(b);f.hidden=true}}
$('mxVer').onclick=verOpen;
const COLTIP=[[/^Equivalente tributado\s*tudo/,'Quanto um título com IR (como um CDB) precisaria pagar para deixar no bolso o mesmo que este isento. Conta rápida: faz de conta que tudo é pago no vencimento e desconta um IR só, o do prazo total. Se o título já tem IR, mostra a própria taxa.'],
 [/^Líquida/,'Taxa líquida de IR. Tributados: gross-down pela alíquota do prazo total (F líquido = 1 + (F − 1) × (1 − IR)). Isentos: a própria taxa.'],
 [/^Equivalente tributado\s*cupons a/,'Quanto um título com IR precisaria pagar para empatar, descontando de cada cupom o IR da sua data e reaplicando os cupons no CDI até o vencimento (nos dois títulos). A conta mais próxima do que o cliente terá.'],[/^Equivalente tributado\s*cupons parados/,'Igual, mas com os cupons parados em caixa, sem render, até o vencimento. Mostra só o efeito do IR cobrado em cada data.'],
 [/^Taxa da planilha|^Taxa$/,'Taxa mínima (em negrito) e máxima da planilha. As contas usam a mínima (mude em Premissas).'],
 [/^Líq\. a\.a\./,'Rendimento líquido de IR ao ano até o vencimento.'],[/^Ganho × CDI/,'Ganho líquido em R$ sobre aplicar o mesmo valor a x% do CDI no mesmo prazo, com cupons reaplicados na premissa.']];
const KEY_ORD='mesarf.mesa.ordem.v1';
function colOrder(table){const id=table.dataset.mxcols;if(!id||!table.tHead)return false;
 const hr=table.tHead.rows[0],labs=[...hr.cells].map(colKey);
 // ordem original do motor (o corpo sempre chega nela a cada nova renderização)
 if(!table._orig)table._orig=labs.slice();labs.forEach(l=>{if(!table._orig.includes(l))table._orig.push(l)});
 const orig=table._orig.filter(l=>labs.includes(l));if(orig.length!==labs.length)return false;
 const ord=lsGet(KEY_ORD,{})[id]||[];
 const target=orig.slice().sort((a,b)=>{const x=ord.indexOf(a),y=ord.indexOf(b);return (x<0?1e3+orig.indexOf(a):x)-(y<0?1e3+orig.indexOf(b):y)}),sig=target.join('\u0001');
 const perm=(r,from)=>{const cs=[...r.cells];target.forEach(l=>{const k=from.indexOf(l);if(k>=0)r.appendChild(cs[k])})};
 let hdr=false;
 if(labs.join('\u0001')!==sig){[...table.tHead.rows].forEach(r=>{if(r.cells.length===labs.length)perm(r,labs)});hdr=true}
 for(const r of (table.tBodies[0]?.rows||[])){if(r.dataset.mxo===sig)continue;const from=r.dataset.mxo?r.dataset.mxo.split('\u0001'):orig;if(r.cells.length!==from.length)continue;perm(r,from);r.dataset.mxo=sig}
 return hdr}
function colDrag(table){const hr=table.tHead.rows[0];[...hr.cells].forEach(th=>{if(th.dataset.drg)return;th.dataset.drg=1;th.draggable=true;
  th.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/mxcol',colKey(th));e.dataTransfer.effectAllowed='move';th.classList.add('mx-dragging')});
  th.addEventListener('dragend',()=>th.classList.remove('mx-dragging'));
  th.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('text/mxcol')){e.preventDefault();th.classList.add('mx-dropto')}});
  th.addEventListener('dragleave',()=>th.classList.remove('mx-dropto'));
  th.addEventListener('drop',e=>{th.classList.remove('mx-dropto');const from=e.dataTransfer.getData('text/mxcol'),to=colKey(th);if(!from||from===to)return;e.preventDefault();
   const id=table.dataset.mxcols;const labs=[...hr.cells].map(colKey).filter(l=>l!==from);labs.splice(labs.indexOf(to),0,from);
   const S=lsGet(KEY_ORD,{});S[id]=labs;lsSet(KEY_ORD,S);colOrder(table);colsFor(table,id,null)})})}
{const _d=decorate;decorate=function(){_d.apply(this,arguments);try{document.querySelectorAll('table[data-mxcols]').forEach(t=>{if(!t.tHead)return;if(colOrder(t))colsFor(t,t.dataset.mxcols,null);colDrag(t);
  [...t.tHead.rows[0].cells].forEach(th=>{const l=colKey(th),c=COLTIP.find(([rx])=>rx.test(l));if(c&&th.title!==c[1]){th.title=c[1];if(!th.querySelector('.mx-tq'))th.insertAdjacentHTML('beforeend',' <span class="mx-tq">?</span>')}})})}catch(e){console.error(e)}}}
/* ---------- 11. início ---------- */
$('appVer').textContent='Mesa RF '+MX_VER;
function boot(){undoOld();setMode2(MX.mode);mxFilt(lsGet('mesarf.mesa.trilho.v1',true)!==false);mxGo(MX.mode==='completo'?MX.comp:MX.mode);openEntry()}
if(document.readyState==='complete')setTimeout(boot,0);else window.addEventListener('load',()=>setTimeout(boot,0));
/* ---------- 10e2. taxa mínima ou máxima: botão no topo (saiu das premissas) ---------- */
function bandUI(){const b=bandNow();document.querySelectorAll('.mx-band [data-band]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.band===b)));const s=$('settings')?.elements?.band;if(s)s.value=b}
{const s=$('settings')?.elements?.band;if(s){const l=s.closest('label');if(l)l.hidden=true}}
document.querySelectorAll('.mx-band [data-band]').forEach(x=>x.onclick=()=>{const k=x.dataset.band;if(bandNow()===k)return;model.params.band=k;bandUI();try{save()}catch(_){}
 try{if(typeof resetView==='function')resetView()}catch(e){console.error(e)}MK.P=null;try{mxGo(MX.page||MX.mode)}catch(e){console.error(e)}try{mxChips()}catch(_){}
 message('Contas refeitas pela taxa '+(k==='max'?'máxima':'mínima')+' da planilha.')});
bandUI();
/* ---------- 10f. contas pela taxa mínima E pela máxima, sempre rotuladas ---------- */
// Lista do Mercado: Bruta equiv./Líquida, Líq. a.a. e Ganho × CDI mostram a conta pela mínima (em cima) e pela máxima (embaixo).
// Trocas e carteira: as contas usam a taxa escolhida em Premissas; o cabeçalho diz qual.
const ALTC=new WeakMap(),ALTCR=new WeakMap();
function bandNow(){return model.params.band==='max'?'max':'min'}
function altRows(P){const C=MK.reinv?ALTCR:ALTC;let m=C.get(P);if(m)return m;const b=model.params.band,Q={...P};
 model.params.band=bandNow()==='max'?'min':'max';let L=[];try{L=mkRows(Q)}finally{model.params.band=b}
 m=new Map(L.map(x=>[x.o.uid,[x,Q]]));C.set(P,m);return m}
const MM_COLS=/^(Equivalente tributado\s*tudo|Líquida|Eixo|Líq\. a\.a\.|Ganho × CDI)/;
const BAND_COLS=/^(Líquido de IR|Ganho a\.a\.|Diferença na data|Diferença \(VP\)|% via reinvest|Trocar líquido|Equivalente tributado\s*cupons|ROA)/;
function mmCell(td,a,b){if(a===b){td.innerHTML='<b>'+a+'</b>';return}td.innerHTML='<b>'+a+'</b><span class="mx-tmax"> '+b+'</span>'}
function bandTables(){const P=MK.P,bn=bandNow(),lab=bn==='max'?'taxa máx.':'taxa mín.';
 document.querySelectorAll('table.mx-bk').forEach(table=>{const ths=[...table.tHead.rows[0].cells],hs=ths.map(colKey);
  const isMk=!!table.querySelector('tr[data-mkrow],tr[data-nvp]');
  ths.forEach((th,i)=>{const h=hs[i];const two=bn==='max'?'taxa máx. / mín.':'taxa mín. / máx.',tip=bn==='max'?'Em cima: pela taxa máxima. Embaixo: pela taxa mínima.':'Em cima: pela taxa mínima. Embaixo: pela taxa máxima.';
   if(MX.page==='realoc'&&/^Taxa/.test(h)&&table.querySelector('.mx-tmax')){th.dataset.band='mín / máx'}else if((/^Taxa/.test(h)&&table.querySelector('.mx-tmax'))||(isMk&&MM_COLS.test(h))||(/^(Líquido de IR|Ganho a\.a\.|Dif\. no venc|Diferença|% via reinvest|Trocar líquido)/.test(h)&&['ranking','overallRows'].includes(table.tBodies[0]?.id))){th.dataset.band=two;th.dataset.bandTip=tip}else if(BAND_COLS.test(h))th.dataset.band=lab;else delete th.dataset.band});
  if(!isMk||!P)return;const cols=hs.map((h,i)=>MM_COLS.test(h)?i:-1).filter(i=>i>=0);if(!cols.length)return;
  const X=new Map(mkRows(P).map(x=>[x.o.uid,x])),A=altRows(P),idx=MK.idx||'all',amt=MK.amt>0?MK.amt:100000;
  for(const tr of table.tBodies[0]?.rows||[]){const u=tr.dataset.mkrow||tr.dataset.nvp;if(!u||tr.dataset.mm===String(bn))continue;tr.dataset.mm=bn;
   const x=X.get(u),ax=A.get(u);if(!x||!ax)continue;const [y,Q]=ax;
   const calc=(z,p,alt)=>{const b0=model.params.band;if(alt)model.params.band=bn==='max'?'min':'max';
    try{const g=nvGain(z,amt,p);return {eixo:mkFmt(mkVal(z,idx),idx),la:pctF((Math.pow(Math.max(nvNF(z,p),1e-9),1/Math.max(z.yrs,.08))-1)*100),g:Number.isFinite(g)?signed(g):'—',gv:g}}finally{model.params.band=b0}};
   const cur=calc(x,P,false),oth=calc(y,Q,true),mn=bn==='min'?cur:oth,mx=bn==='min'?oth:cur;
   for(const i of cols){const td=tr.cells[i];if(!td)continue;const h=hs[i],k=/^Líq\. a\.a\./.test(h)?'la':/^Ganho/.test(h)?'g':'eixo';
    const top=bn==='max'?mx:mn,bot=bn==='max'?mn:mx;mmCell(td,top[k],bot[k]);td.title=bn==='max'?'Em cima: pela taxa máxima. Embaixo: pela taxa mínima.':'Em cima: pela taxa mínima. Embaixo: pela taxa máxima.';
    if(k==='g'){td.classList.toggle('mx-pos',top.gv>=0);td.classList.toggle('mx-neg',top.gv<0)}}}})}
{const _d=decorate;decorate=function(){_d.apply(this,arguments);try{bandTables()}catch(e){console.error(e)}}}
// Trocas e carteira: cada conta também pela outra taxa (mínima em cima, máxima embaixo)
function withAlt(fn){const b=model.params.band;model.params.band=bandNow()==='max'?'min':'max';try{return fn()}finally{model.params.band=b}}
const ALTP=new WeakMap();function altP(P){let q=ALTP.get(P);if(!q){q={...P};ALTP.set(P,q)}return q}
function zAlt(a,o,P){return withAlt(()=>{try{return compute0(a,o,altP(P))}catch(e){return null}})}
const RK_F=[[/^Líquido de IR/,(a,z)=>{const e=irOf(z);return e?pct(e.netAA):'—'}],[/^Ganho a\.a\./,(a,z)=>z.R.ok?bpsText(z.R.bps):'—'],
 [/^Dif\. no venc\. atual/,(a,z)=>{const v=withAlt(()=>dAt(a,z,'cur'));return Number.isFinite(v)?signed(v):'—'}],[/^Dif\. no venc\. novo/,(a,z)=>{const v=withAlt(()=>dAt(a,z,'new'));return Number.isFinite(v)?signed(v):'—'}],
 [/^Diferença na data/,(a,z)=>z.R.ok?signed(z.R.diff):'—'],[/^% via reinvest/,(a,z)=>{const v=z.R.ok?reinvShare(z.R):NaN;return Number.isFinite(v)?dec.format(v).replace(/,00$/,'')+'%':'—'}],
 [/^Diferença \(VP\)/,(a,z)=>z.R.ok?signed(z.R.pvDiff):'—'],[/^Trocar líquido/,(a,z)=>z.R.ok?money(z.R.swapAtEval):'—']];
function bandSwapRows(){const P=params(),bn=bandNow();
 const one=(tb,hdr,pairs)=>{if(!tb||!hdr)return;const hs=[...hdr.rows[0].cells].map(colKey),cols=[];hs.forEach((h,i)=>{const f=RK_F.find(r=>r[0].test(h));if(f)cols.push([i,f[1]])});if(!cols.length)return;
  [...tb.rows].forEach((tr,i)=>{const pr=pairs(i);if(!pr||tr.dataset.mb===bn)return;const [a,z]=pr;if(!a||!z||!z.R||!z.R.ok)return;const o=z.o;
   if(!o.rateMin||!o.rateMax||(o.rateMin.value===o.rateMax.value&&o.rateMin.type===o.rateMax.type)){tr.dataset.mb=bn;return}
   const y=zAlt(a,o,P);if(!y||!y.R||!y.R.ok)return;tr.dataset.mb=bn;
   for(const [ci,f] of cols){const td=tr.cells[ci];if(!td||td.querySelector('.mx-tmax'))continue;const v=f(a,y);const b=td.querySelector('b');
    const lab=bn==='max'?'taxa mín.: ':'taxa máx.: ';
    if(b&&td.classList.contains('irq')){b.insertAdjacentHTML('afterend','<span class="mx-tmax" title="Pela '+lab.replace(': ','')+'">'+v+'</span>')}
    else td.insertAdjacentHTML('beforeend','<span class="mx-tmax" title="Pela '+lab.replace(': ','')+'">'+v+'</span>');
    td.title=(bn==='max'?'Em cima: taxa máxima · embaixo: taxa mínima':'Em cima: taxa mínima · embaixo: taxa máxima')}})};
 if(model.positions.length)try{const a=currentPosition();one($('ranking'),$('rankHead'),i=>typeof ranked!=='undefined'&&ranked[i]?[a,ranked[i]]:null)}catch(e){console.error(e)}
 try{one($('overallRows'),$('overHead'),i=>Array.isArray(overShown)&&overShown[i]?[overShown[i].a,overShown[i].best]:null)}catch(e){console.error(e)}}
{const _d=decorate;decorate=function(){_d.apply(this,arguments);try{bandSwapRows()}catch(e){console.error(e)}}}
// fluxo ✎ e editar ao lado do nome em todas as tabelas de títulos (Mercado, Carteira, Concentração)
function actHTML(kind,id){return '<span class="mx-act"><button type="button" data-mxfl="'+kind+'" data-id="'+esc(id)+'" title="Ver e corrigir datas de juros e amortização">fluxo ✎</button><button type="button" data-mxed="'+kind+'" data-id="'+esc(id)+'" title="'+(kind==='o'?'Editar taxas, vencimento, rating, risco e isenção':'Revisar os dados da posição')+'">editar</button></span>'}
function actAdd(td,kind,id){if(!td||td.querySelector('.mx-act'))return;const b=td.querySelector('.mx-nm')||td.querySelector('b')||td.querySelector('.tname');if(b)b.insertAdjacentHTML('afterend',actHTML(kind,id));else td.insertAdjacentHTML('beforeend',actHTML(kind,id))}
function actLinks(){
 document.querySelectorAll('#mxPage tr[data-mkrow],#mxPage tr[data-nvp]').forEach(tr=>{const u=tr.dataset.mkrow||tr.dataset.nvp;actAdd(tr.querySelector('td.mx-tcol')||tr.cells[0],'o',u)});
 const ov=$('overallRows');if(ov&&Array.isArray(overShown)){const hs=[...($('overHead')?.rows[0]?.cells||[])].map(colKey),ia=hs.findIndex(h=>/^Melhor alternativa/.test(h));
  [...ov.rows].forEach((tr,i)=>{const x=overShown[i];if(!x)return;let pi=model.positions.indexOf(x.a);if(pi<0)pi=model.positions.findIndex(q=>q.id!=null&&q.id===x.a.id);if(pi>=0)actAdd(tr.cells[0],'p',pi);if(x.best&&ia>=0)actAdd(tr.cells[ia],'o',x.best.o.uid)})}
 document.querySelectorAll('#mxPage table.cc-t tbody tr').forEach(tr=>{const nm=(tr.cells[0]?.querySelector('b')?.textContent||'').trim().toUpperCase(),cd=(tr.cells[0]?.querySelector('.cc-src')?.textContent||'').trim().toUpperCase();if(!nm)return;let pi=model.positions.findIndex(a=>String(a.name||'').trim().toUpperCase()===nm);if(pi<0&&cd)pi=model.positions.findIndex(a=>String(a.code||'').toUpperCase()===cd);if(pi<0)pi=model.positions.findIndex(a=>String(a.name||'').toUpperCase().startsWith(nm.replace(/…$/,'')));if(pi>=0)actAdd(tr.cells[0],'p',pi)})}
document.addEventListener('click',e=>{const f=e.target.closest('[data-mxfl]'),d=e.target.closest('[data-mxed]');if(!f&&!d)return;e.preventDefault();e.stopPropagation();
 const el=f||d,k=el.dataset[f?'mxfl':'mxed'],id=el.dataset.id;
 if(k==='o'){const o=model.offers.find(x=>x.uid===id);if(!o)return;if(f)openFlow(o,o.maturity,'offer');else{showSim();simTab('New');offerEdit(id)}}
 else{const a=model.positions[+id];if(!a)return;if(f)openFlow(a,a.maturity,'position');else{index=+id;try{SV.pos=+id}catch(_){}$('revise').click()}}},true);
{const _d=decorate;decorate=function(){_d.apply(this,arguments);try{actLinks()}catch(e){console.error(e)}}}
/* ---------- 10f2. coluna opcional "Ticker" (oculta até o usuário ligar em "Adicionar ou tirar colunas") ---------- */
const KEY_TK='mesarf.mx.ticker.v1';window.MX_PLOTH=300;
const tkCode=x=>{const c=String((x&&(x.code||x.ticker))||'').trim();return c||'—'};
function tkTable(table,codeOf){if(!table||!table.tHead||!table.tBodies[0])return;const hr=table.tHead.rows[0];if(!hr)return;
 let th=hr.querySelector('th[data-tk]'),pos;
 if(!th){const hs=[...hr.cells];
  th=document.createElement('th');th.dataset.tk='1';th.textContent='Ticker';hr.appendChild(th);
  [...table.tHead.rows].slice(1).forEach(r=>{if(r.cells.length===hs.length){const c=document.createElement('th');c.dataset.tk='1';r.appendChild(c)}})}
 pos=[...hr.cells].indexOf(th);
 [...table.tBodies[0].rows].forEach((tr,k)=>{if(tr.querySelector('td[data-tk]'))return;if(tr.cells.length!==hr.cells.length-1)return;const td=document.createElement('td');td.dataset.tk='1';td.className='mx-tk';let c='—';try{c=codeOf(tr,k)}catch(e){}td.textContent=c;if(tr.dataset.mxo)tr.insertBefore(td,tr.cells[pos]||null);else tr.appendChild(td)})}
function tickerCols(){
 const off=u=>model.offers.find(o=>o.uid===u);
 const rk=$('ranking');if(rk)tkTable(rk.closest('table'),tr=>{const u=tr.querySelector('[data-editrank]')?.dataset.editrank;return tkCode(off(u))});
 const ov=$('overallRows');if(ov&&Array.isArray(overShown))tkTable(ov.closest('table'),(tr,k)=>tkCode(overShown[k]?.a));
 document.querySelectorAll('#mxPage table').forEach(tb=>{const r=tb.tBodies[0]?.rows[0];if(!r)return;
  if(r.dataset.mkrow||r.dataset.nvp)tkTable(tb,tr=>tkCode(off(tr.dataset.mkrow||tr.dataset.nvp)));
  else if(tb.classList.contains('cc-t'))tkTable(tb,tr=>{const cd=(tr.cells[0]?.querySelector('.cc-src')?.textContent||'').trim();if(cd&&!/\s/.test(cd))return cd;const nm=(tr.cells[0]?.querySelector('b')?.textContent||'').trim().toUpperCase();const a=model.positions.find(a=>String(a.name||'').trim().toUpperCase()===nm)||model.positions.find(a=>String(a.name||'').toUpperCase().startsWith(nm.replace(/…$/,'')));return tkCode(a)})})}
{const _d=decorate;decorate=function(){try{tickerCols()}catch(e){console.error(e)}return _d.apply(this,arguments)}}
{const _d=decorate;decorate=function(){_d.apply(this,arguments);try{const s=document.querySelector('#split.mx-splitw');if(!s)return;s.querySelectorAll('thead th').forEach(th=>{const m={}[th.textContent.trim()];if(m)th.textContent=m});s.querySelectorAll('tbody td:first-child').forEach(td=>{if(!td.title)td.title=td.textContent.replace(/^●\s*/,'')})}catch(e){console.error(e)}}}
/* ---------- 10f3. Completo: verde/vermelho nas diferenças, vencimento do novo título no Resumo ---------- */
const SGN_COLS=/^(Dif\. no venc|Diferença|Ganho a\.a\.|Ganho × CDI|Ganho na data|Diferença na data)/;
function sgnOf(s){s=(s||'').replace(/\s+/g,' ').trim();const m=s.match(/^([+−\-])?\s*(R\$)?\s*\d/);if(!m)return 0;return m[1]==='+'?1:(m[1]==='−'||m[1]==='-')?-1:0}
function sgnColor(){if(MX.mode!=='completo'||MX.page==='realoc')return;
 document.querySelectorAll('table[data-mxcols]').forEach(tb=>{if(!tb.tHead||!tb.tBodies[0])return;const hs=[...tb.tHead.rows[0].cells].map(colKey);const idx=hs.map((h,i)=>SGN_COLS.test(h)?i:-1).filter(i=>i>=0);
  const wr=hs.map((h,i)=>/^(Emissor|Precisa de|Setor)/.test(h)?i:-1).filter(i=>i>=0);[...tb.tBodies[0].rows].forEach(r=>{if(r.cells.length===hs.length)wr.forEach(i=>r.cells[i]?.classList.add('mx-wrap'))});
  [...tb.tBodies[0].rows].forEach(r=>{if(r.cells.length!==hs.length)return;idx.forEach(i=>{const td=r.cells[i];if(!td||td.dataset.sg)return;td.dataset.sg=1;
   let main='';td.childNodes.forEach(n=>{if(!(n.nodeType===1&&n.classList.contains('mx-tmax')))main+=n.textContent});const s=sgnOf(main);td.classList.remove('mx-sgp','mx-sgn');if(s>0)td.classList.add('mx-sgp');else if(s<0)td.classList.add('mx-sgn');
   td.querySelectorAll('.mx-tmax').forEach(x=>{const s2=sgnOf(x.textContent);x.classList.remove('mx-sgp','mx-sgn');if(s2>0)x.classList.add('mx-sgp');else if(s2<0)x.classList.add('mx-sgn')})})})})}
function overVenc(){if(MX.mode!=='completo')return;const ov=$('overallRows');if(!ov||!Array.isArray(overShown))return;const hs=[...($('overHead')?.rows[0]?.cells||[])].map(colKey),ia=hs.findIndex(h=>/^Melhor alternativa/.test(h));if(ia<0)return;
 [...ov.rows].forEach((tr,k)=>{const x=overShown[k],td=tr.cells[ia];if(!x||!x.best||!td||td.querySelector('.mx-nvenc'))return;const d=dateISO(x.best.o.maturity);if(!d)return;td.insertAdjacentHTML('beforeend','<small class="mx-nvenc">vence '+fd(d)+'</small>')})}
{const _d=decorate;decorate=function(){_d.apply(this,arguments);try{overVenc();sgnColor()}catch(e){console.error(e)}}}
/* ---------- 10g. radar da troca: Manter × alternativas em 6 eixos (mais para fora = melhor) ---------- */
const RD_AX=[['g','Garantia'],['r','Rating'],['f','Líquido até o venc. atual'],['l','Líquido até o último venc.'],['s','Menos dependente de reinvestimento'],['d','Duration menor']];
const rdD=v=>v instanceof Date?v:dateISO(v);
const RD_COL=['#1f1f1f','#E0A800','#2e7dd7','#16a34a','#c2410c','#7c3aed'];
function rdSov(t){return /TESOURO|\bNTN|\bLTN|\bLFT/i.test([t.label,t.name,t.instrument].join(' '))}
function rdDur(t,rate,cup,base){if(Number.isFinite(t.duration)&&t.duration>0)return t.duration;const T=Math.max((+rdD(t.maturity)-+base)/(365.25*864e5),.01);if(!cup)return T;const y=Math.max((rate||12)/100,.04);return (1+y)/y*(1-Math.pow(1+y,-T))}
function rdCup(t){const f=t.flow||(typeof autoFlow==='function'?autoFlow(t):null);return !!(f&&f.juros>0)}
function radarData(a,zs,P){const A={...a,maturity:rdD(a.maturity)},base=P.base,rate=r=>{const m=r&&modelRate(r,P);return !m?null:m.type==='ipca'||m.type==='pre'?m.value:effective(m,P)*100};
 const pos=zs.map(z=>{try{return compute0(A,z.o,{...P,evalMode:'pos'}).R}catch(e){return null}}),last=zs.map(z=>{try{return compute0(A,z.o,{...P,evalMode:'last'}).R}catch(e){return null}});
 if(!pos.length||pos.some(R=>!R||!R.ok)||last.some(R=>!R||!R.ok))return null;
 const ED=R=>rdD(R.evalDate||R.T1),D1=ED(pos[0]),D2=new Date(Math.max(...last.map(R=>+ED(R)))),sale=pos[0].reinvested;
 const grow=(v,T)=>{if(+T>=+D2)return v;const F=growF0(rReOf(P),P,T,D2),d=(+D2-+T)/864e5;return v*(1+(F-1)*(1-irRate(d)))};
 const gar=(t,amt)=>rdSov(t)?{v:3,t:'Soberano (Tesouro)'}:fgcCovered(t)?(amt>250000?{v:1.5,t:'FGC (passa de R$ 250 mil)'}:{v:2,t:'FGC'}):{v:1,t:'Crédito privado'};
 const rt=t=>{if(rdSov(t))return {v:20,t:'Soberano'};const s=ratingScore(t.rating);return Number.isFinite(s)?{v:20-s,t:String(t.rating)}:{v:null,t:'sem rating'}};
 const pct=v=>(v*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
 const L=last.map(R=>{const T=ED(R),sw=grow(R.swapAtEval,T),hd=grow(R.holdAtEval,T);const sr=Math.max(0,R.ss?.reinv||0)+(sw-R.swapAtEval),hr=Math.max(0,R.hs?.reinv||0)+(hd-R.holdAtEval);return {R,T,sw,hd,sr,hr}});
 const H=L.reduce((m,x)=>+x.T>+m.T?x:m,L[0]);
 const it=[];
 {const hg=H.hd-sale,cup=rdCup(A)||/COM JUROS|NTN-B|NTN-F/i.test(A.name);
  it.push({nm:'Manter: '+short0(A.name),g:gar(A,+A.sale||0),r:rt(A),f:{v:pos[0].holdAtEval/sale-1,t:money(pos[0].holdAtEval)},l:{v:H.hd/sale-1,t:money(H.hd)},s:{v:hg>0?H.hr/hg:0,t:''},d:{v:rdDur(A,rate(A.rateBuy||A.rateSell),cup,base),t:''}})}
 zs.forEach((z,i)=>{const o=z.o,x=L[i],sg=x.sw-sale;
  it.push({nm:o.label,g:gar(o,sale),r:rt(o),f:{v:pos[i].swapAtEval/sale-1,t:money(pos[i].swapAtEval)},l:{v:x.sw/sale-1,t:money(x.sw)},s:{v:sg>0?x.sr/sg:0,t:''},d:{v:rdDur(o,rate(z.rr||o.rateMin||o.rate),rdCup(o),base),t:''}})});
 it.forEach(x=>{x.f.t=pct(x.f.v)+' · '+x.f.t;x.l.t=pct(x.l.v)+' · '+x.l.t;x.s.t=pct(x.s.v)+' do ganho';x.d.t=x.d.v.toLocaleString('pt-BR',{maximumFractionDigits:1})+' anos'});
 const mm=(k,inv)=>{const vs=it.map(x=>x[k].v).filter(Number.isFinite),lo=Math.min(...vs),hi=Math.max(...vs);it.forEach(x=>{const v=x[k].v;x[k].n=!Number.isFinite(v)?null:hi-lo<1e-9?1:.2+.8*(inv?(hi-v)/(hi-lo):(v-lo)/(hi-lo))})};
 // escalas absolutas (não esticam diferenças pequenas): retorno = proporção do maior; reinvestimento 0–100%; duration 0–12 anos
 const rel=k=>{const hi=Math.max(...it.map(x=>x[k].v).filter(Number.isFinite),1e-9);it.forEach(x=>{const v=x[k].v;x[k].n=Number.isFinite(v)?Math.max(.08,Math.min(1,v/hi)):null})};
 it.forEach(x=>{x.g.n=x.g.v/3;x.r.n=x.r.v==null?null:Math.max(.08,x.r.v/20);x.s.n=Math.max(.08,Math.min(1,1-x.s.v));x.d.n=Math.max(.08,Math.min(1,1-x.d.v/12))});rel('f');rel('l');
 return {it,D1,D2,sale}}
function radarSVG(D,hide){const W=640,H=400,cx=W/2,cy=H/2+6,R=135,n=RD_AX.length,ang=i=>-Math.PI/2+i*2*Math.PI/n,pt=(i,r)=>[cx+Math.cos(ang(i))*R*r,cy+Math.sin(ang(i))*R*r];
 let s='<svg viewBox="0 0 '+W+' '+H+'" width="100%" style="width:100%;min-width:480px;max-width:600px;display:block;margin:0 auto" role="img" aria-label="Radar da troca">';
 [.25,.5,.75,1].forEach(r=>{s+='<polygon points="'+RD_AX.map((_,i)=>pt(i,r).join(',')).join(' ')+'" fill="'+(r===1?'#fafaf7':'none')+'" stroke="#e1e1dc"/>'});
 RD_AX.forEach(([k,lb],i)=>{const [x,y]=pt(i,1),[lx,ly]=pt(i,1.17);s+='<line x1="'+cx+'" y1="'+cy+'" x2="'+x+'" y2="'+y+'" stroke="#e1e1dc"/>';
  const anc=Math.abs(lx-cx)<8?'middle':lx>cx?'start':'end',words=lb.split(' '),lines=[];let cur='';words.forEach(w=>{if((cur+' '+w).trim().length>18){lines.push(cur.trim());cur=w}else cur+=' '+w});lines.push(cur.trim());
  s+='<text x="'+lx+'" y="'+(ly-(lines.length-1)*7+4)+'" text-anchor="'+anc+'" font-size="12.5" font-weight="700" fill="#333">'+lines.map((l,j)=>'<tspan x="'+lx+'" dy="'+(j?14:0)+'">'+esc(l)+'</tspan>').join('')+'</text>'});
 D.it.forEach((x,j)=>{if(hide.has(j))return;const c=RD_COL[j%RD_COL.length],ps=RD_AX.map(([k],i)=>pt(i,x[k].n==null?0:x[k].n));
  s+='<polygon points="'+ps.map(p=>p.join(',')).join(' ')+'" fill="'+c+'" fill-opacity="'+(j?.10:.06)+'" stroke="'+c+'" stroke-width="'+(j?2.2:2.6)+'"'+(j?'':' stroke-dasharray="6 4"')+'/>';
  RD_AX.forEach(([k,lb],i)=>{const [px,py]=ps[i],miss=x[k].n==null;s+='<circle cx="'+px+'" cy="'+py+'" r="'+(miss?5:4)+'" fill="'+(miss?'#fff':c)+'" stroke="'+c+'" stroke-width="1.6"'+(miss?' stroke-dasharray="2 2"':'')+'><title>'+esc(x.nm+' · '+lb+': '+(x[k].t||''))+'</title></circle>'})});
 return s+'</svg>'}
function radarLead(D){const m=D.it[0],z=D.it[1];if(!z)return '';const better=[],worse=[];
 RD_AX.forEach(([k,lb])=>{const a=m[k].n,b=z[k].n;if(a==null&&b==null)return;if(a==null&&b!=null){better.push(lb.toLowerCase());return}if(b==null){worse.push(lb.toLowerCase()+' (sem rating)');return}if(b-a>.04)better.push(lb.toLowerCase());else if(a-b>.04)worse.push(lb.toLowerCase())});
 return '<p class="mx-note" style="margin:6px 0 0"><b>'+esc(mkShort(z.nm,40))+'</b> × Manter: '+(better.length?'melhora em <b class="mx-pos">'+esc(better.join(', '))+'</b>':'não melhora em nenhum eixo')+(worse.length?'; piora em <b class="mx-neg">'+esc(worse.join(', '))+'</b>':'')+'.</p>'}
function rdExit(z){const R=z.R,E=exitInfo(R),pc=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:2})+'%',fg=fgcSwap(z);
 const c=(l,v,cls,i)=>'<div><small>'+l+'</small><b class="'+(cls||'')+'">'+v+'</b>'+(i?'<i>'+i+'</i>':'')+'</div>';
 return '<div class="mx-rdx"><h4>Quanto custa sair hoje</h4><div class="mx-rdxk">'+c('Valor na curva',money(E.curve),'','bruto')+c('Venda hoje',money(E.sale),'','bruto')+
  c(E.des>=0?'Deságio':'Ágio',(E.des>=0?'− ':'+ ')+money(Math.abs(E.des)),E.des>0.5?'mx-neg':E.des<-0.5?'mx-pos':'',pc(Math.abs(E.desPct))+(E.des>=0?' de perda por vender antes':' de ganho por vender antes'))+
  c('IR'+(E.iof>0?' e IOF':'')+' na venda','− '+money(E.ir+E.iof))+c('Líquido para o novo',money(E.net),'mx-strong','é a base de todos os retornos abaixo')+'</div>'+
  '<p class="mx-note" style="margin:6px 0 0">'+(E.des>0.5?'Pela curva, o cliente teria '+money(E.curveNet)+' líquidos; vender hoje deixa '+kMoney(E.lossNet)+' a menos. As contas abaixo já descontam essa perda.':E.des<-0.5?'A venda paga acima da curva: isso ajuda a troca.':'A venda está praticamente no valor da curva.')+'</p>'+
  (fg!=null?'<p class="mx-warn" style="margin:6px 0 0">O novo passa de R$ 250 mil por emissor: acima disso não tem FGC.</p>':'')+'</div>'}
function radarCard(a,zs,P,key,slot){let D=null;try{D=radarData(a,zs.slice(0,5),P)}catch(e){console.error(e)}if(!D)return '';const hide=MX.rdHide&&MX.rdHide.k===key?MX.rdHide.s:new Set();MX.rdHide={k:key,s:hide};
 const leg=D.it.map((x,j)=>'<button type="button" class="mx-rdl'+(hide.has(j)?' off':'')+'" data-rdl="'+j+'"><i style="background:'+RD_COL[j%RD_COL.length]+(j?'':';background:repeating-linear-gradient(90deg,#1f1f1f 0 5px,transparent 5px 8px)')+'"></i>'+esc(mkShort(x.nm,34))+'</button>').join('');
 const z0=zs[0],ex=D.it.map((x,j)=>j?{tx:rateLabel(zs[j-1].rr),vc:dateISO(zs[j-1].o.maturity),is:!!zs[j-1].o.exempt}:{tx:rateText(z0.R.rateOrig||a.rateBuy).replace(/\.$/,''),vc:rdD(a.maturity),is:!!a.exempt});
 const yrs=d=>d?((+d-Date.now())/864e5/365.25).toLocaleString('pt-BR',{maximumFractionDigits:1})+' anos':'',chg=(j,b)=>j&&b?' class="chg"':'';
 const rows=D.it.map((x,j)=>'<tr'+(hide.has(j)?' class="off"':'')+'><td><i class="mx-rdd" style="background:'+RD_COL[j%RD_COL.length]+'"></i>'+esc(mkShort(x.nm,34))+'</td><td>'+esc(ex[j].tx)+'</td><td'+chg(j,ex[j].vc&&ex[0].vc&&Math.abs(+ex[j].vc-+ex[0].vc)>2.6e9)+'>'+(ex[j].vc?fd(ex[j].vc):'—')+'<br><small>'+yrs(ex[j].vc)+'</small></td><td'+chg(j,ex[j].is!==ex[0].is)+'>'+(ex[j].is?'Isento':'Tributado')+'</td><td'+chg(j,x.g.t!==D.it[0].g.t)+'>'+esc(x.g.t)+'</td><td'+chg(j,x.r.t!==D.it[0].r.t)+'>'+esc(x.r.t)+'</td><td class="r">'+esc(x.f.t).replace(' · ','<br><small>')+'</small></td><td class="r">'+esc(x.l.t).replace(' · ','<br><small>')+'</small></td><td class="r">'+esc(x.s.t)+'</td><td class="r">'+esc(x.d.t)+'</td></tr>').join('');
 return '<div class="mx-card mx-chart mx-radar" data-rdkey="'+esc(key)+'"><h3 class="mx-h" style="margin:0 0 6px">Raio-x da troca</h3>'+(z0&&z0.R?rdExit(z0):'')+'<p class="mx-note" style="margin:10px 0 6px">Radar: mais para fora = melhor para o cliente. Retornos líquidos de IR sobre o líquido para o novo ('+money(D.sale)+'), até '+fd(D.D1)+' (vencimento atual) e até '+fd(D.D2)+' (último vencimento; quem vence antes é reaplicado a '+esc(cdiPct(params()))+'). Escalas fixas: garantia em 3 degraus, rating de D a AAA, retornos em proporção ao maior, reinvestimento de 0% a 100% do ganho e duration de 0 a 12 anos (menor = mais para fora). Passe o mouse nos pontos para ver os valores.</p>'+
  (slot?'<div class="mx-rdw2"><div class="mx-rdslot"></div><div class="mx-rdr">'+radarSVG(D,hide)+'<div class="mx-rdleg">'+leg+'</div></div></div>':'<div class="mx-rdw"><div>'+radarSVG(D,hide)+'</div><div class="mx-rdleg">'+leg+'</div></div>')+radarLead(D)+
  '<table class="mx-rdt"><thead><tr><th>Título</th><th>Taxa</th><th>Vencimento</th><th>IR</th><th>Garantia</th><th>Rating</th><th class="r">Líq. até '+fd(D.D1)+'</th><th class="r">Líq. até '+fd(D.D2)+'</th><th class="r">Vindo de reinvest.</th><th class="r">Duration</th></tr></thead><tbody>'+rows+'</tbody></table><p class="mx-note" style="margin:4px 0 0">Destacado em amarelo o que muda em relação ao título atual.</p></div>'}
window.MXRD={radarData:(...a)=>radarData(...a),radarCard:(...a)=>radarCard(...a),rlDet:()=>rlDet()};
function radarBind(host,redraw){host.querySelectorAll('[data-rdl]').forEach(b=>b.onclick=()=>{const s=MX.rdHide.s,j=+b.dataset.rdl;if(s.has(j))s.delete(j);else s.add(j);redraw()})}
// Realocação: abaixo do gráfico do detalhe (Manter, a escolhida e as 2 seguintes de maior ganho)
{const _rd=rlDet;rlDet=function(){_rd.apply(this,arguments);try{const el=$('rlDet');const i=MX.rl,x=(RLI||[]).find((y,k)=>(y.i??k)===i);if(!el||!x||!x.best)return;
 const zs=[x.best,...sAlts(i).filter(z=>z.o.uid!==x.best.o.uid).slice(0,2)],host=document.createElement('div');host.id='mxRdRl';
 const draw=()=>{host.innerHTML=radarCard(x.a,zs,params(),'rl'+i);radarBind(host,draw);requestAnimationFrame(decorate)};
 const ch=el.querySelector('.mx-chart');(ch||el.lastElementChild)?.after(host);draw()}catch(e){console.error(e)}}}
// Troca (Completo): Manter e as alternativas marcadas em "Usar"
{const _te=trocaExtras;trocaExtras=function(){_te.apply(this,arguments);try{if(MX.page!=='troca'||!model.positions.length)return;let host=$('mxRdTr');if(!host){host=document.createElement('div');host.id='mxRdTr';const ds=$('split')||document.querySelector('.mx-dash');(ds||$('mxExitBoxes'))?.after(host)}else{const ds=$('split')||document.querySelector('.mx-dash');if(ds&&host.previousElementSibling!==ds)ds.after(host)}
 const a=currentPosition(),sel=(model.selection[selectionKey()]||[]),zs=(ranked||[]).filter(z=>z.R&&z.R.ok&&sel.includes(z.o.uid));if(!zs.length&&lastFocus)zs.push(lastFocus);
 const pc=$('mxPlotCard');if(pc&&!MX.pcHome&&!host.contains(pc))MX.pcHome=pc.parentElement;
 const draw=()=>{if(pc&&host.contains(pc)&&MX.pcHome)MX.pcHome.prepend(pc);host.innerHTML=zs.length?radarCard(a,zs,params(),'tr'+index,true):'';const sl=host.querySelector('.mx-rdslot');if(sl&&pc)sl.appendChild(pc);radarBind(host,draw);requestAnimationFrame(decorate)};draw()}catch(e){console.error(e)}}}
for(const t of COLTIP){if(String(t[0]).includes('Taxa da planilha'))t[1]='Taxa mínima e máxima da planilha. A taxa escolhida no botão Mínima/Máxima do topo aparece em cima, em negrito, e a outra embaixo. As colunas de conta seguem a mesma ordem (o cabeçalho diz "taxa mín. / máx." ou "taxa máx. / mín."). Colunas com uma taxa só dizem qual usam.'}

/* ---------- 10h. colunas: volta à ordem do motor antes de redesenhar (evita valor na coluna errada) ---------- */
function colUnorder(table){if(!table._orig||!table.tHead)return;const hr=table.tHead.rows[0],labs=[...hr.cells].map(colKey);
 const orig=table._orig.filter(l=>labs.includes(l));if(orig.length!==labs.length||orig.join('\u0001')===labs.join('\u0001'))return;
 const perm=(r,from)=>{const cs=[...r.cells];orig.forEach(l=>{const k=from.indexOf(l);if(k>=0)r.appendChild(cs[k])})};
 [...table.tHead.rows].forEach(r=>{if(r.cells.length===labs.length)perm(r,labs)});
 for(const r of (table.tBodies[0]?.rows||[])){const from=r.dataset.mxo?r.dataset.mxo.split('\u0001'):null;if(from&&r.cells.length===from.length)perm(r,from);delete r.dataset.mxo}}
function colWrap(fn){return function(){document.querySelectorAll('table[data-mxcols]').forEach(t=>{try{colUnorder(t)}catch(e){console.error(e)}});
 const r=fn.apply(this,arguments);document.querySelectorAll('table[data-mxcols]').forEach(t=>{try{if(colOrder(t))colsFor(t,t.dataset.mxcols,null)}catch(e){console.error(e)}});return r}}
render=colWrap(render);renderOverview=colWrap(renderOverview);
{const _d=decorate;decorate=function(){document.querySelectorAll('table[data-mxcols]').forEach(tb=>{try{if([...(tb.tBodies[0]?.rows||[])].some(r=>!r.dataset.mxo&&r.cells.length>1))colUnorder(tb)}catch(e){console.error(e)}});return _d.apply(this,arguments)}}

/* ---------- 11. Gross-up em desenho: fluxo do dinheiro + cascata (v2.21) ---------- */
// Ao abrir um título (Mercado do dia e Nova alocação): o dinheiro até o vencimento em 3 modos
// (tudo no vencimento, cupons reinvestidos, cupons parados) e uma faixa de título isento com taxa ajustável.
// No empate entre as duas pontas, a taxa do tributado é o gross-up (e a do isento, o gross-down).
MK.gxm=MK.gxm||'re';var GXF=null,GXFE=new WeakMap();
const GXF_COL={pri:'#8a8a8a',ir:'#C62828',re:'#0a7d4f',no:'#E0A800',ex:'#5b4fcf'};
const gxfK=v=>{const a=Math.abs(v);return a>=1e6?dec.format(+(v/1e6).toFixed(2))+' mi':a>=1e3?(a>=1e5?Math.round(v/1e3).toLocaleString('pt-BR'):(v/1e3).toLocaleString('pt-BR',{maximumFractionDigits:1}))+' mil':Math.round(v).toLocaleString('pt-BR')};
const GXF_M=[['bullet','Tudo no vencimento'],['re','Cupons reinvestidos'],['no','Cupons parados']];
function gxfHas(x){const f=x.o.flow||autoFlow(x.o);return hasFlow(f)?f:null}
// Resultado de um lado (tributado ou isento) num modo: faixas, IR e resgate líquido
function gxfCalc(x,P,amt,mode,rate,tax){
 const t0=P.base,mat=x.mat,irT=d=>tax?irRate(days(t0,d)):0,fl=gxfHas(x);
 if(mode==='bullet'||!fl){const F=growF0(rate,P,t0,mat),g=amt*(F-1),ir=Math.max(0,g)*irT(mat);
  return {rate,tax,mode,main:{gross:amt*F,ir,net:amt*F-ir,juros:g},cups:[],juros:g,reGain:0,irCup:0,irRe:0,irEnd:ir,irTot:ir,end:amt*F-ir}}
 const rRe=mode==='re'?rReOf(P):{type:'pre',value:0};
 const leg=flowLeg({capital:amt,cost:amt,t0,mat,rate,flow:fl,irAt:irT,P,rRe});
 const ev=leg.events,cups=[];let main={gross:0,ir:0,net:0,juros:0};
 for(const e of ev){if(+e.date>=+mat-864e5){main.gross+=e.juros+e.amort;main.ir+=e.ir;main.net+=e.net;main.juros+=e.juros;continue}
  const g=mode==='re'?e.net*growF(rRe,P,e.date,mat):e.net,irRe=mode==='re'?Math.max(0,g-e.net)*irRate(days(e.date,mat)):0;
  cups.push({d:e.date,juros:e.juros,amort:e.amort,gross:e.juros+e.amort,ir:e.ir,net:e.net,grow:g-e.net,irRe,end:g-irRe,n:1})}
 const sum=k=>cups.reduce((s,c)=>s+c[k],0),juros=ev.reduce((s,e)=>s+e.juros+e.amort,0)-amt;
 const irCup=sum('ir'),irRe=sum('irRe'),reGain=sum('grow'),end=main.net+sum('end');
 return {rate,tax,mode,main,cups,juros,reGain,irCup,irRe,irEnd:main.ir,irTot:irCup+irRe+main.ir,end}}
// Taxa do lado variável que empata com o lado fixo (bisseção; o resultado cresce com a taxa)
function gxfSolve(x,P,mode){let m=GXFE.get(P);if(!m){m=new Map();GXFE.set(P,m)}const k=x.o.uid+'|'+mode+'|'+model.params.band;if(m.has(k))return m.get(k);
 const amt=1e4,tgt=gxfCalc(x,P,amt,mode,x.r,!x.ex).end,ty=x.r.type,v0=x.r.value;
 const f=v=>gxfCalc(x,P,amt,mode,{type:ty,value:v},x.ex).end-tgt;let lo=Math.min(v0*.5,v0-5),hi=Math.max(v0*1.6,v0+5),n=0,r=null;
 try{while(f(lo)>0&&n++<8)lo-=Math.abs(hi-lo);n=0;while(f(hi)<0&&n++<8)hi+=Math.abs(hi-lo);
  if(f(lo)<=0&&f(hi)>=0){for(let i=0;i<46;i++){const c=(lo+hi)/2;if(f(c)<0)lo=c;else hi=c}r=(lo+hi)/2}}catch(e){console.error(e)}
 m.set(k,r);return r}
function gxfRng(x,e){const v0=x.r.value,ty=x.r.type,a=Math.min(v0,e??v0),b=Math.max(v0,e??v0),pad=ty==='cdi'?Math.max(10,(b-a)*.6):Math.max(1.5,(b-a)*.6);
 const st=ty==='cdi'?.5:.05,lo=Math.floor((a-pad)/st)*st,hi=Math.ceil((b+pad)/st)*st;return {lo:ty==='cdi'?Math.max(st,lo):lo,hi,st}}
function gxfPanel(x,P,amt){
 const mode=gxfHas(x)?MK.gxm:'bullet',e=gxfSolve(x,P,mode),key=x.o.uid+'|'+mode;
 if(!GXF||GXF.key!==key||!Number.isFinite(GXF.v))GXF={key,v:Number.isFinite(e)?e:x.r.value};
 GXF.x=x;GXF.P=P;GXF.amt=amt;GXF.mode=mode;GXF.e=e;
 const rg=gxfRng(x,e),ik=x.r.type,has=!!gxfHas(x);
 const tri=M=>{const v=gxfSolve(x,P,M);return Number.isFinite(v)?esc(mkFmt(v,ik)):'—'};
 const varLb=x.ex?'Taxa do tributado':'Taxa do isento';
 return '<div class="gxf" id="gxf"><div class="mk-row" style="justify-content:space-between;align-items:flex-start"><div><p class="mk-sec" style="margin:0">Para onde vai o dinheiro · gross-up em desenho</p>'+
  '<span class="mk-note" style="margin:2px 0 0;display:block">'+esc(kMoney(amt))+' aplicados hoje até '+fd(x.mat)+'. '+(x.ex?'Este título é isento: o desenho mostra um título com IR de mesmos cupons e a taxa que ele precisa pagar para empatar.':'Este título paga IR: o desenho mostra onde o imposto é cobrado e quanto um isento precisa pagar para empatar.')+'</span></div>'+
  '<div class="segs" role="group" aria-label="Modo do gross-up">'+GXF_M.map(([k,t])=>'<button type="button" data-gxfm="'+k+'" aria-pressed="'+(mode===k)+'"'+(!has&&k!=='bullet'?' disabled title="Este título paga tudo no vencimento"':'')+'>'+t+'</button>').join('')+'</div></div>'+
  (has?'':'<p class="mk-note">Este título paga tudo no vencimento: os três modos dão o mesmo resultado.</p>')+
  '<div class="gxf-sum">'+GXF_M.map(([k,t])=>'<button type="button" data-gxfm="'+k+'" class="'+(mode===k?'on':'')+'"'+(!has&&k!=='bullet'?' disabled':'')+'><small>'+(x.ex?'Gross-up':'Isento equivalente')+' · '+t.toLowerCase()+'</small><b>'+tri(k)+'</b></button>').join('')+'</div>'+
  '<div class="gxf-sl"><label for="gxfV">'+varLb+'</label><div class="gxf-tr"><input type="range" id="gxfV" data-gxfv min="'+rg.lo+'" max="'+rg.hi+'" step="'+rg.st+'" value="'+GXF.v+'">'+
  (Number.isFinite(e)?'<span class="gxf-mk" style="left:calc('+((e-rg.lo)/(rg.hi-rg.lo)*100).toFixed(2)+'% + '+(8-16*(e-rg.lo)/(rg.hi-rg.lo)).toFixed(1)+'px)" title="Ponto de empate">▲ empate '+esc(mkFmt(e,ik))+'</span>':'')+
  '</div><b id="gxfVl">'+esc(mkFmt(GXF.v,ik))+'</b><button type="button" class="mx-link" data-gxfe>voltar ao empate</button></div>'+
  '<div id="gxfDraw">'+gxfDraw()+'</div>'+
  '<details class="how"><summary>Como é calculado</summary>'+
  '<p><b>Gross-up</b> é a taxa que um título com IR (como um CDB) precisa pagar para deixar no bolso o mesmo que um título isento (como uma LCA). O desenho faz essa conta na sua frente: arraste a taxa até as duas pontas da direita ficarem iguais. Esse ponto é o gross-up.</p>'+
  '<ol><li><b>Tudo no vencimento</b>: faz de conta que o título paga tudo no fim. Um IR só, pela alíquota do prazo total ('+irPct(irRate(days(P.base,x.mat)))+' neste prazo).</li>'+
  '<li><b>Cupons reinvestidos</b>: cada cupom paga o IR da sua data (22,5% até 6 meses, 20% até 1 ano, 17,5% até 2 anos, 15% depois; ponto vermelho). O que sobra é reaplicado a '+esc(cdiPct(P))+' até o vencimento (faixa verde), e o ganho desse reaplicado também paga IR no fim (ponta vermelha). Vale para os dois títulos, isento ou não.</li>'+
  '<li><b>Cupons parados</b>: igual, mas o cupom fica parado em caixa até o vencimento (faixa amarela), sem render.</li></ol>'+
  '<p>CDI e IPCA mudam ao longo do tempo conforme a projeção das <b>Premissas</b> (período a período, como no resto do app): os cupons e o reaplicado usam a taxa projetada de cada data. Mudou a premissa, o gross-up muda junto. Os números são os mesmos das colunas "Equivalente tributado" da Lista.</p></details></div>'}
function gxfDraw(){const {x,P,amt,mode}=GXF,v={type:x.r.type,value:GXF.v};
 const T=x.ex?gxfCalc(x,P,amt,mode,v,true):gxfCalc(x,P,amt,mode,x.r,true),E=x.ex?gxfCalc(x,P,amt,mode,x.r,false):gxfCalc(x,P,amt,mode,v,false);
 const tLb=(x.ex?'Tributado equivalente':'Este título')+' · '+mkFmt(T.rate.value,x.r.type),eLb=(x.ex?'Este título (isento)':'Isento comparável')+' · '+mkFmt(E.rate.value,x.r.type);
 // faixas de cupom: uma por pagamento; muitas (mensais) viram uma por ano
 let cups=T.cups;if(cups.length>24){const by=new Map();for(const c of cups){const y=c.d.getUTCFullYear(),g=by.get(y);if(!g)by.set(y,{...c});else{for(const k of ['juros','amort','gross','ir','net','grow','irRe','end'])g[k]+=c[k];g.n++}}cups=[...by.values()]}
 const W=840,Lm=150,Rr=W-110,t0=+P.base,t1=+x.mat,X=t=>Lm+(t-t0)/(t1-t0||1)*(Rr-Lm),D=864e5;
 const n=cups.length,lh=n?Math.max(6,Math.min(16,230/n)):0,gap=n>40?1.5:3,top=8,exY=top,exH=20,triY=exY+exH+26,priY=triY+16,priH=22,cY=priY+priH+8;
 const H=cY+n*(lh+gap)+30;let g='<defs><linearGradient id="gxfGp" x1="0" x2="1"><stop offset="0" stop-color="#d9d9d9"/><stop offset="1" stop-color="'+GXF_COL.pri+'"/></linearGradient><linearGradient id="gxfGr" x1="0" x2="1"><stop offset="0" stop-color="#bfe5d2"/><stop offset="1" stop-color="'+GXF_COL.re+'"/></linearGradient><linearGradient id="gxfGe" x1="0" x2="1"><stop offset="0" stop-color="#ddd9f7"/><stop offset="1" stop-color="'+GXF_COL.ex+'"/></linearGradient></defs>';
 const y0=P.base.getUTCFullYear(),y1=x.mat.getUTCFullYear(),stp=Math.max(1,Math.ceil((y1-y0)/10));
 for(let y=y0+1;y<=y1;y+=stp){const tt=Date.UTC(y,0,1);if(tt>t1||X(t1)-X(tt)<34)break;g+='<line x1="'+X(tt)+'" x2="'+X(tt)+'" y1="'+top+'" y2="'+(H-22)+'" stroke="#eee"/><text x="'+X(tt)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" fill="#777">'+y+'</text>'}
 g+='<line x1="'+X(t1)+'" x2="'+X(t1)+'" y1="'+top+'" y2="'+(H-22)+'" stroke="#bbb" stroke-dasharray="3 3"/><text x="'+X(t1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#555">venc.</text>';
 const lab=(y,h,t,b)=>'<text x="'+(Lm-8)+'" y="'+(y+h/2+4)+'" text-anchor="end" font-size="11.5"'+(b?' font-weight="700"':'')+' fill="#333">'+esc(t)+'</text>';
 const cap=(y,h,ir,tt)=>ir>.005?'<rect x="'+(Rr-9)+'" y="'+y+'" width="9" height="'+h+'" fill="'+GXF_COL.ir+'"><title>'+esc(tt)+'</title></rect>':'';
 const endTx=(y,h,v,col,b)=>'<text x="'+(Rr+6)+'" y="'+(y+h/2+4)+'" font-size="'+(b?12:10.5)+'"'+(b?' font-weight="800"':'')+' fill="'+(col||'#333')+'">'+esc(kMoney(v))+'</text>';
 // isento
 g+=lab(exY,exH,'Isento',1)+'<rect x="'+Lm+'" y="'+exY+'" width="'+(Rr-Lm)+'" height="'+exH+'" rx="4" fill="url(#gxfGe)"><title>'+esc(eLb+': '+kMoney(amt)+' viram '+money(E.end)+' no vencimento, sem IR'+(E.irTot>.005?' (só o ganho do cupom reaplicado paga IR: '+money(E.irTot)+')':''))+'</title></rect>'+cap(exY,exH,E.irTot,'IR do reaplicado: '+money(E.irTot))+
  '<text x="'+(Lm+8)+'" y="'+(exY+14)+'" font-size="11" font-weight="700" fill="#2e2770">'+esc(eLb)+(E.cups.length?' · mesmos cupons, sem IR':'')+'</text>'+endTx(exY,exH,E.end,GXF_COL.ex,1);
 g+='<text x="'+Lm+'" y="'+(triY+4)+'" font-size="11" font-weight="700" fill="#555">'+esc(tLb)+' · com IR</text>';
 // principal
 const pFlat=T.cups.length>0;
 g+=lab(priY,priH,'Principal',1)+'<rect x="'+Lm+'" y="'+priY+'" width="'+(Rr-Lm)+'" height="'+priH+'" rx="4" fill="'+(pFlat?'#cfcfcf':'url(#gxfGp)')+'"><title>'+esc(pFlat?'Principal: paga os juros nos cupons e volta no vencimento ('+money(T.main.gross)+' bruto, IR '+money(T.main.ir)+')':'Principal rendendo até o vencimento: '+money(T.main.gross)+' bruto')+'</title></rect>'+
  '<text x="'+(Lm+8)+'" y="'+(priY+15)+'" font-size="11" fill="#222">'+esc(kMoney(amt))+(pFlat?'':' → '+kMoney(T.main.gross)+' bruto')+'</text>'+cap(priY,priH,T.main.ir,'IR no vencimento: '+money(T.main.ir))+endTx(priY,priH,T.main.net,'#222',n<=1);
 // cupons
 cups.forEach((c,i)=>{const y=cY+i*(lh+gap),xa=X(+c.d),col=mode==='re'?'url(#gxfGr)':GXF_COL.no,nm=c.n>1?c.n+' cupons de '+c.d.getUTCFullYear():'Cupom '+fd(c.d);
  const tt=nm+': bruto '+money(c.gross)+(c.amort>.005?' (amortização '+money(c.amort)+')':'')+' · IR retido '+money(c.ir)+' · líquido '+money(c.net)+(mode==='re'?' · reaplicado vira '+money(c.net+c.grow)+', IR do reaplicado '+money(c.irRe)+' · fica '+money(c.end):' · parado até o vencimento');
  if(lh>=10||i%Math.ceil(n/12)===0)g+=lab(y,lh,c.n>1?String(c.d.getUTCFullYear()):fd(c.d).slice(3),0);
  g+='<g><title>'+esc(tt)+'</title><rect x="'+xa+'" y="'+y+'" width="'+Math.max(1,Rr-xa)+'" height="'+lh+'" rx="'+Math.min(3,lh/2)+'" fill="'+col+'"/>'+(mode==='re'?cap(y,lh,c.irRe,'IR do reaplicado: '+money(c.irRe)):'')+
   (c.ir>.005?'<circle cx="'+xa+'" cy="'+(y+lh/2)+'" r="'+Math.max(2.5,Math.min(6,lh/2+.5))+'" fill="'+GXF_COL.ir+'" stroke="#fff" stroke-width="1"/>':'')+'</g>'+(lh>=11?endTx(y,lh,c.end,'#555',0):'')});
 const svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Fluxo do dinheiro até o vencimento">'+g+'</svg>';
 // cascata: aplicado → +juros → +reaplicado → −IR → líquido, e o isento ao lado
 const st=[['Aplicado',0,amt,GXF_COL.pri],['Juros',amt,amt+T.juros,'#b8b8b8']];let lvl=amt+T.juros;
 if(T.reGain>.005){st.push(['Reaplicado',lvl,lvl+T.reGain,GXF_COL.re]);lvl+=T.reGain}
 st.push(['IR',lvl,lvl-T.irTot,GXF_COL.ir]);st.push(['Líquido',0,T.end,'#1d1d1d']);st.push(['Isento',0,E.end,GXF_COL.ex]);
 const cw=250,chH=170,cT=14,cB=chH-22,mx=Math.max(...st.map(s=>Math.max(s[1],s[2]))),mn=amt*.9,cy=v=>cB-(Math.max(v,mn)-mn)/(mx-mn||1)*(cB-cT),bw=(cw-10)/st.length;
 let c='';st.forEach((s,i)=>{const xa=6+i*bw,y1=cy(Math.max(s[1],s[2])),y2=cy(Math.min(s[1],s[2]));
  c+='<rect x="'+(xa+3)+'" y="'+y1+'" width="'+(bw-6)+'" height="'+Math.max(1.5,y2-y1)+'" rx="2" fill="'+s[3]+'"><title>'+esc(s[0]+': '+money(Math.abs(s[2]-s[1])))+'</title></rect>'+
   '<text x="'+(xa+bw/2)+'" y="'+(y1-4)+'" text-anchor="middle" font-size="9.5" font-weight="700" fill="'+(s[0]==='IR'?GXF_COL.ir:'#333')+'">'+(s[0]==='Juros'||s[0]==='Reaplicado'?'+':s[0]==='IR'?'−':'')+esc(gxfK(Math.abs(s[2]-s[1])))+'</text>'+
   '<text x="'+(xa+bw/2)+'" y="'+(cB+13)+'" text-anchor="middle" font-size="9.5" fill="#555">'+esc(s[0]==='Reaplicado'?'Reapl.':s[0])+'</text>'});
 c+='<line x1="4" x2="'+(cw-4)+'" y1="'+cB+'" y2="'+cB+'" stroke="#bbb"/>';
 const df=E.end-T.end,tie=Math.abs(df)<amt*2e-5;
 const row=(a,b,cl)=>'<tr'+(cl?' class="'+cl+'"':'')+'><td>'+a+'</td><td class="r">'+b+'</td></tr>';
 const box='<div class="gxf-side"><svg viewBox="0 0 '+cw+' '+chH+'" width="100%" role="img" aria-label="Cascata do resultado">'+c+'</svg><table class="gxf-t">'+
  row('Ganho bruto',money(T.juros+T.reGain))+(T.irCup>.005?row('IR retido nos cupons','−'+money(T.irCup),'ir'):'')+(T.irRe>.005?row('IR do reaplicado','−'+money(T.irRe),'ir'):'')+row('IR no vencimento','−'+money(T.irEnd),'ir')+
  row('<b>Resgate líquido</b>','<b>'+money(T.end)+'</b>')+row('IR total pago','<b>'+money(T.irTot)+'</b>','ir')+row('Isento ('+esc(mkFmt(E.rate.value,x.r.type))+')','<b>'+money(E.end)+'</b>','ex')+'</table>'+
  '<p class="gxf-res '+(tie?'tie':df>0?'ex':'tr')+'">'+(tie?'Empate: esta é a taxa do gross-up.':(df>0?'Isento':'Tributado')+' ganha por '+money(Math.abs(df)))+'</p></div>';
 const leg='<div class="mk-leg"><span><i style="background:'+GXF_COL.pri+'"></i>Principal</span>'+(mode==='re'&&T.cups.length?'<span><i style="background:'+GXF_COL.re+'"></i>Cupom reinvestido</span>':'')+(mode==='no'&&T.cups.length?'<span><i style="background:'+GXF_COL.no+'"></i>Cupom parado</span>':'')+
  (T.cups.length?'<span><i style="background:'+GXF_COL.ir+';border-radius:50%"></i>IR retido no cupom</span>':'')+'<span><i style="background:'+GXF_COL.ir+'"></i>IR no fim</span><span><i style="background:'+GXF_COL.ex+'"></i>Isento</span>'+(scnOn()?' <span class="scnflag">⚑ Cenário '+esc(scnLabel())+'</span>':'')+(T.cups.length>24?'<span>· cupons somados por ano</span>':'')+'</div>';
 return leg+'<div class="gxf-grid"><div class="plotwrap">'+svg+'</div>'+box+'</div>'}
{const _tl=mkTimeline;mkTimeline=function(P){let h=_tl.apply(this,arguments);if(!h)return h;try{
 const x=mkRows(P).find(z=>z.o.uid===MK.sel);if(!x)return h;const amt=MK.amt>0?MK.amt:10000,p=gxfPanel(x,P,amt),k=h.indexOf('<details class="adv"><summary>Tabela de pagamentos');
 h=k<0?h.replace(/<\/div>\s*$/,p+'</div>'):h.slice(0,k)+p+h.slice(k)}catch(e){console.error(e)}return h}}
window.gxfSolve=gxfSolve;window.gxfCalc=gxfCalc;
document.addEventListener('input',ev=>{const t=ev.target;if(!t.matches||!t.matches('#gxf [data-gxfv]')||!GXF)return;GXF.v=+t.value;
 const l=$('gxfVl');if(l)l.textContent=mkFmt(GXF.v,GXF.x.r.type);const d=$('gxfDraw');if(d)d.innerHTML=gxfDraw()});
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('#gxf [data-gxfm],#gxf [data-gxfe]');if(!b||!GXF)return;
 if(b.dataset.gxfm){if(b.disabled)return;MK.gxm=b.dataset.gxfm;GXF.key=null}else{GXF.v=Number.isFinite(GXF.e)?GXF.e:GXF.x.r.value}
 const box=$('gxf');if(box)box.outerHTML=gxfPanel(GXF.x,GXF.P,GXF.amt)});
})();
