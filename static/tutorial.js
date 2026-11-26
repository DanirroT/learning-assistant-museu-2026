(() => {
  const storageKey = 'museu-tutorial-v1';
  let chapters = [];
  let stage = 0;
  let section = 0;
  let state = {done: {}, stage: 0, section: 0};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved?.done) state = saved;
  } catch {}

  const lessonAt = () => chapters[stage].sections[section];
  const completed = lessons => lessons.filter(lesson => state.done[lesson.id]).length;

  function save() {
    Object.assign(state, {stage, section, sectionId: lessonAt().id});
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
  }

  function restore() {
    stage = Math.max(0, Math.min(Number(state.stage) || 0, chapters.length - 1));
    const chapter = chapters[stage];
    const savedId = state.sectionId || `${chapter.id}:${state.section}`;
    const index = chapter.sections.findIndex(lesson => lesson.id === savedId || lesson.legacyIds.includes(savedId));
    section = Math.max(0, index);
  }

  function propose() {
    for (const [index, chapter] of chapters.entries()) {
      const next = chapter.sections.findIndex(lesson => !state.done[lesson.id]);
      if (next !== -1) {
        moveTo(index, next);
        return true;
      }
    }
    return false;
  }

  function readingExcerpt(lesson) {
    const paragraphs = lesson.text.split('\n\n').map(text => text.trim());
    const paragraph = paragraphs.reduce((longest, text) => text.length > longest.length ? text : longest, '');
    return short(paragraph, 160);
  }

  function questionFor(lesson) {
    if (lesson.question) return lesson.question;
    const answer = readingExcerpt(lesson);
    const alternatives = [];
    for (const other of shuffle(chapters.flatMap(chapter => chapter.sections))) {
      if (other.id === lesson.id) continue;
      const excerpt = readingExcerpt(other);
      if (excerpt === answer || alternatives.includes(excerpt) || lesson.text.includes(excerpt.replace(/…$/, ''))) continue;
      alternatives.push(excerpt);
      if (alternatives.length === 3) break;
    }
    return {prompt: 'Qual destas passagens pertence ao texto desta secção?', answer, alternatives};
  }

  function counts() {
    const lessons = chapters.flatMap(chapter => chapter.sections);
    return `${completed(lessons)} de ${lessons.length} secções concluídas`;
  }

  function moveTo(nextStage, nextSection) {
    stage = nextStage;
    section = nextSection;
    save();
    show();
    $('#workspace').scrollTop = 0;
  }

  function renderMap() {
    const map = $('.topic-map');
    const lessons = chapters[stage].sections;
    map.innerHTML = `
      <summary>Mapa de temas e progresso (${counts()})</summary>
      <p>Escolha uma etapa para ver o que já estudou.</p>
      <div class="map-overview">${chapters.map((chapter, index) => `
        <button class="secondary" data-map-stage="${index}" ${index === stage ? 'aria-current="step"' : ''}>
          ${esc(chapter.title)} · ${completed(chapter.sections)}/${chapter.sections.length}
        </button>`).join('')}</div>
      <ol>${lessons.map((lesson, index) => `
        <li><button class="map-item" data-section="${index}" ${index === section ? 'aria-current="step"' : ''}>
          <span aria-label="${state.done[lesson.id] ? 'Concluída' : 'Pendente'}">${state.done[lesson.id] ? '✓' : '○'}</span>
          ${esc(lesson.title)} <small>· secção ${index + 1}</small>
        </button></li>`).join('')}</ol>`;
    map.querySelectorAll('[data-map-stage]').forEach(button => button.onclick = () => {
      moveTo(Number(button.dataset.mapStage), 0);
      $('.topic-map').open = true;
      $('.topic-map summary').focus();
    });
    map.querySelectorAll('[data-section]').forEach(button => button.onclick = () => {
      moveTo(stage, Number(button.dataset.section));
      $('#lesson-title').focus();
    });
  }

  function show() {
    if (current !== 'tutorial') return;
    stopNarration();
    const chapter = chapters[stage];
    const lesson = lessonAt();
    const question = questionFor(lesson);
    const options = shuffle([question.answer, ...question.alternatives]);
    window.studyContext = {topic: lesson.title, excerpt: lesson.text, source: chapter.title};
    view.innerHTML = `
      <div class="panel">
        <div class="lesson-meta"><span id="lesson-count">${counts()}</span><span>·</span><span>Etapa ${stage + 1} de ${chapters.length}</span></div>
        <div class="controls">
          <label for="lesson-stage">Etapa</label>
          <select id="lesson-stage">${chapters.map((item, index) => `<option value="${index}" ${index === stage ? 'selected' : ''}>${esc(item.title)}</option>`).join('')}</select>
          <button class="secondary" id="suggest-topic">Propõe um tema</button>
        </div>
        <p>Secção ${section + 1} de ${chapter.sections.length} · <span id="lesson-state">${state.done[lesson.id] ? 'Concluída' : 'Por concluir'}</span></p>
        <div class="card">
          <span class="eyebrow">LEITURA GUIADA</span>
          <h3 id="lesson-title" tabindex="-1">${esc(lesson.title)}</h3>
          <p class="lesson-content">${esc(lesson.text)}</p>
          <p class="source">Fonte: <a href="/docs/${encodeURIComponent(chapter.id)}.md" target="_blank">${esc(chapter.title)}</a></p>
        </div>
        <div class="controls">
          <button class="secondary" id="narrate" type="button">Ouvir secção</button>
          <div class="tts-status" id="tts-status" role="status"></div>
        </div>
        <div class="result">
          <h3>Confirme a leitura</h3><p>${esc(question.prompt)}</p>
          ${options.map((option, index) => `<button class="option" data-answer="${index}">${esc(option)}</button>`).join('')}
          <p class="lesson-feedback" id="lesson-feedback" role="status"></p>
        </div>
        <div class="lesson-nav">
          <button class="secondary" id="lesson-prev" ${!stage && !section ? 'disabled' : ''}>Secção anterior</button>
          <button class="action" id="lesson-next">Secção seguinte</button>
        </div>
        <details class="topic-map"></details>
      </div>`;
    renderMap();
    $('#lesson-stage').onchange = event => moveTo(Number(event.target.value), 0);
    $('#suggest-topic').onclick = () => {
      if (!propose()) $('#lesson-feedback').textContent = 'Já concluiu todas as secções disponíveis.';
    };
    $('#narrate').onclick = () => narrate(`${lesson.title}. ${lesson.text}`);
    const buttons = view.querySelectorAll('[data-answer]');
    buttons.forEach(button => button.onclick = () => {
      if (options[Number(button.dataset.answer)] !== question.answer) {
        $('#lesson-feedback').textContent = 'Ainda não. Volte a ler a secção e tente novamente.';
        button.disabled = true;
        return;
      }
      if (!state.done[lesson.id]) {
        state.done[lesson.id] = true;
        StudyProgress.event('lesson');
      }
      save();
      $('#lesson-count').textContent = counts();
      $('#lesson-state').textContent = 'Concluída';
      $('#lesson-feedback').textContent = question.explanation ? `Correto! ${question.explanation}` : 'Correto! Secção concluída.';
      buttons.forEach(option => { option.disabled = true; });
      button.classList.add('correct');
      renderMap();
    });
    $('#lesson-prev').onclick = () => {
      if (section > 0) moveTo(stage, section - 1);
      else if (stage > 0) moveTo(stage - 1, chapters[stage - 1].sections.length - 1);
    };
    $('#lesson-next').onclick = () => {
      if (section + 1 < chapter.sections.length) moveTo(stage, section + 1);
      else if (stage + 1 < chapters.length) moveTo(stage + 1, 0);
      else $('#lesson-feedback').textContent = 'Chegou ao fim do percurso. Consulte o mapa para rever os temas.';
    };
  }

  window.startTutorial = async () => {
    view.innerHTML = '<div class="panel">A preparar o percurso de aprendizagem…</div>';
    try {
      if (!chapters.length) {
        const response = await fetch('/api/tutorial');
        if (!response.ok) throw new Error();
        chapters = (await response.json()).chapters.filter(chapter => chapter.sections.length);
        if (!chapters.length) throw new Error();
        restore();
      }
      if (current !== 'tutorial') return;
      if (window.proposeTutorial) {
        window.proposeTutorial = false;
        if (propose()) return;
      }
      show();
    } catch {
      if (current === 'tutorial') view.innerHTML = '<div class="panel">Não foi possível carregar o percurso.</div>';
    }
  };
})();
