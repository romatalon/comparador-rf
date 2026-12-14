/* Painel RF: cockpit em branco que cada usuário monta. Mesmo motor da Mesa RF (v57), casca nova. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const H=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const K={tela:'painelrf.pn.tela.v1',modo:'painelrf.pn.modo.v1',sub:'painelrf.pn.sub.v1',lay:m=>'painelrf.pn.layout.'+m+'.v1'};
const ico=p=>'<svg class="pn-ic" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const IC={plus:ico('<path d="M12 5v14M5 12h14"/>'),grip:ico('<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>'),
 info:ico('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h0"/>'),x:ico('<path d="M6 6l12 12M18 6L6 18"/>'),up:ico('<path d="M6 15l6-6 6 6"/>'),down:ico('<path d="M6 9l6 6 6-6"/>'),
 set:ico('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/>'),imp:ico('<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>'),filt:ico('<path d="M4 5h16l-6 8v6l-4-2v-4z"/>'),
 user:ico('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'),arr:ico('<path d="M5 12h14M13 6l6 6-6 6"/>'),grid:ico('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>'),
 max:ico('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),cols:ico('<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M9 4v16M15 4v16"/>')};

/* ---------- 0. desliga a casca antiga do motor ---------- */
function undoOld(){document.body.classList.remove('smode','nmode','mx');const s=$('simple');if(s)s.hidden=true;const n=$('novo');if(n)n.hidden=true;if($('modal')?.open&&$('modalBody')?.querySelector('.s-grid3,.s-choose'))$('modal').close()}
undoOld();try{isNovo=function(){return false};NV_APPLIED=true}catch(_){}
document.title='Painel RF';document.body.classList.add('pn');

/* ---------- 1. estrutura ---------- */
const park=document.createElement('div');park.id='pnPark';park.hidden=true;document.body.appendChild(park);
const mkHidden=document.createElement('div');mkHidden.id='mkBody';mkHidden.hidden=true;park.appendChild(mkHidden);
const app=document.createElement('div');app.id='pnApp';document.body.prepend(app);
app.innerHTML='<div id="pnEntry" hidden></div><div id="pnCock" hidden></div>';
const ST={tela:lsGet(K.tela,'entrada'),modo:lsGet(K.modo,'cart'),sub:lsGet(K.sub,'cart'),edit:false,filt:false};

/* ---------- 2. catálogo de blocos ---------- */
// kind: dom (pega elementos do motor emprestados) ou html (função que devolve HTML)
const MAIN=document.querySelector('main');
const domOf=ids=>ids.map(id=>typeof id==='string'?$(id):id).filter(Boolean);
const rankSec=$('ranking')?.closest('section');
const posAside=MAIN?.querySelector('aside');
const P0=()=>{try{return params()}catch(_){return null}};
const needPos='<div class="pn-empty">Esta análise ainda não tem carteira. <button type="button" class="pn-b" data-pngo="entrada">Importar a carteira</button></div>';
const needMk='<div class="pn-empty">Ainda não há planilhas do dia. <button type="button" class="pn-b" data-pngo="entrada">Importar planilhas</button></div>';
const hasPos=()=>!!(model.positions&&model.positions.length);
const hasMk=()=>!!(model.offers&&model.offers.length);

const CAT=[
 // ----- carteira
 {t:'resumo',g:'Carteira',n:'Trocas por posição',d:'Cada posição com a melhor troca, diferença na data e a valor presente. Clique no nome para abrir a troca.',w:12,kind:'dom',nodes:()=>domOf(['overview']),need:hasPos,
  calc:'Para cada posição, o motor calcula todas as alternativas das planilhas que passam nos filtros e escolhe a de maior ganho a.a. (ou a que você marcou em "Usar"). Manter = bruto na curva até o vencimento, com IR regressivo desde a aplicação. Trocar = venda pelo bruto de venda, menos IR e IOF, aplicado no destino até a mesma data. A diferença a valor presente é trazida pelo CDI das premissas.',refresh:()=>renderOverview()},
 {t:'posicoes',g:'Carteira',n:'Posições da carteira',d:'Lista das posições; clique para pôr uma em foco nos blocos da troca.',w:3,kind:'dom',nodes:()=>posAside?[posAside]:[],need:hasPos,calc:'Posições coladas da plataforma (importação). A posição em foco alimenta os blocos da troca, o mapa por posição e a explicação.'},
 {t:'trocanum',g:'Troca',n:'Troca em foco: números',d:'Manter × trocar, diferença, valor presente, Precisa de, de onde vem o resultado.',w:12,kind:'dom',nodes:()=>domOf(['positionInfo','issue','scnBox','kpis','split']),need:hasPos,calc:null},
 {t:'trocagraf',g:'Troca',n:'Gráfico da troca',d:'Patrimônio manter × trocar com marcos que você liga e desliga (Selic, IR, cupons, vencimento, FGC) e a linha de % do CDI.',w:8,kind:'dom',nodes:()=>domOf(['evChips','plot','legend','chartNotes',document.querySelector('.evalbox')]),need:hasPos,calc:null},
 {t:'trocaarea',g:'Troca',n:'Composição do patrimônio',d:'Capital, título, reinvestimento e IR em áreas, bruto ou líquido.',w:6,kind:'dom',init:()=>{if(!model.params.showArea){model.params.showArea=true;save();render()}},nodes:()=>domOf(['areaBox']),need:hasPos,calc:'Separa o patrimônio de cada opção em capital, juros do título, reinvestimento a % do CDI e IR pago, data a data.'},
 {t:'alternativas',g:'Troca',n:'Alternativas para a posição',d:'Todas as alternativas da posição em foco, com ordenar, filtrar nas colunas, ROA e "Usar".',w:12,kind:'dom',nodes:()=>rankSec?[rankSec]:[],need:hasPos,calc:'Cada linha é uma simulação completa (manter × trocar) contra a posição em foco, com os filtros da tela. "Precisa de" é a taxa (ou o deslocamento do CDI/IPCA) que zera a diferença.'},
 {t:'explicar',g:'Troca',n:'Explicação da troca',d:'Texto pronto para o cliente e a versão técnica com todos os números.',w:6,kind:'html',need:hasPos,html:explicarHTML,calc:'Texto gerado a partir da mesma conta do gráfico e dos números da troca em foco.'},
 {t:'mapa',g:'Carteira',n:'Mapa da carteira',d:'Por posição (ganho em R$ de cada alternativa) ou visão geral de todas as posições.',w:6,kind:'html',need:hasPos,html:mapaHTML,bind:mapaBind,calc:'Por posição: cada bolha é uma alternativa; a altura é o ganho em R$ sobre manter até a data de comparação (ou a taxa líquida, se você mudar a altura). Visão geral: cada posição no prazo × rendimento líquido a.a. sobre o valor de venda hoje.'},
 {t:'conc',g:'Carteira',n:'Concentração e risco',d:'Setor, emissor e grupo, FGC projetado por conglomerado, indexador, duration, convexidade e escada de vencimentos.',w:12,kind:'html',need:hasPos,html:()=>{try{concCSS()}catch(_){}return concHTML()},bind:el=>concBind(el),calc:'Emissor pelo código da planilha (ou nome), setor e grupo pela tabela embutida (editável). FGC somado por conglomerado e projetado com os juros até cada vencimento contra o limite de R$ 250 mil. Duration e convexidade pelos fluxos de cada título.'},
 {t:'saida',g:'Carteira',n:'Saída antes do vencimento',d:'Quanto vale sair de uma posição numa data, a uma taxa de mercado; deságio e IR.',w:12,kind:'html',need:hasPos,html:()=>'<div id="exsBody"></div>',bind:()=>{try{exitRedraw()}catch(e){console.error(e)}},calc:'Preço = fluxos restantes do título trazidos a valor presente pela taxa de mercado escolhida; deságio = preço − valor na curva; IR sobre o ganho desde a aplicação. O preço estimado pelo mercado (títulos parecidos) só entra se você clicar.'},
 {t:'proposta',g:'Carteira',n:'Proposta para o cliente',d:'Resumo de 1 página (sem ROA), para PDF ou imagem.',w:12,kind:'html',need:hasPos,html:()=>{let h='';try{h=propHTML()}catch(e){console.error(e)}return '<div class="pn-acts"><button type="button" class="pn-b" data-pex="pdf">PDF</button><button type="button" class="pn-b" data-pex="png">Imagem</button></div><div class="pn-prop">'+h+'</div>'},bind:el=>el.querySelectorAll('[data-pex]').forEach(b=>b.onclick=()=>propExport(b.dataset.pex)),calc:'Usa para cada posição a mesma alternativa do bloco "Trocas por posição" (a de maior ganho a.a. ou a escolhida), com ganho na data e a valor presente.'},
 // ----- mercado
 {t:'mknum',g:'Mercado',n:'Mercado: números do dia',d:'Quantos títulos passam nos filtros, maior taxa, mediana, isentos e FGC.',w:12,kind:'mk',slot:'kpis',need:hasMk,calc:null},
 {t:'mkdisp',g:'Mercado',n:'Prazo × taxa',d:'Todos os títulos do dia; isentos vazados; curva do Tesouro e linha de % do CDI.',w:12,kind:'mk',slot:'disp',need:hasMk,calc:null},
 {t:'mkfaixas',g:'Mercado',n:'Faixas de taxa',d:'Faixa mín.–máx., mediana e maior taxa por emissor, ano, prazo, rating, tipo, setor ou origem.',w:12,kind:'mk',slot:'faixas',need:hasMk,calc:null},
 {t:'mkfluxo',g:'Mercado',n:'Fluxo do título escolhido',d:'Cupons, amortizações, IR por pagamento e o valor da cota.',w:12,kind:'mk',slot:'fluxo',need:hasMk,calc:null},
 {t:'mkvert',g:'Mercado',n:'Vértices do Tesouro',d:'Spread de cada título contra a curva interpolada do Tesouro.',w:12,kind:'mk',slot:'vert',need:hasMk,calc:null},
 {t:'mklista',g:'Mercado',n:'Lista do dia',d:'Todos os títulos filtrados, ordenados pela taxa do eixo.',w:12,kind:'mk',slot:'lista',need:hasMk,calc:null},
 // ----- premissas e ferramentas
 {t:'equilibrio',g:'Troca',n:'Equilíbrio da troca',d:'Quanto o CDI e/ou o IPCA podem andar sobre o Focus até a troca empatar; choques no prazo todo, só no começo e só no fim.',w:12,kind:'html',need:hasPos,html:()=>'<div id="mxEq"></div>',bind:()=>{try{const e=$('mxEq');if(e)delete e.dataset.k;eqRender()}catch(e){console.error(e)}},calc:'Parte da projeção das premissas (Focus). No empate, desloca a curva inteira do indexador pelo mesmo valor, só de hoje em diante, até manter e trocar darem o mesmo patrimônio líquido na data de comparação. Na tabela, o choque vale no trecho indicado (prazo todo, 1ª metade ou 2ª metade) e o resto segue a projeção. Um quadro por indexador da troca e um com os dois juntos; pré × pré não depende de juros.'},
 {t:'selic',g:'Premissas',n:'Selic, CDI e IPCA',d:'Histórico, Boletim Focus e a projeção que o app usa.',w:12,kind:'html',need:()=>true,html:()=>{try{return rtCardHTML(params0())}catch(e){return ''}},bind:el=>{try{cdiBind(el,()=>pnRefresh())}catch(_){}el.querySelectorAll('[data-focusapply]').forEach(b=>b.onclick=()=>{const t={...model.params};focusApply(t);model.params=t;save();try{COPC=null}catch(_){}pnRefreshAll()})},calc:'Selic: decisões do Copom (Banco Central). IPCA: IBGE. Projeções: mediana do Boletim Focus. A linha azul e os traços marrons são o que o app usa nas contas (premissas).'},
 {t:'sim',g:'Ferramentas',n:'Simulador de COE e títulos',d:'COE em 5 passos (DIE em PDF), saída antecipada e cadastro de título novo.',w:12,kind:'dom',nodes:()=>domOf(['simView']),need:()=>true,init:()=>{try{const f=$('coeForm');if(!f.dataset.ready){$('coePreset').innerHTML='<option value="">Escolha…</option>'+Object.entries(COE_PRESETS).map(([k,p])=>'<option value="'+k+'">'+H(p.label)+'</option>').join('');const cur=model.coes?.[model.coeIndex]||coeBlank();coeWrite(cur);coeSnap();f.dataset.ready=1}coeListRender();coeRender()}catch(e){console.error(e)}},calc:'Valor no vencimento = máx(aplicado × fator da remuneração + ajuste da estrutura; aplicado × capital garantido), no espírito do Caderno de Fórmulas de COE da B3.'}
];
const CATM=Object.fromEntries(CAT.map(c=>[c.t,c]));
const TEMPL={cart:[['mapa',12,{sel:'all'}],['resumo',12]],
 troca:[['trocagraf',8],['posicoes',4],['trocanum',12],['alternativas',12],['equilibrio',12],['mapa',6],['explicar',6]],
 novo:[['mknum',12],['mkdisp',12],['mkfaixas',12],['mkfluxo',6],['mkvert',6],['mklista',12]]};
const SIZES=[[3,'¼'],[4,'⅓'],[6,'½'],[8,'⅔'],[12,'Inteira']],HTS=[['a','Automática'],['c','Curta'],['m','Média'],['e','Esticada']];

/* ---------- 3. layout salvo ---------- */
let LAY=[];
// cada modo tem os seus blocos: Carteira = carteira, trocas e simulador; Nova alocação = mercado do dia. Premissas nos dois.
// Carteira tem 2 telas: "Carteira atual" (mapa + posições com a sugestão de troca) e "Análise das trocas" (gráficos e tabelas da troca). Nova alocação = mercado do dia.
const MODEG={cart:['Carteira','Premissas'],troca:['Troca','Carteira','Premissas','Ferramentas'],novo:['Mercado','Premissas']};
function scr(){return ST.modo==='novo'?'novo':(ST.sub==='troca'?'troca':'cart')}
function inMode(t){const c=CATM[t];return !!c&&MODEG[scr()].includes(c.g)}
function layLoad(){LAY=lsGet(K.lay(scr()),null);if(!Array.isArray(LAY)){LAY=scr()==='novo'?[]:tplLay()}LAY=LAY.filter(b=>inMode(b.t))}
function laySave(){lsSet(K.lay(scr()),LAY)}
function tplLay(){return TEMPL[scr()].map(([t,w,o])=>({id:nid(),t,w,h:'a',...(o?{o:{...o}}:{})}))}
let uidN=0;const nid=()=>'b'+Date.now().toString(36)+(uidN++);

/* ---------- 4. entrada: importação + premissas ---------- */
function fillSettings(){const rp=$('rtPrem');if(rp)rp.remove();try{for(const [k,v] of Object.entries(model.params)){const f=$('settings').elements.namedItem(k);if(f&&!Array.isArray(v)&&!(f instanceof RadioNodeList))f.value=v??''}const F=$('settings').elements;if(!model.params.reinvType)F.reinvType.value='cdi';reinvUI()}catch(_){}try{curveEditor('cdi');curveEditor('ipca')}catch(_){}}
function entryRender(){const E=$('pnEntry');
 if(!E.dataset.ready){E.dataset.ready=1;
  E.innerHTML='<div class="pn-eh"><b class="pn-brand"><i></i>Painel RF</b><button type="button" class="pn-ver" id="pnVer" title="Ver o que mudou em cada versão">'+PN_VER+'</button><span class="pn-sp"></span><span class="pn-step on"><i>1</i>Importação e premissas</span><span class="pn-dash">—</span><span class="pn-step"><i>2</i>Sua tela</span></div>'+
  '<div class="pn-ew"><div><h1>Antes de começar</h1><p class="pn-mut">Esta é a única tela igual para todos. Depois você monta a sua do jeito que quiser, e pode voltar aqui a qualquer momento pelo topo.</p></div>'+
  '<div class="pn-eg"><section class="pn-ec"><h2>'+IC.imp+' Importação</h2><div id="pnImp"></div></section><section class="pn-ec"><h2>'+IC.set+' Premissas</h2><p class="pn-mut">Valem para todas as contas, nos dois modos. Clique em <b>Salvar premissas</b> para aplicar.</p><div id="pnPrem"></div></section></div>'+
  '<section class="pn-ec"><h2>O que você vai fazer?</h2><div class="pn-modes"><button type="button" class="pn-mode" data-pnmode="cart"><i></i><span><b>Carteira</b><small>Analisar a carteira de um cliente: trocas, concentração, FGC, juros, vencimentos e proposta.</small></span></button><button type="button" class="pn-mode" data-pnmode="novo"><i></i><span><b>Nova alocação</b><small>Dinheiro novo, sem carteira: olhar os títulos do dia e escolher onde aplicar.</small></span></button><button type="button" class="pn-b y big" id="pnGo">Ir para a minha tela '+IC.arr+'</button></div></section></div>';
  E.querySelectorAll('[data-pnmode]').forEach(b=>b.onclick=()=>{ST.modo=b.dataset.pnmode;lsSet(K.modo,ST.modo);entryModes()});
  $('pnGo').onclick=()=>{try{flushSaves()}catch(_){}go('cock')};
 }
 // empresta a tela de importação e o formulário de premissas do motor
 const sv=$('srcView');if(sv&&sv.parentNode!==$('pnImp'))$('pnImp').appendChild(sv);
 const st=$('settings');if(st&&st.parentNode!==$('pnPrem')){$('pnPrem').appendChild(st);const sb=st.querySelector('button[type=submit],button:not([type])');if(sb)sb.textContent='Salvar premissas'}
 try{srcRender()}catch(e){console.error(e)}fillSettings();rtTop();entryModes()}
function rtTop(){let box=$('pnRt');if(!box){box=document.createElement('div');box.id='pnRt';$('pnPrem').prepend(box)}
 try{box.innerHTML=rtCardHTML(params0());cdiBind(box,rtTop);box.querySelectorAll('[data-focusapply]').forEach(b=>b.onclick=()=>{const F=$('settings').elements,f=focusRows();F.cdiMode.value='copom';F.ipcaMode.value='curve';copomEditor(f.copom.map(r=>({...r})));curveEditor('ipca',f.ipcaCurve.map(r=>({...r})));const t={...model.params};focusApply(t);model.params=t;save();try{COPC=null}catch(_){}fillSettings();rtTop();try{resetView()}catch(_){}message('Projeção do Focus de '+FOCUS.data+' aplicada às premissas.')})}catch(e){console.error(e)}}
function entryModes(){document.querySelectorAll('[data-pnmode]').forEach(b=>b.classList.toggle('on',b.dataset.pnmode===ST.modo))}
{const f=$('settings');if(f){const _s=f.onsubmit;f.onsubmit=e=>{_s&&_s.call(f,e);try{fillSettings();rtTop();message('Premissas salvas. Todas as contas foram refeitas.')}catch(_){}}}}
// o motor recoloca o gráfico dentro de "CDI e IPCA ao longo do tempo": aqui ele fica fixo no topo das premissas
try{const _rp=rtPremRender;rtPremRender=function(){if(ST.tela==='entrada'){const rp=$('rtPrem');if(rp)rp.remove();rtTop();return}return _rp.apply(this,arguments)}}catch(_){}

/* ---------- 5. cockpit ---------- */
function cockShell(){const C=$('pnCock');if(C.dataset.ready)return;C.dataset.ready=1;
 C.innerHTML='<div class="pn-top"><b class="pn-brand"><i></i>Painel RF</b><span class="pn-seg" id="pnModes"><button type="button" data-pnm="cart">Carteira</button><button type="button" data-pnm="novo">Nova alocação</button></span><span class="pn-seg pn-sub" id="pnSubs"><button type="button" data-pns="cart">Carteira atual</button><button type="button" data-pns="troca">Análise das trocas</button></span><span id="pnCtx" class="pn-ctx"></span><span class="pn-sp"></span>'+
 '<button type="button" class="pn-b ghost" id="pnPremB" title="Volta à tela de importação e premissas">'+IC.set+'<span id="pnPremT">Premissas</span></button><button type="button" class="pn-b ghost" id="pnImpB">'+IC.imp+'<span id="pnImpT">Importação</span></button>'+
 '<button type="button" class="pn-b ghost" id="pnFiltB" aria-expanded="false">'+IC.filt+'Filtros</button><button type="button" class="pn-b ghost" id="pnEditB">Editar layout</button><button type="button" class="pn-b dark" id="pnAddB">'+IC.plus+'Adicionar</button></div>'+
 '<div id="pnFilt" hidden><div class="pn-fh"><b>Filtros dos títulos</b><span class="pn-mut">valem para todos os blocos: mercado, trocas, mapa e resumo. O indexador e a busca só mudam os blocos do mercado.</span></div><div id="pnFiltM"></div><div id="pnFiltTw"><div class="pn-fh"><b>Só nas trocas da carteira</b><span class="pn-mut">limites de cada troca em relação à posição atual</span></div><div id="pnFiltT"></div></div></div>'+
 '<div id="pnEditBar" hidden><span><b>Modo edição</b> · arraste o '+IC.grip+' para mover · puxe a borda direita ou a de baixo para mudar o tamanho (duplo clique na de baixo volta ao automático) · ✕ remove</span><span class="pn-sp"></span><button type="button" class="pn-b" id="pnTpl">Começar de um modelo</button><button type="button" class="pn-b" id="pnClr">Limpar a tela</button><button type="button" class="pn-b dark" id="pnEditOk">Concluir edição</button></div>'+
 '<div id="pnQuick"></div><div id="pnGrid"></div>';
 C.querySelectorAll('[data-pnm]').forEach(b=>b.onclick=()=>{if(ST.modo===b.dataset.pnm)return;ST.modo=b.dataset.pnm;lsSet(K.modo,ST.modo);cockRender()});
 C.querySelectorAll('[data-pns]').forEach(b=>b.onclick=()=>subGo(b.dataset.pns));
 $('pnVer').onclick=verOpen;
 $('pnPremB').onclick=()=>go('entrada');$('pnImpB').onclick=()=>go('entrada');
 $('pnFiltB').onclick=()=>{ST.filt=!ST.filt;filtRender()};
 $('pnEditB').onclick=()=>{ST.edit=!ST.edit;editRender()};$('pnEditOk').onclick=()=>{ST.edit=false;editRender()};
 $('pnAddB').onclick=()=>catOpen();$('pnTpl').onclick=()=>tplApply();
 $('pnClr').onclick=()=>{if(!LAY.length)return;askConfirm?askConfirm('Tirar todos os blocos desta tela?',()=>{LAY=[];laySave();gridRender()}):(LAY=[],laySave(),gridRender())};
}
function editRender(){document.body.classList.toggle('pn-editing',ST.edit);try{gridShow(false)}catch(_){}$('pnEditBar').hidden=!ST.edit;$('pnEditB').textContent=ST.edit?'Editando…':'Editar layout'}
function filtRender(){const F=$('pnFilt');F.hidden=!ST.filt;$('pnFiltB').setAttribute('aria-expanded',ST.filt);if(!ST.filt)return;
 const fb=$('filterBar');if(fb&&fb.parentNode!==$('pnFiltT')){$('pnFiltT').appendChild(fb);const h=fb.querySelector(':scope > b');if(h)h.remove();const rl=$('fRating')?.closest('label');if(rl)rl.hidden=true}
 $('pnFiltTw').hidden=ST.modo!=='cart'&&!LAY.some(b=>['resumo','alternativas','trocanum','trocagraf','mapa'].includes(b.t));
 mkEnsure();const mf=$('mkFilt');if(mf&&mf.parentNode!==$('pnFiltM')){$('pnFiltM').appendChild(mf);try{mkBindFilters($('pnFiltM'))}catch(_){}}}
function ctxRender(){const P=P0();
 $('pnCtx').innerHTML=ST.modo==='cart'?'<button type="button" class="pn-b ghost" id="pnCli">'+IC.user+H(model.clientName||'Nova análise')+' · '+(model.positions?.length||0)+' posições</button>':'<span class="pn-mut">'+(model.offers?.length||0).toLocaleString('pt-BR')+' títulos nas planilhas</span>';
 const cb=$('pnCli');if(cb)cb.onclick=()=>{try{$('clientBtn').click()}catch(_){}};
 let s='Premissas',full='';try{s=(focusIsOn(model.params)?'Focus '+String(FOCUS.data).slice(0,5):'Projeção própria');full=s+' · reinvestimento a '+cdiPct(P)}catch(_){}
 $('pnPremT').textContent=s;$('pnPremB').title='Premissas: '+full+'. Clique para ver ou mudar.';$('pnImpT').textContent=(model.offers?.length?(new Set(model.offers.map(o=>o.source)).size)+' origens':'Importar');
 document.querySelectorAll('[data-pnm]').forEach(b=>b.classList.toggle('on',b.dataset.pnm===ST.modo));const sb=$('pnSubs');if(sb){sb.hidden=ST.modo!=='cart';sb.querySelectorAll('[data-pns]').forEach(b=>b.classList.toggle('on',b.dataset.pns===scr()))}}
function subGo(k,keep){if(ST.modo!=='cart')return;if(scr()===k&&!keep)return;ST.sub=k;lsSet(K.sub,k);layLoad();ctxRender();filtRender();gridRender();scrollTo(0,0)}
// ao abrir a tela da carteira, põe em foco a posição com a melhor troca (uma vez por sessão ou após importar)
function autoFocus(){if(ST.modo!=='cart'||ST.af||!model.positions?.length||!model.offers?.length)return;ST.af=true;
 try{const P=params();let bi=-1,bz=null;model.positions.forEach((raw,i)=>{const a={...raw,maturity:dateISO(raw.maturity)};if(assetProblems(a,P).length)return;
  for(const o of model.offers){if(!sourceAllowed(o.source)||o.maturity<=model.params.base||(a.code&&a.code===o.code)||!offerAllowed(a,o,P))continue;const z=compute(a,o,P);if(z.R.ok&&(!bz||z.R.pvDiff>bz.R.pvDiff)){bz=z;bi=i}}});
  if(bi>=0&&bz.R.pvDiff>0){index=bi;const ids=model.selection[selectionKey()]||[];model.selection[selectionKey()]=[bz.o.uid,...ids.filter(id=>id!==bz.o.uid)].slice(0,5);focused=bz.o.uid;render()}}catch(e){console.warn('autoFocus',e)}}
function cockRender(){cockShell();layLoad();autoFocus();ctxRender();editRender();filtRender();gridRender()}

/* ---------- 6. blocos ---------- */
function blockFrame(b){const c=CATM[b.t];const el=document.createElement('section');el.className='pn-blk';el.dataset.id=b.id;el.dataset.t=b.t;
 el.style.gridColumn='span '+(b.w||c.w);if(b.c)el.classList.add('col');el.dataset.h=b.h||'a';
 el.innerHTML='<div class="pn-bh"><span class="pn-grip" draggable="true" title="Arraste para mover">'+IC.grip+'</span><b>'+H(c.n)+'</b><span class="pn-bsub" data-sub></span><span class="pn-sp"></span>'+
 '<button type="button" class="pn-i" data-act="cols" hidden title="Escolher colunas">'+IC.cols+'Colunas</button>'+
 '<button type="button" class="pn-i" data-act="calc" title="De onde vêm os números e as contas">'+IC.info+'<span>Como é calculado</span></button>'+
 '<button type="button" class="pn-i only" data-act="full" title="Tela cheia (Esc fecha)">'+IC.max+'</button><button type="button" class="pn-i only" data-act="col" title="Recolher / expandir">'+(b.c?IC.down:IC.up)+'</button><button type="button" class="pn-i only" data-act="rm" title="Remover da tela">'+IC.x+'</button></div>'+
 '<div class="pn-bd"></div><div class="pn-bf" data-foot></div>'+
 '<div class="pn-rz pn-rzx" data-rz="x" title="Arraste para alargar ou estreitar"></div><div class="pn-rz pn-rzy" data-rz="y" title="Arraste para esticar ou encurtar (duplo clique: altura automática)"></div><div class="pn-rz pn-rzxy" data-rz="xy" title="Arraste para mudar largura e altura"></div>';
 hApply(el,b);el.querySelectorAll('[data-rz]').forEach(h=>{h.onpointerdown=e=>rzStart(e,el,b,h.dataset.rz);if(h.dataset.rz!=='x')h.ondblclick=()=>{b.h='a';hApply(el,b);laySave();footRender(el,b)}});
 el.querySelector('[data-act=col]').onclick=()=>{b.c=!b.c;laySave();gridRender()};
 el.querySelector('[data-act=rm]').onclick=()=>{LAY=LAY.filter(x=>x.id!==b.id);laySave();gridRender()};
 el.querySelector('[data-act=calc]').onclick=()=>calcOpen(b);
 el.querySelector('[data-act=full]').onclick=()=>{el.classList.toggle('pn-full');document.body.classList.toggle('pn-hasfull',el.classList.contains('pn-full'))};
 el.querySelector('[data-act=cols]').onclick=e=>colsOpen(b,el,e.currentTarget);
 const g=el.querySelector('.pn-grip');g.ondragstart=e=>{e.dataTransfer.setData('text/plain',b.id);el.classList.add('drag')};g.ondragend=()=>el.classList.remove('drag');
 el.ondragover=e=>{e.preventDefault();el.classList.add('over')};el.ondragleave=()=>el.classList.remove('over');
 el.ondrop=e=>{e.preventDefault();el.classList.remove('over');const id=e.dataTransfer.getData('text/plain');if(!id||id===b.id)return;const from=LAY.findIndex(x=>x.id===id),to=LAY.findIndex(x=>x.id===b.id);if(from<0||to<0)return;const [m]=LAY.splice(from,1);LAY.splice(to,0,m);laySave();gridRender()};
 return el}
/* ---------- redimensionar pelas bordas, com grade de fundo ---------- */
function hApply(el,b){const bd=el.querySelector('.pn-bd');el.dataset.h=typeof b.h==='number'?'px':(b.h||'a');bd.style.height=typeof b.h==='number'?b.h+'px':''}
function gridMetrics(){const G=$('pnGrid'),cs=getComputedStyle(G),pl=parseFloat(cs.paddingLeft),pr=parseFloat(cs.paddingRight),gap=parseFloat(cs.columnGap)||14,W=G.clientWidth-pl-pr;return {G,pl,gap,cw:(W-11*gap)/12}}
function gridShow(on){const m=gridMetrics();m.G.style.setProperty('--cw',m.cw+'px');m.G.style.setProperty('--gap',m.gap+'px');m.G.classList.toggle('pn-gridon',!!on||ST.edit)}
function rzStart(e,el,b,mode){if(e.button!==0)return;e.preventDefault();const m=gridMetrics(),r=el.getBoundingClientRect(),bd=el.querySelector('.pn-bd'),h0=bd.getBoundingClientRect().height,y0=e.clientY;
 gridShow(true);el.classList.add('pn-rzing');document.body.classList.add('pn-rzbody');const tip=document.createElement('div');tip.className='pn-rztip';el.appendChild(tip);
 const mv=ev=>{if(mode!=='y'){const span=Math.max(2,Math.min(12,Math.round((ev.clientX-r.left+m.gap)/(m.cw+m.gap))));if(span!==b.w){b.w=span;el.style.gridColumn='span '+span}}
  if(mode!=='x'){const h=Math.max(120,Math.round((h0+ev.clientY-y0)/20)*20);b.h=h;hApply(el,b)}
  tip.textContent=(b.w||CATM[b.t].w)+' de 12 colunas'+(typeof b.h==='number'?' · '+b.h+' px':'')};mv(e);
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);tip.remove();el.classList.remove('pn-rzing');document.body.classList.remove('pn-rzbody');gridShow(false);laySave();footRender(el,b);
  // gráficos SVG se ajustam sozinhos; tabelas e mapas são refeitos
  try{fillOne(el)}catch(_){}};
 addEventListener('pointermove',mv);addEventListener('pointerup',up)}
addEventListener('resize',()=>{if(ST.edit)gridShow(false)});
// filtros rápidos (Resgate trabalhado, Liquidez diária): sempre à vista na Nova alocação e no painel de filtros
function quickRender(){const Q=$('pnQuick');if(!Q)return;if(ST.modo!=='novo'||!hasMk()){Q.innerHTML='';return}try{Q.innerHTML=quickHTML();Q.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>{const q=MK.f.quick=MK.f.quick||[],k=b.dataset.quick,i=q.indexOf(k);if(i<0)q.push(k);else q.splice(i,1);try{mkFacetsRefresh()}catch(_){}mkRedraw();quickRender()})}catch(e){console.error(e)}}
function gridRender(){quickRender();const G=$('pnGrid');
 // devolve ao estacionamento tudo que é do motor
 G.querySelectorAll('[data-borrowed]').forEach(n=>{n.removeAttribute('data-borrowed');park.appendChild(n)});
 G.innerHTML='';
 if(!LAY.length){G.innerHTML='<div class="pn-blank"><span class="pn-bico">'+IC.grid+'</span><h2>Sua tela está vazia</h2><p>Adicione tabelas, gráficos, mapas e indicadores. Cada bloco pode ser esticado, encurtado, recolhido e ter informações ligadas ou desligadas. Todo bloco mostra de onde vêm os números.</p><div class="pn-acts c"><button type="button" class="pn-b dark big" data-pnadd>'+IC.plus+'Adicionar o primeiro bloco</button><button type="button" class="pn-b big" data-pntpl>Começar de um modelo</button></div><div class="pn-acts c"><span class="pn-mut">Mais usados:</span>'+(scr()==='cart'?['resumo','mapa','conc','saida']:scr()==='troca'?['trocagraf','trocanum','alternativas','explicar']:['mkdisp','mkfaixas','mklista','selic']).map(t=>'<button type="button" class="pn-chip" data-pnq="'+t+'">+ '+H(CATM[t].n)+'</button>').join('')+'</div></div>';
  G.querySelector('[data-pnadd]').onclick=()=>catOpen();G.querySelector('[data-pntpl]').onclick=()=>tplApply();G.querySelectorAll('[data-pnq]').forEach(b=>b.onclick=()=>addBlock(b.dataset.pnq));return}
 for(const b of LAY)G.appendChild(blockFrame(b));
 fillAll()}
let mkDone=false;
function mkEnsure(){if(!hasMk())return false;try{mkCSS();const P=MK.P=params(),L=mkRows(P);if(!MK.idx||!L.some(x=>x.ik===MK.idx)&&MK.idx!=='all')MK.idx=mkDefIdx(L);
  if(!MK.vx){const has=k=>L.some(x=>x.cat==='Público'&&(k==='pos'?x.ik==='cdimais':x.ik===k));MK.vx=['ipca','pre','pos'].find(has)||'ipca'}
  if(MK.sel&&!L.some(x=>x.o.uid===MK.sel))MK.sel=null;
  if(!mkDone){mkDone=true;_mkRender(false)}else _mkRedraw();return true}catch(e){console.error(e);return false}}
function fillAll(){const G=$('pnGrid');let needMain=false,needMk=false;
 for(const el of G.querySelectorAll('.pn-blk')){const b=LAY.find(x=>x.id===el.dataset.id),c=CATM[b.t];if(b.c){footRender(el,b);continue}
  if(c.kind==='dom'&&b.t!=='resumo'&&b.t!=='sim'&&c.need===hasPos)needMain=true;if(c.kind==='mk')needMk=true}
 if(needMain&&hasPos()){try{if(index==null||index>=model.positions.length)index=0;render()}catch(e){console.error(e)}}
 if(needMk)mkEnsure();
 for(const el of G.querySelectorAll('.pn-blk'))fillOne(el)}
function fillOne(el){const b=LAY.find(x=>x.id===el.dataset.id);if(!b)return;const c=CATM[b.t],bd=el.querySelector('.pn-bd');
 if(b.c){footRender(el,b);return}
 if(!c.need()){bd.innerHTML=c.need===hasMk?needMk:needPos;bindGo(bd);footRender(el,b);return}
 try{
  if(c.kind==='dom'){if(c.refresh)c.refresh();if(c.init)c.init();const ns=c.nodes();if(!ns.length){bd.innerHTML='<div class="pn-empty">Indisponível.</div>'}else{bd.innerHTML='';ns.forEach(n=>{n.setAttribute('data-borrowed','');bd.appendChild(n)})}}
  else if(c.kind==='mk'){bd.innerHTML='';mkSlot(c.slot,bd)}
  else{bd.innerHTML=c.html(b,el);c.bind&&c.bind(bd,b)}
 }catch(e){console.error(e);bd.innerHTML='<div class="pn-empty">Não foi possível montar este bloco: '+H(e.message)+'</div>'}
 colsApply(el,b);footRender(el,b)}
function bindGo(root){root.querySelectorAll('[data-pngo]').forEach(x=>x.onclick=()=>go('entrada'))}
function addBlock(t){const c=CATM[t];if(!c)return;if(!inMode(t)){message(ST.modo==='novo'?'Este bloco é do modo Carteira.':(scr()==='cart'?'Este bloco fica na tela Análise das trocas.':'Este bloco é do modo Nova alocação.'));return}if((c.kind==='dom')&&LAY.some(b=>b.t===t)){message('Este bloco já está na tela.');return}
 const b={id:nid(),t,w:c.w,h:'a'};LAY.push(b);laySave();gridRender();setTimeout(()=>{const el=document.querySelector('.pn-blk[data-id="'+b.id+'"]');if(el)el.scrollIntoView({behavior:'smooth',block:'nearest'})},50)}
function tplApply(){const go2=()=>{LAY=tplLay();laySave();gridRender()};if(LAY.length&&typeof askConfirm==='function')askConfirm('Trocar os blocos desta tela pelo modelo?',go2);else go2()}

/* ---------- 7. mercado: distribui os cartões do motor pelos blocos ---------- */
const _mkRender=mkRender,_mkRedraw=mkRedraw;
function mkCards(){const ch=$('mkCharts');if(!ch)return {};const cards=[...ch.querySelectorAll(':scope>.mk-card')],o={kpis:ch.querySelector(':scope>.mk-kpis')};
 for(const c of cards){const t=(c.querySelector('h3')?.textContent||'').toLowerCase();if(t.includes('prazo'))o.disp=c;else if(t.startsWith('faixa'))o.faixas=c;else if(t.includes('vértices'))o.vert=c;else if(t.startsWith('lista'))o.lista=c}
 const tl=$('mkTlBox');if(tl)o.fluxo=tl;o.note=ch.querySelector(':scope>p.mk-note:first-child');return o}
function mkSlot(slot,host){const o=mkCards(),n=o[slot];if(!n){host.innerHTML='<div class="pn-empty">Nada para mostrar com os filtros atuais.</div>';return}
 if(slot==='fluxo'){const w=document.createElement('div');w.className='mk';w.appendChild(n);if(!MK.sel){const p=document.createElement('p');p.className='pn-mut';p.textContent='Clique num ponto do Prazo × taxa ou numa linha da Lista do dia para ver o fluxo do título.';w.appendChild(p)}host.appendChild(w);return}
 const w=document.createElement('div');w.className='mk';if(slot==='kpis'&&o.note)w.appendChild(o.note);w.appendChild(n);host.appendChild(w);try{mkBindCharts(w)}catch(_){}}
function mkDistribute(){document.querySelectorAll('.pn-blk').forEach(el=>{const b=LAY.find(x=>x.id===el.dataset.id);if(!b||b.c)return;const c=CATM[b.t];if(c.kind!=='mk')return;const bd=el.querySelector('.pn-bd');bd.innerHTML='';mkSlot(c.slot,bd);colsApply(el,b);footRender(el,b)})}
// filtros de título (origem, tipo, setor, emissor, prazo, IR, FGC…) valem também nas trocas; a busca e o indexador do mercado não
let OKC={k:null};
function pnOkSet(){const P=MK.P||params(),f=MK.f,k=(MK.reinv?1:0)+'|'+(+P.base)+'|'+model.offers.length+'|'+JSON.stringify({...f,q:''})+'|'+model.params.scope;
 if(OKC.k===k)return OKC;const L=mkRows(P),q=f.q;f.q='';let R;try{R=mkFilter(L,'all')}finally{f.q=q}
 OKC={k,ok:new Set(R.map(x=>x.o.uid)),known:new Set(L.map(x=>x.o.uid))};return OKC}
{const _oa=offerAllowed;offerAllowed=function(a,o,P){if(!_oa(a,o,P))return false;if(!o||!o.uid||o.fii||o.coe)return true;try{const S=pnOkSet();return !S.known.has(o.uid)||S.ok.has(o.uid)}catch(e){return true}}}
let pnRT=0;function pnTrocaRefresh(){if(ST.tela!=='cock'||ST.modo!=='cart'||!model.positions?.length)return;if(!LAY.some(b=>CATM[b.t].kind!=='mk'&&CATM[b.t].need===hasPos))return;clearTimeout(pnRT);pnRT=setTimeout(()=>{const y=scrollY;try{render()}catch(e){console.error(e)}fillAll();scrollTo(0,y)},250)}
window.mkRedraw=mkRedraw=function(){if(!$('mkCharts'))return;const y=scrollY;_mkRedraw();mkDistribute();scrollTo(0,y);pnTrocaRefresh();if(!quickRender.busy){quickRender.busy=1;try{quickRender()}finally{quickRender.busy=0}}};
window.mkRender=mkRender=function(keep){const y=scrollY;const fm=$('mkFilt');const outside=fm&&!mkHidden.contains(fm);
 if(outside){fm.innerHTML=mkFilterHTML(mkRows(MK.P));mkBindFilters(fm.parentNode);_mkRedraw()}else _mkRender(keep);
 if(ST.filt){const mf=$('mkFilt');if(mf&&mf.parentNode!==$('pnFiltM')){$('pnFiltM').appendChild(mf);mkBindFilters($('pnFiltM'))}}
 mkDistribute();scrollTo(0,y)};
try{const _fr=mkFacetsRefresh;mkFacetsRefresh=function(){const r=_fr.apply(this,arguments);return r}}catch(_){}

/* ---------- 8. motor: troca, mapa, explicação ---------- */
openPosition=function(i,uid){index=i;try{$('winners').checked=false}catch(_){}limit=10;
 if(uid){const ids=model.selection[selectionKey()]||[];model.selection[selectionKey()]=[uid,...ids.filter(id=>id!==uid)].slice(0,5);focused=uid}
 if(ST.modo==='cart'&&scr()!=='troca'){ST.sub='troca';lsSet(K.sub,'troca');layLoad();ctxRender();filtRender();gridRender();scrollTo(0,0);return}
 if(!LAY.some(b=>['trocagraf','trocanum','alternativas'].includes(b.t))){LAY.push({id:nid(),t:'trocagraf',w:8,h:'a'},{id:nid(),t:'trocanum',w:12,h:'a'},{id:nid(),t:'alternativas',w:12,h:'a'});laySave();gridRender();message('Adicionei os blocos da troca à sua tela.')}
 else{render()}
 const el=document.querySelector('.pn-blk[data-t="trocagraf"],.pn-blk[data-t="trocanum"]');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})};
const _render=render;
render=function(){const r=_render.apply(this,arguments);try{document.querySelectorAll('.pn-blk').forEach(el=>{const t=el.dataset.t;if(['mapa','explicar','equilibrio'].includes(t))fillOne(el);else if(['trocanum','trocagraf','alternativas','trocaarea'].includes(t)){const b=LAY.find(x=>x.id===el.dataset.id);if(b){colsApply(el,b);footRender(el,b)}}})}catch(e){console.error(e)}return r};
// telas antigas do motor não devem aparecer
for(const fn of ['showOverview','showSources','showSim']){const o=window[fn];if(typeof o!=='function')continue;window[fn]=function(){try{if(fn==='showOverview'&&ST.tela==='entrada'){go('cock');return}if(fn==='showSources'){go('entrada');return}if(fn==='showSim'){if(!LAY.some(b=>b.t==='sim'))addBlock('sim');else fillAll();return}renderOverview()}catch(e){console.error(e)}}}
try{showOverview=window.showOverview;showSources=window.showSources;showSim=window.showSim}catch(_){}
function mapaHTML(b){try{mapCSS()}catch(_){}const P=params(),ok=i=>!assetProblems({...model.positions[i],maturity:dateISO(model.positions[i].maturity)},P).length;
 let sel=b.o?.sel??String(index??0);if(sel!=='all'&&(!model.positions[+sel]||!ok(+sel)))sel='all';
 return '<div class="pn-acts">'+mapPicker(sel).replace('id="mapSel"','data-mapsel')+'</div>'+(sel==='all'?mapSVG(mapData()):posMapSVG(+sel))}
// rótulos do mapa: afasta os que se sobrepõem e não deixa cortar na borda (nomes sempre legíveis)
function mapDeclutter(root){root.querySelectorAll('svg').forEach(svg=>{const vb=svg.viewBox.baseVal;if(!vb||!vb.width)return;
 const T=[...svg.querySelectorAll('g[data-pos] > text')];if(!T.length)return;const placed=[];
 T.map(t=>{let b;try{b=t.getBBox()}catch(_){return null}return {t,b}}).filter(Boolean).sort((p,q)=>p.b.y-q.b.y).forEach(({t,b})=>{
  let dx=0;if(b.x<vb.x+2)dx=vb.x+2-b.x;else if(b.x+b.width>vb.x+vb.width-2)dx=vb.x+vb.width-2-b.x-b.width;
  let x=b.x+dx,y=b.y,dy=0;const hit=()=>placed.some(r=>x<r.x+r.w&&x+b.width>r.x&&y+dy<r.y+r.h&&y+dy+b.height>r.y);
  let n=0;while(hit()&&n<12){dy+=b.height*.9;n++}
  if(dx||dy){t.setAttribute('x',(+t.getAttribute('x'))+dx);t.setAttribute('y',(+t.getAttribute('y'))+dy)}
  placed.push({x,y:y+dy,w:b.width,h:b.height})})})}
function mapaBind(el,b){try{requestAnimationFrame(()=>mapDeclutter(el))}catch(_){}const s=el.querySelector('[data-mapsel]');if(s)s.onchange=()=>{b.o={...(b.o||{}),sel:s.value};laySave();fillOne(el.closest('.pn-blk'))};
 el.querySelectorAll('[data-pos],[data-mapalt]').forEach(g=>{const sel=b.o?.sel??String(index??0);const goo=()=>{if(g.dataset.mapalt)openPosition(+sel,g.dataset.mapalt);else openPosition(+g.dataset.pos,g.dataset.uid||undefined)};g.onclick=goo;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goo()}}});
 try{el.querySelectorAll('[data-mapy]').forEach(x=>{const o=x.onclick;x.onclick=e=>{o&&o.call(x,e);setTimeout(()=>fillOne(el.closest('.pn-blk')),0)}})}catch(_){}}
function explicarHTML(){const z=lastFocus;if(!z||!z.R?.ok)return '<div class="pn-empty">Escolha uma alternativa calculada (bloco "Alternativas" ou "Trocas por posição").</div>';
 const t=explainSwap(currentPosition(),z,params());
 return '<h4 class="pn-h4">Para o cliente</h4><p class="pn-txt">'+H(t.cli)+'</p><h4 class="pn-h4">Técnico</h4><ul class="pn-ul">'+t.tec.split('\n').map(l=>'<li>'+H(l)+'</li>').join('')+'</ul><div class="pn-acts"><button type="button" class="pn-b" data-copy>Copiar texto</button></div>'}
document.addEventListener('click',e=>{const c=e.target.closest('.pn-blk[data-t="explicar"] [data-copy]');if(!c)return;const tx=c.closest('.pn-bd').innerText.replace(/Copiar texto\s*$/,'');navigator.clipboard?.writeText(tx).then(()=>message('Explicação copiada.'))});

/* ---------- 9. colunas ---------- */
function blkTable(el){return el.querySelector('.pn-bd table')}
function colsApply(el,b){const t=blkTable(el),btn=el.querySelector('[data-act=cols]');if(!btn)return;btn.hidden=!(t&&t.tHead&&t.tHead.rows[0]&&t.tHead.rows[0].cells.length>=4);if(!t||btn.hidden)return;
 const hide=new Set(b.hc||[]),ths=[...t.tHead.rows[0].cells],names=ths.map(th=>(th.textContent||'').replace(/[?↑↓▲▼]/g,'').replace(/\s+/g,' ').trim());
 const idx=names.map((n,i)=>hide.has(n)?i:-1).filter(i=>i>=0);
 for(const r of t.rows){[...r.cells].forEach((c,i)=>c.classList.toggle('pn-hc',idx.includes(i)&&r.cells.length===ths.length))}}
function colsOpen(b,el,btn){document.querySelectorAll('.pn-pop').forEach(p=>p.remove());const t=blkTable(el);if(!t)return;
 const ths=[...t.tHead.rows[0].cells],names=ths.map(th=>(th.textContent||'').replace(/[?↑↓▲▼]/g,'').replace(/\s+/g,' ').trim()).filter(Boolean),hide=new Set(b.hc||[]);
 const p=document.createElement('div');p.className='pn-pop';p.innerHTML='<b>Colunas</b>'+names.map((n,i)=>'<label><input type="checkbox" data-c="'+H(n)+'"'+(hide.has(n)?'':' checked')+(i===0?' disabled':'')+'>'+H(n)+'</label>').join('')+'<button type="button" class="pn-b" data-all>Mostrar todas</button>';
 el.querySelector('.pn-bh').appendChild(p);
 p.querySelectorAll('[data-c]').forEach(i=>i.onchange=()=>{const s=new Set(b.hc||[]);if(i.checked)s.delete(i.dataset.c);else s.add(i.dataset.c);b.hc=[...s];laySave();colsApply(el,b);footRender(el,b)});
 p.querySelector('[data-all]').onclick=()=>{b.hc=[];laySave();colsApply(el,b);footRender(el,b);p.remove()};
 setTimeout(()=>document.addEventListener('click',function cl(e){if(!p.contains(e.target)){p.remove();document.removeEventListener('click',cl)}}),0)}

/* ---------- 10. rodapé e "Como é calculado" ---------- */
function srcSummary(){const by=new Map();for(const o of model.offers||[]){by.set(o.source,(by.get(o.source)||0)+1)}return [...by].map(([s,n])=>({s,n}))}
function premTxt(){const P=P0();let t=[];try{t.push('CDI: '+(focusIsOn(model.params)?'Copom + Focus de '+FOCUS.data:(model.params.cdiMode==='copom'?'Copom + projeção própria':model.params.cdiMode==='curve'?'por período':'fixo em '+pct(model.params.cdi))))}catch(_){}
 try{t.push('IPCA: '+(model.params.ipcaMode==='curve'?'por período':'fixo em '+pct(model.params.ipca)))}catch(_){}try{t.push('reinvestimento a '+cdiPct(P))}catch(_){}try{t.push('data-base '+fd(P.base))}catch(_){}
 try{t.push('prazo em '+(model.params.dayCount==='dc365'?'dias corridos/365':'dias úteis/252'))}catch(_){}try{if(scnOn())t.push('⚑ Cenário ligado: '+scnLabel())}catch(_){}return t}
function custom(b){const c=CATM[b.t],out=[];if((b.w||c.w)!==c.w)out.push('largura '+(b.w||c.w)+' de 12 colunas');if(typeof b.h==='number')out.push('altura '+b.h+' px');else if(b.h&&b.h!=='a'){const x=HTS.find(h=>h[0]===b.h);if(x)out.push('altura '+x[1].toLowerCase())}
 if(b.hc&&b.hc.length)out.push(b.hc.length+' coluna'+(b.hc.length>1?'s':'')+' oculta'+(b.hc.length>1?'s':'')+' ('+b.hc.join(', ')+')');
 try{if(['trocagraf','mkdisp','mkvert','selic','mapa'].includes(b.t)){if(!cdiLineOn())out.push('linha do CDI desligada');else if(cdiLinePct()!==100)out.push('linha em '+cdiLinePct()+'% do CDI')}}catch(_){}
 try{if(b.t==='trocagraf'&&Array.isArray(model.params.chartEv)&&typeof EVTYPES!=='undefined'){const all=Object.keys(EVTYPES).length,on=model.params.chartEv.length;if(on<all)out.push((all-on)+' marco'+(all-on>1?'s':'')+' oculto'+(all-on>1?'s':''))}}catch(_){}
 try{if(c.kind==='mk'){if(MK.y==='net')out.push('taxas líquidas de IR');if(MK.reinv)out.push('cupons reaplicados');if(b.t==='mkfaixas'&&MK.grp!=='emissor')out.push('agrupado por '+MK.grp)}}catch(_){}
 if(b.t==='mapa'&&b.o?.sel==='all')out.push('visão geral');return out}
function footRender(el,b){const f=el.querySelector('[data-foot]');if(!f)return;const c=CATM[b.t],src=[];
 if(c.g==='Mercado'||['resumo','alternativas','trocanum','trocagraf','mapa','conc','proposta','explicar'].includes(b.t)){const s=srcSummary();if(s.length)src.push(s.length+' planilha'+(s.length>1?'s':'')+' ('+s.reduce((a,x)=>a+x.n,0)+' títulos)')}
 if(c.g==='Carteira'||c.g==='Troca')src.push('carteira: '+(model.positions?.length||0)+' posições');
 let pm='';try{pm=focusIsOn(model.params)?'Focus '+String(FOCUS.data).slice(0,5):'projeção própria'}catch(_){}
 const cu=custom(b);f.innerHTML='<span>Fonte: '+H(src.join(' · ')||'premissas')+(pm?' · premissas: '+H(pm):'')+'</span>'+(cu.length?'<span class="pers">Personalizado: '+H(cu.join(', '))+'</span>':'<span>padrão</span>')+'<button type="button" class="pn-lnk" data-calc2>Como é calculado</button>';
 f.querySelector('[data-calc2]').onclick=()=>calcOpen(b)}
function calcOpen(b){const c=CATM[b.t];let steps='';
 try{if(['trocanum','trocagraf','trocaarea','alternativas','explicar'].includes(b.t)){const z=lastFocus;if(z&&z.R?.ok){const t=explainSwap(currentPosition(),z,params());steps='<h3>A conta desta troca, passo a passo</h3><ol class="pn-ol">'+t.tec.split('\n').map(l=>'<li>'+H(l)+'</li>').join('')+'</ol>'}}}catch(e){console.error(e)}
 let howEngine='';try{const el=document.querySelector('.pn-blk[data-id="'+b.id+'"] .pn-bd');if(el){const n=[...el.querySelectorAll('p.mk-note,p.foot,details.how,.map-how,details')].filter(x=>!x.closest('.pn-pop')).slice(-3).map(x=>x.innerText.trim()).filter(Boolean);if(n.length)howEngine='<h3>Notas do próprio bloco</h3>'+n.map(x=>'<p class="pn-txt">'+H(x)+'</p>').join('')}}catch(_){}
 const s=srcSummary(),cu=custom(b);
 const html='<div class="pn-calc"><p class="pn-mut">'+H(c.d)+'</p>'+
 '<h3>1 · De onde vêm os dados</h3><ul class="pn-ul">'+(c.g==='Carteira'||c.g==='Troca'?'<li>Carteira: '+H(model.clientName||'Nova análise')+', '+(model.positions?.length||0)+' posições coladas da plataforma.</li>':'')+(s.length?s.map(x=>'<li>'+H(x.s)+': '+x.n+' títulos</li>').join(''):'<li>Nenhuma planilha importada.</li>')+'</ul>'+
 '<h3>2 · Premissas usadas</h3><ul class="pn-ul">'+premTxt().map(x=>'<li>'+H(x)+'</li>').join('')+'<li>IR pela tabela regressiva (22,5% a 15%) conforme o prazo; IOF na saída antes de 30 dias.</li></ul>'+
 '<h3>3 · Como a conta é feita</h3><p class="pn-txt">'+H(c.calc||defaultCalc(c))+'</p>'+steps+howEngine+
 '<h3>4 · O que nesta tela é diferente do padrão</h3>'+(cu.length?'<ul class="pn-ul">'+cu.map(x=>'<li>'+H(x)+'</li>').join('')+'</ul><p class="pn-mut">Ocultar colunas ou marcos muda só a forma de ver: os números são os mesmos para todos com as mesmas planilhas e premissas.</p>':'<p class="pn-txt">Nada: este bloco está como vem por padrão.</p>')+
 '<div class="pn-acts"><button type="button" class="pn-b" data-cpy>Copiar explicação</button>'+(cu.length?'<button type="button" class="pn-b" data-def>Voltar ao padrão</button>':'')+'</div></div>';
 const body=modal('Como é calculado · '+c.n,html);
 body.querySelector('[data-cpy]').onclick=()=>navigator.clipboard?.writeText(body.innerText.replace(/Copiar explicação.*$/s,'')).then(()=>message('Explicação copiada.'));
 const d=body.querySelector('[data-def]');if(d)d.onclick=()=>{b.w=c.w;b.h='a';b.hc=[];if(b.o)delete b.o.sel;laySave();try{modalClose()}catch(_){$('modal').close()}gridRender()}}
function defaultCalc(c){if(c.kind==='mk')return 'Títulos das planilhas do dia, comparados só dentro do mesmo indexador (em "Todos", convertidos em % a.a. efetivo pela projeção de CDI e IPCA das premissas). Gross-up dos isentos e gross-down dos tributados pela tabela regressiva de IR no prazo de cada título. Os filtros do topo valem para todos estes blocos.';
 if(c.t==='trocanum'||c.t==='trocagraf')return 'Manter: o bruto na curva rende a taxa de compra até a data de comparação, com IR regressivo desde a aplicação. Trocar: venda pelo bruto de venda, menos IR e IOF; o líquido é aplicado no destino com IR pelo prazo. Cupons e amortizações pagam IR na data e são reinvestidos a % do CDI. Título que vence antes: o dinheiro é reinvestido a % do CDI até a data de comparação; título que vence depois: valor na curva na data.';
 return c.d}

/* ---------- 11. catálogo "+ Adicionar" ---------- */
// quebra um nome em até 2 linhas de n letras (a 2ª só leva … se ainda sobrar)
window.pnWrap2=pnWrap2;function pnWrap2(s,n){s=String(s||'');if(s.length<=n)return [s];const w=s.split(' ');let a='';while(w.length&&(a+(a?' ':'')+w[0]).length<=n)a+=(a?' ':'')+w.shift();if(!a){a=s.slice(0,n);w.splice(0,w.length,s.slice(n))}let r=w.join(' ');if(r.length>n)r=r.slice(0,n-1)+'…';return [a,r]}
// log de versões, aberto com o código "xp"
function verOpen(){const body=modal('Painel RF '+PN_VER+' · o que mudou','<form class="pn-verf"><label>Código <input name="code" autocomplete="off" style="width:90px"></label> <button type="submit" class="pn-b dark">Ver log</button></form><div class="pn-verb"></div>');
 const f=body.querySelector('form'),out=body.querySelector('.pn-verb');setTimeout(()=>f.elements.code.focus(),30);
 f.onsubmit=e=>{e.preventDefault();const k=f.elements.code.value.trim().toLowerCase();if(k!=='xp'){out.innerHTML='<p class="pn-mut">Código incorreto.</p>';return}
  const b=Uint8Array.from(atob(PN_LOG),ch=>ch.charCodeAt(0)).map((x,i)=>x^k.charCodeAt(i%2));out.innerHTML=new TextDecoder().decode(b);f.hidden=true}}
/* ---------- miniaturas do catálogo ---------- */
const PV=(()=>{const W=240,Hh=110,K='#14171C',G='#C9CDD3',L='#EEF0F2',B='#2F6FE0',BL='#DCE7FB',Y='#E0B43A',O='#f47230',Gr='#00b894',P='#6a4ce2',R='#D9534F';
 const sv=s=>'<svg viewBox="0 0 '+W+' '+Hh+'" class="pn-pv" aria-hidden="true">'+s+'</svg>';
 const r=(x,y,w,h,f,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||2)+'" fill="'+f+'"/>';
 const ln=(x1,y1,x2,y2,c,w,d)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+(w||1)+'"'+(d?' stroke-dasharray="'+d+'"':'')+'/>';
 const pl=(pts,c,w,d,f)=>'<polyline points="'+pts+'" fill="'+(f||'none')+'" stroke="'+c+'" stroke-width="'+(w||1.6)+'"'+(d?' stroke-dasharray="'+d+'"':'')+'/>';
 const ci=(x,y,rr,f,st)=>'<circle cx="'+x+'" cy="'+y+'" r="'+rr+'" fill="'+(st?'#fff':f)+'"'+(st?' stroke="'+f+'" stroke-width="1.6"':'')+'/>';
 const axes=()=>ln(18,8,18,96,G)+ln(18,96,232,96,G)+[30,52,74].map(y=>ln(18,y,232,y,L)).join('');
 const table=(n,cols,hl)=>{let s=r(8,8,224,12,L);for(let c=0;c<cols;c++)s+=r(14+c*(214/cols),12,214/cols*.55,4,G);for(let i=0;i<n;i++){const y=26+i*14;s+=(i===hl?r(8,y-3,224,13,'#FFF6DC'):'')+ln(8,y+11,232,y+11,L);for(let c=0;c<cols;c++)s+=r(14+c*(214/cols),y+2,214/cols*(c?.4:.7),4,c===cols-1?(i%3?Gr:R):'#9AA0A8')}return s};
 const kpi=(n)=>{let s='';const w=(224-(n-1)*6)/n;for(let i=0;i<n;i++){const x=8+i*(w+6);s+=r(x,14,w,46,'#fff',6).replace('/>',' stroke="#E6E8EB"/>')+r(x+8,22,w*.5,4,G)+r(x+8,32,w*.7,9,K)+r(x+8,47,w*.45,4,G)}return s};
 return {
 resumo:sv(table(5,5,1)),
 posicoes:sv([0,1,2,3,4,5].map(i=>r(8,8+i*16,224,13,i===1?'#FFF6DC':'#F6F7F8',4)+r(14,12+i*16,70+((i*37)%50),5,K)+r(170,12+i*16,50,5,G)).join('')+r(8,8+16,3,13,Y)),
 trocanum:sv(kpi(3)+r(8,70,224,8,L)+r(8,70,180,8,K)+r(8,84,224,8,L)+r(8,84,150,8,K)+r(158,84,8,8,Y)),
 trocagraf:sv(axes()+'<path d="M18 86 L60 80 L100 68 L140 56 L180 44 L232 30 L232 52 L180 60 L140 68 L100 76 L60 84 L18 88Z" fill="#F4E2DF"/>'+pl('18,86 60,80 100,68 140,56 180,44 232,30',K,2)+pl('18,88 60,84 100,76 140,68 180,60 232,52',Y,2)+pl('18,90 232,58',B,1.4,'4 3')+ln(120,8,120,96,R,1,'2 2')+ln(200,8,200,96,G,1,'2 2')+r(112,4,16,7,R,3)+r(192,4,16,7,'#9AA0A8',3)),
 trocaarea:sv(axes()+'<path d="M18 96 L232 96 L232 50 L18 60Z" fill="#E6E8EB"/><path d="M18 60 L232 50 L232 34 L18 54Z" fill="'+BL+'"/><path d="M18 54 L232 34 L232 26 L18 52Z" fill="#FCEFC7"/><path d="M18 52 L232 26 L232 22 L18 51Z" fill="#F4D3D0"/>'),
 alternativas:sv(table(5,6,0)),
 explicar:sv(r(8,10,108,88,'#F6F7F8',6)+[0,1,2,3,4,5].map(i=>r(16,20+i*12,i%3===2?60:86,4,'#9AA0A8')).join('')+r(124,10,108,88,'#fff',6).replace('/>',' stroke="#E6E8EB"/>')+[0,1,2,3,4,5].map(i=>r(132,20+i*12,40,4,G)+r(196,20+i*12,28,4,K)).join('')),
 mapa:sv(axes()+[[50,70,6,Gr],[90,52,11,Gr],[140,40,15,Gr],[180,62,8,Gr],[120,80,5,G],[210,74,4,G]].map(([x,y,rr,c])=>'<circle cx="'+x+'" cy="'+y+'" r="'+rr+'" fill="'+c+'" fill-opacity=".35" stroke="'+c+'"/>').join('')+ci(40,86,4,K)+'<circle cx="40" cy="78" r="7" fill="none" stroke="'+K+'" stroke-dasharray="2 2"/>'+pl('18,88 232,70',B,1.4,'4 3')),
 conc:sv([['#2F6FE0',.42],['#6a4ce2',.24],['#00b894',.18],['#f2a600',.1],['#C9CDD3',.06]].reduce((a,[c,p])=>{a.s+=r(8+a.x,12,224*p-2,14,c,3);a.x+=224*p;return a},{s:'',x:0}).s+[0,1,2,3].map(i=>r(8,38+i*15,60,5,'#9AA0A8')+r(76,37+i*15,140*(1-i*.22),7,i===0?R:B,3)).join('')+ln(170,34,170,98,R,1,'3 2')),
 saida:sv(axes()+pl('18,40 70,48 120,58 170,70 232,84',K,2)+pl('18,30 232,30',Gr,1.4,'4 3')+ci(120,58,4,Y)+ln(120,58,120,96,Y,1,'2 2')+r(126,46,50,10,'#FFF6DC',3)),
 proposta:sv(r(60,4,120,102,'#fff',4).replace('/>',' stroke="#E6E8EB"/>')+r(70,12,60,6,K)+r(70,24,100,3,G)+r(70,32,30,14,'#F6F7F8',3)+r(104,32,30,14,'#F6F7F8',3)+r(138,32,30,14,'#FFF6DC',3)+[0,1,2,3].map(i=>r(70,54+i*9,100,3,G)).join('')+r(70,92,44,6,Y,3)),
 mknum:sv(kpi(4)+r(8,70,140,6,G)+r(8,82,90,6,L)),
 mkdisp:sv(axes()+pl('18,30 50,44 90,58 140,66 232,72',B,1.4,'4 3')+pl('40,52 100,56 160,62 232,66','#F4A57A',1.6)+[[40,52,O],[100,56,O],[232,66,O],[60,40,Gr,1],[110,62,Gr],[70,22,P,1],[120,30,P,1],[150,26,P,1],[190,36,P,1],[175,48,P]].map(([x,y,c,s])=>ci(x,y,3.4,c,s)).join('')),
 mkfaixas:sv(ln(18,96,232,96,G)+[30,52,74].map(y=>ln(18,y,232,y,L)).join('')+[[26,18,22,1],[66,28,34,1],[106,30,36,1],[146,44,70,0],[186,52,64,1]].map(([x,top,bot,one],i)=>r(x,top,30,bot-top+(one?2:0),BL,3)+r(x-2,top+(bot-top)*.5,34,4,B,2)+'<rect x="'+(x+12)+'" y="'+(top-3)+'" width="6" height="6" fill="'+K+'" transform="rotate(45 '+(x+15)+' '+top+')"/>'+ln(x-2,top+30,x+32,top+30,B,1.2,'3 2')).join('')),
 mkfluxo:sv(ln(18,70,232,70,G)+[40,62,84,106,128,150,172,194].map(x=>r(x-3,58,6,12,Gr,1)).join('')+r(213,14,10,56,K,2)+[40,128,216].map(x=>ci(x,84,3,Y)).join('')+r(18,92,60,4,G)),
 mkvert:sv(axes()+pl('18,70 60,62 100,56 150,52 232,48',O,1.8)+[[40,58],[80,50],[120,64],[170,44],[210,56]].map(([x,y])=>ci(x,y,3.4,P)+ln(x,y,x,y<56?y+8:y-6,G,1,'2 2')).join('')),
 mklista:sv(table(5,7,-1)),
 selic:sv(axes()+pl('18,70 50,40 90,30 120,34','#1A1F27',2)+pl('120,34 160,46 200,56 232,60','#1A1F27',2,'4 3')+pl('18,86 50,60 90,74 120,80',Y,2)+pl('120,80 160,84 232,84',Y,2,'4 3')+ln(120,8,120,96,G,1,'2 2')+r(124,10,36,8,'#F6F7F8',3)),
 sim:sv(r(8,10,70,22,'#F6F7F8',11)+r(84,10,70,22,'#fff',11).replace('/>',' stroke="#E6E8EB"/>')+r(160,10,70,22,'#fff',11).replace('/>',' stroke="#E6E8EB"/>')+[0,1,2].map(i=>r(8,42+i*20,60,4,'#9AA0A8')+r(80,38+i*20,150,12,'#fff',4).replace('/>',' stroke="#E6E8EB"/>')).join(''))
 }})();

function catOpen(){const groups=MODEG[scr()];let q='',g='Tudo';
 const body=modal('Adicionar à tela','<div class="pn-cat"><nav class="pn-catn"></nav><div><input type="search" class="pn-catq" placeholder="Buscar: FGC, duration, cupom, faixa…"><div class="pn-catg"></div></div></div>');
 const dlg=$('modal');dlg.classList.add('pn-wide');dlg.addEventListener('close',()=>dlg.classList.remove('pn-wide'),{once:true});
 const nav=body.querySelector('.pn-catn'),grid=body.querySelector('.pn-catg'),qi=body.querySelector('.pn-catq');
 const draw=()=>{nav.innerHTML=['Tudo',...groups].map(x=>'<button type="button" class="'+(x===g?'on':'')+'" data-g="'+x+'">'+x+'<span>'+(x==='Tudo'?CAT.filter(c=>inMode(c.t)).length:CAT.filter(c=>c.g===x).length)+'</span></button>').join('');
  nav.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{g=b.dataset.g;draw()});
  const nq=(window.norm||(s=>s.toLowerCase()));const L=CAT.filter(c=>inMode(c.t)&&(g==='Tudo'||c.g===g)&&(!q||nq(c.n+' '+c.d).includes(nq(q))));
  grid.innerHTML=L.map(c=>{const on=LAY.some(b=>b.t===c.t),once=c.kind==='dom';return '<div class="pn-ci">'+(PV[c.t]?'<div class="pn-pvw">'+PV[c.t]+'</div>':'')+'<div class="pn-cg">'+c.g+'</div><b>'+H(c.n)+'</b><p>'+H(c.d)+'</p><div class="pn-acts">'+(on&&once?'<span class="pn-ok">✓ Na tela</span>':'<button type="button" class="pn-b dark" data-add="'+c.t+'">'+IC.plus+(on?'Adicionar outro':'Adicionar')+'</button>')+'</div></div>'}).join('')||'<p class="pn-mut">Nada encontrado.</p>';
  grid.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{addBlock(b.dataset.add);draw()})};
 qi.oninput=()=>{q=qi.value;draw()};draw();setTimeout(()=>qi.focus(),30)}

/* ---------- 12. navegação ---------- */
function go(t){ST.tela=t;lsSet(K.tela,t);$('pnEntry').hidden=t!=='entrada';$('pnCock').hidden=t!=='cock';
 // devolve emprestados da entrada quando sai dela
 if(t==='entrada'){entryRender()}else{cockRender()}
 scrollTo(0,0)}
window.pnRefresh=function(){if(ST.tela==='cock')fillAll()};function pnRefreshAll(){if(ST.tela==='cock')gridRender();else entryRender()}
// depois de importar ou mudar premissas, refaz
{const _rv=resetView;resetView=function(){const r=_rv.apply(this,arguments);mkDone=false;ST.af=false;if(ST.tela==='cock'){ctxRender();fillAll()}return r}}
try{const _impDone=$('impDone');if(_impDone)_impDone.onclick=()=>{$('imports').close();mkDone=false;if(ST.tela==='entrada')entryRender();else pnRefreshAll()}}catch(_){}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const f=document.querySelector('.pn-full');if(f){f.classList.remove('pn-full');document.body.classList.remove('pn-hasfull')}}});
window.PN={go,ST,CAT,LAY:()=>LAY,addBlock,tplApply};
go(ST.tela==='cock'?'cock':'entrada');
})();
