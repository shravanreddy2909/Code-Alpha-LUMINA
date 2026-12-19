(() => {
  'use strict';

  const languages = [
    ['auto', 'Detect language'], ['ar', 'Arabic'], ['as-IN', 'Assamese'], ['bn-IN', 'Bengali'], ['bg', 'Bulgarian'], ['my', 'Burmese'], ['zh-CN', 'Chinese (Simplified)'], ['zh-TW', 'Chinese (Traditional)'], ['hr', 'Croatian'], ['cs', 'Czech'], ['da', 'Danish'], ['nl', 'Dutch'], ['en-IN', 'English'], ['et', 'Estonian'], ['fil', 'Filipino'], ['fi', 'Finnish'], ['fr', 'French'], ['de', 'German'], ['el', 'Greek'], ['gu-IN', 'Gujarati'], ['he', 'Hebrew'], ['hi-IN', 'Hindi'], ['hu', 'Hungarian'], ['id', 'Indonesian'], ['it', 'Italian'], ['ja', 'Japanese'], ['kn-IN', 'Kannada'], ['ks-IN', 'Kashmiri'], ['km', 'Khmer'], ['ko', 'Korean'], ['lo', 'Lao'], ['lv', 'Latvian'], ['lt', 'Lithuanian'], ['ms', 'Malay'], ['ml-IN', 'Malayalam'], ['mr-IN', 'Marathi'], ['ne-IN', 'Nepali'], ['no', 'Norwegian'], ['od-IN', 'Odia'], ['fa', 'Persian'], ['pl', 'Polish'], ['pt', 'Portuguese'], ['pa-IN', 'Punjabi'], ['ro', 'Romanian'], ['ru', 'Russian'], ['sr', 'Serbian'], ['si', 'Sinhala'], ['sk', 'Slovak'], ['sl', 'Slovenian'], ['es', 'Spanish'], ['sw', 'Swahili'], ['sv', 'Swedish'], ['ta-IN', 'Tamil'], ['te-IN', 'Telugu'], ['th', 'Thai'], ['tr', 'Turkish'], ['uk', 'Ukrainian'], ['ur-IN', 'Urdu'], ['vi', 'Vietnamese'], ['brx-IN', 'Bodo'], ['doi-IN', 'Dogri'], ['kok-IN', 'Konkani'], ['mai-IN', 'Maithili'], ['mni-IN', 'Manipuri'], ['sa-IN', 'Sanskrit'], ['sat-IN', 'Santali'], ['sd-IN', 'Sindhi']
  ];
  const $ = (id) => document.getElementById(id);
  const sourceLanguage = $('source-language');
  const targetLanguage = $('target-language');
  const input = $('source-text');
  const result = $('translated-text');
  const status = $('translation-status');
  const translateButton = $('translate-button');
  const maxTextLength = 20000;
  let client = null;
  let currentUser = null;
  let currentTranslation = '';
  let toastTimer;

  function startIntro() {
    const overlay = $('intro-overlay');
    if (!overlay) return;
    try {
      if (sessionStorage.getItem('lumina.introSeen') === '1') { overlay.hidden = true; return; }
    } catch { /* The intro can still run when session storage is blocked. */ }
    const canvas = $('particle-canvas');
    const context = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let width = 0;
    let height = 0;
    let particles = [];
    let started = 0;
    let pixelRatio = 1;
    let finished = false;

    function buildParticles() {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const stamp = document.createElement('canvas');
      stamp.width = 820;
      stamp.height = 210;
      const stampContext = stamp.getContext('2d', { willReadFrequently: true });
      stampContext.textAlign = 'center';
      stampContext.textBaseline = 'middle';
      stampContext.font = '700 116px Outfit, sans-serif';
      stampContext.fillStyle = '#fff';
      stampContext.fillText('LUMINA', stamp.width / 2, stamp.height / 2 + 4);
      const pixels = stampContext.getImageData(0, 0, stamp.width, stamp.height).data;
      const scale = Math.min((width * .76) / stamp.width, (height * .25) / stamp.height, 1.15);
      const left = width / 2 - (stamp.width * scale) / 2;
      const top = height / 2 - (stamp.height * scale) / 2;
      const targets = [];
      for (let y = 0; y < stamp.height; y += 5) {
        for (let x = 0; x < stamp.width; x += 5) {
          if (pixels[(y * stamp.width + x) * 4 + 3] > 120) targets.push([left + x * scale, top + y * scale]);
        }
      }
      particles = targets.map(([tx, ty], index) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        tx,
        ty,
        phase: Math.random() * Math.PI * 2,
        size: index % 17 === 0 ? 1.8 : 1.15,
        hue: 180 + Math.random() * 48,
      }));
    }

    function animate(now) {
      if (!started) started = now;
      const progress = Math.min((now - started) / 2100, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        const drift = (1 - ease) * 8;
        const x = particle.x + (particle.tx - particle.x) * ease + Math.cos(now / 330 + particle.phase) * drift;
        const y = particle.y + (particle.ty - particle.y) * ease + Math.sin(now / 360 + particle.phase) * drift;
        const glow = particle.size > 1.5 ? 1 : .7;
        context.beginPath();
        context.fillStyle = `hsla(${particle.hue}, 90%, ${78 + glow * 14}%, ${.42 + ease * .58})`;
        context.shadowColor = `hsla(${particle.hue}, 100%, 75%, .8)`;
        context.shadowBlur = 3 + 5 * ease;
        context.arc(x, y, particle.size, 0, Math.PI * 2);
        context.fill();
      }
      context.shadowBlur = 0;
      if (progress < 1 || now - started < 2700) frame = requestAnimationFrame(animate);
      else finish();
    }

    function finish() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      overlay.classList.add('intro-fade-out');
      try { sessionStorage.setItem('lumina.introSeen', '1'); } catch { /* Ignore blocked storage. */ }
      window.setTimeout(() => { overlay.hidden = true; }, 700);
    }

    if (reducedMotion) { finish(); return; }
    buildParticles();
    if (document.fonts?.ready) document.fonts.ready.then(() => { frame = requestAnimationFrame(animate); });
    else frame = requestAnimationFrame(animate);
    window.addEventListener('resize', buildParticles, { passive: true });
    window.setTimeout(finish, 4300);
  }

  function fillLanguages(select, includeAuto) {
    languages.filter(([code]) => includeAuto || code !== 'auto').forEach(([code, name]) => {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = name;
      select.append(option);
    });
  }
  fillLanguages(sourceLanguage, true);
  fillLanguages(targetLanguage, false);
  sourceLanguage.value = 'en-IN';
  targetLanguage.value = 'hi-IN';

  function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 3200);
  }
  function languageName(code) { return languages.find(([item]) => item === code)?.[1] || code; }
  function setResult(text, label = 'Ready to translate') {
    currentTranslation = text;
    result.textContent = text || 'Your translation will appear here.';
    result.classList.toggle('placeholder', !text);
    status.textContent = label;
  }
  function renderHistory(items = []) {
    const list = $('history-list');
    list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement('li');
      empty.className = 'empty-history';
      empty.textContent = 'Your saved translations will appear here.';
      list.append(empty);
      return;
    }
    items.forEach((item) => {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'history-item';
      const title = document.createElement('span');
      title.className = 'history-title';
      title.textContent = item.source_text;
      const meta = document.createElement('span');
      meta.className = 'history-meta';
      const from = document.createElement('span');
      from.textContent = (item.source_language_code === 'auto' ? 'Auto' : item.source_language_code).toUpperCase();
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      const to = document.createElement('span');
      to.textContent = item.target_language_code.toUpperCase();
      const time = document.createElement('span');
      time.className = 'history-time';
      time.textContent = new Date(item.created_at).toLocaleDateString();
      meta.append(from, arrow, to, time);
      button.append(title, meta);
      button.addEventListener('click', () => {
        input.value = item.source_text;
        sourceLanguage.value = item.source_language_code;
        targetLanguage.value = item.target_language_code;
        updateCount();
        setResult(item.translated_text, `From your history · ${languageName(item.target_language_code)}`);
        $('sidebar').classList.remove('open');
        $('menu-button').setAttribute('aria-expanded', 'false');
      });
      li.append(button);
      list.append(li);
    });
  }
  async function loadHistory() {
    if (!client || !currentUser) return;
    const { data, error } = await client.from('translations')
      .select('id,source_text,translated_text,source_language_code,target_language_code,created_at')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false })
      .limit(30);
    if (error) { showToast('Could not load your private translation history.'); return; }
    renderHistory(data || []);
  }
  function showSignedInUser(user) {
    currentUser = user || null;
    if (!user) { window.location.replace('login.html'); return; }
    $('app-shell').hidden = !user;
    if (user) {
      $('account-username').textContent = user.user_metadata?.username ? `@${user.user_metadata.username}` : 'Lumina member';
      $('account-email').textContent = user.email || '';
      $('account-id').textContent = user.id;
      loadHistory();
    }
  }
  function updateCount() { $('char-count').textContent = `${input.value.length.toLocaleString()} / ${maxTextLength.toLocaleString()}`; }

  function splitIntoChunks(text, maxLength = 1600) {
    const chunks = [];
    let remaining = text;
    while (remaining.length > maxLength) {
      const window = remaining.slice(0, maxLength);
      const splitAt = Math.max(window.lastIndexOf('\n'), window.lastIndexOf(' '), window.lastIndexOf('. '), window.lastIndexOf('। '));
      let boundary = splitAt > maxLength * .55 ? splitAt + (window[splitAt] === ' ' ? 1 : 0) : maxLength;
      if (boundary > 0 && /[\uD800-\uDBFF]/.test(remaining[boundary - 1] || '') && /[\uDC00-\uDFFF]/.test(remaining[boundary] || '')) boundary--;
      chunks.push(remaining.slice(0, boundary).trim());
      remaining = remaining.slice(boundary).trimStart();
    }
    if (remaining.trim()) chunks.push(remaining.trim());
    return chunks;
  }

  async function extractDocument(file) {
    if (file.size > 15 * 1024 * 1024) throw new Error('Please choose a document smaller than 15 MB.');
    const extension = file.name.split('.').pop().toLowerCase();
    if (extension === 'txt' || extension === 'md') return file.text();
    if (extension === 'docx') {
      if (!window.mammoth?.extractRawText) throw new Error('The Word document reader did not load. Reload the page and try again.');
      const extracted = await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
      return extracted.value;
    }
    if (extension === 'pdf') {
      const pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.min.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.min.mjs';
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
      if (pdf.numPages > 100) { await pdf.destroy(); throw new Error('Please choose a PDF with 100 pages or fewer.'); }
      const pages = [];
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        pages.push(content.items.map((item) => 'str' in item ? item.str : '').filter(Boolean).join(' '));
      }
      await pdf.destroy();
      return pages.join('\n\n');
    }
    throw new Error('Choose a .txt, .md, .docx, or text-based .pdf document.');
  }

  async function translate() {
    const text = input.value.trim();
    if (!text) { showToast('Enter text or import a document to translate.'); input.focus(); return; }
    if (text.length > maxTextLength) { showToast('Documents must contain 20,000 characters or fewer.'); return; }
    if (!currentUser) { showToast('Sign in to translate and save privately.'); return; }
    if (sourceLanguage.value !== 'auto' && sourceLanguage.value === targetLanguage.value) { showToast('Choose two different languages.'); return; }
    const config = window.LUMINA_CONFIG;
    if (!config?.supabaseUrl || !config?.supabasePublishableKey) { showToast('Supabase is not configured.'); status.textContent = 'Supabase configuration needed'; return; }
    translateButton.disabled = true;
    $('translate-label').textContent = 'Translating…';
    status.textContent = 'Translating';
    try {
      const { data: { session } } = await client.auth.getSession();
      if (!session) throw new Error('Your session expired. Please sign in again.');
      const parts = splitIntoChunks(text);
      const translations = [];
      for (let index = 0; index < parts.length; index++) {
        status.textContent = parts.length > 1 ? `Translating ${index + 1} / ${parts.length}` : 'Translating';
        const response = await fetch(`${config.supabaseUrl.replace(/\/$/, '')}/functions/v1/lumina-translate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: config.supabasePublishableKey, Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({ input: parts[index], source_language_code: sourceLanguage.value, target_language_code: targetLanguage.value }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error((typeof data.error === 'string' ? data.error : data.error?.message) || data.message || data.detail || `Translation service returned ${response.status}.`);
        if (!data.translated_text) throw new Error('Gemini returned an empty response.');
        translations.push(data.translated_text);
      }
      const translated = translations.join('\n\n');
      setResult(translated, `Translated to ${languageName(targetLanguage.value)}`);
      const { error: saveError } = await client.from('translations').insert({
        user_id: currentUser.id,
        source_text: text,
        translated_text: translated,
        source_language_code: sourceLanguage.value,
        target_language_code: targetLanguage.value,
      });
      if (saveError) showToast('Translation completed, but it could not be saved to your account.');
      else await loadHistory();
    } catch (error) {
      status.textContent = 'Translation failed';
      showToast(error.message || 'Could not reach Gemini.');
    } finally {
      translateButton.disabled = false;
      $('translate-label').textContent = 'Translate';
    }
  }
  function speak(text, language) {
    if (!text) { showToast('There is no text to read aloud.'); return; }
    if (!('speechSynthesis' in window)) { showToast('Text-to-speech is not supported in this browser.'); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (language !== 'auto') utterance.lang = language;
    window.speechSynthesis.speak(utterance);
  }

  $('sign-out').addEventListener('click', async () => {
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) showToast('Could not sign out. Try again.');
    else showSignedInUser(null);
  });
  $('source-text').addEventListener('input', updateCount);
  translateButton.addEventListener('click', translate);
  $('import-document').addEventListener('click', () => {
    if (!currentUser) { showToast('Sign in to import and translate a document.'); return; }
    $('document-file').click();
  });
  $('document-file').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      $('import-document').disabled = true;
      $('import-document').textContent = 'Reading document…';
      const text = (await extractDocument(file)).trim();
      if (!text) throw new Error('No selectable text was found. Scanned PDFs need OCR before import.');
      if (text.length > maxTextLength) throw new Error(`This document has ${text.length.toLocaleString()} characters. The current limit is ${maxTextLength.toLocaleString()}.`);
      input.value = text;
      updateCount();
      setActiveMode('Document');
      showToast(`${file.name} is ready. Press Translate to translate it.`);
    } catch (error) {
      showToast(error.message || 'Could not read that document.');
    } finally {
      $('import-document').disabled = false;
      $('import-document').textContent = 'Import document';
    }
  });
  $('detect-language').addEventListener('click', () => { sourceLanguage.value = 'auto'; showToast('Gemini will detect the source language.'); });
  $('clear-input').addEventListener('click', () => { input.value = ''; updateCount(); input.focus(); });
  $('swap-languages').addEventListener('click', () => {
    if (sourceLanguage.value === 'auto') { showToast('Choose a source language before swapping.'); return; }
    const oldSource = sourceLanguage.value;
    sourceLanguage.value = targetLanguage.value;
    targetLanguage.value = oldSource;
    const oldInput = input.value;
    input.value = currentTranslation;
    setResult(oldInput, currentTranslation ? 'Swapped languages' : 'Ready to translate');
    updateCount();
  });
  $('speak-source').addEventListener('click', () => speak(input.value, sourceLanguage.value));
  $('speak-result').addEventListener('click', () => speak(currentTranslation, targetLanguage.value));
  $('copy-result').addEventListener('click', async () => {
    if (!currentTranslation) { showToast('There is no translation to copy yet.'); return; }
    try { await navigator.clipboard.writeText(currentTranslation); showToast('Translation copied.'); }
    catch { const area = document.createElement('textarea'); area.value = currentTranslation; document.body.append(area); area.select(); document.execCommand('copy'); area.remove(); showToast('Translation copied.'); }
  });
  $('share-result').addEventListener('click', async () => {
    if (!currentTranslation) { showToast('Translate some text before sharing.'); return; }
    try { if (navigator.share) await navigator.share({ title: 'Lumina translation', text: currentTranslation }); else { await navigator.clipboard.writeText(currentTranslation); showToast('Sharing is unavailable; translation copied instead.'); } }
    catch (error) { if (error.name !== 'AbortError') showToast('Could not share this translation.'); }
  });
  $('clear-history').addEventListener('click', async () => {
    if (!client || !currentUser) return;
    const { error } = await client.from('translations').delete().eq('user_id', currentUser.id);
    if (error) showToast('Could not clear your history.');
    else { renderHistory(); showToast('Your translation history was cleared.'); }
  });
  $('menu-button').addEventListener('click', () => {
    const open = $('sidebar').classList.toggle('open');
    $('menu-button').setAttribute('aria-expanded', String(open));
  });
  $('upgrade-button').addEventListener('click', () => showToast('Lumina Pro plans are coming soon.'));
  function setActiveMode(mode) {
    document.querySelectorAll('.mode-button').forEach((item) => {
      const active = item.dataset.mode === mode;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
  }
  document.querySelectorAll('.mode-button').forEach((button) => button.addEventListener('click', () => {
    if (button.dataset.mode === 'Document') {
      setActiveMode('Document');
      if (!currentUser) { showToast('Sign in to import and translate a document.'); return; }
      $('document-file').click();
      return;
    }
    if (button.dataset.mode === 'Image') { showToast('Image translation is coming soon.'); return; }
    setActiveMode('Text');
  }));

  startIntro();
  updateCount();
  renderHistory();
  const config = window.LUMINA_CONFIG;
  if (window.supabase?.createClient && config?.supabaseUrl && config?.supabasePublishableKey) {
    client = window.supabase.createClient(config.supabaseUrl, config.supabasePublishableKey, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
    });
    client.auth.getSession().then(({ data, error }) => {
      showSignedInUser(data?.session?.user || null);
    });
    client.auth.onAuthStateChange((_event, session) => {
      showSignedInUser(session?.user || null);
    });
  } else {
    window.location.replace('login.html');
  }
})();
