import { SCALE, ACTIONS, blankState, normaliseState, summary, priorities, demoState, QUICK_QUESTIONS, QUICK_VALUES, quickSummary, selectedPlan } from './model.mjs';

const root = document.querySelector('#app');
const modal = document.querySelector('#modal');
let data;
try { const response=await fetch('./data.json'); if (!response.ok) throw Error(); data=await response.json(); }
catch { root.innerHTML='<main><h1>We couldn’t load the assessment.</h1><p>Please reload this page to try again.</p></main>'; throw new Error('Assessment data did not load'); }
const personalKey='gtm-readiness-v2';
let demo=new URLSearchParams(location.search).get('demo')==='1';
let storageOK=true;
let personal;
try { const raw=localStorage.getItem(personalKey); personal=raw?normaliseState(JSON.parse(raw),data):blankState(); }
catch { personal=blankState(); storageOK=false; }
let state=demo?demoState(data):personal;
let saveTimer, toastTimer;
const escape = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 score:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v4H9zM9 12l1 1 2-2M14 12h2M9 17l1 1 2-2M14 17h2"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 book:'<path d="M12 5c-3-2-7-2-10-1v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1Zm0 0v15"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3v.1"/>',
 download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
 chevron:'<path d="m8 10 4 4 4-4"/>',
 leaf:'<path d="M20 3c-9 0-16 2-16 9a7 7 0 0 0 12 5c4-4 4-9 4-14ZM4 21 15 10"/>',
 market:'<path d="M4 20V9m5 11V4m6 16v-8m5 8V7M2 20h20"/>',
 engine:'<path d="M5 18a8 8 0 1 1 14 0M12 12l4-4M4 19h16"/><circle cx="12" cy="12" r="1.5"/>',
 product:'<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 20V12M3 7l9 5 9-5M7 5l9 5"/>',
 money:'<circle cx="12" cy="12" r="9"/><path d="M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-10v12"/>',
 founder:'<circle cx="12" cy="8" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2M4 4l1 1m14-1-1 1M12 1v1"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 file:'<path d="M14 2H5v20h14V7l-5-5Zm0 0v5h5M8 12h8M8 16h8"/>',
 settings:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="currentColor"/><circle cx="16" cy="17" r="3" fill="currentColor"/>'
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.target}</svg>`;
const categoryIcons=['target','market','engine','product','money','founder'];
const navItems=[['overview','Overview','grid'],['score','Readiness check','score'],['actions','Your next move','target'],['workbook','GTM workbook','book']];
const button=(label,attrs='',style='')=>`<button class="btn ${style}" ${attrs}>${label}</button>`;
const scoreName=value=>value>=20?'Strong foundation':value>=15?'Building well':'Needs attention';
function persist(){
  if(demo) return;
  personal=state;
  try {localStorage.setItem(personalKey,JSON.stringify(state));storageOK=true;}
  catch {storageOK=false;}
  const status=document.querySelector('#save-status');
  if(status) status.innerHTML=`${icon(storageOK?'check':'help')}<span>${storageOK?'Saved in this browser':'Not saved · export a backup'}</span>`;
}
function toast(message){const node=document.querySelector('#toast');node.textContent=message;node.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('show'),4200);}
function navigate(view){state.view=view;persist();render();window.scrollTo({top:0,behavior:'instant'});document.querySelector('#page-title')?.focus({preventScroll:true});}
function shell(){
 if(state.view==='score'&&state.assessmentMode==='quick') return quickQuestion();
 const s=summary(state,data), ps=selectedPlan(state,data).actions;
 const nav=navItems.map(([id,label,i])=>`<button data-view="${id}" ${state.view===id?'aria-current="page"':''}>${icon(i)}${label}</button>`).join('');
 return `<aside class="sidebar"><div class="brand">GTM Readiness</div><nav class="nav" aria-label="Main navigation">${nav}</nav><div class="side-bottom"><button data-action="framework">${icon('help')}How the score works</button><button data-action="settings">${icon('settings')}Workspace settings</button></div></aside>
 <div class="shell"><header class="topbar"><button class="workspace" data-action="settings" aria-label="Open workspace settings"><span><strong>${escape(state.startupName||'Your startup')}</strong></span>${icon('chevron')}</button><div class="top-actions"><span class="saved" id="save-status">${icon(demo?'file':storageOK?'check':'help')}<span>${demo?'Sample assessment':storageOK?'Saved in this browser':'Not saved · export a backup'}</span></span>${button(icon('download')+'Export report','data-action="export"')}</div></header>
 ${demo?'<div class="sample-banner"><span><strong>Sample assessment</strong> · Fictional answers.</span><button data-action="leave-demo">Start my assessment</button></div>':''}
 <main id="main">${state.view==='overview'?overview(s,ps):state.view==='score'?scorecard(s):state.view==='actions'?actionPlan(s,ps):workbook()}
 <footer class="footer"><span>${icon('lock')} Your answers stay in this browser. Export a backup to keep a copy.</span><button data-action="framework">Based on the Greywoods GTM framework</button></footer></main></div>
 <nav class="mobile-nav" aria-label="Mobile navigation">${navItems.map(([id,label,i])=>`<button data-view="${id}" ${state.view===id?'aria-current="page"':''}>${icon(i)}<span>${{overview:'Overview',score:'Check',actions:'Next move',workbook:'Workbook'}[id]}</span></button>`).join('')}</nav>`;
}
function heading(title,sub,extra=''){return `<div class="page-heading"><div><h1 id="page-title" tabindex="-1">${title}</h1><p>${sub}</p></div>${extra}</div>`;}
function quickAnswerText(q){
 const answer=state.quickAnswers[q.id];
 return answer==='unsure'?'I’m not sure':QUICK_VALUES.includes(answer)?q.options[QUICK_VALUES.indexOf(answer)][0]:'Not answered';
}
function overview(s){
 if(state.assessmentMode==='full')return fullOverview(s,priorities(state,data));
 const quick=quickSummary(state);
 if(quick.complete)return quickResults(s);
 return `<section class="quick-landing">${heading('Check your go-to-market readiness','Answer six questions to choose your next customer test.')}
 <div class="landing-action">${button(quick.answered?'Continue my check':'Start check','data-action="start-quick"','primary')}<p class="muted small">${quick.answered?`${quick.answered} of 6 answered. Pick up where you left off.`:'Your answers are saved in this browser.'}</p></div>
 <div class="landing-promises"><span>${icon('score')}One question at a time</span><span>${icon('help')}“I’m not sure” is a valid answer</span><span>${icon('lock')}Saved in this browser</span></div>
 <details class="deeper-option"><summary>Full 30-question scorecard</summary><p>The original 30-question assessment is available if you want a detailed score out of 150. Your short check and full scores are kept separately.</p>${button(s.rated?`Open my full scorecard (${s.rated}/30 rated)`:'Open the 30-question scorecard','data-action="start-full"','text')}</details></section>`;
}
function quickQuestion(){
 const q=QUICK_QUESTIONS[state.quickIndex], selected=state.quickAnswers[q.id], quick=quickSummary(state);
 return `<div class="quick-shell"><header class="quick-header"><div class="quick-brand">GTM Readiness</div><button class="btn text" data-action="exit-quick">Save and exit</button></header>${demo?'<div class="quick-sample">Sample workspace · Fictional answers</div>':''}<main id="main" class="quick-main"><div class="quick-progress"><span>${quick.complete?'Review answer':'Question'} ${state.quickIndex+1} of 6</span><span class="muted">${q.area}</span></div><div class="quick-progress-bar" role="progressbar" aria-label="Quick check completion" aria-valuemin="0" aria-valuemax="6" aria-valuenow="${quick.answered}"><span style="width:${quick.answered/6*100}%"></span></div><form id="quick-form"><fieldset class="quick-fieldset" aria-describedby="quick-hint"><legend><h1 id="page-title" tabindex="-1">${q.question}</h1></legend><p id="quick-hint">${q.hint}</p><div class="quick-choices">${q.options.map(([title,body],i)=>`<label class="quick-choice"><input type="radio" name="quick-answer" data-quick="${q.id}" value="${QUICK_VALUES[i]}" ${selected===QUICK_VALUES[i]?'checked':''}><span><strong>${title}</strong><small>${body}</small></span></label>`).join('')}<label class="quick-choice unsure"><input type="radio" name="quick-answer" data-quick="${q.id}" value="unsure" ${selected==='unsure'?'checked':''}><span><strong>I’m not sure</strong></span></label></div></fieldset><div class="quick-controls"><button class="btn text" type="button" data-action="previous-quick" ${state.quickIndex===0?'disabled':''}>Back</button><button class="btn primary" type="submit" id="quick-continue" ${!QUICK_VALUES.includes(selected)?'disabled':''}>${state.quickIndex===5?'See my next move':'Continue'}</button></div></form><div class="quick-reassurance" id="save-status" role="status">${icon(storageOK||demo?'check':'help')}<span>${demo?'Sample answers stay separate from your assessment.':storageOK?'Saved as you go. You can change any answer.':'Browser storage is unavailable. Export a backup before leaving.'}</span></div></main></div>`;
}
function quickResults(full){
 const quick=quickSummary(state), plan=selectedPlan({...state,planSource:'quick'},data), first=plan.actions[0];
 return `${heading(first?'Recommended action':'Review your launch assumptions',first?'Based on your answers to the six-question check.':'You selected the strongest description for each answer.')}
 ${first?`<section class="card first-move"><h2>${first.action[0]}</h2><p class="first-reason">${first.reason}</p><p>${first.action[1]}</p>${button('Plan this move',`data-action-id="${first.id}"`,'primary')}<span class="first-timing">Suggested timing: ${first.action[5]===7?'this week':'within '+first.action[5]+' days'}</span></section>`:`<section class="card first-move"><h2>Complete the full scorecard</h2><p>The full scorecard also covers market size, unit economics and other launch requirements.</p>${button('Explore the full scorecard','data-action="start-full"','primary')}</section>`}
 <div class="section-heading"><h2>Your answers</h2><span class="small muted">${quick.answered} of 6 answered</span></div><div class="signal-list">${QUICK_QUESTIONS.map((q,i)=>`<button class="signal" data-quick-edit="${i}" aria-label="Change answer: ${q.area}"><span class="signal-copy"><strong>${q.area}</strong><small>${escape(quickAnswerText(q))}</small></span><span class="signal-change">Change</span></button>`).join('')}</div>
 ${plan.actions.length>1?`<details class="deeper-option"><summary>${plan.actions.length-1===1?'Another priority':'Other priorities'}</summary><div class="secondary-moves">${plan.actions.slice(1).map(p=>`<article><h3>${p.action[0]}</h3><p>${p.reason}</p>${button('Plan this move',`data-action-id="${p.id}"`,'text')}</article>`).join('')}</div></details>`:''}
 <details class="deeper-option"><summary>Full 30-question scorecard</summary><p>This check highlights what to test next. It doesn’t measure all 30 criteria or give a launch-readiness band.</p>${button(full.rated?`Open my full scorecard (${full.rated}/30 rated)`:'Open the 30-question scorecard','data-action="start-full"','text')}</details>`;
}
function scorecard(s){return fullScorecard(s);}
function fullOverview(s,ps){
 const complete=s.complete;
 const title=complete?'Readiness assessment':'Readiness assessment';
 const next=s.band?data.bands.filter(b=>b.min>s.total).sort((a,b)=>a.min-b.min)[0]:null;
 const weakest=s.categories.toSorted((a,b)=>a.score-b.score)[0];
 return `${heading(title,complete?'Review your scores and the areas with the least evidence.':'Rate the evidence you have for each of the 30 criteria.',button(icon('score')+(complete?'Review my scores':s.rated?'Continue assessment':'Start assessment'),'data-view="score"','primary '+(complete?'':'start-cta')))}
 <div class="overview-top"><section class="card score-card" aria-labelledby="readiness-heading"><div class="card-top"><span id="readiness-heading" class="card-label">Your readiness score</span><span class="pill">${complete?'Assessment complete':s.rated?'Assessment in progress':'Ready when you are'}</span></div><div class="score-body"><div class="score-ring" role="img" aria-label="${s.rated?s.total+' out of 150 points. '+(complete?'Complete assessment.':'Provisional score.'):'Not assessed yet'}"><svg viewBox="0 0 160 160" aria-hidden="true"><circle class="track" cx="80" cy="80" r="69"/><circle class="value" cx="80" cy="80" r="69" stroke-dasharray="433.54" stroke-dashoffset="${433.54*(1-s.total/150)}"/></svg><div class="score-number"><strong>${s.rated?s.total:'–'}</strong><span>${s.rated?'out of 150':'not assessed'}</span></div></div><div class="score-copy"><h2>${complete?escape(s.band.label):s.rated?'Assessment in progress':'Not assessed'}</h2><p>${complete?(next?`${next.min-s.total} points to the next band. Reassess after collecting more evidence.`:'Keep testing your assumptions as you launch. Review the score as you collect more evidence.'):s.rated?`${30-s.rated} questions left. Your full scorecard’s band and priorities appear when all 30 are rated.`:'Rate what you can show today, from 0 to 5. No workbook required to start.'}</p></div></div><div class="card-foot"><span>${icon('score')}${s.rated} of 30 questions rated</span><span>${icon('file')}${s.evidence} evidence notes added</span></div></section>
 <section class="card focus-card"><span class="context-label">${complete?'Lowest-scoring category':'Full scorecard'}</span><h2>${complete?escape(weakest.title):'Start the assessment'}</h2><p>${complete?`${weakest.score}/25. ${weakest.id==='commercial'?'Your product is taking shape. Now test the price and the path to a sale.':escape(weakest.question)+' Start with the gaps that have the least evidence.'}`:'Rate each criterion from 0 to 5. Progress is saved in this browser.'}</p>${button(complete?'See my three priorities':s.rated?'Continue my assessment':'Score my readiness',`data-view="${complete?'actions':'score'}"`)}</section></div>
 <div class="section-heading"><h2>Category scores</h2>${button('View scorecard','data-view="score"','text')}</div><section class="dimensions" aria-label="Scores by category">${s.categories.map((c,i)=>`<button class="dimension ${complete&&c.score<15?'weak':''}" data-category="${i}" aria-label="${escape(c.title)}: ${c.rated?c.score+' out of 25, '+c.rated+' of 5 rated':'not rated'}. Edit scores."><div class="dimension-top"><strong>${escape(c.title)}</strong></div><div class="dimension-score"><b>${c.rated?c.score:'–'} <small>/ 25</small></b><small>${c.rated===5?scoreName(c.score):c.rated?c.rated+'/5 rated':'Not rated'}</small></div><div class="bar" aria-hidden="true"><span style="width:${c.score*4}%"></span></div></button>`).join('')}</section>
 <div class="section-heading"><h2>Your next 30 days</h2>${button('View action plan','data-view="actions"','text')}</div>${complete?ps.length?`<div class="priorities">${ps.map((p,i)=>`<article class="card priority"><div class="card-top"><span class="timing">${p.action[5]===7?'This week':'By day '+p.action[5]}</span></div><h3>${p.action[0]}</h3><p>${escape(p.name)} · ${p.score}/5<br>Collect evidence, then review the score.</p>${button('Make a plan',`data-action-id="${p.id}"`,'text')}</article>`).join('')}</div>`:`<div class="empty"><h3>All criteria are rated 5</h3><p>Use your workbook to plan the next launch test and review the score as the market changes.</p>${button('Open my workbook','data-view="workbook"','primary')}</div>`:`<div class="empty"><h3>Assessment incomplete</h3><p>Finish the scorecard to see the three gaps to focus on first, with a practical task and a clear measure for each.</p>${button(s.rated?'Continue assessment':'Start my assessment','data-view="score"','primary')}${!demo?button('Explore a sample','data-action="demo"','text'):''}</div>`}`;
}
function fullScorecard(s){
 const c=s.categories[state.category];
 return `${heading('Full readiness scorecard','All 30 original criteria, with their original scoring bands.')}<div class="full-mode-note">${button('Use the six-question check instead','data-action="start-quick"','text')}</div>
 <div class="assessment-layout"><nav class="category-nav" aria-label="Assessment categories">${s.categories.map((c,i)=>`<button data-category="${i}" ${state.category===i?'aria-current="step"':''}><span class="step-number">${c.rated===5?icon('check'):i+1}</span><span>${c.title}<small>${c.rated} of 5 rated · ${c.score}/25</small></span></button>`).join('')}</nav><section class="assessment-main"><div class="assessment-intro"><div class="context-label muted">CATEGORY ${state.category+1} OF 6</div><h2>${c.title}</h2><p>${c.question}</p></div>
 <details class="score-guide"><summary>What does each score mean?</summary><div class="scale-grid">${SCALE.map(([title,body],i)=>`<div><strong>${i} · ${title}</strong><p>${body}</p></div>`).join('')}</div></details>
 <div id="criteria">${c.criteria.map(q=>`<fieldset class="card criterion"><legend>${q.name}</legend><p>${q.question}</p><div class="rating">${SCALE.map(([title],i)=>`<label><input type="radio" name="${q.id}" value="${i}" ${state.scores[q.id]===i?'checked':''} aria-label="${i} out of 5: ${title}"><span aria-hidden="true">${i}</span></label>`).join('')}</div><div class="rating-caption"><span>0 · Not in place</span><span id="caption-${q.id}">${state.scores[q.id]!==undefined?escape(SCALE[state.scores[q.id]][0]):'Not rated'}</span><span>5 · Proven</span></div><details class="criterion-details" ${state.evidence[q.id]?'open':''}><summary>Add evidence or see what to test</summary><p><strong>Useful evidence:</strong> ${ACTIONS[q.id][2]}</p><label for="evidence-${q.id}">What supports your score? <span class="muted">(optional)</span></label><textarea id="evidence-${q.id}" data-evidence="${q.id}" placeholder="A customer quote, test result, link or lesson…" maxlength="10000">${escape(state.evidence[q.id])}</textarea></details></fieldset>`).join('')}</div>
 <div class="assessment-footer"><div><div class="muted" id="assessment-count" aria-live="polite" aria-atomic="true">${s.rated}/30 rated · ${s.total}/150${!s.complete?' provisional':''}</div><div class="progress-track" role="progressbar" aria-label="Assessment completion" aria-valuemin="0" aria-valuemax="30" aria-valuenow="${s.rated}"><span style="width:${s.rated/30*100}%"></span></div></div><div class="buttons">${button('Back','data-action="previous-category" '+(state.category===0?'disabled':''))}${button(state.category===5?(s.complete?'See my results':'Review missing scores'):'Next category','data-action="next-category"','primary')}</div></div></section></div>`;
}
function actionPlan(){
 const plan=selectedPlan(state,data),ps=plan.actions;
 const finished=ps.filter(p=>state.completed[p.id]).length;
 if(!plan.complete)return `${heading('Complete your readiness check','Answer six questions to get a useful starting point.')}<div class="empty"><h2>Let your answers set the priority.</h2><p>No need to complete the full scorecard first.</p>${button('Start the six-question check','data-action="start-quick"','primary')}</div>`;
 if(!ps.length)return `${heading('Review your next customer test','You selected the strongest description for each answer.')}<div class="empty"><p>There are no gaps among the answers you selected. This is a self-assessment, not a prediction of commercial success.</p>${button('Plan my next test','data-element-id="validation"','primary')}</div>`;
 return `${heading('Your action plan','Choose a date for the first test.')}
 <p class="plan-context">${plan.source==='quick'?'Based on your six-question check.':'Based on your full 30-question scorecard.'} ${finished} of ${ps.length} suggested actions completed.</p>
 ${actionCard(ps[0],0,plan.source)}
 ${ps.length>1?`<details class="other-priorities"><summary>${ps.length-1===1?'Another priority':'Other priorities'}</summary><div class="action-list">${ps.slice(1).map((p,i)=>actionCard(p,i+1,plan.source)).join('')}</div></details>`:''}
 ${summary(state,data).complete&&quickSummary(state).complete?`<details class="deeper-option"><summary>Change which assessment informs this plan</summary><p>The short check and full scorecard can surface different gaps. They use separate answers.</p>${button(plan.source==='quick'?'Use my full scorecard priorities':'Use my quick check priorities',`data-action="${plan.source==='quick'?'full-plan':'quick-plan'}"`,'text')}</details>`:''}`;
}
function actionCard(p,index,source){
 return `<article class="card action-card ${state.completed[p.id]?'is-done':''}" id="action-${p.id}"><div class="action-header"><div class="action-title"><div><h2>${p.action[0]}</h2><p>${source==='quick'?escape(p.reason):escape(p.category)+' · '+escape(p.name)+' · '+p.score+'/5'}</p></div></div><span class="timing">${p.action[5]===7?'This week':'By day '+p.action[5]}</span></div><p>${p.action[1]}</p><div class="success"><strong>What to collect</strong>${p.action[2]}</div><div class="task-controls"><div class="field"><label for="date-${p.id}">When will you do this?</label><input type="date" id="date-${p.id}" data-date="${p.id}" value="${escape(state.tasks[p.id]?.date)}"></div>${button(icon('book')+'Work on this',`data-element-id="${p.action[3]}"`,'primary')}</div><details class="action-extra"><summary>Assign someone else</summary><div class="field"><label for="owner-${p.id}">Who owns this?</label><input id="owner-${p.id}" data-owner="${p.id}" value="${escape(state.tasks[p.id]?.owner)}" placeholder="You, unless you assign someone else" maxlength="100"></div></details><div class="task-controls"><label class="task-check"><input type="checkbox" data-complete="${p.id}" ${state.completed[p.id]?'checked':''}>I’ve done the work and recorded the outcome</label>${button(source==='quick'?'Review my answer':'Reassess this score',source==='quick'?`data-quick-edit="${QUICK_QUESTIONS.findIndex(q=>q.id===p.quickId)}"`:`data-reassess="${p.id}"`,'text')}</div><p class="hint">Doing the task doesn’t change your assessment. Update your answer when you have new evidence.</p></article>`;
}
function workbook(){
 const e=data.elements[state.element], stage=data.stages.find(s=>s.id===e.stageId);
 const filled=data.elements.filter(e=>e.fields.some(f=>state.answers[f.id]?.trim())).length;
 let body=e.layout==='phases'?data.phases.map(p=>`<section class="phase"><span class="context-label muted">${p.days}</span><h3>${p.name}</h3><p>${p.workstreams.join(' · ')}</p><div class="field"><label for="${p.fieldId}">${p.prompt}</label><textarea id="${p.fieldId}" data-answer="${p.fieldId}" placeholder="${p.placeholder}" maxlength="10000">${escape(state.answers[p.fieldId])}</textarea></div></section>`).join(''):e.fields.map(f=>`<div class="field"><label for="${f.id}">${f.label}</label>${f.multiline?`<textarea id="${f.id}" data-answer="${f.id}" placeholder="${escape(f.placeholder)}" maxlength="10000">${escape(state.answers[f.id])}</textarea>`:`<input id="${f.id}" data-answer="${f.id}" value="${escape(state.answers[f.id])}" placeholder="${escape(f.placeholder)}" maxlength="10000">`}</div>`).join('');
 return `${heading('GTM workbook','Record your launch decisions across 20 planning topics.')}
 <div class="workbook-layout"><nav class="workbook-nav" aria-label="Workbook elements"><div class="progress-text">${filled} of 20 elements started</div><div class="progress-track"><span style="width:${filled*5}%"></span></div>${data.stages.map(s=>`<h3>${s.title}</h3>${data.elements.filter(e=>e.stageId===s.id).map(e=>`<button data-element="${e.number-1}" ${state.element===e.number-1?'aria-current="step"':''}><span>${e.number}</span>${e.title}</button>`).join('')}`).join('')}</nav><section><article class="card workbook-body"><div class="context-label muted">${stage.title} · ${e.number} OF 20</div><h2>${e.title}</h2><p>${escape(e.why)}</p>${e.layout==='problem'?`<div class="problem-sentence" id="problem-sentence">${problemSentence()}</div>`:''}${body}<details class="example"><summary>A worked example from GoFetch</summary><p>${escape(e.example)}</p></details></article><div class="assessment-footer"><span class="muted">Element ${e.number} of 20</span><div class="buttons">${button('Previous','data-action="previous-element" '+(state.element===0?'disabled':''))}${button(state.element===19?'Back to overview':'Next element','data-action="next-element"','primary')}</div></div></section></div>`;
}
function problemSentence(){return data.problemFields.map(f=>`${escape(f.connector)} <span>${escape(state.answers[f.id]?.trim()||'['+f.placeholder+']')}</span>`).join(' ')+'.';}
function render(){root.innerHTML=shell();document.title=(state.view==='score'&&state.assessmentMode==='quick'?QUICK_QUESTIONS[state.quickIndex].question:({overview:'Your next move',score:'Full readiness scorecard',actions:'Your next move',workbook:'GTM workbook'}[state.view]))+' · GTM Readiness';}
function showModal(title,body){modal.innerHTML=`<button class="dialog-close" data-action="close-modal" aria-label="Close dialog">${icon('close')}</button><h2 id="modal-title">${title}</h2>${body}`;modal.showModal();}
function openElement(id){const i=data.elements.findIndex(e=>e.id===id);if(i>=0){state.element=i;navigate('workbook');}}
function openCategory(index){state.assessmentMode='full';state.planSource='full';state.category=Math.min(5,Math.max(0,Number(index)));navigate('score');}
function toggleDemo(value){if(!demo) personal=state;demo=value;state=demo?demoState(data):personal;const u=new URL(location.href);if(demo)u.searchParams.set('demo','1');else u.searchParams.delete('demo');history.replaceState({},'',u);render();window.scrollTo(0,0);toast(demo?'Sample workspace. These answers are fictional.':'Your assessment is open.');}
const handlers={
 'start-quick':()=>{state.assessmentMode='quick';state.planSource='quick';const next=QUICK_QUESTIONS.findIndex(q=>!QUICK_VALUES.includes(state.quickAnswers[q.id]));state.quickIndex=next<0?0:next;navigate('score');},
 'start-full':()=>{state.assessmentMode='full';state.planSource='full';navigate('score');},
 'exit-quick':()=>navigate('overview'),
 'previous-quick':()=>{state.quickIndex=Math.max(0,state.quickIndex-1);navigate('score');},
 'full-plan':()=>{state.assessmentMode='full';state.planSource='full';navigate('actions');},
 'quick-plan':()=>{state.assessmentMode='quick';state.planSource='quick';navigate('actions');},
 'close-modal':()=>modal.close(),
 name:()=>showModal('Startup name',`<p>Your startup’s name appears on your assessment and exported report.</p><form id="name-form"><div class="field"><label for="startup-name">Startup name</label><input id="startup-name" name="startupName" maxlength="100" value="${escape(state.startupName)}" placeholder="Your startup" autocomplete="organization"></div><div class="modal-actions"><button class="btn primary" type="submit">Save name</button></div></form>`),
 framework:()=>showModal('About this assessment',`<p>Start with six concrete questions to choose a useful next experiment. This short check doesn’t give a numeric readiness score.</p><p>The optional full Greywoods framework has six categories, each worth 25 points. Rate five criteria per category from 0 to 5.</p><div class="framework-bands">${data.bands.map(b=>`<div><strong>${b.label}</strong><span>${b.range}</span></div>`).join('')}</div><p>Your band appears only after all 30 criteria are rated. A score of zero is an answer; an unrated question is still unknown.</p><p>The score is a self-assessment, not a prediction of commercial success. Evidence notes are not independently verified.</p><p class="small">Framework source: GoFetch GTM, Greywoods Breakfast Club. Recommendations and evidence anchors are additions to help you act on the score.</p>`),
 export:()=>showModal('Export assessment',`<p>${demo?'This export contains clearly labelled fictional sample data.':'Your report includes your score, evidence notes, action plan and workbook answers.'} ${quickSummary(state).answered?'Your quick check is included without a numeric readiness score.':summary(state,data).complete?'':'Any incomplete full score will be marked provisional.'}</p><div class="export-options"><button class="export-option" data-action="print">${icon('file')}<span><strong>Print or save as PDF</strong><small>Opens your browser’s print dialogue.</small></span></button><button class="export-option" data-action="backup">${icon('download')}<span><strong>Download a backup</strong><small>A JSON file you can restore later.</small></span></button></div>`),
 settings:()=>showModal('Workspace settings',`<p>${demo?'You’re exploring a sample. Your own assessment is kept separately.':'Your answers are saved only in this browser. Back them up before switching devices or clearing browser data.'}</p><div class="export-options"><button class="export-option" data-action="name">${icon('founder')}<span><strong>Edit startup name</strong><small>Personalise your assessment and report.</small></span></button><button class="export-option" data-action="backup">${icon('download')}<span><strong>Download a backup</strong><small>Keep a portable copy of your progress.</small></span></button>${!demo?'<label class="export-option">'+icon('file')+'<span><strong>Restore a backup</strong><small>Select a GTM Readiness JSON backup.</small><input id="import-file" type="file" accept=".json,application/json"></span></label>':''}<button class="export-option" data-action="${demo?'leave-demo':'demo'}">${icon('leaf')}<span><strong>${demo?'Return to my assessment':'Explore a sample'}</strong><small>${demo?'Your answers are kept separate.':'See a completed example without changing your answers.'}</small></span></button>${!demo?'<button class="btn danger" data-action="reset">Clear this assessment</button>':''}</div>`),
 demo:()=>{modal.close();toggleDemo(true);},
 'leave-demo':()=>{modal.close();toggleDemo(false);},
 'previous-category':()=>openCategory(state.category-1),
 'next-category':()=>{if(state.category<5)openCategory(state.category+1);else if(summary(state,data).complete){state.planSource='full';navigate('overview');}else{const i=data.categories.findIndex(c=>c.criteria.some(q=>state.scores[q.id]===undefined));openCategory(i);toast('Rate the remaining questions to complete your snapshot.');}},
 'previous-element':()=>{state.element=Math.max(0,state.element-1);navigate('workbook');},
 'next-element':()=>{if(state.element===19)navigate('overview');else{state.element++;navigate('workbook');}},
 print:()=>{makeReport();modal.close();window.print();},
 backup:()=>{const content={...state,kind:demo?'sample':'personal',exportedAt:new Date().toISOString()};const a=document.createElement('a');const u=URL.createObjectURL(new Blob([JSON.stringify(content,null,2)],{type:'application/json'}));a.href=u;a.download=`gtm-readiness-${demo?'sample':(state.startupName||'backup').toLowerCase().replace(/[^a-z0-9]+/g,'-')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);toast('Backup downloaded. Keep it somewhere safe.');},
 reset:()=>showModal('Clear this assessment?',`<p>This clears your saved name, quick-check answers, full scores, evidence, actions and workbook in this browser. Download a backup first if you want to keep them.</p><div class="modal-actions">${button('Keep my answers','data-action="close-modal"')}${button('Download backup','data-action="backup"')}${button('Clear assessment','data-action="confirm-reset"','danger')}</div>`),
 'confirm-reset':()=>{state=blankState();personal=state;persist();modal.close();render();toast('Assessment cleared.');}
};
document.addEventListener('click',event=>{
 const el=event.target.closest('button[data-view],button[data-action],button[data-category],button[data-element],button[data-element-id],button[data-action-id],button[data-reassess],button[data-quick-edit]');if(!el)return;
 if(el.dataset.view){if(el.dataset.view==='score'&&state.assessmentMode==='quick'&&!quickSummary(state).complete){const next=QUICK_QUESTIONS.findIndex(q=>!QUICK_VALUES.includes(state.quickAnswers[q.id]));state.quickIndex=Math.max(0,next);}navigate(el.dataset.view);return;}
 if(el.dataset.quickEdit!==undefined){state.assessmentMode='quick';state.planSource='quick';state.quickIndex=Number(el.dataset.quickEdit);navigate('score');return;}
 if(el.dataset.category!==undefined){openCategory(el.dataset.category);return;}
 if(el.dataset.element!==undefined){state.element=Number(el.dataset.element);navigate('workbook');return;}
 if(el.dataset.elementId){openElement(el.dataset.elementId);return;}
 if(el.dataset.actionId){navigate('actions');const target=document.getElementById('action-'+el.dataset.actionId);if(target?.closest('details'))target.closest('details').open=true;target?.scrollIntoView({block:'center',behavior:'instant'});return;}
 if(el.dataset.reassess){state.assessmentMode='full';const id=el.dataset.reassess;openCategory(data.categories.findIndex(c=>c.criteria.some(q=>q.id===id)));document.querySelector(`input[name="${id}"]`)?.focus();return;}
 if(el.dataset.action){if(modal.open&&!['close-modal','print','backup','confirm-reset'].includes(el.dataset.action))modal.close();handlers[el.dataset.action]?.();}
});
document.addEventListener('submit',event=>{
 if(event.target.id==='quick-form'){
  event.preventDefault();
  const q=QUICK_QUESTIONS[state.quickIndex];
  if(!QUICK_VALUES.includes(state.quickAnswers[q.id]))return;
  state.planSource='quick';
  if(state.quickIndex<5){state.quickIndex++;navigate('score');}
  else if(quickSummary(state).complete)navigate('overview');
  else {state.quickIndex=QUICK_QUESTIONS.findIndex(q=>!QUICK_VALUES.includes(state.quickAnswers[q.id]));navigate('score');}
  return;
 }
 if(event.target.id!=='name-form')return;event.preventDefault();state.startupName=new FormData(event.target).get('startupName').trim().slice(0,100);persist();modal.close();render();toast('Workspace name saved.');
});
document.addEventListener('input',event=>{
 const el=event.target;
 if(el.dataset.evidence){state.evidence[el.dataset.evidence]=el.value;}
 else if(el.dataset.answer){state.answers[el.dataset.answer]=el.value;const sentence=document.querySelector('#problem-sentence');if(sentence)sentence.innerHTML=problemSentence();}
 else if(el.dataset.owner||el.dataset.date){const id=el.dataset.owner||el.dataset.date;state.tasks[id]??={owner:'',date:''};state.tasks[id][el.dataset.owner?'owner':'date']=el.value;}
 else return;
 clearTimeout(saveTimer);saveTimer=setTimeout(persist,180);
});
document.addEventListener('change',async event=>{
 const el=event.target;
 if(el.dataset.quick&&QUICK_VALUES.includes(el.value)){
  state.quickAnswers[el.dataset.quick]=el.value;state.planSource='quick';persist();
  document.querySelector('#quick-continue').disabled=false;
  const progress=document.querySelector('.quick-progress-bar');const answered=quickSummary(state).answered;
  progress.setAttribute('aria-valuenow',answered);progress.firstElementChild.style.width=`${answered/6*100}%`;
 } else if(el.type==='radio'&&data.categories.some(c=>c.criteria.some(q=>q.id===el.name))){
  state.scores[el.name]=Number(el.value);persist();
  // Preserve focus and open evidence fields while updating derived values.
  const y=window.scrollY, focus=el;const s=summary(state,data);
  document.querySelector('#caption-'+el.name).textContent=SCALE[Number(el.value)][0];
  document.querySelector('#assessment-count').textContent=`${s.rated}/30 rated · ${s.total}/150${s.complete?'':' provisional'}`;
  const progress=document.querySelector('[role="progressbar"]');progress.setAttribute('aria-valuenow',s.rated);progress.firstElementChild.style.width=`${s.rated/30*100}%`;
  const nav=document.querySelector('.category-nav');nav.innerHTML=s.categories.map((c,i)=>`<button data-category="${i}" ${state.category===i?'aria-current="step"':''}><span class="step-number">${c.rated===5?icon('check'):i+1}</span><span>${c.title}<small>${c.rated} of 5 rated · ${c.score}/25</small></span></button>`).join('');
  if(state.category===5)document.querySelector('[data-action="next-category"]').textContent=s.complete?'See my results':'Review missing scores';
  focus.focus({preventScroll:true});window.scrollTo(0,y);
 } else if(el.dataset.complete){state.completed[el.dataset.complete]=el.checked;persist();const y=window.scrollY;render();window.scrollTo(0,y);document.querySelector(`[data-complete="${el.dataset.complete}"]`)?.focus({preventScroll:true});}
 else if(el.id==='import-file'){
  const file=el.files[0];if(!file)return;
  try {if(file.size>2_000_000)throw Error('This backup is too large. Use a file smaller than 2 MB.');const raw=JSON.parse(await file.text());if(raw.kind==='sample')throw Error('This is a sample backup. Explore a sample from workspace settings instead.');const next=normaliseState(raw,data);showModal('Restore this assessment?',`<p>Restore ${escape(next.startupName||'an untitled startup')} with ${quickSummary(next).answered} quick-check answers and ${summary(next,data).rated} full scores? This will replace the answers currently saved in this browser.</p><div class="modal-actions">${button('Download current backup','data-action="backup"')}<button class="btn primary" id="confirm-import">Restore backup</button></div>`);document.querySelector('#confirm-import').addEventListener('click',()=>{state=next;persist();modal.close();render();toast('Backup restored.');},{once:true});}
  catch(error){toast(error instanceof SyntaxError?'This file isn’t valid JSON. Choose a GTM Readiness backup.':error.message);}
 }
});
window.addEventListener('pagehide',persist);
window.addEventListener('beforeprint',makeReport);
function makeReport(){
 const s=summary(state,data),quick=quickSummary(state),plan=selectedPlan(state,data),ps=plan.actions;
 const date=new Intl.DateTimeFormat('en-AU',{dateStyle:'long',timeZone:'Australia/Melbourne'}).format(new Date());
 const written=data.elements.filter(e=>e.fields.some(f=>state.answers[f.id]?.trim()));
 document.querySelector('#print-report').innerHTML=`<h1>GTM Readiness</h1><p><strong>${escape(state.startupName||'Your startup')}</strong> · ${date}</p>${demo?'<p><strong>SAMPLE REPORT · All answers are fictional.</strong></p>':''}
 ${quick.answered?`<h2>Six-question check</h2><p>${quick.answered}/6 answered. This short check identifies experiments to run. It is not a score out of 150 or a launch-readiness band.</p><table><thead><tr><th>Question</th><th>Your answer</th></tr></thead><tbody>${QUICK_QUESTIONS.map(q=>`<tr><td>${q.question}</td><td>${escape(quickAnswerText(q))}</td></tr>`).join('')}</tbody></table>`:''}
 <h2>Your next move</h2><p>${plan.complete?'Based on your '+(plan.source==='quick'?'six-question check.':'full scorecard.'):'Finish the six-question check or the full scorecard to get a priority.'}</p>${ps.map((p,i)=>`<section class="report-section"><h3>${i+1}. ${p.action[0]}</h3><p>${p.action[1]}</p><p><strong>Evidence to collect:</strong> ${p.action[2]}</p><p>Suggested timing: day ${p.action[5]} · Owner: ${escape(state.tasks[p.id]?.owner||'You')} · Target: ${escape(state.tasks[p.id]?.date||'Not set')} · ${state.completed[p.id]?'Work completed; review the evidence.':'Work to do.'}</p></section>`).join('')}
 ${s.rated?`<h2>Full readiness scorecard</h2><p>${s.complete?`<strong>${s.total}/150 · ${s.band.label}</strong>`:`<strong>Provisional: ${s.total}/150 · ${s.rated}/30 rated.</strong> Complete all 30 before using a readiness band.`}</p>${s.categories.map(c=>`<h3>${c.title} · ${c.score}/25 · ${c.rated}/5 rated</h3><table><thead><tr><th>Criterion</th><th>Score</th><th>Evidence notes</th></tr></thead><tbody>${c.criteria.map(q=>`<tr><td>${q.name}</td><td>${state.scores[q.id]??'Unrated'}</td><td>${escape(state.evidence[q.id]||'No evidence note added.')}</td></tr>`).join('')}</tbody></table>`).join('')}`:''}
 ${written.length?`<h2>Your workbook notes</h2>${written.map(e=>`<section class="report-section"><h3>${e.title}</h3>${e.fields.filter(f=>state.answers[f.id]?.trim()).map(f=>`<p><strong>${escape(f.label)}</strong><br>${escape(state.answers[f.id]).replaceAll('\n','<br>')}</p>`).join('')}</section>`).join('')}`:''}
 <p><small>These are self-reported answers, not independently verified evidence or a prediction of commercial success. The full scorecard retains the original GoFetch / Greywoods framework and thresholds. The six-question triage and suggested experiments are app additions. Quick answers never populate full scores.</small></p>`;
}

render();
