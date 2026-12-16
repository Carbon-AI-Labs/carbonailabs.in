import { CONFIG } from './config.js';
import { PLANS, LESSONS } from './content.js';

const app = document.getElementById('app');
let configured = !CONFIG.supabaseUrl.startsWith('SUPABASE') && !CONFIG.supabaseKey.startsWith('SUPABASE');
let sb = null, user = null;
let progress = {};           // task_id -> 'done' | 'started'

// ---------- data layer: Supabase when signed in, browser storage as a guest ----------
async function initSupabase() {
  if (!configured) return;
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  sb = createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);
  const { data } = await sb.auth.getSession();
  user = data.session?.user ?? null;
  sb.auth.onAuthStateChange((_e, session) => { user = session?.user ?? null; loadProgress().then(route); });
}

async function loadProgress() {
  if (user) {
    const { data, error } = await sb.from('learn_progress').select('task_id,status');
    progress = {};
    if (!error) data.forEach(r => progress[r.task_id] = r.status);
  } else {
    progress = JSON.parse(localStorage.getItem('learn-guest') || '{}');
  }
  renderWho();
}

async function completeClientTask(task) {
  if (user) {
    const { error } = await sb.rpc('learn_complete', { p_task: task });
    if (error) throw error;
  } else {
    const g = JSON.parse(localStorage.getItem('learn-guest') || '{}');
    g[task] = 'done'; localStorage.setItem('learn-guest', JSON.stringify(g));
  }
  progress[task] = 'done';
}

async function submitServerTask(task, answer) {
  const { data, error } = await sb.rpc('learn_submit', { p_task: task, p_answer: answer });
  if (error) throw error;
  if (data.correct) progress[task] = 'done';
  return data;
}

// Optional AI feedback (switched on after the Claude Team upgrade). The API key never reaches the browser.
async function aiFeedback(task, text) {
  const { data, error } = await sb.functions.invoke('learn-feedback', { body: { task, text } });
  if (error) throw error;
  return data;
}

// ---------- helpers ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tasksOf = id => { const p = LESSONS[id].practice; return p.questions ? p.questions.map(q => q.task) : [p.task]; };
const lessonDone = id => tasksOf(id).every(t => progress[t] === 'done');
const planPct = plan => { const ls = plan.lessons || []; return ls.length ? Math.round(100 * ls.filter(lessonDone).length / ls.length) : 0; };

function renderWho() {
  const el = document.getElementById('who');
  if (!configured) { el.innerHTML = '<span class="state">Guest mode · database not connected</span>'; return; }
  el.innerHTML = user
    ? `<span class="ai-note">${esc(user.email)}</span> <button class="btn" id="out">Sign out</button>`
    : `<a class="btn primary" href="#/signin">Sign in</a>`;
  document.getElementById('out')?.addEventListener('click', () => sb.auth.signOut());
}

// ---------- pages ----------
function home() {
  app.innerHTML = `
  <section class="hero">
    <h1>Evolve by <em>doing.</em></h1>
    <p>Lost your job, or worried you might? Learn the AI skills employers now want by practising them on real business work: write the file, connect the tool, answer the client’s question from real data, then deploy it to your portfolio.</p>
    <a class="btn primary" href="#/plan/basic">Start the Basic plan free</a>
  </section>
  <div class="steps">
    <div class="step"><span class="n">01</span><b>Learn</b>A short, plain-English explanation.</div>
    <div class="step"><span class="n">02</span><b>Practise</b>Do it in the panel or in your own Claude.</div>
    <div class="step"><span class="n">03</span><b>Get checked</b>Instant check against the right answer.</div>
    <div class="step"><span class="n">04</span><b>Deploy</b>Real work for a pretend client, live on your portfolio.</div>
  </div>
  <h2 class="sec">Plans</h2>
  <div class="plans">${PLANS.map(p => `
    <div class="plan ${p.open ? '' : 'locked'}">
      <span class="tag">${esc(p.tag)}</span>
      <h3>${esc(p.name)}</h3>
      <span class="price">${esc(p.price)}</span>
      <p>${esc(p.blurb)}</p>
      ${p.open ? `<div class="bar"><i style="width:${planPct(p)}%"></i></div>
        <a class="btn" href="#/plan/${p.id}">${planPct(p) ? 'Continue' : 'Open plan'}</a>` : ''}
    </div>`).join('')}
  </div>`;
}

function planPage(id) {
  const p = PLANS.find(x => x.id === id);
  if (!p || !p.open) return home();
  app.innerHTML = `
  <div class="crumb"><a href="#/">Plans</a> / ${esc(p.name)}</div>
  <h1 style="margin:0 0 4px">${esc(p.name)}</h1>
  <div class="ai-note">${esc(p.tag)} · ${esc(p.price)}</div>
  <div class="lesson-list">
    ${p.lessons.map(lid => { const l = LESSONS[lid]; return `
      <a class="lesson-row" href="#/lesson/${lid}">
        <span class="num">${l.mission ? 'M' : ''}${l.number}</span>
        <span class="t">${esc(l.title)}</span>
        <span class="m">${l.minutes} min</span>
        <span class="state ${lessonDone(lid) ? 'done' : ''}">${lessonDone(lid) ? 'Done' : 'Start'}</span>
      </a>`; }).join('')}
    ${p.upcoming.map(t => `<div class="lesson-row soon"><span class="num">·</span><span class="t">${esc(t)}</span><span class="state">In the full version</span></div>`).join('')}
  </div>`;
}

function lessonPage(id) {
  const l = LESSONS[id];
  if (!l) return home();
  const plan = PLANS.find(p => p.id === l.plan);
  app.innerHTML = `
  <div class="crumb"><a href="#/">Plans</a> / <a href="#/plan/${plan.id}">${esc(plan.name)}</a></div>
  <div class="lesson">
    <div>
      <h1>${esc(l.title)}</h1>
      <div class="meta">${l.mission ? 'Mission' : 'Lesson ' + l.number} · about ${l.minutes} minutes</div>
      <div class="explain">${l.explain}</div>
    </div>
    <aside class="practice" id="practice"></aside>
  </div>`;
  const box = document.getElementById('practice');
  ({ sort: practiceSort, markdown: practiceEditor, skill: practiceEditor, questions: practiceQuestions })[l.practice.type](box, l.practice);
}

// ---------- practice: sorting ----------
function practiceSort(box, pr) {
  box.innerHTML = `
    <div class="practice-h">● Practise</div>
    <p class="prompt">${pr.prompt}</p>
    ${pr.items.map(([text], i) => `
      <div class="sort-row"><span>${esc(text)}</span>
        <select data-i="${i}" aria-label="Category for: ${esc(text)}"><option value="">Choose…</option>${pr.options.map(o => `<option>${esc(o)}</option>`).join('')}</select>
        <span class="mk" id="mk${i}"></span></div>`).join('')}
    <div class="actions"><button class="btn primary" id="check">Check my answers</button></div>
    <div id="res" role="status" aria-live="polite"></div>`;
  box.querySelector('#check').onclick = async () => {
    let right = 0;
    box.querySelectorAll('select').forEach(s => {
      const ok = s.value === pr.items[s.dataset.i][1];
      right += ok;
      box.querySelector('#mk' + s.dataset.i).innerHTML = s.value ? (ok ? '<span class="mark-ok" role="img" aria-label="correct">✓</span>' : '<span class="mark-bad" role="img" aria-label="wrong">✗</span>') : '';
    });
    const res = box.querySelector('#res');
    if (right === pr.items.length) {
      await saveDone(pr.task, res, `All ${right} right. You can now tell what kind of AI you're looking at.`);
    } else {
      res.innerHTML = `<div class="result bad">✗ ${right} of ${pr.items.length} right. Use the quick test on the left and try the ✗ ones again.</div>`;
    }
  };
}

// ---------- practice: file editor (.md and SKILL.md) ----------
function checkMarkdown(t) {
  const bullets = (t.match(/^\s*[-*] \S/gm) || []).length;
  return [
    ['One # heading at the top level', /^# \S/m.test(t)],
    ['At least one ## sub-heading', /^## \S/m.test(t)],
    [`At least 3 bullet points (you have ${bullets})`, bullets >= 3],
  ];
}
function checkSkill(t) {
  t = t.replace(/\r\n/g, '\n');
  const fm = t.match(/^---\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  const head = fm ? fm[1] : '', body = fm ? fm[2] : '';
  const name = (head.match(/^name:[ \t]*(.*)$/m) || [])[1]?.trim() || '';
  const desc = (head.match(/^description:[ \t]*(.*)$/m) || [])[1]?.trim() || '';
  const lines = body.split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));
  return [
    ['Starts with a --- block and closes it with ---', !!fm],
    ['Has a name in lowercase-with-hyphens (e.g. weekly-sales-report)', /^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) && name.length <= 64],
    ['Has a description of at least 20 characters', desc.length >= 20],
    ['The description says when to use it (“use when…”, “when asked…”)', /\b(use|when|whenever|if)\b/i.test(desc)],
    [`At least 3 lines of instructions below the block (you have ${lines.length})`, lines.length >= 3],
  ];
}
function practiceEditor(box, pr) {
  const key = 'draft-' + pr.task;
  box.innerHTML = `
    <div class="practice-h">● Practise</div>
    <p class="prompt">${pr.prompt}</p>
    <div class="editor-wrap"><div class="editor-tab">${esc(pr.filename)}</div>
      <textarea class="editor" spellcheck="false" aria-label="${esc(pr.filename)} editor">${esc(localStorage.getItem(key) ?? pr.starter)}</textarea></div>
    <ul class="checks" id="checks" aria-label="File checks"></ul>
    <div class="actions">
      <button class="btn primary" id="check">Check my file</button>
      <button class="btn" id="dl">Download ${esc(pr.filename)}</button>
      ${CONFIG.aiFeedback && user ? '<button class="btn" id="ai">Get AI feedback</button>' : ''}
    </div>
    ${CONFIG.aiFeedback ? '' : '<p class="ai-note">AI feedback on your writing is coming soon. For now the checker looks at structure.</p>'}
    <div id="res" role="status" aria-live="polite"></div><div id="aibox"></div>
    ${pr.tryIt ? `<div class="practice-h" style="margin-top:18px">● Then try it in your own Claude</div><ol class="tryit">${pr.tryIt.map(s => `<li>${s}</li>`).join('')}</ol>` : ''}`;
  const ta = box.querySelector('textarea');
  const checker = pr.type === 'skill' ? checkSkill : checkMarkdown;
  const show = () => {
    const r = checker(ta.value);
    box.querySelector('#checks').innerHTML = r.map(([t, ok]) => `<li class="${ok ? 'mark-ok' : 'mark-bad'}"><span aria-hidden="true">${ok ? '✓' : '○'}</span> <span class="sr">${ok ? 'Done:' : 'Not yet:'}</span> ${esc(t)}</li>`).join('');
    return r.every(x => x[1]);
  };
  ta.addEventListener('input', () => { localStorage.setItem(key, ta.value); show(); });
  ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); } });
  show();
  box.querySelector('#check').onclick = async () => {
    const res = box.querySelector('#res');
    if (show()) await saveDone(pr.task, res, pr.type === 'skill' ? 'Your skill is well-formed. Download it and try it in Claude below.' : 'That is a proper Markdown file. Claude will read it cleanly.');
    else res.innerHTML = '<div class="result bad">✗ Almost. Fix the items marked ○ (not done yet) above.</div>';
  };
  box.querySelector('#dl').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ta.value], { type: 'text/markdown' }));
    a.download = pr.filename; a.click(); URL.revokeObjectURL(a.href);
  };
  box.querySelector('#ai')?.addEventListener('click', async () => {
    const out = box.querySelector('#aibox');
    out.innerHTML = '<div class="ai-box">Reading your file…</div>';
    try { const d = await aiFeedback(pr.task, ta.value); out.innerHTML = `<div class="ai-box">${esc(d.feedback)}</div>`; }
    catch (e) { out.innerHTML = `<div class="ai-box">AI feedback is paused right now (${esc(e.message || 'limit reached')}). The structure checker still works.</div>`; }
  });
}

// ---------- practice: mission questions (secret answers, checked by the database) ----------
function practiceQuestions(box, pr) {
  const locked = !user;
  box.innerHTML = `
    <div class="practice-h">● Your answers</div>
    <p class="prompt">${pr.prompt}</p>
    ${locked ? `<div class="result info">${configured ? '<a href="#/signin">Sign in</a> to submit answers. Mission answers are checked on our server, so nobody can peek at them.' : 'Connect the database (see README) to submit mission answers.'}</div>` : ''}
    ${pr.questions.map((q, i) => `
      <div class="q">
        <div class="qq">${i + 1}. ${q.q} ${progress[q.task] === 'done' ? '<span class="state done">Correct</span>' : ''}</div>
        <div class="hint">${q.hint}</div>
        <div class="row"><input data-task="${q.task}" placeholder="${esc(q.placeholder)}" ${locked ? 'disabled' : ''} aria-label="Answer ${i + 1}">
          <button class="btn primary" data-task="${q.task}" ${locked ? 'disabled' : ''}>Check</button></div>
        <div class="fb" id="fb-${q.task}" role="status" aria-live="polite"></div>
      </div>`).join('')}
    <p class="ai-note" style="margin-top:14px">${pr.next}</p>`;
  box.querySelectorAll('button[data-task]').forEach(b => b.onclick = async () => {
    const task = b.dataset.task, input = box.querySelector(`input[data-task="${task}"]`), fb = box.querySelector('#fb-' + task);
    if (!input.value.trim()) return;
    b.disabled = true;
    try {
      const r = await submitServerTask(task, input.value.trim());
      fb.innerHTML = r.correct
        ? '<span class="mark-ok">✓ Correct. That matches the data.</span>'
        : `<span class="mark-bad">✗ Not quite (attempt ${r.attempts}). Re-read the hint: is Claude using the same definition?</span>`;
      if (r.correct) b.closest('.q').querySelector('.qq').insertAdjacentHTML('beforeend', ' <span class="state done">Correct</span>');
    } catch (e) { fb.innerHTML = `<span class="mark-bad">Couldn't check: ${esc(e.message)}</span>`; }
    b.disabled = false;
  });
}

async function saveDone(task, res, msg) {
  try {
    await completeClientTask(task);
    res.innerHTML = `<div class="result ok">✓ ${esc(msg)}</div>${user || !configured ? '' : '<div class="result info">Signed out: progress is saved in this browser only. <a href="#/signin">Sign in</a> to keep it.</div>'}`;
  } catch (e) { res.innerHTML = `<div class="result bad">Couldn't save progress: ${esc(e.message)}</div>`; }
}

// ---------- sign in ----------
function signinPage() {
  if (!configured) return home();
  if (user) { location.hash = '#/'; return; }
  app.innerHTML = `
  <form class="auth" id="f">
    <h1>Sign in</h1>
    <p>New here? Enter an email and password and we'll create your account.</p>
    <label for="em">Email</label><input id="em" type="email" required autocomplete="email">
    <label for="pw">Password</label><input id="pw" type="password" required minlength="8" autocomplete="current-password">
    <div class="actions"><button class="btn primary" type="submit">Continue</button></div>
    <div id="res" role="status" aria-live="polite"></div>
  </form>`;
  document.getElementById('f').onsubmit = async e => {
    e.preventDefault();
    const email = document.getElementById('em').value.trim(), password = document.getElementById('pw').value, res = document.getElementById('res');
    let { error } = await sb.auth.signInWithPassword({ email, password });
    if (error && /invalid/i.test(error.message)) {
      const r = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
      error = r.error;
      if (!error && !r.data.session) { res.innerHTML = '<div class="result info">Check your email to confirm your account, then sign in.</div>'; return; }
    }
    if (error) res.innerHTML = `<div class="result bad">${esc(error.message)}</div>`;
    else location.hash = '#/';
  };
}

// ---------- router ----------
function route() {
  const [, page, id] = (location.hash || '#/').split('/');
  window.scrollTo(0, 0);
  // Quieter hex background where people read longer text
  document.body.dataset.hexStrength = page === 'lesson' ? '0.6' : '1';
  if (page === 'plan') planPage(id);
  else if (page === 'lesson') lessonPage(id);
  else if (page === 'signin') signinPage();
  else home();
  app.focus({ preventScroll: true });
}
window.addEventListener('hashchange', route);

(async () => {
  try { await initSupabase(); } catch (e) { console.error('Supabase not reachable, running as guest', e); sb = null; configured = false; }
  if (!sb) { user = null; }
  await loadProgress();
  route();
})();
