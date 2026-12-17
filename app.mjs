import { SCALE, blankState, normaliseState, summary, demoState, QUICK_QUESTIONS, QUICK_VALUES, quickSummary, timingLabel, resultModel, reportPayload } from './model.mjs';
import { BOOKING_LINK, SITE_URL } from './site.mjs';
import { RETAINER, renderRetainer } from './offer.mjs';

const root = document.querySelector('#app');
const modal = document.querySelector('#modal');
let data;
try {
  const response = await fetch('./data.json');
  if (!response.ok) throw Error();
  data = await response.json();
} catch {
  root.innerHTML = '<main id="main"><h1>This page didn’t load.</h1><p>Reload it to try again. Nothing has been sent anywhere.</p></main>';
  throw new Error('Assessment data did not load');
}

const personalKey = 'gtm-readiness-v2';
let demo = new URLSearchParams(location.search).get('demo') === '1';
let storageOK = true;
let personal;
try {
  const raw = localStorage.getItem(personalKey);
  personal = raw ? normaliseState(JSON.parse(raw), data) : blankState();
} catch {
  personal = blankState();
  storageOK = false;
}
let state = demo ? demoState(data) : personal;
let saveTimer;
let toastTimer;
let booted = false;

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const nav = [
  ['overview', '#overview', 'Overview'],
  ['check', '#check/0', 'Check'],
  ['result', '#result', 'Result'],
  ['plan', '#plan', 'Plan'],
  ['retainer', '#retainer', RETAINER.navLabel]
];
const defaultSocial = {
  title: document.querySelector('meta[property="og:title"]')?.content || '',
  description: document.querySelector('meta[property="og:description"]')?.content || '',
  twitterTitle: document.querySelector('meta[name="twitter:title"]')?.content || '',
  twitterDescription: document.querySelector('meta[name="twitter:description"]')?.content || ''
};

function today() {
  return new Intl.DateTimeFormat('en-AU', { dateStyle: 'long', timeZone: 'Australia/Melbourne' }).format(new Date());
}
function fileBase() {
  const day = new Date().toISOString().slice(0, 10);
  const name = (demo ? 'wattwise-example' : state.startupName || 'report').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `gtm-readiness-${name || 'report'}-${day}`;
}
function startHash() {
  const next = QUICK_QUESTIONS.findIndex(question => !QUICK_VALUES.includes(state.quickAnswers[question.id]));
  return `#check/${next < 0 ? 0 : next}`;
}
function hashFor(current = state) {
  if (current.view === 'check') return `#check/${current.quickIndex}`;
  if (current.view === 'scorecard') return `#scorecard/${current.category}`;
  if (current.view === 'plan' && current.planHome === false) return `#plan/${current.element}`;
  return `#${current.view || 'overview'}`;
}
function pageTitle() {
  if (state.view === 'check') return `${QUICK_QUESTIONS[state.quickIndex].question} · GTM Readiness`;
  if (state.view === 'scorecard') return `${data.categories[state.category].title} · 150-point scorecard · GTM Readiness`;
  if (state.view === 'plan' && state.planHome === false) return `${data.elements[state.element].title} · GTM Readiness`;
  const titles = { overview: 'Get your GTM score and next customer test', result: 'Your GTM score', scorecard: '150-point scorecard', plan: '90-day GTM plan', retainer: RETAINER.pageTitle };
  return `${titles[state.view] || 'GTM Readiness'} · GTM Readiness`;
}
function persist() {
  if (demo) return;
  personal = state;
  try {
    localStorage.setItem(personalKey, JSON.stringify(state));
    storageOK = true;
  } catch {
    storageOK = false;
  }
  const status = document.querySelector('#save-status');
  if (status) status.textContent = storageOK ? 'Saved in this browser.' : 'Not saved in this browser. Download a backup before you leave.';
}
function toast(message) {
  const node = document.querySelector('#toast');
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 4200);
}
function applyHash() {
  const [head, tail] = decodeURIComponent(location.hash.replace(/^#/, '')).split('/');
  const index = Number(tail);
  const views = { overview: 'overview', check: 'check', result: 'result', scorecard: 'scorecard', plan: 'plan', retainer: 'retainer' };
  state.view = views[head] || 'overview';
  if (state.view === 'check') {
    state.assessmentMode = 'quick';
    state.planSource = 'quick';
    if (Number.isInteger(index)) state.quickIndex = Math.min(5, Math.max(0, index));
  }
  if (state.view === 'scorecard') {
    state.assessmentMode = 'full';
    if (Number.isInteger(index)) state.category = Math.min(5, Math.max(0, index));
  }
  if (state.view === 'plan') {
    if (Number.isInteger(index)) {
      state.element = Math.min(19, Math.max(0, index));
      state.planHome = false;
    } else state.planHome = true;
  }
}
function render(options = {}) {
  const y = options.keepScroll ? window.scrollY : 0;
  document.body.dataset.view = state.view;
  root.innerHTML = shell();
  syncHead();
  window.scrollTo(0, options.keepScroll ? y : 0);
  if (options.focus) document.querySelector(options.focus)?.focus({ preventScroll: true });
  else if (booted && !options.keepScroll) document.querySelector('#page-title')?.focus({ preventScroll: true });
  booted = true;
  animateScore();
}
function syncHead() {
  document.title = pageTitle();
  const set = (selector, content) => {
    const node = document.querySelector(selector);
    if (node) node.content = content;
  };
  if (state.view === 'retainer') {
    set('meta[property="og:title"]', RETAINER.socialTitle);
    set('meta[property="og:description"]', RETAINER.socialDescription);
    set('meta[name="twitter:title"]', RETAINER.socialTitle);
    set('meta[name="twitter:description"]', RETAINER.socialDescription);
    return;
  }
  set('meta[property="og:title"]', defaultSocial.title);
  set('meta[property="og:description"]', defaultSocial.description);
  set('meta[name="twitter:title"]', defaultSocial.twitterTitle);
  set('meta[name="twitter:description"]', defaultSocial.twitterDescription);
}
function bookingLink() {
  return `<a class="btn primary" href="${escape(RETAINER.scoreCall.href)}">${escape(RETAINER.scoreCall.label)}</a>`;
}
function retainerLink() {
  return `<a class="offer-secondary" href="#retainer">${escape(RETAINER.secondaryLabel)}</a>`;
}
function go(hash) {
  if (location.hash === hash) {
    applyHash();
    persist();
    render({ moveFocus: true });
  } else location.hash = hash;
}
function ventureField(id = 'venture-name') {
  return `<label class="field" for="${id}">Name or company, for the report<input id="${id}" data-venture maxlength="100" autocomplete="organization" placeholder="Optional" value="${escape(state.startupName)}"></label>`;
}
function navLinks(className) {
  return `<nav class="${className}" aria-label="Sections">${nav.map(([id, href, label]) => {
    const target = id === 'check' ? startHash() : href;
    const current = state.view === id;
    return `<a href="${target}" ${current ? 'aria-current="page"' : ''}>${label}</a>`;
  }).join('')}</nav>`;
}
function banner() {
  if (!demo) return '';
  return `<p class="banner"><strong>Fictional example.</strong> WattWise is not a real company. These answers were made up. <button type="button" data-action="leave-demo">Back to my workspace</button></p>`;
}
function shell() {
  const focus = state.view === 'check';
  const header = focus
    ? `<header class="bar"><a class="brand" href="#overview">GTM Readiness</a><a class="exit" href="#overview">Save and exit</a></header>`
    : `<header class="bar"><a class="brand" href="#overview">GTM Readiness</a>${navLinks('nav-desktop')}</header>`;
  const page = { overview: overview, check: check, result: result, scorecard: scorecard, plan: plan, retainer: renderRetainer }[state.view] || overview;
  return `${header}<main id="main">${banner()}${page()}${footer()}</main>${focus ? '' : navLinks('nav-mobile')}`;
}
function footer() {
  return `<footer class="footer"><p>Informed by Galactic Horizon's GTM Strategy masterclass.</p><p id="save-status">${demo ? 'Sample answers stay separate from your workspace.' : storageOK ? 'Saved in this browser.' : 'Not saved in this browser. Download a backup before you leave.'}</p><p class="footer-actions"><a href="#retainer">${escape(RETAINER.navLabel)}</a><button type="button" data-action="framework">How the score works</button><button type="button" data-action="settings">Workspace</button></p></footer>`;
}
function overview() {
  const quick = quickSummary(state);
  const result = resultModel(state, data);
  const ready = result.ready;
  const title = ready ? 'Your score is ready.' : 'Get your go-to-market score and the one test to run this week.';
  const dek = ready
    ? `${result.score} out of ${result.max}. ${escape(result.band.label)}. Open the result for the thinnest areas and the experiment.`
    : 'Six questions about what customers have done. You get a score, a band, and one experiment. About three minutes. Your answers stay in this browser.';
  const start = ready ? `<a class="btn primary" href="#result">See your score</a>` : `<a class="btn primary" href="${startHash()}">${quick.answered ? 'Continue the check' : 'Start the check'}</a>`;
  const leave = demo ? '<button type="button" class="btn quiet" data-action="leave-demo">Back to my workspace</button>' : '';
  return `<div class="overview"><div class="pitch"><h1 id="page-title" tabindex="-1">${title}</h1><p class="dek">${dek}</p><div class="actions">${start}${leave}</div><p class="fine">${quick.answered ? `${quick.answered} of 6 answered.` : 'No account. Nothing is uploaded.'}</p>${ventureField()}</div><aside class="what"><h2>What you leave with</h2><ol><li>A score and a band.</li><li>The areas where the evidence is thinnest.</li><li>One experiment, and what counts as success.</li><li>A PDF you can send to a mentor.</li></ol><p><a href="#scorecard/0">Open the 150-point scorecard</a> when you want a launch-readiness band. It is separate, and it can wait.</p></aside></div><section class="areas"><h2>The six questions</h2><ol>${QUICK_QUESTIONS.map(question => `<li><strong>${escape(question.area)}</strong> ${escape(question.question)}</li>`).join('')}</ol></section>`;
}
function check() {
  const question = QUICK_QUESTIONS[state.quickIndex];
  const selected = state.quickAnswers[question.id];
  const quick = quickSummary(state);
  const choices = question.options.map(([title, body], index) => choice(question.id, QUICK_VALUES[index], title, body, selected))
    .concat(choice(question.id, 'unsure', 'I’m not sure', 'That is a useful answer. The next step can be a way to find out.', selected));
  return `<div class="check"><p class="progress-label"><span>Question ${state.quickIndex + 1} of 6</span><span>${escape(question.area)}</span></p><div class="track" role="progressbar" aria-label="Check progress" aria-valuemin="0" aria-valuemax="6" aria-valuenow="${quick.answered}"><span style="width:${quick.answered / 6 * 100}%"></span></div><form id="quick-form"><fieldset><legend><h1 id="page-title" tabindex="-1">${escape(question.question)}</h1></legend><p id="hint" class="dek">${escape(question.hint)}</p><div class="choices">${choices.join('')}</div></fieldset><div class="controls"><button type="button" class="btn quiet" data-action="back" ${state.quickIndex === 0 ? 'disabled' : ''}>Back</button><button type="submit" class="btn primary" id="continue" ${QUICK_VALUES.includes(selected) ? '' : 'disabled'}>${state.quickIndex === 5 ? 'See my score' : 'Continue'}</button></div></form><p class="fine">Choose what customers have actually done. Your answer is saved when you select it.</p></div>`;
}
function choice(id, value, title, body, selected) {
  return `<label class="choice"><input type="radio" name="quick-${id}" data-quick="${id}" value="${value}" ${selected === value ? 'checked' : ''}><span><strong>${escape(title)}</strong><small>${escape(body)}</small></span></label>`;
}
function result() {
  const model = resultModel(state, data);
  if (!model.ready) {
    return `<div class="narrow"><h1 id="page-title" tabindex="-1">Your score appears here.</h1><p class="dek">Answer the six questions. You will get a score, a band, the thinnest areas, and one experiment.</p><a class="btn primary" href="${startHash()}">Start the check</a></div>`;
  }
  const experiment = experimentView(model.experiment);
  const logged = experiment && state.log.some(item => item.title === experiment.title);
  const bandNote = model.useFull && model.evidence.complete
    ? `The six questions also read ${model.evidence.total} out of 30, ${escape(model.evidence.band.label)}. That figure is not the launch-readiness band.`
    : model.useFull ? '' : 'This band reads the six questions only. It is not the 150-point launch-readiness band.';
  return `<div class="result-layout"><header class="hero reveal"><p class="kicker">${model.useFull ? '150-point scorecard' : 'Six-question evidence score'}</p><p class="scoreline"><span class="count" data-count="${model.score}" aria-hidden="true">${model.score}</span></p><p class="sr-only">${model.score} out of ${model.max}. ${escape(model.band.label)}.</p><p class="outof">out of ${model.max}</p><h1 id="page-title" tabindex="-1">${escape(model.band.label)}</h1></header><aside class="call"><h2>Talk it through</h2><p>Bring this score to a free 20-minute call. Look at the thinnest area and the experiment with someone who does this work.</p><div class="actions">${bookingLink()}${retainerLink()}</div></aside><div class="detail"><p class="dek">${escape(model.band.description)}</p><p class="fine">${bandNote}</p>${weakestBlock(model)}${experimentBlock(experiment, logged, model)}<section><h2>Also in the report</h2><p>The PDF includes this score, the four moves, and the 90-day plan.</p><p><a href="#plan">Open the 90-day plan</a>${model.useFull ? '' : ' · <a href="#scorecard/0">Rate the 150-point scorecard</a>'}</p></section>${downloadBlock(model)}</div></div>`;
}
function weakestBlock(model) {
  if (!model.weakest.length) return `<section><h2>Where the evidence is thinnest</h2><p>Nothing in the completed answers sat below the strongest description. This is a self-assessment, not a prediction.</p></section>`;
  return `<section><h2>Where the evidence is thinnest</h2><ol class="ranked">${model.weakest.map(area => `<li><strong>${escape(area.name)}</strong><span>${escape(area.note)}</span></li>`).join('')}</ol></section>`;
}
function experimentBlock(experiment, logged, model) {
  if (!experiment) return `<section><h2>Your next experiment</h2><p>No single gap stood out from these answers.</p></section>`;
  const index = data.elements.findIndex(element => element.id === experiment.elementId);
  const when = state.tasks[experiment.id]?.date || '';
  const both = model.full.complete && model.evidence.complete;
  const source = model.plan.source === 'full' ? 'Chosen from the lowest scores on the full scorecard.' : 'Chosen from the six questions.';
  const swap = both ? `<button type="button" class="btn quiet" data-action="swap-plan">${model.plan.source === 'full' ? 'Use the six questions instead' : 'Use the full scorecard instead'}</button>` : '';
  return `<section class="experiment"><h2>Your next experiment</h2><h3>${escape(experiment.title)}</h3><p class="why">${escape(experiment.why)}</p><p>${escape(experiment.detail)}</p><p class="success"><strong>What counts as success</strong> ${escape(experiment.success)}</p><p class="fine">${escape(experiment.timing)}. ${escape(source)}</p><label class="field" for="experiment-date">When will you do this?<input id="experiment-date" type="date" data-date="${escape(experiment.id)}" value="${escape(when)}"></label><div class="actions">${logged ? '<a class="btn quiet" href="#plan">In your experiment log</a>' : '<button type="button" class="btn quiet" data-action="add-log">Add to experiment log</button>'}${index >= 0 ? `<a class="btn quiet" href="#plan/${index}">Work on this in the plan</a>` : ''}${swap}</div></section>`;
}
function downloadBlock(model) {
  const enabled = canExport(model);
  return `<section class="downloads"><h2>Download the report</h2>${ventureField('venture-report')}<div class="actions"><button type="button" class="btn primary" data-action="pdf" ${enabled ? '' : 'disabled'}>Download PDF</button><button type="button" class="btn quiet" data-action="md" ${enabled ? '' : 'disabled'}>Markdown</button><button type="button" class="btn quiet" data-action="docx" ${enabled ? '' : 'disabled'}>Word</button><button type="button" class="btn quiet" data-action="copy">Copy link</button></div>${enabled ? '<p class="fine">The PDF is a file, saved to this device. Your answers are not uploaded.</p>' : '<p class="fine">Answer the six questions and the report buttons will switch on.</p>'}</section>`;
}
function canExport(model = resultModel(state, data)) {
  if (model.ready || model.full.rated || state.log.length) return true;
  return data.elements.some(element => element.fields.some(field => state.answers[field.id]?.trim()));
}
function experimentView(experiment) {
  if (!experiment?.action) return null;
  const action = experiment.action;
  return {
    id: experiment.id,
    title: action[0],
    detail: action[1],
    success: action[2],
    elementId: action[3],
    timing: timingLabel(action[5]),
    why: experiment.reason || `${experiment.category}. ${experiment.name}. ${experiment.score} of 5.`
  };
}
function scorecard() {
  const scored = summary(state, data);
  const category = scored.categories[state.category];
  const payoff = scored.complete
    ? `<p class="payoff"><strong>${scored.total} / 150</strong> · ${escape(scored.band.label)}. <a href="#result">See the result</a></p>`
    : `<p class="dek">Rate what you can show today. A zero is an answer. A blank stays unknown. The launch-readiness band appears when all 30 are rated. These scores stay separate from the six-question check.</p>`;
  return `<div class="narrow scorecard"><p class="kicker">150-point scorecard</p><h1 id="page-title" tabindex="-1">${escape(category.title)}</h1>${payoff}<aside class="offer-nudge"><p>${escape(RETAINER.nudge)}</p><div class="actions">${bookingLink()}${retainerLink()}</div></aside><label class="field" for="category-jump">Category<select id="category-jump">${scored.categories.map((item, index) => `<option value="${index}" ${index === state.category ? 'selected' : ''}>${index + 1}. ${escape(item.title)} · ${item.score}/25</option>`).join('')}</select></label><p class="question">${escape(category.question)}</p><details class="guide"><summary>What the numbers 0 to 5 mean</summary><dl>${SCALE.map(([title, body], index) => `<div><dt>${index} · ${title}</dt><dd>${body}</dd></div>`).join('')}</dl></details><div id="criteria">${category.criteria.map(criterion => `<fieldset class="criterion"><legend>${escape(criterion.name)}</legend><p>${escape(criterion.question)}</p><div class="rating">${SCALE.map(([title], index) => `<label><input type="radio" name="${criterion.id}" value="${index}" ${state.scores[criterion.id] === index ? 'checked' : ''} aria-label="${index} of 5, ${title}"><span aria-hidden="true">${index}</span></label>`).join('')}</div><p class="scale-caption"><span>0 · Not in place</span><span>5 · Proven</span></p><p id="caption-${criterion.id}" class="fine">${state.scores[criterion.id] === undefined ? 'Not rated' : `${state.scores[criterion.id]} · ${escape(SCALE[state.scores[criterion.id]][0])}`}</p><label class="field" for="evidence-${criterion.id}">What supports this score? <span class="fine">Optional</span><textarea id="evidence-${criterion.id}" data-evidence="${criterion.id}" maxlength="10000" placeholder="A customer quote, a test, or a lesson.">${escape(state.evidence[criterion.id])}</textarea></label></fieldset>`).join('')}</div><div class="pager"><p id="assessment-count">${scored.rated} of 30 rated · ${scored.total} / 150${scored.complete ? '' : ' so far'}</p><div class="track" id="assessment-progress" role="progressbar" aria-label="Scorecard progress" aria-valuemin="0" aria-valuemax="30" aria-valuenow="${scored.rated}"><span style="width:${scored.rated / 30 * 100}%"></span></div><div class="controls"><button type="button" class="btn quiet" data-action="previous-category" ${state.category === 0 ? 'disabled' : ''}>Back</button><button type="button" class="btn primary" data-action="next-category">${state.category === 5 ? (scored.complete ? 'See my result' : 'Find missing scores') : 'Next category'}</button></div></div></div>`;
}
function plan() {
  if (state.planHome === false) return workbook();
  const moves = resultModel(state, data).moves;
  const log = state.log.length
    ? `<ul class="log">${state.log.map(item => `<li><strong>${escape(item.title)}</strong><p>${escape(item.success)}</p></li>`).join('')}</ul>`
    : '<p>Add an experiment from your result and it will be listed here.</p>';
  return `<div class="plan"><div class="narrow"><p class="kicker">Plan</p><h1 id="page-title" tabindex="-1">Four moves and 90 days</h1><p class="dek">Write the decisions a mentor can read. Twenty topics are here when you want them. You can fill any of them, in any order.</p><label class="field" for="topic-jump">Jump to a topic<select id="topic-jump"><option value="home" selected>90-day plan</option>${data.stages.map(stage => `<optgroup label="${escape(stage.title)}">${data.elements.filter(element => element.stageId === stage.id).map(element => `<option value="${element.number - 1}">${element.number}. ${escape(element.title)}</option>`).join('')}</optgroup>`).join('')}</select></label></div><section><h2>Experiment log</h2>${log}</section><section><h2>The four moves</h2><ol class="moves">${moves.map(move => {
    const index = data.elements.findIndex(element => element.id === move.id);
    return `<li><a href="#plan/${index}">${escape(move.title)}</a><p>${escape(move.text || move.prompt)}</p></li>`;
  }).join('')}</ol></section><section><h2>90-day plan</h2>${data.phases.map(phase => `<div class="phase"><h3>${escape(phase.days)} · ${escape(phase.name)}</h3><p class="fine">${escape(phase.workstreams.join(' · '))}</p><label class="field" for="${phase.fieldId}">${escape(phase.prompt)}<textarea id="${phase.fieldId}" data-answer="${phase.fieldId}" maxlength="10000" placeholder="${escape(phase.placeholder)}">${escape(state.answers[phase.fieldId])}</textarea></label></div>`).join('')}</section></div>`;
}
function workbook() {
  const element = data.elements[state.element];
  const stage = data.stages.find(item => item.id === element.stageId);
  const fields = element.layout === 'phases'
    ? data.phases.map(phase => `<section class="phase"><h3>${escape(phase.days)} · ${escape(phase.name)}</h3><p class="fine">${escape(phase.workstreams.join(' · '))}</p><label class="field" for="${phase.fieldId}">${escape(phase.prompt)}<textarea id="${phase.fieldId}" data-answer="${phase.fieldId}" maxlength="10000" placeholder="${escape(phase.placeholder)}">${escape(state.answers[phase.fieldId])}</textarea></label></section>`).join('')
    : element.fields.map(field => `<label class="field" for="${field.id}">${escape(field.label)}${field.multiline ? `<textarea id="${field.id}" data-answer="${field.id}" maxlength="10000" placeholder="${escape(field.placeholder)}">${escape(state.answers[field.id])}</textarea>` : `<input id="${field.id}" data-answer="${field.id}" maxlength="10000" placeholder="${escape(field.placeholder)}" value="${escape(state.answers[field.id])}">`}</label>`).join('');
  return `<div class="narrow"><p class="kicker">${escape(stage.title)} · ${element.number} of 20</p><h1 id="page-title" tabindex="-1">${escape(element.title)}</h1><p class="dek">${escape(element.why)}</p><p><a href="#plan">Back to the 90-day plan</a></p>${element.layout === 'problem' ? `<p class="sentence" id="problem-sentence">${problemSentence()}</p>` : ''}${fields}<details class="guide"><summary>Worked example from the GoFetch notes</summary><p>${escape(element.example)}</p></details><div class="pager"><div class="controls"><button type="button" class="btn quiet" data-action="previous-element" ${state.element === 0 ? 'disabled' : ''}>Previous</button><button type="button" class="btn primary" data-action="next-element">${state.element === 19 ? 'Back to the plan' : 'Next topic'}</button></div></div></div>`;
}
function problemSentence() {
  const parts = data.problemFields.map(field => `${escape(field.connector)} <span>${escape(state.answers[field.id]?.trim() || field.placeholder)}</span>`);
  return `${parts.join(' ')}.`;
}
function animateScore() {
  const node = document.querySelector('[data-count]');
  if (!node) return;
  const target = Number(node.dataset.count);
  if (!Number.isFinite(target)) return;
  node.textContent = String(target);
  if (target === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const started = performance.now();
  const tick = now => {
    if (!node.isConnected) return;
    const progress = Math.min(1, (now - started) / 680);
    node.textContent = String(Math.round(target * (1 - (1 - progress) ** 3)));
    if (progress < 1) requestAnimationFrame(tick);
  };
  node.textContent = '0';
  requestAnimationFrame(tick);
}
function showModal(title, body) {
  modal.innerHTML = `<button type="button" class="dialog-close" data-action="close-modal">Close</button><h2 id="modal-title">${title}</h2>${body}`;
  if (!modal.open) modal.showModal();
}
function payload() {
  const report = reportPayload(state, data, today());
  report.fictional = demo;
  return report;
}
function saveFile(bytes, name, type) {
  const blob = new Blob([bytes], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
async function download(kind) {
  if (!canExport()) return;
  try {
    if (kind === 'pdf') {
      toast('Preparing your PDF…');
      const { buildPdf } = await import('./pdf.mjs');
      saveFile(buildPdf(payload()), `${fileBase()}.pdf`, 'application/pdf');
      toast('PDF downloaded.');
    } else if (kind === 'md') {
      const { markdown } = await import('./export.mjs');
      saveFile(new TextEncoder().encode(markdown(payload())), `${fileBase()}.md`, 'text/markdown');
      toast('Markdown downloaded.');
    } else {
      const { docx } = await import('./export.mjs');
      saveFile(docx(payload()), `${fileBase()}.docx`, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      toast('Word file downloaded.');
    }
  } catch {
    toast('The file didn’t download. Try again.');
  }
}
function addLog() {
  const experiment = experimentView(resultModel(state, data).experiment);
  if (!experiment) return;
  if (state.log.some(item => item.title === experiment.title)) {
    toast('Already in your experiment log.');
    go('#plan');
    return;
  }
  state.log = [{ title: experiment.title, area: experiment.why, success: experiment.success, at: new Date().toISOString().slice(0, 10) }, ...state.log].slice(0, 20);
  persist();
  toast('Added to your experiment log.');
  render({ keepScroll: true, focus: '[data-action="add-log"], a[href="#plan"]' });
}
function leaveDemo() {
  if (!demo) return;
  demo = false;
  state = personal;
  const url = new URL(location.href);
  url.searchParams.delete('demo');
  url.hash = '#overview';
  history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  applyHash();
  render();
  toast('Back in your workspace.');
}
function openCategory(index) {
  go(`#scorecard/${Math.min(5, Math.max(0, index))}`);
}

const handlers = {
  back: () => go(`#check/${Math.max(0, state.quickIndex - 1)}`),
  'add-log': addLog,
  'swap-plan': () => {
    if (!summary(state, data).complete || !quickSummary(state).complete) return;
    state.planSource = state.planSource === 'full' ? 'quick' : 'full';
    state.assessmentMode = state.planSource;
    persist();
    render({ keepScroll: true, focus: '[data-action="swap-plan"]' });
  },
  pdf: () => download('pdf'),
  md: () => download('md'),
  docx: () => download('docx'),
  copy: async () => {
    try {
      await navigator.clipboard.writeText(SITE_URL);
      toast('Link copied. Your score stays in this browser. Send the PDF if a mentor should see it.');
    } catch {
      toast(SITE_URL);
    }
  },
  'leave-demo': leaveDemo,
  'close-modal': () => modal.close(),
  framework: () => showModal('How the score works', `<p>The six questions produce an evidence score out of 30. That band describes those answers. It does not write any of the 150-point scores.</p><p>The optional scorecard has six categories and 30 criteria, each rated from 0 to 5. Its band appears only when every criterion is rated.</p><div class="bands">${data.bands.map(band => `<p><strong>${escape(band.label)}</strong> <span>${escape(band.range)}</span></p>`).join('')}</div><p>A zero is an answer. A blank is still unknown. Completing a task does not change a score.</p><p>This is a self-assessment, not a prediction of commercial success.</p><p class="fine">Informed by Galactic Horizon's GTM Strategy masterclass. The 150-point bands and the 20 planning topics follow the GoFetch / Greywoods workbook kept in this project.</p>`),
  settings: () => showModal('Workspace', `<p>${demo ? 'You are in the fictional example. Your own answers are kept separately.' : 'Answers are saved only in this browser. Download a backup before you clear the browser or switch devices.'}</p><div class="stack"><button type="button" class="btn quiet" data-action="backup">Download a backup</button>${demo ? '<button type="button" class="btn quiet" data-action="leave-demo">Back to my workspace</button>' : '<label class="btn quiet file">Restore a backup<input id="import-file" type="file" accept=".json,application/json"></label><button type="button" class="btn danger" data-action="reset">Clear this workspace</button>'}</div>`),
  backup: () => {
    const content = { ...state, kind: demo ? 'sample' : 'personal', exportedAt: new Date().toISOString() };
    saveFile(new TextEncoder().encode(JSON.stringify(content, null, 2)), `gtm-readiness-${demo ? 'sample' : 'backup'}.json`, 'application/json');
    toast('Backup downloaded.');
  },
  reset: () => showModal('Clear this workspace?', `<p>This removes the saved name, six answers, full scores, notes, plan and experiment log in this browser.</p><div class="actions"><button type="button" class="btn quiet" data-action="close-modal">Keep my answers</button><button type="button" class="btn quiet" data-action="backup">Download a backup</button><button type="button" class="btn danger" data-action="confirm-reset">Clear workspace</button></div>`),
  'confirm-reset': () => {
    state = blankState();
    personal = state;
    persist();
    modal.close();
    go('#overview');
    toast('Workspace cleared.');
  },
  'previous-category': () => openCategory(state.category - 1),
  'next-category': () => {
    const scored = summary(state, data);
    if (state.category < 5) openCategory(state.category + 1);
    else if (scored.complete) { state.planSource = 'full'; go('#result'); }
    else {
      const missing = data.categories.findIndex(category => category.criteria.some(criterion => state.scores[criterion.id] === undefined));
      openCategory(Math.max(0, missing));
      toast('Some criteria are still unrated. A blank is unknown, not a zero.');
    }
  },
  'previous-element': () => go(`#plan/${Math.max(0, state.element - 1)}`),
  'next-element': () => { if (state.element === 19) go('#plan'); else go(`#plan/${state.element + 1}`); }
};

document.addEventListener('click', event => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  if (modal.open && !['close-modal', 'backup', 'confirm-reset', 'reset'].includes(el.dataset.action)) modal.close();
  handlers[el.dataset.action]?.();
});
document.addEventListener('submit', event => {
  if (event.target.id !== 'quick-form') return;
  event.preventDefault();
  const question = QUICK_QUESTIONS[state.quickIndex];
  if (!QUICK_VALUES.includes(state.quickAnswers[question.id])) return;
  state.planSource = 'quick';
  persist();
  if (state.quickIndex < 5) go(`#check/${state.quickIndex + 1}`);
  else if (quickSummary(state).complete) go('#result');
  else go(`#check/${QUICK_QUESTIONS.findIndex(item => !QUICK_VALUES.includes(state.quickAnswers[item.id]))}`);
});
document.addEventListener('input', event => {
  const el = event.target;
  if (el.dataset.venture !== undefined) state.startupName = el.value.slice(0, 100);
  else if (el.dataset.evidence) state.evidence[el.dataset.evidence] = el.value;
  else if (el.dataset.answer) {
    state.answers[el.dataset.answer] = el.value;
    const sentence = document.querySelector('#problem-sentence');
    if (sentence) sentence.innerHTML = problemSentence();
  } else if (el.dataset.owner || el.dataset.date) {
    const id = el.dataset.owner || el.dataset.date;
    state.tasks[id] ??= { owner: '', date: '' };
    state.tasks[id][el.dataset.owner ? 'owner' : 'date'] = el.value;
  } else return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persist, 180);
});
document.addEventListener('change', async event => {
  const el = event.target;
  if (el.dataset.date) {
    state.tasks[el.dataset.date] ??= { owner: '', date: '' };
    state.tasks[el.dataset.date].date = el.value;
    persist();
  }
  if (el.dataset.quick && QUICK_VALUES.includes(el.value)) {
    state.quickAnswers[el.dataset.quick] = el.value;
    state.planSource = 'quick';
    persist();
    const button = document.querySelector('#continue');
    if (button) button.disabled = false;
    const answered = quickSummary(state).answered;
    const progress = document.querySelector('[role="progressbar"]');
    if (progress) {
      progress.setAttribute('aria-valuenow', String(answered));
      progress.firstElementChild.style.width = `${answered / 6 * 100}%`;
    }
  } else if (el.id === 'category-jump') openCategory(Number(el.value));
  else if (el.id === 'topic-jump') go(el.value === 'home' ? '#plan' : `#plan/${el.value}`);
  else if (el.type === 'radio' && data.categories.some(category => category.criteria.some(criterion => criterion.id === el.name))) {
    state.scores[el.name] = Number(el.value);
    state.assessmentMode = 'full';
    persist();
    const scored = summary(state, data);
    const caption = document.querySelector(`#caption-${CSS.escape(el.name)}`);
    if (caption) caption.textContent = `${el.value} · ${SCALE[Number(el.value)][0]}`;
    const count = document.querySelector('#assessment-count');
    if (count) count.textContent = `${scored.rated} of 30 rated · ${scored.total} / 150${scored.complete ? '' : ' so far'}`;
    const progress = document.querySelector('#assessment-progress');
    if (progress) {
      progress.setAttribute('aria-valuenow', String(scored.rated));
      progress.firstElementChild.style.width = `${scored.rated / 30 * 100}%`;
    }
    const next = document.querySelector('[data-action="next-category"]');
    if (next && state.category === 5) next.textContent = scored.complete ? 'See my result' : 'Find missing scores';
  } else if (el.id === 'import-file') {
    const file = el.files?.[0];
    if (!file) return;
    try {
      if (file.size > 2_000_000) throw Error('That backup is larger than 2 MB.');
      const raw = JSON.parse(await file.text());
      if (raw.kind === 'sample') throw Error('That file couldn’t be read as a backup. Try another one.');
      const next = normaliseState(raw, data);
      showModal('Restore this backup?', `<p>Restore ${escape(next.startupName || 'an unnamed workspace')}? This replaces the answers saved in this browser.</p><div class="actions"><button type="button" class="btn quiet" data-action="backup">Download the current backup</button><button type="button" class="btn primary" id="confirm-import">Restore backup</button></div>`);
      document.querySelector('#confirm-import').addEventListener('click', () => {
        state = next;
        personal = state;
        persist();
        modal.close();
        go(hashFor(state));
        toast('Backup restored.');
      }, { once: true });
    } catch (error) {
      toast(error instanceof SyntaxError ? 'That file is not a GTM Readiness backup.' : error.message);
    }
  }
});
window.addEventListener('hashchange', () => {
  applyHash();
  persist();
  render();
});
window.addEventListener('pagehide', persist);
if (!location.hash) history.replaceState(null, '', hashFor(state));
applyHash();
render();
