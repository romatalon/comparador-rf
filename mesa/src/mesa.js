/* ======================= Mesa RF 1.0: o mesmo motor do Comparador RF (v57), reorganizado =======================
   Um menu só (Cliente · Mercado · Base) nos três modos; o modo só escolhe por onde começa.
   Premissas, importação, cliente e filtros sempre no topo. Um painel de filtros único (Mercado, trocas e Nova alocação).
   Nada do motor foi refeito: as telas antigas são reaproveitadas e mostradas em páginas e abas. */
(function(){
'use strict';
const MX=window.MX={page:null,sub:{carteira:'resumo',troca:'resumo'},filtOpen:false,booted:false};
const KEY_MODE='comparador.rf.mesa.modo.v1',KEY_COLS='comparador.rf.mesa.colunas.v1',KEY_FILT='comparador.rf.mesa.filtros.v1';
const MODES=[['novo','Nova alocação'],['realoc','Realocação'],['completo','Completo']];
const START={novo:['novo'],realoc:['trocas'],completo:['carteira','resumo']};
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
MX.mode=lsGet(KEY_MODE,'realoc');if(!START[MX.mode])MX.mode='realoc';
const ico=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const IC={
 carteira:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 trocas:'<path d="M7 7h13l-3-3"/><path d="M17 17H4l3 3"/>',
 proposta:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
 mercado:'<path d="M3 3v18h18"/><circle cx="8" cy="14" r="1.6"/><circle cx="12" cy="9" r="1.6"/><circle cx="16" cy="12" r="1.6"/><circle cx="19" cy="6" r="1.6"/>',
 novo:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
 simulador:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
 premissas:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
 importacao:'<path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
 clientes:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M21 20c0-2.6-1.6-4.8-4-5.6"/>',
 versoes:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'};
const NAV=[['CLIENTE',[['carteira','Carteira'],['trocas','Trocas'],['proposta','Proposta']]],['MERCADO',[['mercado','Mercado do dia'],['novo','Nova alocação'],['simulador','Simulador']]],['BASE',[['premissas','Premissas'],['importacao','Importação e origens'],['clientes','Clientes'],['versoes','Versões']]]];
const TITLE={carteira:['Cliente','Carteira'],trocas:['Cliente','Trocas'],proposta:['Cliente','Proposta'],mercado:['Mercado','Mercado do dia'],novo:['Mercado','Nova alocação'],simulador:['Mercado','Simulador'],premissas:['Base','Premissas'],importacao:['Base','Importação e origens']};
const TABS={
 carteira:[['resumo','Resumo'],['mapa','Mapa'],['conc','Concentração'],['juros','Risco de juros'],['saida','Saída e preço'],['escada','Escada de vencimentos']],
 trocas:[['resumo','Resumo'],['tempo','No tempo'],['alt','Alternativas'],['cen','Cenários'],['val','Valores e IR'],['saida','Saída e preço']]};
const MOTOR={
 carteira:'Premissas do topo · filtros do painel · melhor alternativa de cada posição pelo ganho a.a. (ou a escolhida na troca) · os mesmos números da troca e da proposta',
 trocas:'Premissas do topo · filtros do painel · IR por fluxo · reinvestimento pela premissa · mesmos números do Resumo e da proposta',
 proposta:'A mesma alternativa e os mesmos ganhos (no vencimento e a valor presente) do Resumo da carteira',
 mercado:'Mesmo painel de filtros das trocas · gross-up/gross-down pela tabela regressiva no prazo de cada título · taxas comparadas no mesmo indexador',
 novo:'Mesmo painel de filtros e mesmo motor do Mercado do dia · FGC projetado até o vencimento',
 simulador:'COE e títulos entram na carteira e nas trocas com as mesmas premissas',
 premissas:'Tudo o que está aqui entra nos números de todas as telas e dos três modos',
 importacao:'A carteira e as planilhas importadas aqui valem para todas as telas'};

/* ---------- 0. desfaz a tela de escolha e os modos antigos ---------- */
function undoOld(){document.body.classList.remove('smode','nmode');const s=$('simple');if(s)s.hidden=true;const n=$('novo');if(n)n.hidden=true;if($('modal')?.open&&$('modalBody')?.querySelector('.s-grid3,.s-choose'))$('modal').close()}
undoOld();
isNovo=function(){return MX.page==='novo'};NV_APPLIED=true;
document.title='Mesa RF';
document.body.classList.add('mx');

/* ---------- 1. casca ---------- */
const nav=document.createElement('nav');nav.id='mxNav';nav.setAttribute('aria-label','Menu');
nav.innerHTML='<div class="b"><i>RF</i><div><b>Mesa RF</b><small>motor do Comparador RF v57</small></div></div>'+
 NAV.map(([g,items])=>'<div class="g">'+g+'</div>'+items.map(([k,t])=>'<button type="button" data-mxgo="'+k+'">'+ico(IC[k])+'<span>'+t+'</span></button>').join('')).join('')+
 '<div class="sp"></div><div class="ft">O modo só muda por onde o app começa. As telas, os filtros e os números são os mesmos.</div>';
document.body.prepend(nav);
const top=document.createElement('div');top.id='mxTop';
top.innerHTML='<div class="r1"><div class="srch">'+ico(IC.search)+'<input id="mxQ" type="search" placeholder="Buscar título ou código" autocomplete="off" aria-label="Buscar título ou código"><div class="dd" id="mxQdd" hidden></div></div>'+
 '<button type="button" class="mx-chip" id="mxChPrem" title="Abrir Premissas"></button><button type="button" class="mx-chip scn" id="mxChScn" hidden title="Cenário de juros ligado: abrir a troca em Cenários"></button>'+
 '<button type="button" class="mx-chip" id="mxChImp" title="Abrir Importação e origens"></button><button type="button" class="mx-chip" id="mxChCli" title="Trocar de cliente ou criar nova análise"></button>'+
 '<span class="sp"></span><div class="mx-mode" role="group" aria-label="Modo">'+MODES.map(([k,t])=>'<button type="button" data-mxmode="'+k+'">'+t+'</button>').join('')+'</div></div>'+
 '<div id="mxFilt"><div class="sum" id="mxFsum"></div><div class="body" id="mxFbody" hidden></div></div>';
nav.after(top);
const head=document.createElement('div');head.id='mxHead';top.after(head);
const page=document.createElement('div');page.id='mxPage';page.hidden=true;
const motor=document.createElement('div');motor.id='mxMotor';
{const ref=$('overview');ref.before(page)}
document.body.appendChild(motor);motor.style.cssText='max-width:1400px;margin:0 auto;padding:0 24px 40px;box-sizing:border-box';

/* ---------- 2. filtros: um painel só ---------- */
// risco (trocas) — os mesmos campos da barra antiga, movidos para o painel (ids e eventos preservados)
const rk=document.createElement('div');rk.className='rk';rk.innerHTML='<span class="h">VALEM PARA TUDO (trocas, Mercado do dia e Nova alocação)</span>';
{const fb=$('filterBar');[...fb.querySelectorAll('label')].forEach(l=>rk.appendChild(l));
 const w=$('winners')?.closest('label');}
const rk2=document.createElement('div');rk2.className='rk';rk2.innerHTML='<span class="h">SÓ NAS TROCAS</span>';
function moveRiskOnly(){['fExtra','fSame'].forEach(id=>{const l=rk.querySelector('#'+id)?.closest('label');if(l)rk2.appendChild(l)});const w=$('winners')?.closest('label');if(w){rk2.appendChild(w)}}
moveRiskOnly();
const mkBox=document.createElement('div');mkBox.className='mk';mkBox.innerHTML='<div id="mkFilt"></div>';
const scope=document.createElement('p');scope.className='scope';
scope.textContent='Rating, público e "Só FGC e Tesouro" ficam ligados entre as trocas e o Mercado. A busca do topo filtra o Mercado e a Nova alocação; nas trocas ela só serve para achar a posição.';
$('mxFbody').append(rk,rk2,mkBox,scope);
// winners vira filtro persistente (padrão: o mesmo de antes, desligado)
{const w=$('winners');if(w){w.checked=!!lsGet(KEY_FILT,{}).winners;w.addEventListener('change',()=>{const s=lsGet(KEY_FILT,{});s.winners=w.checked;lsSet(KEY_FILT,s);mxAfterFilter(true)})}}
// liga rating/público/escopo entre P (trocas) e MK.f (mercado)
function syncPtoMK(){const P=model.params,f=MK.f;f.rtMin=P.minRating||'';f.pub=P.qualified===false?'geral':'all'}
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
mkRedraw=function(){const ch=$('mkCharts');if(ch&&MK.P){const y=window.scrollY;ch.innerHTML=mkChartsHTML(MK.P);mkBindCharts(ch);window.scrollTo(0,y)}mxAfterFilter(false)};
// os filtros de título valem nas trocas (menos a busca, que só acha posições)
let OKC={k:null,ok:null,known:null};
function mxOkSet(){const P=mxP(),f=MK.f,k=(MK.reinv?1:0)+'|'+(+P.base)+'|'+model.offers.length+'|'+JSON.stringify({...f,q:''})+'|'+model.params.scope;
 if(OKC.k===k)return OKC;const L=mkRows(P),q=f.q;f.q='';let R;try{R=mkFilter(L,'all')}finally{f.q=q}
 OKC={k,ok:new Set(R.map(x=>x.o.uid)),known:new Set(L.map(x=>x.o.uid))};return OKC}
{const _oa=offerAllowed;offerAllowed=function(a,o,P){if(!_oa(a,o,P))return false;if(!o||!o.uid||o.fii||o.coe)return true;try{const S=mxOkSet();return !S.known.has(o.uid)||S.ok.has(o.uid)}catch(e){return true}}}
// resumo do painel
function fActive(){const P=model.params,f=MK.f,t=[];
 if(P.scope==='fgc')t.push('Só FGC e Tesouro');if(P.minRating)t.push('Rating ≥ '+P.minRating);if(P.qualified===false)t.push('Não qualificado');
 if(Number.isFinite(P.maxExtra))t.push('Até '+String(P.maxExtra).replace('.',',')+' ano(s) além');if(P.sameIdx)t.push('Mesmo indexador');if($('winners')?.checked)t.push('Só ganhos positivos');
 if(f.cats.length)t.push('Origem: '+f.cats.join(', '));if(f.kinds.length)t.push('Tipo: '+f.kinds.join(', '));if(f.setores.length)t.push('Setor: '+f.setores.slice(0,3).join(', ')+(f.setores.length>3?'…':''));
 if(f.em.length)t.push((f.emMode==='excl'?'Sem ':'Só ')+f.em.length+' emissor(es)');if(f.cup&&f.cup.length)t.push('Juros: '+f.cup.join(', '));
 if(f.yMin||f.yMax)t.push('Prazo '+(f.yMin?'de '+f.yMin+' ':'')+(f.yMax?'até '+f.yMax+' anos':'anos'));if(f.riskMax)t.push('Risco ≤ '+f.riskMax);
 if(f.ex!=='all')t.push(f.ex==='ex'?'Só isentos':'Só tributados');if(f.fgc!=='all')t.push(f.fgc==='sim'?'Com FGC':'Sem FGC');if(!f.noRt&&P.minRating)t.push('Sem "sem rating"');
 return t}
function mxFsum(){const t=fActive(),q=MK.f.q;$('mxFsum').innerHTML='<b>Filtros</b>'+(t.length?'<span class="muted">('+t.length+' ativos)</span>'+t.slice(0,7).map(x=>'<span class="t on">'+esc(x)+'</span>').join('')+(t.length>7?'<span class="t">+'+(t.length-7)+'</span>':''):'<span class="muted">nenhum: todos os títulos das origens ligadas</span>')+(q?'<span class="t on">Busca: '+esc(q)+'</span>':'')+
 '<span style="flex:1"></span>'+(t.length||q?'<button type="button" class="lk" id="mxFclr">Limpar todos</button>':'')+'<button type="button" id="mxFtg" aria-expanded="'+MX.filtOpen+'">'+(MX.filtOpen?'Recolher ▴':'Abrir ▾')+'</button>';
 $('mxFtg').onclick=()=>mxFilt(!MX.filtOpen);const c=$('mxFclr');if(c)c.onclick=mxClearAll}
function mxFilt(open){MX.filtOpen=open;$('mxFbody').hidden=!open;if(open)mxPanelMk();mxFsum()}
function mxClearAll(){Object.assign(model.params,{scope:'all',minRating:'',maxExtra:null,sameIdx:false,qualified:true});syncFilters();
 MK.f={cats:[],kinds:[],setores:[],em:[],rtMin:'',noRt:true,riskMax:'',ex:'all',fgc:'all',pub:'all',yMin:'',yMax:'',q:'',cup:[],emMode:'only'};$('mxQ').value='';
 if($('winners'))$('winners').checked=false;lsSet(KEY_FILT,{});save();mxPanelMk();mxAfterFilter(true)}
// depois de mudar um filtro: refaz o que está na tela
let afT=null;
function mxAfterFilter(now){mxFsum();clearTimeout(afT);afT=setTimeout(()=>{
 const pg=MX.page;try{
  if(pg==='carteira'){if(MX.sub.carteira==='resumo')renderOverview();else if(MX.sub.carteira==='mapa')carteiraSub('mapa')}
  else if(pg==='trocas'){limit=10;render();trocaTabRender()}
  else if(pg==='proposta')propostaPage();
  else if(pg==='novo'){try{nvCartRender()}catch(_){}}
 }catch(e){console.error(e)}},now?0:200)}

/* ---------- 3. topo: premissas, cenário, importação, cliente ---------- */
const EVL={pos:'venc. do título',first:'1º vencimento',last:'último vencimento'};
function mxChips(){const P=params();let src='';
 try{src=(focusIsOn(P)?'Focus '+String(FOCUS.data).slice(0,5):'projeção editada')}catch(_){src='projeção'}
 $('mxChPrem').innerHTML='<i></i>Premissas: <b>'+esc(src)+'</b> · reinv. '+esc(cdiPct(P))+' · '+esc(EVL[P.evalMode]||EVL.pos);
 const sc=$('mxChScn');sc.hidden=!scnOn();if(scnOn())sc.innerHTML='<i></i>⚑ Cenário: '+esc(scnLabel());
 const all=allSources(),on=all.filter(sourceAllowed),no=model.offers.filter(o=>sourceAllowed(o.source)).length;
 const ci=$('mxChImp');ci.classList.toggle('warn',!model.positions.length||!on.length);
 ci.innerHTML='<i></i>Importação: <b>'+(model.positions.length?model.positions.length+' posições':'sem carteira')+'</b> · '+(on.length?on.length+' de '+all.length+' origens · '+no.toLocaleString('pt-BR')+' títulos':'sem planilhas');
 $('mxChCli').innerHTML='Cliente: <b>'+esc(model.clientName||'nenhum')+'</b> ▾';
 top.querySelectorAll('[data-mxmode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mxmode===MX.mode)))}
$('mxChPrem').onclick=()=>mxGo('premissas');$('mxChImp').onclick=()=>mxGo('importacao');$('mxChCli').onclick=()=>clientsModal();
$('mxChScn').onclick=()=>{if(model.positions.length)mxGo('trocas','cen')};
top.querySelectorAll('[data-mxmode]').forEach(b=>b.onclick=()=>{MX.mode=b.dataset.mxmode;lsSet(KEY_MODE,MX.mode);const [p,s]=START[MX.mode];mxGo(p,s);message('Modo '+MODES.find(m=>m[0]===MX.mode)[1]+': mesmo menu, mesmos números; só muda por onde começa.')});
nav.querySelectorAll('[data-mxgo]').forEach(b=>b.onclick=()=>mxGo(b.dataset.mxgo));

/* ---------- 4. busca do topo ---------- */
{const q=$('mxQ'),dd=$('mxQdd');let t=null;
 const run=()=>{const v=q.value.trim(),n=norm(v);MK.f.q=v;mxFsum();
  if(MX.page==='mercado'||MX.page==='novo'){mxPanelMk();mkRedraw()}
  if(!n){dd.hidden=true;return}
  const pos=model.positions.map((a,i)=>({a,i})).filter(({a})=>norm(a.name+' '+(a.code||'')).includes(n)).slice(0,6);
  let mk=[];try{if(model.offers.length)mk=mkFilter(mkRows(mxP()),'all').slice(0,6)}catch(_){}
  dd.innerHTML=(pos.length?'<small>NA CARTEIRA</small>'+pos.map(({a,i})=>'<button type="button" data-qpos="'+i+'">'+esc(a.name.split(' -')[0])+' <span class="muted">'+esc(a.code||'')+'</span></button>').join(''):'')+
   (mk.length?'<small>NO MERCADO DO DIA</small>'+mk.map(x=>'<button type="button" data-qmk="'+esc(x.o.uid)+'">'+esc(mkShort(x.o.label,44))+' <span class="muted">'+esc(x.o.code||'')+'</span></button>').join(''):'')+
   (!pos.length&&!mk.length?'<small>NADA ENCONTRADO</small>':'');
  dd.hidden=false;
  dd.querySelectorAll('[data-qpos]').forEach(b=>b.onclick=()=>{dd.hidden=true;q.value='';MK.f.q='';mxFsum();index=+b.dataset.qpos;mxGo('trocas','resumo')});
  dd.querySelectorAll('[data-qmk]').forEach(b=>b.onclick=()=>{dd.hidden=true;const u=b.dataset.qmk;mxGo(MX.page==='novo'?'novo':'mercado');setTimeout(()=>mkPick(u),60)})};
 q.oninput=()=>{clearTimeout(t);t=setTimeout(run,220)};q.onfocus=()=>{if(q.value.trim())run()};
 q.onkeydown=e=>{if(e.key==='Escape'){dd.hidden=true;q.blur()}if(e.key==='ArrowDown'){const f=dd.querySelector('button');if(f){e.preventDefault();f.focus()}}};
 document.addEventListener('click',e=>{if(!e.target.closest('.srch'))dd.hidden=true})}

/* ---------- 5. roteador ---------- */
const VIEWS=['overview','simView','srcView','novo','mxPage'];
function showOnly(id){VIEWS.forEach(v=>{const e=$(v);if(e)e.hidden=v!==id});const m=document.querySelector('main');if(m)m.hidden=id!=='main';overviewVisible=id==='overview'}
function closeConfig(){const c=$('config');if(c&&c.open&&c.closest('#mxPage')){MX.closingCfg=true;c.close();MX.closingCfg=false}}
function mxGo(pg,sub){
 if($('modal')?.open&&!MX.keepModal)$('modal').close();
 if(pg==='clientes'){clientsModal();return}
 if(pg==='versoes'){$('logButton').click();return}
 if(pg!=='premissas')closeConfig();
 MX.page=pg;document.body.dataset.mxpage=pg;page.dataset.sub='';page.className='';
 if(!['trocas'].includes(pg))document.querySelector('main')?.removeAttribute('data-mxt');
 try{
 switch(pg){
  case 'carteira':{MX.sub.carteira=sub||MX.sub.carteira||'resumo';if(!model.positions.length){showOnly('overview');_so();break}
   if(MX.sub.carteira==='resumo'){showOnly('overview');renderOverview()}else{showOnly('mxPage');carteiraSub(MX.sub.carteira)}break}
  case 'trocas':{if(!model.positions.length){MX.page='carteira';showOnly('overview');_so();break}
   if(sub)MX.sub.troca=sub;showOnly('main');$('home').hidden=false;render();trocaTabRender();break}
  case 'proposta':showOnly('mxPage');propostaPage();break;
  case 'mercado':showOnly('mxPage');mercadoPage();break;
  case 'novo':showOnly('novo');MX.page='novo';if(!MX.nvIdx){MX.nvIdx=1;MK.idx='all'}nvRender();break;
  case 'simulador':_ss();showOnly('simView');break;
  case 'premissas':showOnly('mxPage');premissasPage();break;
  case 'importacao':_src();showOnly('srcView');break;
 }}catch(e){console.error(e)}
 mxChrome();window.scrollTo(0,0)}
MX.go=mxGo;
function mxChrome(){const pg=MX.page;
 nav.querySelectorAll('[data-mxgo]').forEach(b=>{if(b.dataset.mxgo===pg)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 const [g,t]=TITLE[pg]||['',''];let extra='',tabs=TABS[pg],cur=pg==='carteira'?MX.sub.carteira:pg==='trocas'?MX.sub.troca:null;
 if(pg==='carteira'&&model.positions.length){let tot=0;try{tot=model.positions.reduce((s,a)=>s+(+a.curve||0),0)}catch(_){}extra='<small>'+esc(kMoney(tot))+' na curva · '+model.positions.length+' posições</small>'}
 if(pg==='trocas'&&model.positions.length){const n=model.positions.length,a=model.positions[index]||{};
  extra='<small>'+esc((a.name||'').split(' -')[0])+(lastFocus?.o?' → '+esc(mkShort(lastFocus.o.label,40)):'')+'</small><span class="sp"></span><select id="mxPosSel" aria-label="Posição">'+model.positions.map((p,i)=>'<option value="'+i+'"'+(i===index?' selected':'')+'>'+(i+1)+'. '+esc(p.name.split(' -')[0])+'</option>').join('')+'</select>'+
  '<button type="button" id="mxPrev"'+(index<=0?' disabled':'')+'>‹ anterior</button><span class="muted" style="font-size:13px">posição '+(index+1)+' de '+n+'</span><button type="button" id="mxNext"'+(index>=n-1?' disabled':'')+'>próxima ›</button>'}
 if(pg==='mercado'||pg==='novo'){tabs=[['mkc1','Gráficos'],['mkc3','Vértices do Tesouro'],['mkc4','Lista'],['mkTlBox','Fluxo do título']];cur=null}
 head.innerHTML=pg?'<div class="cr">'+esc(g)+' / '+esc(t)+(pg==='trocas'&&model.positions[index]?' / '+esc(model.positions[index].name.split(' -')[0]):'')+'</div><div class="tt"><h1>'+esc(pg==='novo'?'Nova alocação':t)+'</h1>'+extra+'</div>'+
  (tabs?'<div class="mx-tabs" role="tablist">'+tabs.map(([k,l])=>'<button type="button" role="tab" data-mxtab="'+k+'" aria-selected="'+(k===cur)+'">'+l+'</button>').join('')+'</div>':''):'';
 head.querySelectorAll('[data-mxtab]').forEach(b=>b.onclick=()=>{const k=b.dataset.mxtab;
  if(pg==='carteira')mxGo('carteira',k);else if(pg==='trocas'){MX.sub.troca=k;trocaTabRender();mxChrome()}
  else{const el=k==='mkTlBox'?$('mkTlBox'):document.querySelectorAll('#mkCharts .mk-card')[{mkc1:0,mkc3:2,mkc4:3}[k]];if(el)el.scrollIntoView({behavior:'smooth',block:'start'});if(k==='mkTlBox'&&!MK.sel)message('Clique num ponto do gráfico ou numa linha da Lista para ver o fluxo do título.')}});
 if($('mxPosSel')){$('mxPosSel').onchange=e=>{index=+e.target.value;limit=10;focused=null;mxGo('trocas')};$('mxPrev').onclick=()=>{index=Math.max(0,index-1);focused=null;mxGo('trocas')};$('mxNext').onclick=()=>{index=Math.min(model.positions.length-1,index+1);focused=null;mxGo('trocas')}}
 motor.innerHTML=MOTOR[pg]?'<div class="mx-motor"><b>No motor:</b> '+esc(MOTOR[pg])+'</div>':'';
 mxChips();mxFsum();if(MX.filtOpen)mxPanelMk();
 requestAnimationFrame(decorate)}
MX.chrome=mxChrome;

// as funções antigas de navegação passam pelo roteador
const _so=showOverview,_ss=showSim,_src=showSources,_op=openPosition;
showOverview=function(){if(MX.inGo)return _so.apply(this,arguments);MX.inGo=true;try{mxGo('carteira','resumo')}finally{MX.inGo=false}};
showSim=function(){_ss.apply(this,arguments);MX.page='simulador';document.body.dataset.mxpage='simulador';showOnly('simView');mxChrome()};
showSources=function(){_src.apply(this,arguments);MX.page='importacao';document.body.dataset.mxpage='importacao';closeConfig();showOnly('srcView');mxChrome()};
openPosition=function(i,uid){_op.apply(this,arguments);MX.page='trocas';document.body.dataset.mxpage='trocas';page.hidden=true;$('novo').hidden=true;closeConfig();trocaTabRender();mxChrome()};
fullMap=function(){mxGo('carteira','mapa')};
fullConc=function(){mxGo('carteira','conc')};
fullMkt=function(){mxGo('mercado')};
{const _ex=exitSim;exitSim=function(i){if(i!=null&&i!=='')EXS.i=+i;if(MX.inPage)return _ex.apply(this,arguments);if(MX.page==='trocas'){MX.sub.troca='saida';trocaTabRender();mxChrome()}else mxGo('carteira','saida')};MX._ex=_ex}
// modal() desenhando numa página em vez da janela
function inPage(host,fn){const _m=window.modal;MX.inPage=true;window.modal=function(title,html){host.innerHTML='<h2 class="mx-h2" style="display:none">'+title+'</h2>'+html;return host};try{fn()}finally{window.modal=_m;MX.inPage=false}}
// cliente trocado / importação: atualiza a tela atual
{const _co=clientOpen;clientOpen=function(){const r=_co.apply(this,arguments);undoOld();setTimeout(()=>mxGo(MX.page||'carteira'),0);return r}}
{const _sv=saveNow;saveNow=function(){const r=_sv.apply(this,arguments);try{mxChips()}catch(_){}return r}}
// setMode antigo (botões de modo dentro de telas antigas) vira o modo novo
setMode=function(m){const k=m==='novo'?'novo':m==='simple'?'realoc':'completo';MX.mode=k;lsSet(KEY_MODE,k);undoOld();const [p,s]=START[k];mxGo(p,s)};
chooseScreen=function(){};

/* ---------- 6. Carteira: Resumo · Mapa · Concentração · Risco de juros · Saída e preço · Escada ---------- */
function concTag(root){root.querySelectorAll('.cc-card').forEach(c=>{const h=(c.querySelector('h3')?.textContent||'').toLowerCase();c.dataset.mxsub=/escada/.test(h)?'escada':/taxas mudarem|duration|convexidade/.test(h)?'juros':'conc'});
 root.querySelectorAll('.cc-sec,.cc-kpis,.cc-lead,.cc-top,.cc-miss').forEach(e=>{if(!e.dataset.mxsub)e.dataset.mxsub='conc'});
 // posições e resumo técnico: concentração e risco de juros
 [...root.querySelectorAll('.cc-sec')].forEach(s=>{if(/Posições/.test(s.textContent)){let n=s;s.dataset.mxsub='juros';while((n=n.nextElementSibling)&&!n.classList.contains('cc-sec')&&!n.classList.contains('cc-card')){n.dataset.mxsub='juros'}}})}
function carteiraSub(k){page.dataset.sub=k;
 if(k==='mapa'){mapCSS();let sel=MX.mapSel??(assetProblems(currentPosition(),params()).length?'all':String(index));
  page.innerHTML='<div class="mx-card mx-mapcard"><div class="mx-acts" style="justify-content:space-between;margin-bottom:6px"><h3 style="margin:0">Mapa da carteira</h3><span id="mxMapPick"></span></div><div id="mxMapBody"></div></div>';
  const draw=()=>{$('mxMapPick').innerHTML=mapPicker(sel);$('mxMapBody').innerHTML=sel==='all'?mapSVG(mapData()):posMapSVG(+sel);
   $('mxMapPick').querySelector('#mapSel').onchange=e=>{sel=MX.mapSel=e.target.value;draw()};
   page.querySelectorAll('[data-pos],[data-mapalt]').forEach(g=>{const go=()=>{if(g.dataset.mapalt)openPosition(+sel,g.dataset.mapalt);else openPosition(+g.dataset.pos,g.dataset.uid||undefined)};g.onclick=go;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
   try{page.querySelectorAll('[data-mapy]').forEach(()=>{})}catch(_){}requestAnimationFrame(decorate)};
  draw();return}
 if(k==='saida'){page.innerHTML='<div class="mx-card"><div id="mxExs"></div></div>';inPage($('mxExs'),()=>MX._ex(EXS.i??index));return}
 concCSS();page.innerHTML='<div class="mx-card" id="concBody"></div>';const el=$('concBody');el.innerHTML=concHTML();concBind(el);concTag(el);
 if(k==='juros'&&!el.querySelector('[data-mxsub=juros]'))el.insertAdjacentHTML('afterbegin','<p class="mx-note">Sem dados de duration para esta carteira.</p>')}

/* ---------- 7. Troca: Resumo · No tempo · Alternativas · Cenários · Valores e IR · Saída e preço ---------- */
const mainEl=document.querySelector('main');
{const sec=mainEl.querySelector(':scope>div>section'),alt=mainEl.querySelector(':scope>div>section+section'),foot=mainEl.querySelector('footer');
 const tag=(el,t)=>{if(el)el.setAttribute('data-mxt-of',t)};
 tag($('issue'),'resumo');tag($('scnBox'),'cen');tag($('kpis'),'resumo');tag($('split'),'tempo');
 tag($('evChips')?.closest('.line'),'tempo');tag(sec.querySelector('.evalbox'),'tempo');tag($('evalModeSel')?.closest('.line'),'tempo');
 tag($('plot'),'tempo');tag($('legend'),'tempo');tag($('chartNotes'),'tempo');tag($('areaBox'),'tempo');
 tag($('valuesButton')?.closest('.line'),'tempo val');tag($('audit')?.closest('details'),'val');tag(alt,'alt');tag(foot,'val');
 const ex=document.createElement('div');ex.id='mxExitBoxes';ex.setAttribute('data-mxt-of','resumo');$('kpis').after(ex);
 const pk=document.createElement('div');pk.id='mxPick';pk.setAttribute('data-mxt-of','resumo');ex.after(pk);
 const eq=document.createElement('div');eq.id='mxEq';eq.setAttribute('data-mxt-of','cen');$('scnBox').after(eq);
 const xs=document.createElement('div');xs.id='mxTrExs';xs.setAttribute('data-mxt-of','saida');sec.appendChild(xs);
 const ad=$('audit')?.closest('details');if(ad)ad.open=true;
 // gráfico da troca num cartão com Tela cheia
 const card=document.createElement('div');card.className='mx-card';card.id='mxPlotCard';card.setAttribute('data-mxt-of','tempo');
 $('evChips').closest('.line').before(card);[$('evChips').closest('.line'),$('plot'),$('legend'),$('chartNotes')].forEach(e=>e&&card.appendChild(e));
 ['evChips','plot','legend','chartNotes'].forEach(id=>{const e=$(id);if(e&&e!==card)e.removeAttribute('data-mxt-of')});card.querySelector('.line')?.removeAttribute('data-mxt-of');}
function trocaTabRender(){const t=MX.sub.troca||'resumo';mainEl.dataset.mxt=t;if(MX.page!=='trocas'||!model.positions.length)return;
 const a=currentPosition(),z=lastFocus;
 // resumo: quanto custa sair + riscos e prazos (antes só na Realocação) e a alternativa usada no Resumo/proposta
 if(t==='resumo'){let h='';try{if(z&&z.R&&z.R.ok)h=sCompareBoxes(a,z)}catch(e){console.error(e)}$('mxExitBoxes').innerHTML=h;pickRender(a,z)}
 if(t==='cen')eqRender();
 if(t==='saida'){const el=$('mxTrExs');el.innerHTML='<div class="mx-card"><div id="mxExs2"></div></div>';inPage($('mxExs2'),()=>MX._ex(index))}
 requestAnimationFrame(decorate)}
function pickRender(a,z){const el=$('mxPick');if(!el)return;if(!z||!z.o){el.innerHTML='';return}
 const id=String(model.positions[index].id),pk=(model.sPick||{})[id],isPk=pk===z.o.uid,R=z.R;let best=null;try{(ranked||[]).forEach(y=>{if(y.R&&y.R.ok&&(!best||y.R.bps>best.R.bps))best=y})}catch(_){}const isBest=best&&best.o.uid===z.o.uid;
 const nums=R&&R.ok?'<div class="mx-pick" style="gap:18px"><span>Ganho na data ('+fd(R.T1)+'): <b class="'+(R.diff>=0?'mx-pos':'mx-neg')+'">'+signed(R.diff)+'</b></span><span>A valor presente: <b class="'+(R.pvDiff>=0?'mx-pos':'mx-neg')+'">'+signed(R.pvDiff)+'</b></span><span>Ganho a.a.: <b>'+(R.bps>0?'+':'')+Math.round(R.bps)+' bps</b></span><span class="muted">os mesmos números do Resumo da carteira e da proposta</span></div>':'';
 el.innerHTML=nums+'<div class="mx-pick"><span>Alternativa em foco: <b>'+esc(z.o.label)+'</b>.</span><span class="muted">'+(pk?(isPk?'É a escolhida para o Resumo e a proposta.':'O Resumo e a proposta usam outra, escolhida por você.'):isBest?'É a de maior ganho a.a., usada no Resumo e na proposta.':'O Resumo e a proposta usam a de maior ganho a.a.'+(best?' ('+esc(mkShort(best.o.label,34))+')':''))+'</span><span style="flex:1"></span>'+
  (isPk?'<button type="button" data-mxpk="0">Voltar para a de maior ganho</button>':isBest&&!pk?'':'<button type="button" data-mxpk="1">Usar esta no Resumo e na proposta</button>')+'</div>';
 el.querySelectorAll('[data-mxpk]').forEach(b=>b.onclick=()=>{model.sPick=model.sPick||{};if(b.dataset.mxpk==='1')model.sPick[id]=z.o.uid;else delete model.sPick[id];save();clientStoreLater();pickRender(a,z);message(b.dataset.mxpk==='1'?'Escolhida: o Resumo da carteira e a proposta passam a usar esta alternativa.':'O Resumo e a proposta voltam a usar a de maior ganho a.a.')})}
{const _r=render;render=function(){const r=_r.apply(this,arguments);if(MX.page==='trocas'){try{trocaTabRender();const s=head.querySelector('.tt small');if(s&&lastFocus?.o){const a=model.positions[index];s.textContent=(a.name||'').split(' -')[0]+' → '+mkShort(lastFocus.o.label,40)}}catch(e){console.error(e)}}return r}}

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

/* ---------- 9. Proposta, Mercado, Premissas ---------- */
function propostaPage(){page.dataset.sub='';let h=null;try{h=propHTML()}catch(e){console.error(e)}
 page.innerHTML='<div class="mx-acts" style="margin-bottom:12px"><b>Proposta para o cliente (1 página)</b><button type="button" class="p" data-pex="pdf">PDF</button><button type="button" data-pex="png">Imagem</button><span style="flex:1"></span><b>Todas as trocas</b><button type="button" data-pall="pdf">PDF</button><button type="button" data-pall="png">Imagem</button></div>'+
  (h?'<div class="mx-proposal">'+h+'</div>':'<div class="mx-empty">Importe a carteira para montar a proposta.</div>');
 page.querySelectorAll('[data-pex]').forEach(b=>b.onclick=()=>propExport(b.dataset.pex));page.querySelectorAll('[data-pall]').forEach(b=>b.onclick=()=>$(b.dataset.pall==='pdf'?'expAllPdf':'expAllPng').click())}
function mercadoPage(){mkCSS();const P=MK.P=params(),L=model.offers.length?mkRows(P):[];page.dataset.sub='';
 if(!L.length){page.innerHTML='<div class="mx-empty"><p><b>Ainda não há planilhas do dia.</b></p><button type="button" class="primary" id="mxImpGo">Importar planilhas</button></div>';$('mxImpGo').onclick=()=>mxGo('importacao');return}
 if(!MK.idx||!L.some(x=>x.ik===MK.idx)&&MK.idx!=='all')MK.idx=mkDefIdx(L);
 if(!MK.vx){const has=k=>L.some(x=>x.cat==='Público'&&(k==='pos'?x.ik==='cdimais':x.ik===k));MK.vx=['ipca','pre','pos'].find(has)||'ipca'}
 if(MK.sel&&!L.some(x=>x.o.uid===MK.sel))MK.sel=null;
 page.innerHTML='<p class="mx-note" style="margin:0 0 8px">'+L.length.toLocaleString('pt-BR')+' títulos das planilhas · data-base '+fd(P.base)+' · indexador, taxa e cupons ficam no painel de filtros (topo).</p><div id="mkBody"><div class="mk"><div id="mkCharts"></div></div></div>';
 if(!MX.filtOpen)mxFilt(true);mkRender(false)}
function premissasPage(){page.dataset.sub='';const c=$('config');
 page.innerHTML='<div class="mx-card"><h3>Data de comparação</h3><p class="mx-note" style="margin-top:0">Em que data o app compara manter × trocar (vale para todas as trocas, o Resumo e a proposta). Também dá para mudar no gráfico da troca.</p><div class="mx-evalseg" role="radiogroup" aria-label="Data de comparação"><button type="button" role="radio" data-eval="pos"><b>No vencimento do título atual</b><small>padrão</small></button><button type="button" role="radio" data-eval="first"><b>No primeiro vencimento</b><small>o que vencer antes</small></button><button type="button" role="radio" data-eval="last"><b>No último vencimento</b><small>o que vencer depois</small></button></div></div><div id="mxCfgHost"></div>';
 const m=['first','last'].includes(model.params.evalMode)?model.params.evalMode:'pos';
 page.querySelectorAll('[data-eval]').forEach(b=>{b.setAttribute('aria-checked',String(b.dataset.eval===m));b.onclick=()=>{model.params.evalMode=b.dataset.eval;save();page.querySelectorAll('[data-eval]').forEach(x=>x.setAttribute('aria-checked',String(x===b)));try{resetView()}catch(_){}mxChips();message('Data de comparação alterada para todas as trocas.')}});
 $('mxCfgHost').appendChild(c);if(c.open)c.close();
 document.querySelector('[data-open="config"]').onclick();const d=$('copomBox')?.closest('details');if(d)d.open=true;}
{const c=$('config'),proto=HTMLDialogElement.prototype;
 c.showModal=function(){if(MX.page!=='premissas'||!this.closest('#mxPage')){mxGo('premissas');return}proto.show.call(this);try{rtPremRender()}catch(_){}requestAnimationFrame(decorate)};
 c.addEventListener('close',()=>{if(MX.closingCfg)return;setTimeout(()=>{if(MX.page==='premissas'){document.querySelector('[data-open="config"]').onclick();mxChips()}},0)});}

/* ---------- 10. Tela cheia em todo gráfico + colunas das tabelas ---------- */
function fsBtn(el){if(!el||el.querySelector(':scope>.mx-fsb'))return;const b=document.createElement('button');b.type='button';b.className='mx-fsb';b.textContent='Tela cheia';b.title='Ver em tela cheia (Esc fecha)';
 b.onclick=()=>{if(document.fullscreenElement){document.exitFullscreen();return}(el.requestFullscreen||el.webkitRequestFullscreen).call(el)};el.prepend(b)}
document.addEventListener('fullscreenchange',()=>{document.querySelectorAll('.mx-fsb').forEach(b=>b.textContent=document.fullscreenElement&&b.parentElement===document.fullscreenElement?'Sair da tela cheia':'Tela cheia')});
const COLDEF={cc:['Emissor','Tipo','FGC'],over:['Manter líquido','Trocar líquido','ROA da troca'],rank:['% via reinvest.','ROA da troca','Risco','Isento','Rating'],mk:['Origem','Risco']};
function colKey(t){return (t.textContent||'').replace(/\?/g,'').replace(/\s+/g,' ').trim()}
function colsFor(table,id,where){if(!table)return;const ths=[...(table.tHead?.rows[0]?.cells||[])];if(ths.length<6)return;
 const st=lsGet(KEY_COLS,{}),hid=new Set(st[id]||COLDEF[id]||[]);table.dataset.mxcols=id;
 let css='';ths.forEach((th,i)=>{if(hid.has(colKey(th))&&i>0)css+='table[data-mxcols="'+id+'"] tr>:nth-child('+(i+1)+'){display:none}'});
 let s=$('mxColCss-'+id);if(!s){s=document.createElement('style');s.id='mxColCss-'+id;document.head.appendChild(s)}s.textContent=css;
 let bar=document.querySelector('.mx-colsbar[data-for="'+id+'"]');const wrap=table.closest('.tablewrap,.mk-tw,.cc-tw,div[style*="overflow"]')||table;if(!bar||!bar.isConnected||bar.nextElementSibling!==wrap){bar?.remove();bar=document.createElement('div');bar.className='mx-colsbar';bar.dataset.for=id;wrap.before(bar)}
 const open=bar.querySelector('details')?.open;
 bar.innerHTML='<details class="mx-cols"'+(open?' open':'')+'><summary>Colunas ▾</summary><div>'+ths.map((th,i)=>i?'<label><input type="checkbox" data-c="'+esc(colKey(th))+'"'+(hid.has(colKey(th))?'':' checked')+'> '+esc(colKey(th))+'</label>':'').join('')+'<small class="muted">Colunas escondidas continuam no motor e nas exportações.</small></div></details>';
 bar.querySelectorAll('[data-c]').forEach(c=>c.onchange=()=>{const S=lsGet(KEY_COLS,{}),H=new Set(S[id]||COLDEF[id]||[]);if(c.checked)H.delete(c.dataset.c);else H.add(c.dataset.c);S[id]=[...H];lsSet(KEY_COLS,S);colsFor(table,id,where)})}
function decorate(){try{
 document.querySelectorAll('#mxPage .mk-card,#mxPage .cc-card,#novo .mk-card,#mxPlotCard,#mxPage .mx-mapcard,#mxEq .mx-card .mx-card,#rtPrem,#areaBox:not(:empty),#mxExs .mx-card,#coePayoff:not(:empty)').forEach(el=>{if(el.querySelector('svg,canvas'))fsBtn(el)});
 const ov=$('overallRows')?.closest('table');if(ov)colsFor(ov,'over',ov.closest('section'));
 const rt=$('ranking')?.closest('table');if(rt)colsFor(rt,'rank',rt.closest('section'));
 document.querySelectorAll('#mxPage .cc-t').forEach(t=>colsFor(t,'cc',t.parentElement));document.querySelectorAll('#mxPage .mk-t,#novo .mk-t').forEach(t=>{const c=t.closest('.mk-card');if(c)colsFor(t,'mk',c)})}catch(e){console.error(e)}}
new MutationObserver(()=>{clearTimeout(MX.decT);MX.decT=setTimeout(decorate,120)}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.fullscreenElement)document.exitFullscreen()});

/* ---------- 11. início ---------- */
$('appVer').textContent='Mesa RF 1.0';
function boot(){undoOld();MX.booted=true;const [p,s]=START[MX.mode];if(p==='trocas')try{const it=sItems();let b=-1,v=-Infinity;it.forEach((x,i)=>{const d=x.best?.R?.pvDiff;if(Number.isFinite(d)&&d>v){v=d;b=x.i??i}});if(b>=0){index=b;focused=null}}catch(_){}mxFilt(false);mxGo(p,s)}
if(document.readyState==='complete')setTimeout(boot,0);else window.addEventListener('load',()=>setTimeout(boot,0));
})();
