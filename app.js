{
const $=i=>document.getElementById(i),N=MODULOS.length,K='nanifa-formacao-2026';
// Registo central: com endereço definido no index.html, cada treinador entra com nome e email e o resultado segue para a coordenação.
// Para entrar, o treinador escreve um código enviado para o email dele. A sessão acaba quando fecha a app
const API=document.querySelector('meta[name=registo]')?.content||'';
let token='';try{token=sessionStorage.getItem(K+'-s')||''}catch(e){}
let dentro=!!token,manter=false; // manter: a sessão expirou a meio, por isso ficam as mesmas perguntas
const sessao=t=>{token=t;dentro=!!t;try{t?sessionStorage.setItem(K+'-s',t):sessionStorage.removeItem(K+'-s')}catch(e){}};
async function pede(o){const c=new AbortController(),t=setTimeout(()=>c.abort(),45000);try{const x=await(await fetch(API,{method:'POST',body:JSON.stringify(o),signal:c.signal})).json();if(x.erro=='servidor')throw 0;return x}finally{clearTimeout(t)}}
// O que está na folha do clube manda sobre o que está no aparelho
// Sorteia as perguntas dos testes ainda não entregues. Muda em cada sessão
function sorteia(novo){TESTES.forEach((t,m)=>{if(S.ent[m]&&S.p[m])return;if(novo||!S.p[m]){const a=[...t.keys()];for(let i=a.length-1;i>0;i--){const k=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[a[i],a[k]]=[a[k],a[i]]}S.p[m]=a.slice(0,TAM[m]);S.r[m]={}}});save()}
function recebe(x){S.nome=x.nome;const e=x.entregas||{};S.ent={};S.best={};TESTES.forEach((t,m)=>{if(e[m]){S.ent[m]=1;S.best[m]=e[m].certas;S.p[m]=e[m].perguntas;S.r[m]=Object.fromEntries(e[m].respostas.map((v,i)=>[i,v]))}});S.fim=total()==N?S.fim||new Date().toLocaleDateString('pt-PT'):'';save()}
async function entrar(cod){const x=await pede({acao:'entrar',email:S.pede.mail,codigo:cod});if(x.erro)return x.erro;const outro=S.pede.mail!=S.mail;if(outro){S.r={};S.p={};S.fim=''}S.mail=S.pede.mail;S.pede=null;sessao(x.token);recebe(x);sorteia(outro||!manter);manter=false;return ''}
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const li=a=>'<ul>'+a.map(x=>`<li>${x}</li>`).join('')+'</ul>';
// Estado: p = perguntas sorteadas por módulo, r = respostas pela mesma ordem, ent = testes entregues, best = respostas certas no teste entregue, fim = data de conclusão
let S={nome:'',esc:'petizes',p:{},r:{},t:{},best:{},ent:{},fim:'',mail:'',pede:null};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const passa=m=>Math.ceil(TAM[m]*.8),feito=m=>!!S.ent[m],aprov=m=>feito(m)&&S.best[m]>=passa(m),total=()=>MODULOS.filter((_,m)=>feito(m)).length;
const opts=(o,s)=>o.map(([v,t])=>`<option value="${v}"${v==s?' selected':''}>${t}</option>`).join('');
const eOpts=(s,f=()=>1)=>opts(Object.entries(ESCALOES).filter(([,e])=>f(e)).map(([k,e])=>[k,e.n]),s);

// As notas e as correções só aparecem depois de entregues os nove testes
const fim=()=>total()==N;
function home(){
 $('equipa').querySelectorAll('a').forEach(a=>a.remove());
 $('equipa').insertAdjacentHTML('beforeend',MODULOS.map(([c,,,x,y],m)=>`<a href="#modulo-${m+1}" class="${feito(m)?'ok':''}" style="left:${x}%;top:${y}%"><b>${m+1}</b>${c}${feito(m)?'<br>'+(fim()?S.best[m]+' de '+TAM[m]:'entregue'):''}</a>`).join(''));
 const n=total(),p=MODULOS.findIndex((_,m)=>!feito(m));
 $('barra').style.width=n/N*100+'%';$('estado').textContent=n+' de '+N+' módulos concluídos';$('topo').textContent=n+' de '+N+' concluídos';
 $('seguir').textContent=n==N?'Ver comprovativo':n||Object.keys(S.r).length?'Continuar no módulo '+(p+1):'Começar';$('seguir').href=n==N?'#conclusao':'#modulo-'+(p+1);
}

// Ordem das opções: fixa em cada tentativa, diferente na seguinte
function ordem(m,q,n){const a=[...Array(n).keys()];let h=(m+1)*7919+(q+1)*104729+(S.t[m]||0)*1299709;for(let i=n-1;i>0;i--){h=(h*1103515245+12345)%2147483648;const j=Math.floor(h/65536)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function pergunta(m,q){const [t,o,e]=TESTES[m][S.p[m][q]],r=(S.r[m]||{})[q],d=feito(m),v=d&&fim();
 return `<fieldset class="q" id="q${q}"><legend>${q+1}. ${t}</legend>${ordem(m,S.p[m][q],o.length).map(i=>`<button data-q="${q}" data-o="${i}" aria-pressed="${i===r}"${d?' disabled':''} class="${v?(i==0?'r':i===r?'x':''):i===r?'s':''}">${o[i]}</button>`).join('')}${v?`<p>${r===0?'<b>Certo.</b> ':'<b class="n">Errado.</b> '}${e}</p>`:''}</fieldset>`}
function resultado(m){const n=TAM[m],k=Object.keys(S.r[m]||{}).length;
 if(!feito(m)&&API&&!dentro)return '<p>'+(manter?'A sessão expirou. Entre outra vez para entregar: as respostas ficam guardadas enquanto não fechar a app.':'Para fazer o teste, entre primeiro com o seu email.')+'</p><div class="acts"><a class="btn" href="#inicio">Entrar</a></div>';
 if(!feito(m))return `<p>${k} de ${n} respondidas. Depois de entregar, não pode alterar nem repetir.</p><div class="acts"><button class="btn" id="entregar"${k<n?' disabled':''}>Entregar teste</button></div><p id="aviso" role="alert"></p>`;
 const p=MODULOS.findIndex((_,x)=>!feito(x)),prox=p<0?'<a class="btn" href="#conclusao">Ver comprovativo</a>':`<a class="btn" href="#modulo-${p+1}">Seguir para o módulo ${p+1}</a>`;
 if(!fim())return `<h3 id="nota" tabindex="-1">Teste entregue.</h3><p>Só vê os resultados e as correções depois de entregar os nove testes.</p><div class="acts">${prox}</div>`;
 return `<h3 id="nota" tabindex="-1">${S.best[m]} de ${n} certas. ${aprov(m)?'Aprovado neste módulo.':'Abaixo dos 80% pedidos.'}</h3>${aprov(m)?'':'<p>Reveja as explicações acima. O resultado fica registado no comprovativo.</p>'}${API?'<p>Os resultados foram enviados à coordenação.</p>':''}<div class="acts">${prox}</div>`}
let atual=-1;
function teste(m){$('teste-w').innerHTML=`<div><h2>${m==8?'O que faria?':'Teste do módulo'}</h2>${feito(m)?'<p>Teste entregue.</p>':'<p style="margin-top:8px"><b>Só há uma tentativa.</b> Escolha uma resposta em cada pergunta. Pode mudá-la até entregar.</p>'}</div>`+(feito(m)||!API||dentro?S.p[m].map((_,q)=>pergunta(m,q)).join(''):'')+`<div class="res" id="res" aria-live="polite">${resultado(m)}</div>`}
$('teste').addEventListener('click',async ev=>{const b=ev.target.closest('button'),m=atual;if(!b||feito(m))return;
 if(b.id=='entregar'){if(Object.keys(S.r[m]||{}).length<TAM[m])return;
  if(API){if(b.dataset.a)return;b.dataset.a=1;b.disabled=true;b.textContent='A entregar…';$('aviso').textContent='';$('teste-w').inert=true;
   try{const x=await pede({acao:'entregar',token,modulo:m,perguntas:S.p[m],respostas:S.p[m].map((_,i)=>S.r[m][i])});
    if(x.erro=='sessao'){sessao('');manter=true;mostra();$('teste-w').inert=false;if(atual==m)teste(m);return}
    if(!x.entregas)throw 0;recebe(x)}
   catch(e){$('teste-w').inert=false;if(atual==m){$('res').innerHTML=resultado(m);$('aviso').textContent='Não foi possível entregar. As respostas estão guardadas: verifique a internet e tente outra vez.'}return}
   $('teste-w').inert=false;home();if(atual==m){teste(m);$('nota')?.focus()}return}
  S.ent[m]=1;S.best[m]=Object.values(S.r[m]).filter(x=>x===0).length;if(total()==N&&!S.fim)S.fim=new Date().toLocaleDateString('pt-PT');
  save();teste(m);home();$('nota').focus();return}
 if(API&&!dentro){$('res').scrollIntoView({block:'center'});return}
 const q=+b.dataset.q,o=+b.dataset.o;(S.r[m]=S.r[m]||{})[q]=o;save();$('q'+q).outerHTML=pergunta(m,q);$('q'+q).querySelector(`[data-o="${o}"]`).focus({preventScroll:true});$('res').innerHTML=resultado(m)});

function conclusao(){const n=total(),nome=S.nome.trim()||'(falta indicar o nome)',e=ESCALOES[S.esc].n;
 const ab=MODULOS.map((_,m)=>m).filter(m=>feito(m)&&!aprov(m)).map(m=>m+1),cert=MODULOS.reduce((s,_,m)=>s+(feito(m)?S.best[m]:0),0),tot=TAM.reduce((a,b)=>a+b);
 $('c-estado').textContent=n==N?'Fez os nove testes.':'Faltam '+(N-n)+' módulos para concluir.';
 $('c-nome').textContent=nome;$('c-txt').textContent=n==N?'Concluiu a formação de treinadores da NANI FA, baseada no Documento Orientador Técnico 2026/2027, em '+S.fim+'. Acertou '+cert+' de '+tot+' perguntas.'+(ab.length?' Ficou abaixo dos 80% em: módulo '+ab.join(', ')+'.':' Aprovado em todos os módulos.'):'Formação em curso: '+n+' de '+N+' módulos concluídos.';
 $('c-res').textContent='Formação de treinadores NANI FA 2026/2027\nTreinador: '+nome+(API?'\nEmail: '+S.mail:'')+'\nEscalão: '+e+'\n'+(n==N?'Concluída em '+S.fim+'\nTotal: '+cert+' de '+tot+' respostas certas':'Em curso, '+n+' de '+N+' módulos')+'\n\n'+MODULOS.map((x,m)=>(m+1)+'. '+x[1]+': '+(!feito(m)?'por fazer':n<N?'entregue':S.best[m]+' de '+TAM[m]+(aprov(m)?'':' (abaixo de 80%)'))).join('\n')}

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
if(API){$('entrada').hidden=false;$('v-inicio').querySelector('.setup>div').hidden=true;$('passo1').hidden=false;$('passo3').textContent='Depois de entregar os nove testes, vê os seus resultados e as correções, e a coordenação recebe-os por email.';$('c-nota').textContent='Os resultados ficam registados na academia e são enviados à coordenação quando entregar os nove testes.';$('envia').remove();
 const ERRO={nome:'Escreva o primeiro e o último nome.',email:'Confirme o email.','outro-nome':'Este email já está registado com outro nome. Escreva o nome como da primeira vez ou fale com a coordenação.','outro-email':'Este nome já está registado com outro email. Use o mesmo email da primeira vez ou fale com a coordenação.',codigo:'O código não está certo. Confirme no email mais recente.',expirou:'O código já não é válido. Peça um novo.',muitos:'Já pediu vários códigos. Tente outra vez daqui a uma hora.',limite:'Hoje já não é possível enviar mais códigos. Tente amanhã.'};
 const faz=async(b,f)=>{const t=b.textContent;b.disabled=true;b.textContent='Aguarde…';$('e-m').textContent='';let m='';try{const x=await f();m=x?ERRO[x]||'Não foi possível entrar. Tente outra vez.':''}catch(e){m='Sem ligação ao registo. Verifique a internet e tente outra vez.'}b.disabled=false;b.textContent=t;mostra(m);home()};
 const pedir=async(nome,mail)=>{const x=await pede({acao:'pedir',nome,email:mail});if(x.erro)return x.erro;if(!x.ok)throw 0;S.pede={nome,mail:mail.trim().toLowerCase(),h:Date.now()};save();$('c-cod').value=''};
 $('e-form').onsubmit=ev=>{ev.preventDefault();faz($('e-b'),()=>pedir($('e-nome').value,$('e-mail').value)).then(()=>S.pede&&$('c-cod').focus())};
 $('c-form').onsubmit=ev=>{ev.preventDefault();faz($('c-b'),()=>entrar($('c-cod').value))};
 $('c-novo').onclick=()=>faz($('c-novo'),()=>pedir(S.pede.nome,S.pede.mail));
 $('c-volta').onclick=()=>{S.pede=null;save();mostra();$('e-nome').focus()};
 $('e-sair').onclick=()=>{sessao('');mostra();$('e-nome').focus()}}
function mostra(t){if(!API)return;const c=!dentro&&S.pede&&Date.now()-S.pede.h<9e5;$('e-form').hidden=dentro||!!c;$('c-form').hidden=!c;$('e-ok').hidden=!dentro;$('e-quem').textContent=S.nome;$('c-para').textContent=c?S.pede.mail:'';$('e-m').textContent=t||''}
$('nome').oninput=()=>{S.nome=$('nome').value;save()};
$('meu').onchange=()=>{S.esc=$('meu').value;save();pecas()};
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-copy]');if(!b)return;const el=$(b.dataset.copy),t=b.dataset.t=b.dataset.t||b.textContent;
 try{await navigator.clipboard.writeText(el.textContent);b.textContent='Copiado'}catch(e){getSelection().selectAllChildren(el);b.textContent='Texto selecionado, copie-o'}setTimeout(()=>b.textContent=t,2500)});
function start(d){try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}if(d&&d.S)Object.assign(S,d.S);if(API&&!S.mail){S.r={};S.ent={};S.best={};S.fim=''} // dados da versão sem registo
 if(!ESCALOES[S.esc])S.esc='petizes';if(!S.p||!Object.keys(S.p).length){S.p={};S.r={};S.ent={};S.best={}}sorteia(false);if(total()<N)S.fim='';$('nome').value=S.nome;$('meu').innerHTML=eOpts(S.esc);pecas();if(API){$('e-nome').value=S.nome;$('e-mail').value=S.mail||''}mostra();rota(true)}
// Partilha e instalação: só na app fora do Claude
const fora=!!document.querySelector('link[rel=manifest]');
if(fora){
 if(navigator.share&&!API){$('envia').hidden=false;$('envia').onclick=()=>navigator.share({title:'Formação de treinadores',text:$('c-res').textContent}).catch(()=>{})}
 const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 if(!app){const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),and=/Android/.test(navigator.userAgent);
  $('instalar').querySelector('h2').textContent=ios||and?'Instale a app no telemóvel':'Instale a app no computador';
  $('inst-t').innerHTML=ios?'<ol><li>Abra este endereço no Safari.</li><li>Toque em Partilhar.</li><li>Escolha “Adicionar ao ecrã principal”.</li></ol>':and?'<ol><li>Abra este endereço no Chrome.</li><li>Toque nos três pontos.</li><li>Escolha “Adicionar ao ecrã principal” ou “Instalar app”.</li></ol>':'<ol><li>Abra este endereço no Chrome.</li><li>Clique nos três pontos.</li><li>Escolha “Transmitir, guardar e partilhar” e depois “Instalar página como app”.</li></ol>';$('instalar').hidden=false}
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();$('inst-b').hidden=false;$('inst-b').onclick=async()=>{e.prompt();await e.userChoice;$('inst-b').hidden=true}});addEventListener('appinstalled',()=>$('instalar').hidden=true);
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(start):start(hot?.data);
}
