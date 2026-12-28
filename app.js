{
const $=i=>document.getElementById(i),N=MODULOS.length,K='nanifa-formacao-2026';
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const li=a=>'<ul>'+a.map(x=>`<li>${x}</li>`).join('')+'</ul>';
// Estado: r = respostas por módulo, best = melhor resultado, fim = data de conclusão
let S={nome:'',esc:'petizes',r:{},t:{},best:{},fim:''};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const passa=m=>Math.ceil(TESTES[m].length*.8),feito=m=>(S.best[m]||0)>=passa(m),total=()=>MODULOS.filter((_,m)=>feito(m)).length;
const opts=(o,s)=>o.map(([v,t])=>`<option value="${v}"${v==s?' selected':''}>${t}</option>`).join('');
const eOpts=(s,f=()=>1)=>opts(Object.entries(ESCALOES).filter(([,e])=>f(e)).map(([k,e])=>[k,e.n]),s);

function home(){
 $('equipa').querySelectorAll('a').forEach(a=>a.remove());
 $('equipa').insertAdjacentHTML('beforeend',MODULOS.map(([c,,,x,y],m)=>`<a href="#modulo-${m+1}" class="${feito(m)?'ok':''}" style="left:${x}%;top:${y}%"><b>${m+1}</b>${c}${feito(m)?'<br>concluído':''}</a>`).join(''));
 const n=total(),p=MODULOS.findIndex((_,m)=>!feito(m));
 $('barra').style.width=n/N*100+'%';$('estado').textContent=n+' de '+N+' módulos concluídos';$('topo').textContent=n+' de '+N+' concluídos';
 $('seguir').textContent=n==N?'Ver comprovativo':n||Object.keys(S.r).length?'Continuar no módulo '+(p+1):'Começar';$('seguir').href=n==N?'#conclusao':'#modulo-'+(p+1);
}

// Ordem das opções: fixa em cada tentativa, diferente na seguinte
function ordem(m,q,n){const a=[...Array(n).keys()];let h=(m+1)*7919+(q+1)*104729+(S.t[m]||0)*1299709;for(let i=n-1;i>0;i--){h=(h*1103515245+12345)%2147483648;const j=Math.floor(h/65536)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function pergunta(m,q){const [t,o,e]=TESTES[m][q],r=(S.r[m]||{})[q],d=r!==undefined;
 return `<fieldset class="q" id="q${q}"><legend>${q+1}. ${t}</legend>${ordem(m,q,o.length).map(i=>`<button data-q="${q}" data-o="${i}"${d?' disabled':''} class="${d&&i==0?'r':d&&i==r?'x':''}">${o[i]}</button>`).join('')}<p aria-live="polite">${d?(r==0?'<b>Certo.</b> ':'<b class="n">Não é esta.</b> ')+e:''}</p></fieldset>`}
function resultado(m){const r=S.r[m]||{},n=TESTES[m].length,k=Object.keys(r).length;if(k<n)return `<p>${k} de ${n} respondidas. Conclui com ${passa(m)} certas.</p>`;
 const c=Object.values(r).filter(x=>x==0).length,ok=c>=passa(m),prox=total()==N?'<a class="btn" href="#conclusao">Ver comprovativo</a>':m+1<N?`<a class="btn" href="#modulo-${m+2}">Seguir para o módulo ${m+2}</a>`:'<a class="btn" href="#inicio">Ver módulos em falta</a>';
 return `<h3>${c} de ${n} certas. ${ok?'Módulo concluído.':'Precisa de '+passa(m)+' para concluir.'}</h3><div class="acts">${ok||feito(m)?prox:''}<button class="btn l" data-rep>Repetir o teste</button></div>`}
let atual=-1;
function teste(m){$('teste-w').innerHTML=`<h2>${m==8?'O que faria?':'Teste do módulo'}</h2>`+TESTES[m].map((_,q)=>pergunta(m,q)).join('')+`<div class="res" id="res" aria-live="polite">${resultado(m)}</div>`}
$('teste').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const m=atual;
 if('rep' in b.dataset){S.r[m]={};S.t[m]=(S.t[m]||0)+1;save();teste(m);$('teste').scrollIntoView();$('teste').querySelector('.q button').focus({preventScroll:true});return}
 const q=+b.dataset.q;(S.r[m]=S.r[m]||{})[q]=+b.dataset.o;
 if(Object.keys(S.r[m]).length==TESTES[m].length){S.best[m]=Math.max(S.best[m]||0,Object.values(S.r[m]).filter(x=>x==0).length);if(total()==N&&!S.fim){const d=new Date();S.fim=d.toLocaleDateString('pt-PT')}}
 save();$('q'+q).outerHTML=pergunta(m,q);$('res').innerHTML=resultado(m);home()});

function conclusao(){const n=total(),nome=S.nome.trim()||'(falta indicar o nome)',e=ESCALOES[S.esc].n;
 $('c-estado').textContent=n==N?'Concluiu os nove módulos.':'Faltam '+(N-n)+' módulos para concluir.';
 $('c-nome').textContent=nome;$('c-txt').textContent=n==N?'Concluiu a formação de treinadores da NANI FA, baseada no Documento Orientador Técnico 2026/2027, em '+S.fim+'.':'Formação em curso: '+n+' de '+N+' módulos concluídos.';
 $('c-res').textContent='Formação de treinadores NANI FA 2026/2027\nTreinador: '+nome+'\nEscalão: '+e+'\n'+(n==N?'Concluída em '+S.fim:'Em curso, '+n+' de '+N+' módulos')+'\n\n'+MODULOS.map((x,m)=>(m+1)+'. '+x[1]+': '+(S.best[m]===undefined?'por fazer':S.best[m]+' de '+TESTES[m].length)).join('\n')}

// Peças interativas
const W={
escalao(el){el.className='box';const k=S.esc,e=ESCALOES[k];
 el.innerHTML=`<div class="fld"><label for="w-esc">Escalão</label><select id="w-esc">${eOpts(k)}</select></div><div id="w-esc-r"></div>`;
 const d=()=>{const e=ESCALOES[$('w-esc').value];$('w-esc-r').innerHTML=`<h3>${e.n}, ${e.s}</h3><div class="two" style="margin-top:14px"><div><h3>Corpo</h3>${li(e.f)}</div><div><h3>Cabeça</h3>${li(e.c)}</div><div><h3>Emoções</h3>${li(e.e)}</div><div><h3>Objetivos do treinador</h3>${li(e.o)}</div></div>${e.g?`<h3 style="margin-top:14px">Como treinar</h3>${li(e.g.met)}`:''}<p class="ref">Manual, p. ${e.p}</p>`};$('w-esc').onchange=d;d()},
avaliar(el){el.className='box';el.innerHTML=`<div class="fld"><label for="w-ac">Ação técnica</label><select id="w-ac">${opts(Object.keys(ACOES).map(a=>[a,a]),'Passe')}</select></div><div class="chk" id="w-ac-c"></div><p class="nota" id="w-ac-n" aria-live="polite"></p><p id="w-ac-m"></p><p class="ref">Manual, p. 22 e 23</p>`;
 const calc=()=>{const c=[...$('w-ac-c').querySelectorAll('input')],n=c.filter(x=>x.checked).length,f=c.findIndex(x=>!x.checked);$('w-ac-n').textContent=n+' de 4: nota '+(n==4?'8 a 10':n>1?'5 a 7':'0 a 4');$('w-ac-m').textContent=f<0?'Bem efetuada. A nota sobe se mantiver a qualidade sob pressão.':'A trabalhar primeiro: '+ACOES[$('w-ac').value][f].toLowerCase()+'.'};
 const d=()=>{$('w-ac-c').innerHTML=ACOES[$('w-ac').value].map((c,i)=>`<label><input type="checkbox" id="w-c${i}"><span>${c}${i==3?' <b>(resultado)</b>':''}</span></label>`).join('');calc()};$('w-ac').onchange=d;$('w-ac-c').onchange=calc;d()},
plano(el){el.className='box';const m0=(new Date().getMonth()+4)%12;
 el.innerHTML=`<div class="two"><div class="fld"><label for="w-pe">Escalão</label><select id="w-pe">${eOpts(S.esc,e=>e.plano)}</select></div><div class="fld"><label for="w-pm">Mês</label><select id="w-pm">${opts(MESES.map((m,i)=>[i,m]),m0>9?0:m0)}</select></div></div><div id="w-pr"></div>`;
 const d=()=>{const e=ESCALOES[$('w-pe').value],x=e.plano[$('w-pm').value];$('w-pr').innerHTML=`<table class="stack"><tbody>${[['Técnica',x[0]],['Guarda-redes',x[3]],['Tática e jogo',x[1]],['Físico e motor',x[2]]].filter(r=>r[1]).map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join('')}</tbody></table><p style="margin-top:12px">${e.ano}</p><p class="ref">Manual, p. ${{petizes:24,traquinas:25,benjamins:25,infantis:26,iniciados:26,juvenis:27}[$('w-pe').value]}. Para os Juniores, o manual não tem plano mensal.</p>`};$('w-pe').onchange=$('w-pm').onchange=d;d()},
sessao(el){sess(el,'w-se','sessao')},peso(el){sess(el,'w-pp','peso')},
campo(el){let f={benjamins:'Futebol 7',petizes:'Futebol 7',traquinas:'Futebol 7',infantis:'Futebol 9'}[S.esc]||'Futebol 11',i=0,p=-1;
 const d=foco=>{const s=SISTEMAS[f][i],y=v=>v*1.32;
  el.innerHTML=`<div class="tabs" role="group" aria-label="Formato">${Object.keys(SISTEMAS).map(k=>`<button data-f="${k}" aria-pressed="${k==f}">${k}</button>`).join('')}</div><div class="tabs" role="group" aria-label="Sistema" style="margin:10px 0 18px">${SISTEMAS[f].map((x,k)=>`<button data-i="${k}" aria-pressed="${k==i}">${x.t}</button>`).join('')}</div>
  <div class="pit"><svg viewBox="0 0 100 132" role="group" aria-label="${f}, ${s.s}"><rect width="100" height="132" fill="#00003f"/><path d="M3 3h94v126H3zM3 66h94M28 3v18h44V3M28 129v-18h44v18" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".5"/><circle cx="50" cy="66" r="12" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".5"/>${s.j.map(([n,x,v],k)=>`<g role="button" tabindex="0" data-p="${k}" aria-label="${n}, ${s.f[n][0]}"><circle cx="${x}" cy="${y(v)}" r="5.6" fill="${k==p?'#fff':v>87?'#00caeb':'#5d0bd1'}" stroke="#fff" stroke-width=".7"/><text x="${x}" y="${y(v)+1.9}" text-anchor="middle" font-size="5.2" font-weight="800" fill="${k==p||v>87?'#00003f':'#fff'}">${n}</text></g>`).join('')}${s.b?`<circle cx="${s.b[0]}" cy="${y(s.b[1])}" r="2" fill="#fff"/>`:''}</svg>
  <div class="pi" aria-live="polite"><h3 style="font-size:30px">${s.s}</h3><p>${s.d}</p>${p<0?'<p>Toque num jogador para ver a função.</p>':(([a,c,z])=>`<h3>${s.j[p][0]}. ${a}</h3>${c?`<p><b>Com bola:</b> ${c}.</p>`:''}${z?`<p><b>Sem bola:</b> ${z}.</p>`:''}${!c&&!z?'<p>O manual não descreve uma função específica neste sistema.</p>':''}`)(s.f[s.j[p][0]])}<p class="ref">A equipa ataca para cima.${s.b?' O ponto branco é a bola.':''}</p></div></div>`;
  if(foco)el.querySelector(foco)?.focus({preventScroll:true})};
 const act=ev=>{const b=ev.target.closest('[data-f],[data-i],[data-p]');if(!b)return;const {f:F,i:I,p:P}=b.dataset;if(F){f=F;i=0;p=-1;d(`[data-f="${F}"]`)}else if(I){i=+I;p=-1;d(`[data-i="${I}"]`)}else{p=+P;d(`[data-p="${P}"]`)}};
 el.onclick=act;el.onkeydown=ev=>{if((ev.key=='Enter'||ev.key==' ')&&ev.target.closest('[data-p]')){ev.preventDefault();act(ev)}};d()},
horas(el){el.className='box';el.innerHTML=`<div class="two"><div class="fld"><label for="w-hh">Hora do jogo</label><input type="time" id="w-hh" value="11:00"></div><div class="fld"><label for="w-hf">Formato</label><select id="w-hf">${opts([[7,'Futebol 7'],[9,'Futebol 9'],[11,'Futebol 11']],{infantis:9,iniciados:11,juvenis:11,juniores:11}[S.esc]||7)}</select></div></div><div class="hrs" id="w-hr" aria-live="polite"></div><p class="ref">Manual, p. 89. O aquecimento é no mínimo de 30 minutos no Futebol 7 e de 40 no Futebol 9 e 11. As horas de aquecimento são uma sugestão.</p>`;
 const d=()=>{const v=$('w-hh').value;if(!v){$('w-hr').innerHTML='<p>Indique a hora do jogo.</p>';return}const [h,m]=v.split(':').map(Number),F7=$('w-hf').value==7,t=x=>{const k=((h*60+m-x)%1440+1440)%1440;return Math.floor(k/60)+'h'+String(k%60).padStart(2,'0')};
 $('w-hr').innerHTML=[['Chega o treinador',t(F7?75:90)],['Concentração dos atletas',t(F7?60:75)],['Início do aquecimento',t(F7?40:55)],['Fim do aquecimento',t(F7?10:15)]].map(([a,b])=>`<div><b>${b}</b>${a}</div>`).join('')};$('w-hh').oninput=$('w-hf').onchange=d;d()}};
function sess(el,id,q){el.className='box';el.innerHTML=`<div class="fld"><label for="${id}">Escalão</label><select id="${id}">${eOpts(S.esc,e=>e.g)}</select></div><div id="${id}-r"></div>`;
 const d=()=>{const g=ESCALOES[$(id).value].g;$(id+'-r').innerHTML=q=='peso'?`<div class="bars">${g.peso.map(([n,v])=>`<div><span>${n}</span><i style="width:${v*2}%">${v}%</i></div>`).join('')}</div><p style="margin-top:14px"><b>Formas de jogo a privilegiar:</b> ${g.formas}.</p><p class="ref">Manual, p. ${g.pp.split(' ')[0]}</p>`
 :`<h3>${g.dur}, ${g.semana} vezes por semana</h3><div class="bars" style="margin-top:14px">${g.sessao.map(([n,a,b,t])=>`<div><b>${n}</b><span><i style="width:${b/30*100}%">${a==b?a:a+' a '+b} min</i>${t}</span></div>`).join('')}</div><p class="ref" style="margin-top:12px">Manual, p. ${g.pp.split(' ')[2]}. Para os Juniores, o manual não define a sessão.</p>`};$(id).onchange=d;d()}

// Cabeçalho de cada módulo
MODULOS.forEach(([,t,d],m)=>$('v-modulo-'+(m+1)).insertAdjacentHTML('afterbegin',`<div class="mh"><div class="w"><b>${m+1}</b><div><h1 tabindex="-1">${t}</h1><p>${d}</p></div></div></div>`));
const pecas=()=>document.querySelectorAll('[data-w]').forEach(e=>W[e.dataset.w](e));

function rota(ini){let h=location.hash.slice(1);if(!$('v-'+h))h='inicio';
 document.querySelectorAll('main>section[id^=v-]').forEach(s=>s.hidden=s.id!='v-'+h);
 const m=/^modulo-(\d)$/.exec(h);atual=m?m[1]-1:-1;$('teste').hidden=!m;if(m)teste(atual);if(h=='conclusao')conclusao();home();$('n-m').toggleAttribute('aria-current',h!='conclusao');$('n-c').toggleAttribute('aria-current',h=='conclusao');
 if(ini!==true){scrollTo(0,0);$('v-'+h).querySelector('h1').focus({preventScroll:true})}}
addEventListener('hashchange',rota);
$('nome').oninput=()=>{S.nome=$('nome').value;save()};
$('meu').onchange=()=>{S.esc=$('meu').value;save();pecas()};
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-copy]');if(!b)return;const el=$(b.dataset.copy),t=b.dataset.t=b.dataset.t||b.textContent;
 try{await navigator.clipboard.writeText(el.textContent);b.textContent='Copiado'}catch(e){getSelection().selectAllChildren(el);b.textContent='Texto selecionado, copie-o'}setTimeout(()=>b.textContent=t,2500)});
function start(d){try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}if(d&&d.S)Object.assign(S,d.S);if(!ESCALOES[S.esc])S.esc='petizes';$('nome').value=S.nome;$('meu').innerHTML=eOpts(S.esc);pecas();rota(true)}
// Partilha e instalação: só na app fora do Claude
const fora=!!document.querySelector('link[rel=manifest]');
if(fora){
 if(navigator.share){$('envia').hidden=false;$('envia').onclick=()=>navigator.share({title:'Formação de treinadores',text:$('c-res').textContent}).catch(()=>{})}
 const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 if(!app){const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),and=/Android/.test(navigator.userAgent);
  $('instalar').querySelector('h2').textContent=ios||and?'Instale a app no telemóvel':'Instale a app no computador';
  $('inst-t').innerHTML=ios?'<ol><li>Abra este endereço no Safari.</li><li>Toque em Partilhar.</li><li>Escolha “Adicionar ao ecrã principal”.</li></ol>':and?'<ol><li>Abra este endereço no Chrome.</li><li>Toque nos três pontos.</li><li>Escolha “Adicionar ao ecrã principal” ou “Instalar app”.</li></ol>':'<ol><li>Abra este endereço no Chrome.</li><li>Clique nos três pontos.</li><li>Escolha “Transmitir, guardar e partilhar” e depois “Instalar página como app”.</li></ol>';$('instalar').hidden=false}
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();$('inst-b').hidden=false;$('inst-b').onclick=async()=>{e.prompt();await e.userChoice;$('inst-b').hidden=true}});addEventListener('appinstalled',()=>$('instalar').hidden=true);
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(start):start(hot?.data);
}
