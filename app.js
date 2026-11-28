/* B1 Skills Lab — ứng dụng thuần JavaScript, chạy trực tiếp trên GitHub Pages (không cần build). */
(() => {
  'use strict';

  /* ---------- Tiện ích ---------- */
  const D = DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a = 0, b = 10) => Math.max(a, Math.min(b, Number(v) || 0));
  const num = (v) => (Math.round(Number(v) * 10) / 10).toString();
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* bỏ qua */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* bỏ qua */ } }
  };
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600);
  }
  const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  const SK = {
    listening: { name: 'Nghe', en: 'Listening', blurb: 'Nghe hội thoại, thông báo, độc thoại và trả lời câu hỏi kèm bằng chứng.',
      icon: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>' },
    speaking: { name: 'Nói', en: 'Speaking', blurb: 'Ghi âm bài nói theo chủ đề, luyện đọc to và xem mức khớp từng từ.',
      icon: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>' },
    reading: { name: 'Đọc', en: 'Reading', blurb: 'Đọc bài ngắn, làm trắc nghiệm True/False/Not given, tô sáng bằng chứng.',
      icon: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>' },
    writing: { name: 'Viết', en: 'Writing', blurb: 'Viết email, đoạn văn nêu ý kiến và nhận sửa lỗi chi tiết từ AI.',
      icon: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>' }
  };
  const icon = (k, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SK[k].icon}</svg>`;
  const totalOf = (k) => (k === 'speaking' ? D.speaking.prompts.length + D.speaking.readAloud.length : D[k].length);

  /* ---------- Tiến độ ---------- */
  const PKEY = 'b1lab.progress';
  let progress = store.get(PKEY, {});
  function saveProgress(skill, id, val) {
    progress[skill] = progress[skill] || {};
    progress[skill][id] = { ...val, at: Date.now() };
    store.set(PKEY, progress);
  }
  const isDone = (skill, id) => !!(progress[skill] && progress[skill][id]);
  function summary(skill) {
    const items = Object.values(progress[skill] || {});
    const scored = items.map((x) => x.pct).filter((v) => typeof v === 'number');
    return { done: items.length, total: totalOf(skill), avg: scored.length ? Math.round(scored.reduce((a, b) => a + b, 0) / scored.length) : null };
  }

  /* ---------- Cài đặt AI ---------- */
  const AKEY = 'b1lab.ai';
  const aiSettings = () => ({ provider: 'none', key: '', model: '', endpoint: '', ...store.get(AKEY, {}) });
  const DEFAULT_MODEL = { gemini: 'gemini-2.5-flash', anthropic: 'claude-haiku-5-5', openai: 'gpt-4o-mini' };
  function refreshAiDot() { $('#ai-dot').classList.toggle('on', aiSettings().provider !== 'none'); }

  async function askAI(system, user) {
    const s = aiSettings();
    const model = s.model || DEFAULT_MODEL[s.provider];
    let res, data;
    if (s.provider === 'gemini') {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': s.key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: user }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.3 }
        })
      });
      data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `Lỗi ${res.status}`);
      return data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
    }
    if (s.provider === 'anthropic') {
      res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': s.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ model, max_tokens: 2000, temperature: 0.3, system, messages: [{ role: 'user', content: user }] })
      });
      data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `Lỗi ${res.status}`);
      return data.content?.map((b) => b.text || '').join('') || '';
    }
    if (s.provider === 'openai') {
      res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.key}` },
        body: JSON.stringify({ model, temperature: 0.3, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] })
      });
      data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `Lỗi ${res.status}`);
      return data.choices?.[0]?.message?.content || '';
    }
    if (s.provider === 'proxy') {
      res = await fetch(s.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ system, user }) });
      data = await res.json();
      if (!res.ok) throw new Error(data?.error || `Lỗi ${res.status}`);
      return data.text || '';
    }
    throw new Error('Chưa chọn nhà cung cấp AI.');
  }
  function parseJSON(txt) {
    const clean = String(txt).replace(/```json|```/gi, '');
    const a = clean.indexOf('{'), b = clean.lastIndexOf('}');
    if (a < 0 || b < 0) throw new Error('AI trả về định dạng không hợp lệ.');
    return JSON.parse(clean.slice(a, b + 1));
  }
  const BASE_PROMPT = `You are a kind, precise English teacher for Vietnamese high-school students at CEFR B1 level.
Always write explanations, comments and advice in VIETNAMESE; keep English examples, corrections and model texts in English.
Be encouraging and specific. Do not over-correct: list at most 6 of the most important errors. Scores are 0-10 on a B1 scale.
Respond with ONE valid JSON object only, no markdown, no extra text.`;
  const LABELS = { task: 'Đáp ứng đề', organisation: 'Bố cục & liên kết', vocabulary: 'Từ vựng', grammar: 'Ngữ pháp', content: 'Nội dung', fluency: 'Độ trôi chảy' };

  function renderAI(j) {
    const list = (arr) => (Array.isArray(arr) && arr.length ? `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    let h = '<div class="ai-box"><h3><span class="badge-ai">AI</span> Nhận xét chi tiết</h3>';
    if (j.overall != null) h += `<div class="overall"><span class="num">${num(clamp(j.overall))}</span><span>/ 10 điểm (ước lượng theo thang B1)</span></div>`;
    if (j.scores && typeof j.scores === 'object') {
      h += '<div class="scores">' + Object.entries(j.scores).map(([k, v]) => `<div class="score"><small>${esc(LABELS[k] || k)}</small><br><b>${num(clamp(v))}</b><small>/10</small><div class="meter"><i style="width:${clamp(v) * 10}%"></i></div></div>`).join('') + '</div>';
    }
    if (j.summary) h += `<p>${esc(j.summary)}</p>`;
    if (j.strengths?.length) h += `<h3>Điểm tốt</h3>${list(j.strengths)}`;
    if (j.errors?.length) {
      h += '<h3>Lỗi cần sửa</h3>' + j.errors.map((e) => `<div class="err"><span class="from">${esc(e.original)}</span> → <span class="to">${esc(e.correction)}</span><br><span class="muted">${esc(e.explanation)}</span></div>`).join('');
    }
    if (j.items?.length) {
      h += '<h3>Giải thích từng câu</h3>' + j.items.map((it) => `<div class="err"><b>Câu ${esc(it.number)}</b> — ${esc(it.explanation)}</div>`).join('');
    }
    if (j.suggestions?.length) h += `<h3>Gợi ý cải thiện</h3>${list(j.suggestions)}`;
    if (j.tips?.length) h += `<h3>Mẹo luyện tập</h3>${list(j.tips)}`;
    if (j.improved) h += `<h3>Bài tham khảo (mức B1)</h3><div class="improved">${esc(j.improved)}</div>`;
    return h + '</div>';
  }
  async function runAI(btn, out, system, user) {
    const s = aiSettings();
    if (s.provider === 'none') {
      out.innerHTML = '<div class="notice info">Để nhận xét bằng AI, hãy chọn nhà cung cấp và nhập khóa API trong <button class="btn btn-sm btn-line" type="button" id="goto-settings">Cài đặt AI</button>. Phần kiểm tra nhanh ở trên vẫn dùng được không cần AI.</div>';
      $('#goto-settings', out).onclick = openSettings;
      return null;
    }
    const old = btn.innerHTML;
    btn.disabled = true; btn.innerHTML = '<span class="spin"></span> AI đang chấm…';
    out.innerHTML = '';
    try {
      const j = parseJSON(await askAI(system, user));
      out.innerHTML = renderAI(j);
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return j;
    } catch (e) {
      out.innerHTML = `<div class="notice">Không lấy được nhận xét từ AI: ${esc(e.message)}. Hãy kiểm tra khóa API và tên mô hình trong “Cài đặt AI”.</div>`;
      return null;
    } finally {
      btn.disabled = false; btn.innerHTML = old;
    }
  }

  function openSettings() {
    const s = aiSettings(); const d = $('#settings');
    d.innerHTML = `<form method="dialog" id="sform">
      <h2 id="settings-title">Cài đặt AI nhận xét</h2>
      <p class="muted">Khóa API chỉ lưu trong trình duyệt này, không gửi đi đâu ngoài nhà cung cấp em chọn.</p>
      <label for="prov">Nhà cung cấp</label>
      <select id="prov" class="field">
        <option value="none">Không dùng AI (chỉ kiểm tra nhanh)</option>
        <option value="gemini">Google Gemini</option>
        <option value="anthropic">Anthropic Claude</option>
        <option value="openai">OpenAI</option>
        <option value="proxy">Máy chủ trung gian của thầy/cô (proxy)</option>
      </select>
      <div id="f-key"><label for="key">Khóa API</label><input id="key" type="password" class="field" autocomplete="off" placeholder="Dán khóa API vào đây"><p class="hint">Không chia sẻ khóa với người khác. Nên đặt hạn mức chi tiêu thấp.</p></div>
      <div id="f-model"><label for="model">Tên mô hình (có thể để trống)</label><input id="model" type="text" class="field" autocomplete="off"></div>
      <div id="f-endpoint"><label for="endpoint">URL proxy</label><input id="endpoint" type="url" class="field" placeholder="https://ten-worker.ten-ban.workers.dev"><p class="hint">Dùng khi thầy/cô giữ khóa API ở máy chủ để cả lớp dùng chung (xem README).</p></div>
      <div class="row">
        <button type="button" class="btn btn-line" id="s-clear">Xóa cấu hình</button>
        <button type="button" class="btn btn-line" id="s-cancel">Đóng</button>
        <button type="submit" class="btn btn-primary">Lưu</button>
      </div></form>`;
    $('#prov', d).value = s.provider; $('#key', d).value = s.key; $('#model', d).value = s.model; $('#endpoint', d).value = s.endpoint;
    const sync = () => {
      const p = $('#prov', d).value;
      $('#f-key', d).hidden = !['gemini', 'anthropic', 'openai'].includes(p);
      $('#f-model', d).hidden = !['gemini', 'anthropic', 'openai'].includes(p);
      $('#f-endpoint', d).hidden = p !== 'proxy';
      $('#model', d).placeholder = DEFAULT_MODEL[p] ? `Mặc định: ${DEFAULT_MODEL[p]}` : '';
    };
    $('#prov', d).onchange = sync; sync();
    $('#s-cancel', d).onclick = () => d.close();
    $('#s-clear', d).onclick = () => { store.del(AKEY); refreshAiDot(); d.close(); toast('Đã xóa cấu hình AI'); };
    $('#sform', d).onsubmit = () => {
      store.set(AKEY, { provider: $('#prov', d).value, key: $('#key', d).value.trim(), model: $('#model', d).value.trim(), endpoint: $('#endpoint', d).value.trim() });
      refreshAiDot(); toast('Đã lưu cài đặt AI');
    };
    d.showModal();
  }

  /* ---------- Giọng đọc (TTS) ---------- */
  const tts = {
    token: 0, playing: false,
    voices() { return 'speechSynthesis' in window ? speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang)) : []; },
    pick(i) {
      const vs = this.voices(); if (!vs.length) return null;
      const pref = vs.filter((v) => /en-(US|GB)/i.test(v.lang)); const pool = pref.length ? pref : vs;
      return pool[i % pool.length];
    },
    stop() { this.token++; this.playing = false; if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  };
  if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => {};
  function speakSeq(chunks, rate, token, done) {
    let i = 0;
    const next = () => {
      if (token !== tts.token) return;
      if (i >= chunks.length) { done && done(); return; }
      const c = chunks[i++];
      const u = new SpeechSynthesisUtterance(c.text);
      u.lang = 'en-US'; u.rate = rate;
      const v = tts.pick(c.who); if (v) u.voice = v;
      if (!v || tts.voices().length < 2) u.pitch = c.who % 2 ? 1.25 : 0.85;
      u.onend = () => setTimeout(next, c.pause || 200);
      u.onerror = () => next();
      speechSynthesis.speak(u);
    };
    next();
  }
  const splitText = (t) => (t.length > 180 ? t.match(/[^.!?]+[.!?]+["')]*\s*|[^.!?]+$/g).map((x) => x.trim()) : [t]);

  /* ---------- Nhận diện giọng nói ---------- */
  let activeRec = null;
  function createRecorder({ onUpdate, onState }) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    let rec = null, want = false, finalText = '';
    return {
      start(base = '') {
        finalText = base; want = true; rec = new SR();
        rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = true;
        rec.onresult = (e) => {
          let interim = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const r = e.results[i];
            if (r.isFinal) finalText += (finalText && !/\s$/.test(finalText) ? ' ' : '') + r[0].transcript.trim();
            else interim += r[0].transcript;
          }
          onUpdate(finalText, interim);
        };
        rec.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { want = false; onState('denied'); } };
        rec.onend = () => { if (want) { try { rec.start(); } catch { /* bỏ qua */ } } else onState('stopped'); };
        try { rec.start(); onState('listening'); } catch { onState('error'); }
      },
      stop() { want = false; try { rec && rec.stop(); } catch { /* bỏ qua */ } }
    };
  }
  function stopActiveRecorder() { if (activeRec) { activeRec.stop(); activeRec = null; } }
  const NO_SR = '<div class="notice">Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Hãy mở bằng <b>Chrome</b> hoặc <b>Edge</b> trên máy tính/Android. Em vẫn có thể gõ nội dung bài nói vào ô bên dưới để nhận xét.</div>';

  /* ---------- Thành phần dùng chung ---------- */
  const headHTML = (k, title, desc) => `<div class="page-head"><span class="skill-icon">${icon(k, 28)}</span><div><h1>${esc(title)}</h1><p>${esc(desc)}</p></div></div>`;
  const chipsHTML = (skill, items, activeId, base, key = (id) => id) => `<div class="picker" role="list">${items.map((x) => `<a role="listitem" class="chip ${x.id === activeId ? 'active' : ''}" href="#/${base}/${x.id}">${x.id}. ${esc(x.title)}${isDone(skill, key(x.id)) ? '<span class="tick" aria-label="đã làm">✓</span>' : ''}</a>`).join('')}</div>`;
  const optionsOf = (q) => (q.type === 'tfng' ? ['True', 'False', 'Not given'] : q.options);
  const quizHTML = (qs, name) => qs.map((q, i) => `<fieldset class="q"><legend><span class="qn">${i + 1}</span><span>${esc(q.q)}</span></legend><div class="opts">${optionsOf(q).map((o, j) => `<label class="opt"><input type="radio" name="${name}-${i}" value="${j}"><span>${esc(o)}</span></label>`).join('')}</div><div class="evid" hidden></div></fieldset>`).join('');

  function gradeQuiz(root, qs) {
    let score = 0; const detail = [];
    $$('fieldset.q', root).forEach((fs, i) => {
      const q = qs[i]; const sel = fs.querySelector('input:checked'); const chosen = sel ? +sel.value : null; const ok = chosen === q.a;
      if (ok) score++;
      $$('.opt', fs).forEach((l, j) => { if (j === q.a) l.classList.add('right'); else if (j === chosen) l.classList.add('wrong'); });
      $$('input', fs).forEach((x) => { x.disabled = true; });
      const ev = $('.evid', fs); ev.hidden = false; ev.classList.toggle('nope', !q.ev);
      ev.innerHTML = (ok ? '✓ Chính xác. ' : chosen === null ? '✗ Chưa trả lời. ' : '✗ Chưa đúng. ') + (q.ev ? `Bằng chứng: “${esc(q.ev)}”` : 'Bài đọc không nhắc đến thông tin này, nên đáp án là <b>Not given</b>.');
      detail.push({ number: i + 1, question: q.q, options: optionsOf(q), student_answer: chosen === null ? null : optionsOf(q)[chosen], correct_answer: optionsOf(q)[q.a], is_correct: ok });
    });
    return { score, total: qs.length, detail };
  }
  const highlight = (text, evs) => { let h = esc(text); evs.filter(Boolean).forEach((e) => { const x = esc(e); h = h.replace(x, `<mark>${x}</mark>`); }); return h; };

  function mountQuiz({ skill, it, material, kind, afterGrade }) {
    $('#submit').onclick = () => {
      const unanswered = it.questions.length - $$('#quiz input:checked').length;
      if (unanswered && !confirm(`Em còn ${unanswered} câu chưa trả lời. Vẫn nộp bài?`)) return;
      const r = gradeQuiz($('#quiz'), it.questions);
      const pct = Math.round((r.score / r.total) * 100);
      saveProgress(skill, it.id, { score: r.score, total: r.total, pct });
      $('#submit').hidden = true;
      const nextId = (D[skill][D[skill].findIndex((x) => x.id === it.id) + 1] || {}).id;
      $('#res').innerHTML = `<div class="result"><span class="big">${r.score}/${r.total}</span><span>${pct >= 80 ? 'Rất tốt! Em nắm bài khá chắc.' : pct >= 60 ? 'Khá ổn. Xem lại bằng chứng ở câu sai nhé.' : 'Cố lên! Đọc kỹ bằng chứng rồi làm lại nhé.'}</span></div>
        <div class="actions"><button class="btn btn-ai" id="ai-btn" type="button">✦ AI giải thích câu sai</button><a class="btn btn-line" href="#/${skill}/${it.id}" id="redo">Làm lại</a>${nextId ? `<a class="btn btn-dark" href="#/${skill}/${nextId}">Bài tiếp theo →</a>` : ''}</div>`;
      $('#redo').onclick = (e) => { e.preventDefault(); route(); };
      $('#ai-btn').onclick = () => runAI($('#ai-btn'), $('#ai-out'), `${BASE_PROMPT}
Task: a student just did a ${kind} exercise. For EACH question the student got wrong (or left blank), explain in Vietnamese why the correct answer is right and why the student's choice is not, pointing to the exact words in the material. Then give a short study tip.
JSON schema: {"summary": string, "items": [{"number": number, "explanation": string}], "tips": [string]}`,
      JSON.stringify({ material, result: r.detail }));
      afterGrade && afterGrade();
    };
  }

  /* ---------- Trang chủ ---------- */
  function pageHome(app) {
    document.title = 'B1 Skills Lab – Ôn luyện 4 kỹ năng tiếng Anh THPT';
    const rows = Object.keys(SK).map((k) => { const s = summary(k); return `<div class="score-row"><b>${SK[k].name} <span class="v">· ${SK[k].en}</span></b><span class="v">${s.done}/${s.total}${s.avg != null ? ` · TB ${s.avg}%` : ''}</span><div class="bar-track"><div class="bar-fill" style="width:${s.total ? (s.done / s.total) * 100 : 0}%"></div></div><div class="spacer"></div></div>`; }).join('');
    app.innerHTML = `
    <section class="hero">
      <div>
        <span class="eyebrow">CEFR B1 · Dành cho học sinh THPT</span>
        <h1>Luyện đủ 4 kỹ năng tiếng Anh, có AI nhận xét ngay.</h1>
        <p class="lead">Nghe, nói, đọc, viết trong một nơi. Làm bài, xem bằng chứng, rồi nhận góp ý cụ thể bằng tiếng Việt để biết mình cần sửa gì tiếp theo.</p>
        <div class="cta"><a class="btn btn-primary" href="#/listening">Bắt đầu luyện nghe</a><button class="btn btn-line" id="home-ai" type="button">Cài đặt AI nhận xét</button></div>
      </div>
      <aside class="hero-card" aria-label="Tiến độ của em"><h3>Tiến độ của em</h3>${rows}</aside>
    </section>
    <section class="skill-grid" aria-label="Bốn kỹ năng">
      ${Object.keys(SK).map((k) => `<a class="skill-card sk-${k}" href="#/${k}"><span class="skill-icon">${icon(k)}</span><h3>${SK[k].name} · ${SK[k].en}</h3><p>${SK[k].blurb}</p><span class="meta">${totalOf(k)} bài tập</span></a>`).join('')}
    </section>
    <section class="section">
      <div class="section-head"><h2>AI nhận xét hoạt động thế nào?</h2></div>
      <div class="steps">
        <div class="step"><div class="n">1</div><h3>Em làm bài</h3><p>Nghe và trả lời, đọc hiểu, ghi âm bài nói hoặc viết đoạn văn ngay trên trang.</p></div>
        <div class="step"><div class="n">2</div><h3>Kiểm tra nhanh</h3><p>Hệ thống đếm từ, bắt lỗi thường gặp, kiểm tra từ nối và cụm từ gợi ý — không cần AI, không cần mạng chậm.</p></div>
        <div class="step"><div class="n">3</div><h3>AI góp ý chi tiết</h3><p>AI chấm theo thang B1, chỉ ra lỗi, giải thích bằng tiếng Việt và gợi ý bản viết lại.</p></div>
      </div>
    </section>
    <section class="section">
      <div class="section-head"><h2>Dành cho thầy/cô</h2></div>
      <div class="card"><p>Thêm hoặc sửa bài tập trong file <code>js/data.js</code> (mỗi bài có câu hỏi, đáp án và đoạn bằng chứng). Muốn cả lớp dùng AI mà không phát khóa API cho từng em, hãy triển khai proxy mẫu trong thư mục <code>proxy/</code> — xem README.</p>
      <button class="btn btn-line btn-sm" id="reset" type="button">Xóa tiến độ trên trình duyệt này</button></div>
    </section>`;
    $('#home-ai').onclick = openSettings;
    $('#reset').onclick = () => { if (confirm('Xóa toàn bộ tiến độ đã lưu?')) { progress = {}; store.del(PKEY); pageHome(app); toast('Đã xóa tiến độ'); } };
  }

  /* ---------- Nghe ---------- */
  function pageListening(app, id) {
    const it = D.listening.find((x) => x.id === id) || D.listening[0];
    document.title = `Nghe: ${it.title} · B1 Skills Lab`;
    let plays = 0;
    const speakers = [...new Set(it.lines.map((l) => l[0]))];
    app.innerHTML = `<div class="sk-listening">
      ${headHTML('listening', 'Luyện Nghe', 'Nghe 1–2 lần rồi trả lời. Transcript và bằng chứng chỉ hiện sau khi nộp bài.')}
      ${chipsHTML('listening', D.listening, it.id, 'listening')}
      <div class="grid-2">
        <section class="card" aria-label="Bài nghe">
          <div class="card-title"><div><span class="pill">${esc(it.topic)}</span><h2>${esc(it.title)}</h2></div></div>
          <div class="player" id="player">
            <button class="play-btn" id="play" type="button"><span id="play-ic">▶</span> <span id="play-tx">Nghe</span></button>
            <div class="wave" aria-hidden="true">${'<i></i>'.repeat(14)}</div>
            <label class="plays">Tốc độ <select id="rate"><option value="0.8">Chậm</option><option value="0.95" selected>Bình thường</option><option value="1.1">Nhanh</option></select></label>
          </div>
          <p class="plays" id="plays">Mẹo: đề thi thật thường chỉ cho nghe 2 lần. Em chưa nghe lần nào.</p>
          <div class="notice" id="no-tts" hidden>Trình duyệt này không hỗ trợ đọc văn bản thành giọng nói. Hãy thử Chrome hoặc Edge.</div>
          <details class="tr" id="tr" hidden><summary>Xem transcript</summary><div class="transcript" id="tr-body"></div></details>
        </section>
        <section class="card" aria-label="Câu hỏi">
          <div class="card-title"><h2>Câu hỏi</h2></div>
          <form id="quiz" onsubmit="return false">${quizHTML(it.questions, 'lq')}</form>
          <div class="actions"><button class="btn btn-primary" id="submit" type="button">Nộp bài</button></div>
          <div id="res"></div><div id="ai-out"></div>
        </section>
      </div></div>`;
    const setPlaying = (on) => { $('#player').classList.toggle('playing', on); $('#play-ic').textContent = on ? '■' : '▶'; $('#play-tx').textContent = on ? 'Dừng' : 'Nghe'; };
    $('#play').onclick = () => {
      if (!('speechSynthesis' in window)) { $('#no-tts').hidden = false; return; }
      if (tts.playing) { tts.stop(); setPlaying(false); return; }
      tts.stop(); const token = tts.token; tts.playing = true; setPlaying(true); plays++;
      $('#plays').textContent = `Em đã nghe ${plays} lần${plays > 2 ? ' (đề thi thật thường chỉ cho nghe 2 lần).' : '.'}`;
      const chunks = [];
      it.lines.forEach(([who, text]) => { const wi = speakers.indexOf(who); const parts = splitText(text); parts.forEach((t, k) => chunks.push({ who: wi, text: t, pause: k === parts.length - 1 ? 550 : 150 })); });
      speakSeq(chunks, +$('#rate').value, token, () => { tts.playing = false; setPlaying(false); });
    };
    const transcriptText = it.lines.map((l) => `${l[0]}: ${l[1]}`).join('\n');
    mountQuiz({
      skill: 'listening', it, material: transcriptText, kind: 'listening comprehension (the material is the audio transcript)',
      afterGrade: () => {
        tts.stop(); setPlaying(false);
        $('#tr-body').innerHTML = it.lines.map(([w, t]) => `<p><b>${esc(w)}:</b> ${highlight(t, it.questions.map((q) => q.ev))}</p>`).join('');
        $('#tr').hidden = false; $('#tr').open = true;
      }
    });
  }

  /* ---------- Đọc ---------- */
  function pageReading(app, id) {
    const it = D.reading.find((x) => x.id === id) || D.reading[0];
    document.title = `Đọc: ${it.title} · B1 Skills Lab`;
    app.innerHTML = `<div class="sk-reading">
      ${headHTML('reading', 'Luyện Đọc', 'Đọc kỹ bài, chọn đáp án. Với True/False/Not given, chỉ dựa vào thông tin trong bài.')}
      ${chipsHTML('reading', D.reading, it.id, 'reading')}
      <div class="grid-2">
        <article class="card"><div class="card-title"><div><span class="pill">${esc(it.topic)}</span><h2>${esc(it.title)}</h2></div></div>
          <div class="passage" id="passage">${esc(it.text)}</div>
          <div class="vocab" aria-label="Từ vựng gợi ý">${it.vocab.map(([w, m]) => `<span><b>${esc(w)}</b> <i>· ${esc(m)}</i></span>`).join('')}</div>
        </article>
        <section class="card"><div class="card-title"><h2>Câu hỏi</h2></div>
          <form id="quiz" onsubmit="return false">${quizHTML(it.questions, 'rq')}</form>
          <div class="actions"><button class="btn btn-primary" id="submit" type="button">Nộp bài</button></div>
          <div id="res"></div><div id="ai-out"></div>
        </section>
      </div></div>`;
    mountQuiz({
      skill: 'reading', it, material: it.text, kind: 'reading comprehension',
      afterGrade: () => { $('#passage').innerHTML = highlight(it.text, it.questions.map((q) => q.ev)); }
    });
  }

  /* ---------- Kiểm tra nhanh: Viết ---------- */
  const RULES = [
    [/(^|[\s("])i\s+[a-z']+/g, 'Đại từ “I” luôn viết hoa.'],
    [/\bI\s+(is|are)\b/g, 'Với “I” dùng “am”: I am…'],
    [/\b(we|you|they)\s+(is|am)\b/gi, 'We/You/They đi với “are”.'],
    [/\b(he|she|it)\s+(are|am)\b/gi, 'He/She/It đi với “is”.'],
    [/\b(he|she|it)\s+(don't|do not|haven't|have not|have)\b/gi, 'Ngôi thứ ba số ít dùng “doesn’t / hasn’t / has”.'],
    [/\b(people|children|students|friends|teachers|parents)\s+(is|was|has)\b/gi, 'Danh từ số nhiều đi với “are / were / have”.'],
    [/\bmore\s+(better|easier|bigger|cheaper|faster|worse|taller|smaller|older)\b/gi, 'Không dùng “more” trước tính từ đã ở dạng so sánh hơn.'],
    [/\b(am|is|are)\s+agree\b/gi, '“Agree” là động từ thường: I agree (không có “am”).'],
    [/\bdiscuss\s+about\b/gi, '“Discuss” không đi với “about”.'],
    [/\blisten\s+(music|radio|songs?)\b/gi, 'Dùng “listen to”.'],
    [/\bgo\s+to\s+home\b/gi, 'Dùng “go home” (không có “to”).'],
    [/\bmuch\s+(people|friends|students|books|things|times)\b/gi, 'Danh từ đếm được dùng “many”.'],
    [/\b(advices|informations|homeworks|furnitures|knowledges)\b/gi, 'Danh từ không đếm được, không thêm “s”.'],
    [/\b(I|we|they)\s+very\s+like\b/gi, 'Dùng “really like” hoặc “like … very much”.'],
    [/\bI\s+(am|was)\s+(boring|tiring|exciting|surprising)\b/gi, 'Cảm xúc của người dùng -ed (bored, tired, excited); -ing cho thứ gây ra cảm xúc.'],
    [/\bdepend\s+(of|from)\b/gi, 'Dùng “depend on”.'],
    [/\binterested\s+(about|on)\b/gi, 'Dùng “interested in”.'],
    [/\ba\s+(?!uni|use|usu|one|eur|uk|ufo)[aeiou]\w*/gi, 'Trước từ bắt đầu bằng nguyên âm thường dùng “an”.'],
    [/\ban\s+(?!hour|honest|honou?r|heir)[bcdfghjklmnpqrstvwxyz]\w*/gi, 'Trước từ bắt đầu bằng phụ âm thường dùng “a”.']
  ];
  const STOP = new Set('this that with have from they them their there were been will would could should about because which when what where also very more most some many much than then just like into over only other your you and the for are was but not can has had his her she him its our out one two get got make made'.split(' '));
  const LINKERS = ['and', 'but', 'because', 'so', 'however', 'although', 'while', 'firstly', 'secondly', 'finally', 'in addition', 'also', 'for example', 'therefore', 'moreover', 'besides', 'on the other hand', 'as a result', 'in conclusion', 'first', 'then', 'after that', 'in my opinion', 'to sum up', 'that is why'];
  const words = (t) => (t.toLowerCase().match(/[a-z']+/g) || []);
  const hasPhrase = (t, p) => new RegExp(`(^|[^a-z])${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`, 'i').test(t);

  function writingLocal(text, w) {
    const ws = words(text); const n = ws.length; const uniq = new Set(ws).size;
    const sents = text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
    const avg = sents.length ? Math.round((n / sents.length) * 10) / 10 : 0;
    const issues = [];
    RULES.forEach(([re, tip]) => { re.lastIndex = 0; let m; while ((m = re.exec(text)) && issues.length < 12) { if (m[0].length === 0) { re.lastIndex++; continue; } issues.push({ snip: m[0].trim(), tip }); } });
    const rep = text.match(/\b(\w+)\s+\1\b/gi) || [];
    rep.filter((r) => !/^(had|that)\s/i.test(r)).slice(0, 3).forEach((r) => issues.push({ snip: r, tip: 'Từ bị lặp liên tiếp — có thể đánh máy thừa.' }));
    const lowerStart = sents.filter((s) => /^[a-z]/.test(s)).length;
    if (lowerStart) issues.push({ snip: `${lowerStart} câu`, tip: 'Câu cần bắt đầu bằng chữ cái viết hoa.' });
    if (text.trim() && !/[.!?]["')]*\s*$/.test(text.trim())) issues.push({ snip: 'cuối bài', tip: 'Bài viết chưa có dấu câu kết thúc.' });
    const found = LINKERS.filter((l) => hasPhrase(text, l));
    const missing = w.linkers.filter((l) => !hasPhrase(text, l)).slice(0, 4);
    const freq = {}; ws.forEach((x) => { if (x.length > 3 && !STOP.has(x)) freq[x] = (freq[x] || 0) + 1; });
    const repeated = Object.entries(freq).filter(([, c]) => c >= 4).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, c]) => `${k} (${c} lần)`);
    const wcClass = n < w.min ? 'low' : n > w.max + 20 ? 'high' : 'ok';
    let h = `<div class="stats">
      <div class="stat ${wcClass === 'ok' ? 'good' : 'warn'}"><b>${n}</b><span>Số từ (đề: ${w.min}–${w.max})</span></div>
      <div class="stat"><b>${sents.length}</b><span>Số câu</span></div>
      <div class="stat ${avg >= 8 && avg <= 20 ? 'good' : 'warn'}"><b>${avg}</b><span>Từ / câu</span></div>
      <div class="stat ${n && uniq / n > 0.5 ? 'good' : 'warn'}"><b>${n ? Math.round((uniq / n) * 100) : 0}%</b><span>Từ không lặp</span></div>
      <div class="stat ${found.length >= 3 ? 'good' : 'warn'}"><b>${found.length}</b><span>Từ nối</span></div></div>`;
    h += '<div class="fb-local">';
    if (n < w.min) h += `<p>Bài còn ngắn: cần thêm khoảng <b>${w.min - n}</b> từ nữa. Hãy thêm một ví dụ hoặc một lý do.</p>`;
    else if (n > w.max + 20) h += `<p>Bài hơi dài so với yêu cầu (${w.max} từ). Hãy lược bớt ý lặp.</p>`;
    else h += '<p>Độ dài phù hợp với yêu cầu đề bài. ✓</p>';
    if (issues.length) h += '<h3>Lỗi có thể gặp</h3>' + issues.slice(0, 8).map((i) => `<div class="issue"><code>${esc(i.snip)}</code> — ${esc(i.tip)}</div>`).join('');
    else h += '<p>Không phát hiện lỗi phổ biến nào bằng phần kiểm tra nhanh. ✓ (AI có thể phát hiện thêm lỗi tinh tế hơn.)</p>';
    h += `<h3>Từ nối</h3><p>${found.length ? `Em đã dùng: <b>${esc(found.slice(0, 8).join(', '))}</b>.` : 'Em chưa dùng từ nối nào.'}${missing.length ? ` Thử thêm: <b>${esc(missing.join(', '))}</b>.` : ''}</p>`;
    if (repeated.length) h += `<p>Từ lặp nhiều: <b>${esc(repeated.join(', '))}</b>. Hãy thử dùng từ đồng nghĩa.</p>`;
    return { html: h + '</div>', n, issues };
  }

  /* ---------- Viết ---------- */
  function pageWriting(app, id) {
    const w = D.writing.find((x) => x.id === id) || D.writing[0];
    document.title = `Viết: ${w.title} · B1 Skills Lab`;
    const dkey = `b1lab.draft.w${w.id}`;
    app.innerHTML = `<div class="sk-writing">
      ${headHTML('writing', 'Luyện Viết', 'Viết bài, bấm “Kiểm tra nhanh” để bắt lỗi thường gặp hoặc nhờ AI chấm chi tiết.')}
      ${chipsHTML('writing', D.writing, w.id, 'writing')}
      <div class="grid-2">
        <section class="card">
          <div class="card-title"><div><span class="pill">${esc(w.type)}</span><h2>${esc(w.title)}</h2></div><span class="wc" id="wc">0 từ</span></div>
          <div class="prompt-box"><p style="margin:0">${esc(w.prompt)}</p><ul>${w.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
          <label class="sr-only" for="essay" style="position:absolute;left:-999px">Bài viết của em</label>
          <textarea class="field" id="essay" placeholder="Viết bài của em ở đây…" spellcheck="true" style="min-height:260px"></textarea>
          <div class="actions"><button class="btn btn-dark" id="quick" type="button">Kiểm tra nhanh</button><button class="btn btn-ai" id="ai-btn" type="button">✦ Nhận xét bằng AI</button></div>
        </section>
        <section class="card" aria-live="polite"><div class="card-title"><h2>Nhận xét</h2></div>
          <div id="fb"><p class="muted">Bài của em sẽ được chấm theo 4 tiêu chí thang B1: <b>đáp ứng đề, bố cục &amp; liên kết, từ vựng, ngữ pháp</b>. Viết xong hãy bấm một trong hai nút bên cạnh.</p></div>
          <div id="ai-out"></div>
        </section>
      </div></div>`;
    const ta = $('#essay'); ta.value = store.get(dkey, '');
    const upd = () => { const n = words(ta.value).length; const c = $('#wc'); c.textContent = `${n} từ`; c.className = 'wc ' + (n < w.min ? 'low' : n > w.max + 20 ? 'high' : 'ok'); store.set(dkey, ta.value); };
    ta.oninput = upd; upd();
    const check = () => {
      if (words(ta.value).length < 5) { toast('Hãy viết ít nhất vài câu trước nhé.'); return null; }
      const r = writingLocal(ta.value, w); $('#fb').innerHTML = `<div class="fb">${r.html}</div>`;
      saveProgress('writing', w.id, { pct: isDone('writing', w.id) ? progress.writing[w.id].pct ?? null : null, words: r.n });
      return r;
    };
    $('#quick').onclick = check;
    $('#ai-btn').onclick = async () => {
      if (!check()) return;
      const j = await runAI($('#ai-btn'), $('#ai-out'), `${BASE_PROMPT}
Task: assess a CEFR B1 writing task by a Vietnamese high-school student. Judge against B1 expectations (simple connected text, familiar topics), not native-level polish.
JSON schema: {"overall": number, "scores": {"task": number, "organisation": number, "vocabulary": number, "grammar": number}, "summary": string, "strengths": [string], "errors": [{"original": string, "correction": string, "explanation": string}], "suggestions": [string], "improved": string}
"improved" must be a corrected and slightly improved version of the student's own text (keep their ideas), in English.`,
      JSON.stringify({ task: w.prompt, type: w.type, target_words: `${w.min}-${w.max}`, student_text: ta.value }));
      if (j && j.overall != null) saveProgress('writing', w.id, { pct: Math.round(clamp(j.overall) * 10), words: words(ta.value).length });
    };
  }

  /* ---------- Nói ---------- */
  function speakingTabs(active) {
    return `<div class="tabs" role="tablist"><a role="tab" class="${active === 'topic' ? 'active' : ''}" href="#/speaking">Nói theo chủ đề</a><a role="tab" class="${active === 'read' ? 'active' : ''}" href="#/speaking/read/0">Đọc to &amp; phát âm</a></div>`;
  }
  function pageSpeakingTopic(app, id) {
    const P = D.speaking.prompts; const p = P.find((x) => x.id === id) || P[0];
    document.title = `Nói: ${p.title} · B1 Skills Lab`;
    const dkey = `b1lab.draft.s${p.id}`;
    app.innerHTML = `<div class="sk-speaking">
      ${headHTML('speaking', 'Luyện Nói', 'Bấm micro, nói khoảng 45–60 giây. Em có thể sửa lại văn bản nhận diện trước khi nhờ AI nhận xét.')}
      ${speakingTabs('topic')}
      ${chipsHTML('speaking', P, p.id, 'speaking', (id) => 'p' + id)}
      <div class="grid-2">
        <section class="card">
          <div class="prompt-box"><h3>${esc(p.prompt)}</h3><ul>${p.hints.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
            <div class="phrases" id="phrases" aria-label="Cụm từ gợi ý">${p.phrases.map((x) => `<span>${esc(x)}</span>`).join('')}</div></div>
          <div id="sr-note"></div>
          <div class="rec"><button class="mic" id="mic" type="button" aria-label="Bắt đầu ghi âm"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg></button><div><span class="timer" id="timer">00:00</span><div class="muted" id="mic-hint" style="font-size:.85rem">Bấm micro để bắt đầu. Mục tiêu 45–60 giây.</div></div></div>
          <label for="tx" style="font-weight:600;font-size:.9rem">Nội dung bài nói (có thể chỉnh sửa)</label>
          <textarea class="field" id="tx" placeholder="Văn bản sẽ hiện ở đây khi em nói. Em cũng có thể gõ trực tiếp."></textarea>
          <div class="actions"><button class="btn btn-dark" id="quick" type="button">Kiểm tra nhanh</button><button class="btn btn-ai" id="ai-btn" type="button">✦ Nhận xét bằng AI</button><button class="btn btn-line" id="clear" type="button">Làm lại</button></div>
        </section>
        <section class="card" aria-live="polite"><div class="card-title"><h2>Nhận xét</h2></div>
          <div id="fb"><p class="muted">Sau khi nói xong, bấm “Kiểm tra nhanh” để xem tốc độ nói, độ đa dạng từ vựng và các cụm gợi ý em đã dùng.</p></div>
          <div id="ai-out"></div></section>
      </div></div>`;
    const tx = $('#tx'); tx.value = store.get(dkey, ''); tx.oninput = () => store.set(dkey, tx.value);
    let elapsed = 0, tick = null, t0 = 0;
    const timer = () => { $('#timer').textContent = fmtTime(elapsed + (t0 ? (Date.now() - t0) / 1000 : 0)); };
    const rec = createRecorder({
      onUpdate: (f, i) => { tx.value = f + (i ? ' ' + i : ''); store.set(dkey, tx.value); },
      onState: (s) => {
        const live = s === 'listening';
        $('#mic').classList.toggle('live', live);
        $('#mic-hint').textContent = live ? 'Đang nghe… bấm lần nữa để dừng.' : s === 'denied' ? 'Trình duyệt chưa cho phép dùng micro. Hãy bật quyền micro rồi thử lại.' : 'Đã dừng. Em có thể nói tiếp hoặc kiểm tra bài.';
        if (!live) { if (t0) { elapsed += (Date.now() - t0) / 1000; t0 = 0; } clearInterval(tick); timer(); }
      }
    });
    if (!rec) $('#sr-note').innerHTML = NO_SR;
    $('#mic').onclick = () => {
      if (!rec) { toast('Trình duyệt chưa hỗ trợ ghi âm nhận diện.'); return; }
      if (activeRec) { activeRec.stop(); activeRec = null; return; }
      activeRec = rec; t0 = Date.now(); tick = setInterval(timer, 250);
      rec.start(tx.value.trim());
    };
    $('#clear').onclick = () => { stopActiveRecorder(); tx.value = ''; store.set(dkey, ''); elapsed = 0; t0 = 0; timer(); $('#fb').innerHTML = ''; $('#ai-out').innerHTML = ''; $$('#phrases span').forEach((s) => s.classList.remove('used')); };
    const check = () => {
      stopActiveRecorder();
      const text = tx.value.trim(); const ws = words(text);
      if (ws.length < 5) { toast('Hãy nói hoặc gõ ít nhất vài câu trước nhé.'); return null; }
      const n = ws.length, uniq = new Set(ws).size; const wpm = elapsed > 5 ? Math.round(n / (elapsed / 60)) : null;
      const used = p.phrases.filter((ph) => hasPhrase(text, ph.replace(/[….]/g, '')));
      $$('#phrases span').forEach((s, i) => s.classList.toggle('used', used.includes(p.phrases[i])));
      const found = LINKERS.filter((l) => hasPhrase(text, l));
      let h = `<div class="fb"><div class="stats">
        <div class="stat ${n >= 80 ? 'good' : 'warn'}"><b>${n}</b><span>Số từ (mục tiêu ≥ 80)</span></div>
        <div class="stat ${elapsed >= 40 ? 'good' : 'warn'}"><b>${elapsed ? fmtTime(elapsed) : '—'}</b><span>Thời lượng</span></div>
        <div class="stat ${wpm && wpm >= 80 && wpm <= 150 ? 'good' : 'warn'}"><b>${wpm ?? '—'}</b><span>Từ / phút</span></div>
        <div class="stat ${uniq / n > 0.5 ? 'good' : 'warn'}"><b>${Math.round((uniq / n) * 100)}%</b><span>Từ không lặp</span></div></div><div class="fb-local">`;
      h += `<p>Cụm gợi ý đã dùng: <b>${used.length}/${p.phrases.length}</b>${used.length < 2 ? '. Hãy thử lồng thêm 1–2 cụm vào bài nói.' : '. ✓'}</p>`;
      h += `<p>Từ nối: ${found.length ? `<b>${esc(found.slice(0, 8).join(', '))}</b>` : 'chưa có'}${found.length < 3 ? ' — thử thêm <b>because, however, for example</b> để bài mạch lạc hơn.' : '. ✓'}</p>`;
      if (elapsed && elapsed < 30) h += '<p>Bài nói còn ngắn. Hãy trả lời đủ các gợi ý trong khung và thêm ví dụ.</p>';
      if (wpm && wpm < 80) h += '<p>Tốc độ hơi chậm; thử luyện nói liền mạch hơn, đừng dừng quá lâu giữa các ý.</p>';
      if (wpm && wpm > 150) h += '<p>Em nói khá nhanh. Hãy chậm lại một chút để phát âm rõ hơn.</p>';
      $('#fb').innerHTML = h + '</div></div>';
      saveProgress('speaking', 'p' + p.id, { pct: isDone('speaking', 'p' + p.id) ? progress.speaking['p' + p.id].pct ?? null : null, words: n });
      return { n, wpm };
    };
    $('#quick').onclick = check;
    $('#ai-btn').onclick = async () => {
      const r = check(); if (!r) return;
      const j = await runAI($('#ai-btn'), $('#ai-out'), `${BASE_PROMPT}
Task: assess a CEFR B1 speaking answer. The text is an automatic speech-recognition transcript, so punctuation and capitalisation may be missing or auto-corrected: do NOT penalise those, and do not comment on pronunciation (you cannot hear it). Judge content, fluency indicators (length, speed, linking), vocabulary and grammar of what was said.
JSON schema: {"overall": number, "scores": {"content": number, "fluency": number, "vocabulary": number, "grammar": number}, "summary": string, "strengths": [string], "errors": [{"original": string, "correction": string, "explanation": string}], "suggestions": [string], "improved": string}
"improved" is a model answer of about 80-100 words at B1 level on the same prompt, in English.`,
      JSON.stringify({ prompt: p.prompt, guiding_points: p.hints, transcript: tx.value.trim(), duration_seconds: Math.round(elapsed) || null, words_per_minute: r.wpm }));
      if (j && j.overall != null) saveProgress('speaking', 'p' + p.id, { pct: Math.round(clamp(j.overall) * 10), words: r.n });
    };
  }

  function lcsMarks(target, heard) {
    const m = target.length, n = heard.length; const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) dp[i][j] = target[i] === heard[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const hit = new Array(m).fill(false); let i = 0, j = 0;
    while (i < m && j < n) { if (target[i] === heard[j]) { hit[i] = true; i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
    return hit;
  }
  function pageSpeakingRead(app, idx) {
    const S = D.speaking.readAloud; const i = Math.min(Math.max(idx, 0), S.length - 1); const sentence = S[i];
    document.title = 'Nói: Đọc to & phát âm · B1 Skills Lab';
    app.innerHTML = `<div class="sk-speaking">
      ${headHTML('speaking', 'Luyện Nói', 'Nghe mẫu, đọc to câu sau, rồi xem từ nào máy nhận ra (xanh) hoặc chưa rõ (đỏ).')}
      ${speakingTabs('read')}
      <div class="picker">${S.map((_, k) => `<a class="chip ${k === i ? 'active' : ''}" href="#/speaking/read/${k}">Câu ${k + 1}${isDone('speaking', 'r' + k) ? '<span class="tick">✓</span>' : ''}</a>`).join('')}</div>
      <section class="card" style="max-width:760px">
        <div class="read-line" id="line" aria-label="Câu cần đọc">${esc(sentence).split(' ').map((w) => `<span class="w">${w}</span>`).join(' ')}</div>
        <div id="sr-note"></div>
        <div class="rec"><button class="btn btn-line" id="model" type="button">🔊 Nghe mẫu</button>
          <button class="mic" id="mic" type="button" aria-label="Bắt đầu ghi âm"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg></button>
          <span class="muted" id="mic-hint" style="font-size:.9rem">Bấm micro, đọc cả câu, rồi bấm lần nữa để dừng.</span></div>
        <div id="out" aria-live="polite"></div>
        <div class="actions">${i < S.length - 1 ? `<a class="btn btn-dark" href="#/speaking/read/${i + 1}">Câu tiếp theo →</a>` : ''}</div>
      </section></div>`;
    $('#model').onclick = () => {
      if (!('speechSynthesis' in window)) { toast('Trình duyệt không hỗ trợ đọc mẫu.'); return; }
      tts.stop(); const token = tts.token; speakSeq([{ who: 0, text: sentence }], 0.85, token);
    };
    const rec = createRecorder({
      onUpdate: (f) => { $('#out').dataset.heard = f; },
      onState: (s) => {
        $('#mic').classList.toggle('live', s === 'listening');
        if (s === 'listening') { $('#mic-hint').textContent = 'Đang nghe…'; return; }
        if (s === 'denied') { $('#mic-hint').textContent = 'Chưa có quyền micro. Hãy bật quyền rồi thử lại.'; return; }
        const heardRaw = $('#out').dataset.heard || '';
        if (!heardRaw) { $('#mic-hint').textContent = 'Chưa nghe thấy gì. Hãy nói gần micro hơn và thử lại.'; return; }
        const target = words(sentence), heard = words(heardRaw); const hit = lcsMarks(target, heard);
        $$('#line .w').forEach((el, k) => { el.classList.add(hit[k] ? 'hit' : 'miss'); });
        const acc = Math.round((hit.filter(Boolean).length / target.length) * 100);
        const missed = target.filter((_, k) => !hit[k]);
        saveProgress('speaking', 'r' + i, { pct: acc });
        $('#mic-hint').textContent = 'Xong. Bấm micro để thử lại.';
        $('#out').innerHTML = `<div class="result"><span class="big">${acc}%</span><span>${acc >= 90 ? 'Rất rõ ràng!' : acc >= 70 ? 'Khá tốt. Luyện thêm các từ màu đỏ.' : 'Hãy nghe mẫu rồi đọc chậm, rõ từng từ.'}</span></div>
          <p style="margin-top:12px"><span class="muted">Máy nghe được:</span> “${esc(heardRaw)}”</p>
          ${missed.length ? `<p>Từ cần luyện: <b>${esc([...new Set(missed)].join(', '))}</b></p>` : ''}
          <p class="muted" style="font-size:.85rem">Lưu ý: kết quả dựa trên nhận diện giọng nói của trình duyệt nên chỉ mang tính tham khảo.</p>`;
      }
    });
    if (!rec) $('#sr-note').innerHTML = NO_SR.replace(/ Em vẫn có thể.*?nhận xét\./, '');
    $('#mic').onclick = () => {
      if (!rec) { toast('Trình duyệt chưa hỗ trợ nhận diện giọng nói.'); return; }
      if (activeRec) { activeRec.stop(); activeRec = null; return; }
      $('#out').dataset.heard = ''; $('#out').innerHTML = ''; $$('#line .w').forEach((el) => el.classList.remove('hit', 'miss'));
      tts.stop(); activeRec = rec; rec.start('');
    };
  }

  /* ---------- Điều hướng ---------- */
  function route() {
    tts.stop(); stopActiveRecorder();
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const [p, a, b] = parts; const app = $('#app');
    $$('#nav a').forEach((x) => x.classList.toggle('active', x.dataset.nav === p));
    if (p === 'listening') pageListening(app, +a || 1);
    else if (p === 'reading') pageReading(app, +a || 1);
    else if (p === 'writing') pageWriting(app, +a || 1);
    else if (p === 'speaking') { if (a === 'read') pageSpeakingRead(app, +b || 0); else pageSpeakingTopic(app, +a || 1); }
    else pageHome(app);
    window.scrollTo({ top: 0 });
  }
  window.addEventListener('hashchange', route);
  $('#open-settings').addEventListener('click', openSettings);
  refreshAiDot();
  route();
})();
