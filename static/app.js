const $=s=>document.querySelector(s), view=$('#view'); let docs=[],cards=[],current='search', index=0, selected='', revealed=false, score=0, round=0;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const short=(s,n=420)=>s.length>n?s.slice(0,n).replace(/\s+\S*$/,'')+'…':s;
const source=c=>`<div class="source">${esc(c.document)} · ${esc(c.concept)} · <a href="/docs/${encodeURIComponent(c.doc)}.md" target="_blank">Consultar fonte</a></div>`;
const shuffle=a=>[...a].sort(()=>Math.random()-.5);
const themes=[['Museus, património e coleções',/museu|museol|cole[cç][aã]o|patrim[oó]nio|acervo|conserva[cç][aã]o|invent[aá]rio/i],['Educação, públicos e exposições',/educa|p[uú]blico|exposi|media[cç][aã]o|comunica[cç][aã]o|acesso/i],['Universidade e ensino superior',/universidade|ensino superior|escola|estudante|investiga[cç][aã]o/i],['Organização e governação',/organiza[cç][aã]o|governa|conselho|reitor|compet[eê]ncia|servi[cç]os|gest[aã]o/i],['Recrutamento e funções',/recrutamento|concurso|candidat|trabalho|fun[cç][aã]o|avalia[cç][aã]o/i],['Férias',/f[eé]rias/i],['Direitos e garantias',/direitos?|garantias?|prote[cç][aã]o/i],['Deveres e responsabilidades',/dever(?:es)?|obriga[cç][aõ][eo]s?|responsabilidades?/i],['Posto de trabalho',/posto de trabalho|local de trabalho|remunera[cç][aã]o|hor[aá]rio|v[ií]nculo/i],['Atividades e tarefas',/atividades?|actividades?|tarefas?|fun[cç][oõ]es|programa[cç][aã]o/i]];
function pool(){return selected ? cards.filter(c=>themes.find(t=>t[0]===selected)?.[1].test(c.concept+' '+c.text)) : cards}
function picker(){return `<label for="theme">Conjunto temático</label> <select id="theme"><option value="">Todos os temas (${cards.length})</option>${themes.map(([n])=>`<option ${selected===n?'selected':''}>${esc(n)}</option>`).join('')}</select>`}
function setPicker(){let el=$('#theme');if(el)el.onchange=()=>{selected=el.value;index=0;revealed=false;render()}}
function results(list){return list.length?list.map(c=>`<article class="result"><h3>${esc(c.concept)}</h3>${source(c)}<p>${esc(short(c.text,600))}</p></article>`).join(''):'<p>Não encontrámos resultados. Experimente outras palavras.</p>'}
function search(){view.innerHTML=`<div class="panel"><p>Faça uma pergunta ou pesquise por palavras-chave. O tutor apresenta passagens relevantes para orientar a sua leitura.</p><form id="search-form" class="controls"><input id="q" aria-label="Pergunta ou termos de pesquisa" placeholder="Por exemplo: quais são as funções de um museu?" required><button class="action">Pesquisar</button></form><div id="results"></div></div>`;$('#search-form').onsubmit=async e=>{e.preventDefault();let q=$('#q').value;$('#results').innerHTML='<p>A pesquisar…</p>';try{let r=await fetch('/api/search?q='+encodeURIComponent(q));let data=await r.json();$('#results').innerHTML=`<p>Passagens encontradas para <strong>${esc(q)}</strong>:</p>`+results(data.results)}catch{$('#results').textContent='Não foi possível pesquisar.'}}}
let narration=null, narrationRequest=null, narrationUrl=null;
function stopNarration(){if(narrationRequest){narrationRequest.abort();narrationRequest=null}if(narration){narration.pause();narration=null}if(narrationUrl){URL.revokeObjectURL(narrationUrl);narrationUrl=null}}
async function narrate(text) {
  const button = $('#narrate');
  const status = $('#tts-status');
  if (narrationRequest) {
    stopNarration();
    button.textContent = button.dataset.idleLabel;
    status.textContent = 'Narração interrompida.';
    return;
  }

  button.dataset.idleLabel = button.textContent;
  const request = new AbortController();
  narrationRequest = request;
  button.textContent = 'Parar narração';
  status.textContent = 'A preparar áudio em português…';
  const finish = message => {
    if (narrationRequest !== request) return;
    stopNarration();
    button.textContent = button.dataset.idleLabel;
    status.textContent = message;
  };
  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({text}),
      signal: request.signal,
    });
    if (!response.ok) throw new Error('A voz local está indisponível.');
    const audio = await response.blob();
    if (request.signal.aborted) return;
    narrationUrl = URL.createObjectURL(audio);
    narration = new Audio(narrationUrl);
    narration.onended = () => finish('');
    narration.onerror = () => finish('Não foi possível reproduzir a narração.');
    await narration.play();
    if (narrationRequest === request) status.textContent = 'A narrar em português de Portugal.';
  } catch {
    finish('Não foi possível reproduzir a narração. Consulte a secção Ajuda.');
  }
}
function flash(){stopNarration();let a=pool();if(!a.length){view.innerHTML=`<div class="panel"><div class="controls">${picker()}</div><p>Não encontrámos referências a este tema nos documentos disponíveis.</p></div>`;setPicker();return}index=((index%a.length)+a.length)%a.length;let c=a[index];window.studyContext={topic:c.concept,excerpt:short(c.text,1800),source:c.document};view.innerHTML=`<div class="panel"><div class="controls">${picker()}</div><p>Cartão ${index+1} de ${a.length}</p><div class="card"><span class="eyebrow">${revealed?'EXCERTO DA FONTE':'CONCEITO'}</span><h3>${esc(c.concept)}</h3>${revealed?`<p>${esc(short(c.text,800))}</p>${source(c)}`:'<p>O que sabe sobre este tema? Pense numa resposta antes de revelar o excerto.</p>'}</div><div class="controls"><button class="secondary" id="prev">Anterior</button><button class="action" id="reveal">${revealed?'Ocultar':'Revelar'}</button><button class="secondary" id="next">Seguinte</button><button class="secondary" id="narrate" type="button">Ouvir cartão</button><button class="secondary" id="review-card" type="button">${StudyProgress.hasCard(c)?'Cartão revisto ✓':'Marcar como revisto'}</button><button class="secondary" id="random-card" type="button">Cartão aleatório</button></div><div class="tts-status" id="tts-status" role="status" aria-live="polite"></div></div>`;setPicker();$('#review-card').onclick=()=>{StudyProgress.card(c);flash()};$('#random-card').onclick=()=>{index=Math.floor(Math.random()*a.length);revealed=false;flash()};$('#narrate').onclick=()=>{narrate(c.concept+(revealed?'. '+short(c.text,800):''))};$('#prev').onclick=()=>{index--;revealed=false;flash()};$('#next').onclick=()=>{index++;revealed=false;flash()};$('#reveal').onclick=()=>{revealed=!revealed;flash()}}
function quiz(){let usable=cards.filter(c=>c.text.length>120), c=usable[Math.floor(Math.random()*usable.length)];if(!c)return;window.studyContext={topic:c.concept,excerpt:short(c.text,1800),source:c.document};let choices=shuffle([c.document,...shuffle(docs.map(d=>d.title).filter(x=>x!==c.document)).slice(0,3)]);view.innerHTML=`<div class="panel"><p>Pergunta ${round+1} · ${score} respostas certas</p><h3>A que documento pertence este excerto?</h3><div class="card">${esc(short(c.text,350))}</div>${choices.map((x,i)=>`<button class="option" data-i="${i}">${esc(x)}</button>`).join('')}<div id="feedback" aria-live="polite"></div></div>`;view.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{let ok=choices[+b.dataset.i]===c.document;if(ok)score++;StudyProgress.event('quiz',{correct:ok});round++;view.querySelectorAll('[data-i]').forEach(x=>x.disabled=true);$('#feedback').innerHTML=`<p>${ok?'Correto!':'A resposta certa é: '+esc(c.document)+'.'}</p>${source(c)}<p><button class="action" id="again">Próxima pergunta</button></p>`;$('#again').onclick=quiz})}
function challenge(){let a=pool(),c=a[Math.floor(Math.random()*a.length)];if(!c){view.innerHTML='<p>Não existem desafios neste conjunto.</p>';return}window.studyContext={topic:c.concept,excerpt:short(c.text,1800),source:c.document};view.innerHTML=`<div class="panel"><div class="controls">${picker()}</div><h3>Investigue na fonte</h3><div class="card"><span class="eyebrow">DESAFIO DE LEITURA</span><h3>${esc(c.concept)}</h3><p>Explique por palavras suas o que o documento estabelece sobre este tema. Identifique uma ideia principal e um detalhe que a sustente.</p></div><p><button class="action" id="hint">Ver passagem de apoio</button> <button class="secondary" id="next">Outro desafio</button></p><div id="hint-result"></div></div>`;setPicker();$('#hint').onclick=()=>{StudyProgress.event('challenge');$('#hint-result').innerHTML=`<div class="result">${source(c)}<p>${esc(short(c.text,900))}</p></div>`};$('#next').onclick=challenge}
function game(){let a=pool().filter(c=>c.concept.length>4&&c.text.length>100);if(a.length<4){view.innerHTML='<p>Este conjunto não tem conceitos suficientes.</p>';return}let sample=shuffle(a).filter((c,i,arr)=>arr.findIndex(x=>x.concept===c.concept)===i).slice(0,4), c=sample[0], choices=shuffle(sample);window.studyContext={topic:c.concept,excerpt:short(c.text,1800),source:c.document};view.innerHTML=`<div class="panel"><div class="controls">${picker()}</div><p>Leia o excerto e escolha o conceito que lhe corresponde.</p><div class="card">${esc(short(c.text,300))}</div>${choices.map((x,i)=>`<button class="option" data-i="${i}">${esc(x.concept)}</button>`).join('')}<div id="feedback" aria-live="polite"></div></div>`;setPicker();view.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{let ok=choices[+b.dataset.i]===c;view.querySelectorAll('[data-i]').forEach(x=>x.disabled=true);$('#feedback').innerHTML=`<p>${ok?'Correto!':'O conceito é: '+esc(c.concept)+'.'}</p>${source(c)}<p><button class="action" id="again">Novo conceito</button></p>`;$('#again').onclick=game})}
function render(){stopNarration();window.studyContext=null;let titles={tutorial:'Tutoria guiada',search:'Pesquisar e aprender',cards:'Cartões de estudo',quiz:'Quiz das fontes',challenge:'Desafios de investigação',game:'Jogo de conceitos'};$('#view-title').textContent=titles[current];({tutorial:()=>window.startTutorial(),search, cards:flash,quiz,challenge,game})[current]()}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{current=b.dataset.view;index=0;revealed=false;document.body.classList.add('activity-open');render();$('#workspace').scrollTop=0;$('#close-activity').focus()});
$('#propose-topic').onclick=()=>{window.proposeTutorial=true;current='tutorial';document.body.classList.add('activity-open');render();$('#workspace').scrollTop=0;$('#close-activity').focus()};
$('#discuss-activity').onclick=()=>window.openStudyChat(window.studyContext||{topic:$('#view-title').textContent,excerpt:'',source:''});
$('#close-activity').onclick=()=>{stopNarration();document.body.classList.remove('activity-open');current='search';render();document.querySelector(`[data-view]`).focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('activity-open'))$('#close-activity').click()});
(async()=>{try{let r=await fetch('/api/catalog'),data=await r.json();docs=data.documents;cards=data.cards;$('#status').textContent=`${docs.length} documentos · ${cards.length} cartões de estudo`;$('#documents').innerHTML=docs.map(d=>`<div class="doc"><strong>${esc(d.title)}</strong><a href="/docs/${encodeURIComponent(d.file)}" target="_blank">Markdown</a><a href="/docs/${encodeURIComponent(d.id)}.pdf" target="_blank">PDF original</a></div>`).join('');render()}catch{$('#status').textContent='Não foi possível carregar os documentos.'}})();
