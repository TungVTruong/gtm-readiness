export const SCALE = [
  ['Not in place', 'No work or evidence yet.'],
  ['An assumption', 'A belief you have not tested.'],
  ['Some signals', 'A few conversations or promising signs.'],
  ['Early evidence', 'A real test supports the approach.'],
  ['Repeatable', 'It works across several customers or tests.'],
  ['Proven', 'Consistent results you can show and explain.']
];

// Each recommendation belongs to a criterion, not a score band. Tie-break order
// favours customer and revenue evidence; the underlying 150-point score is unchanged.
export const ACTIONS = {
  'pg-clarity': ['Write a specific problem statement', 'Ask five target customers to describe the problem in their words. Write a single sentence using their language.', 'Five conversations and one specific problem statement.', 'problem', 95, 7],
  'pg-customer': ['Choose your first customer', 'Describe one buyer, their situation and their buying trigger. Find ten people who fit.', 'A specific customer profile and a list of ten prospects.', 'icp', 94, 7],
  'pg-solution': ['Test the outcome before adding features', 'Show the smallest version to three target customers. Ask them to complete the job without help.', 'Three observed attempts, with outcomes recorded.', 'value', 89, 14],
  'pg-evidence': ['Test demand with five buyers', 'Invite five target buyers to try a specific offer. Record commitments separately from compliments.', 'Five responses and a count of concrete commitments.', 'validation', 98, 14],
  'pg-urgency': ['Find the cost of doing nothing', 'Ask five prospects when the problem last happened, what it cost and how they solved it.', 'Five recent examples with the cost and frequency recorded.', 'pain', 88, 7],
  'ma-size': ['Build a reachable market list', 'Create a list of 25 target buyers you can actually contact. Estimate the opportunity from your price and realistic capacity.', '25 reachable prospects and the assumptions behind your estimate.', 'icp', 75, 14],
  'ma-competitive': ['Compare the real alternatives', 'Map three alternatives, including doing nothing. Ask customers why they chose their current approach.', 'A comparison grounded in three customer conversations.', 'landscape', 70, 7],
  'ma-usp': ['Prove a reason to switch', 'Test your main difference with five target customers. Ask whether it changes their buying decision and why.', 'Five responses identifying a meaningful difference.', 'positioning', 80, 14],
  'ma-positioning': ['Make your positioning easy to repeat', 'Write who you help, the outcome and why you win. Ask three prospects to explain it back.', 'Three prospects can describe the offer accurately.', 'positioning', 85, 7],
  'ma-timing': ['Identify the buying trigger', 'Ask five buyers what would make them act this month. Separate a real deadline from general interest.', 'A clear trigger supported by five conversations.', 'pain', 72, 14],
  'ge-channel': ['Test one acquisition channel', 'Choose one channel. Run a two-week test with a fixed effort or budget and a clear call to action.', 'Record outreach, qualified conversations and the cost per conversation.', 'channels', 90, 14],
  'ge-journey': ['Remove one buying bottleneck', 'Trace a real prospect from first contact to decision. Ask where they hesitated and improve that step.', 'One documented journey and a test of the sticking point.', 'journey', 78, 14],
  'ge-message': ['Make the offer easy to say yes to', 'Show your offer to five prospects. Ask what they get, what it costs and what they should do next.', 'Five feedback notes and one clear call to action.', 'messaging', 86, 7],
  'ge-leads': ['Find your next ten conversations', 'Make a named prospect list and commit to a weekly outreach rhythm. Track replies and qualified conversations.', 'Ten relevant conversations booked or their outcomes recorded.', 'leads', 75, 14],
  'ge-traction': ['Run a test with a pass or fail', 'Choose your riskiest acquisition assumption. Set a success threshold before running one small test.', 'One completed test with the threshold and result recorded.', 'validation', 83, 21],
  'pr-mvp': ['Cut version one to the essential job', 'Define one customer outcome. Remove features that do not help a customer reach it.', 'A deliverable scope, exclusions and one customer test.', 'offer', 77, 14],
  'pr-ux': ['Watch three people use the product', 'Give three target customers a realistic task. Observe without coaching and fix the biggest blockage.', 'Three task outcomes and a retest of the main fix.', 'validation', 76, 14],
  'pr-delivery': ['Rehearse delivery from end to end', 'Fulfil one trial order or pilot as promised. Record the time, cost and failure points.', 'A completed delivery with costs and issues documented.', 'offer', 87, 21],
  'pr-feedback': ['Close the customer feedback loop', 'Create one way to collect feedback. Speak to three users and choose one improvement to test.', 'Three feedback records and one tested improvement.', 'validation', 65, 14],
  'pr-scale': ['Find the manual work that limits growth', 'Time the steps in one delivery. Identify the first bottleneck at ten times the volume.', 'A delivery map with the capacity limit and next improvement.', 'offer', 55, 21],
  'cv-revenue': ['Make the revenue model explicit', 'Write who pays, for what and how often. Explain the model to three potential buyers.', 'A clear revenue model with three buyer responses.', 'pricing', 92, 7],
  'cv-pricing': ['Test your price with five buyers', 'Put a specific price in front of five qualified prospects. Ask for a paid pilot or a concrete next step.', 'Five price conversations with decisions and objections recorded.', 'pricing', 100, 7],
  'cv-unit': ['Know what each sale leaves you', 'Calculate the price less the variable cost of delivering one sale. Include your delivery time and acquisition assumptions.', 'A contribution margin estimate with its assumptions written down.', 'pricing', 91, 14],
  'cv-sales': ['Write and test your sales process', 'Write five steps: lead, conversation, offer, decision and close. Move three real prospects through the next step.', 'A one-page process and three recorded prospect decisions.', 'funnel', 96, 14],
  'cv-pipeline': ['Build a pipeline you can act on', 'List ten qualified prospects, an expected value and a dated next step. Follow up with each.', 'Ten opportunities with a next step and an honest status.', 'founder-sales', 93, 21],
  'fo-vision': ['Choose one commercial outcome', 'Write the customer and revenue outcome you want this quarter. Choose one result for the next 30 days.', 'One measurable outcome and a weekly review date.', 'vision', 68, 7],
  'fo-speed': ['Book your next customer test', 'Choose a test you can ship this week. Set a deadline and book the first customer conversation now.', 'One test launched and its first response recorded.', 'validation', 69, 7],
  'fo-skills': ['Fill the capability gap that blocks a sale', 'Identify one missing skill needed to deliver or sell. Arrange practical support for a specific task.', 'A named person, task and agreed delivery date.', 'vision', 60, 14],
  'fo-coach': ['Change one assumption from feedback', 'Ask a customer or experienced operator to challenge your riskiest assumption. Decide what you will test next.', 'Feedback recorded and one resulting test.', 'validation', 59, 14],
  'fo-consistency': ['Protect a weekly commercial rhythm', 'Book two blocks for customer work and a Friday review. Track conversations, decisions and lessons for four weeks.', 'Four weekly reviews with customer activity and decisions.', 'metrics', 64, 28]
};

export function blankState() {
  return { version:3, startupName:'', scores:{}, evidence:{}, answers:{}, completed:{}, tasks:{}, category:0, element:0, view:'overview', quickAnswers:{}, quickIndex:0, assessmentMode:'quick', planSource:'quick', log:[], planHome:true };
}
export function normaliseState(input, data) {
  const out = blankState();
  if (!input || typeof input !== 'object' || ![1,2,3].includes(input.version)) throw new Error('Use a GTM Readiness backup with version 1, 2 or 3.');
  const text = value => typeof value === 'string' ? value.slice(0,10000) : '';
  out.startupName = text(input.startupName).slice(0,100);
  const category=input.category ?? input.scoreIndex;
  const element=input.element ?? input.stepIndex;
  if (Number.isInteger(category)) out.category=Math.min(5,Math.max(0,category));
  if (Number.isInteger(element)) out.element=Math.min(19,Math.max(0,element));
  if (Number.isInteger(input.quickIndex)) out.quickIndex=Math.min(5,Math.max(0,input.quickIndex));
  for (const q of QUICK_QUESTIONS) if (QUICK_VALUES.includes(input.quickAnswers?.[q.id])) out.quickAnswers[q.id]=input.quickAnswers[q.id];
  // Existing assessments remain available without reinterpreting their scores.
  const legacyScores=Object.keys(input.scores||{}).length>0;
  out.assessmentMode=['quick','full'].includes(input.assessmentMode)?input.assessmentMode:legacyScores?'full':'quick';
  out.planSource=['quick','full'].includes(input.planSource)?input.planSource:legacyScores?'full':'quick';
  const viewMap={overview:'overview',check:'check',result:'result',scorecard:'scorecard',plan:'plan',retainer:'retainer',actions:'result',workbook:'plan'};
  if(input.view==='score') out.view=out.assessmentMode==='full'?'scorecard':'check';
  else if(viewMap[input.view]) out.view=viewMap[input.view];
  out.planHome=input.planHome===false?false:true;
  out.log=Array.isArray(input.log)?input.log.slice(0,30).flatMap(item=>{
    if(!item||typeof item!=='object') return [];
    const title=text(item.title).slice(0,200);
    if(!title) return [];
    return [{title, area:text(item.area).slice(0,120), success:text(item.success).slice(0,500), at:text(item.at).slice(0,40)}];
  }):[];
  for (const c of data.categories.flatMap(c=>c.criteria)) {
    const score = input.scores?.[c.id];
    if (Number.isInteger(score) && score >= 0 && score <= 5) out.scores[c.id] = score;
    if (text(input.evidence?.[c.id])) out.evidence[c.id] = text(input.evidence[c.id]);
    if (input.completed?.[c.id] === true) out.completed[c.id] = true;
    if (input.tasks?.[c.id] && typeof input.tasks[c.id] === 'object') out.tasks[c.id] = {owner:text(input.tasks[c.id].owner).slice(0,100), date:/^\d{4}-\d{2}-\d{2}$/.test(input.tasks[c.id].date) ? input.tasks[c.id].date : ''};
  }
  for (const f of data.elements.flatMap(e=>e.fields)) if (text(input.answers?.[f.id])) out.answers[f.id] = text(input.answers[f.id]);
  return out;
}
export function summary(state, data) {
  const categories = data.categories.map(c=>{
    const rated = c.criteria.filter(x=>Number.isInteger(state.scores[x.id]) && state.scores[x.id]>=0 && state.scores[x.id]<=5);
    return {...c, rated:rated.length, score:rated.reduce((n,x)=>n+state.scores[x.id],0)};
  });
  const rated = categories.reduce((n,c)=>n+c.rated,0);
  const total = categories.reduce((n,c)=>n+c.score,0);
  const complete = rated === 30;
  const band = complete ? data.bands.find(b=>total>=b.min && total<=b.max) : null;
  const evidence = data.categories.flatMap(c=>c.criteria).filter(c=>state.evidence[c.id]?.trim()).length;
  return {categories,rated,total,complete,band,evidence};
}
export function priorities(state, data) {
  if (!summary(state,data).complete) return [];
  return data.categories.flatMap(category=>category.criteria.map(c=>({...c,category:category.title,score:state.scores[c.id],action:ACTIONS[c.id]})))
    .filter(c=>c.score<5)
    .sort((a,b)=>a.score-b.score || b.action[4]-a.action[4])
    .slice(0,3);
}
export function demoState(data) {
  const s=blankState(); s.startupName='Wattwise';
  s.quickAnswers={demand:'early',difference:'tested',reach:'early',delivery:'tested',price:'early',nextTest:'early'};
  const values=[[4,4,4,4,4],[4,4,3,4,3],[2,3,4,2,3],[5,4,4,4,4],[4,1,3,1,3],[4,4,3,4,4]];
  data.categories.forEach((c,i)=>c.criteria.forEach((q,j)=>s.scores[q.id]=values[i][j]));
  s.evidence={'pg-clarity':'12 interviews with independent retailers. Stock ordering takes 4–6 hours each week.', 'pg-customer':'Independent Australian retailers with 1–3 shops. The owner makes the buying decision.', 'pg-evidence':'Three stores have agreed to a trial. No paid commitments yet.', 'pr-ux':'Observed four retailers completing their first order; three succeeded without help.', 'cv-pricing':'We have a proposed monthly price, but have not asked a prospect to pay.', 'cv-sales':'Interest is tracked in a spreadsheet. No consistent offer or follow-up process yet.'};
  s.answers={'problem-customer':'independent Australian retailers','problem-problem':'hours lost to manual stock ordering','problem-method':'bringing supplier orders into one simple workspace','problem-outcome':'spend more time with their customers','channel-primary':'Founder-led outreach to independent retailers.','test-assumption':'Retailers will pay for the time saved on stock ordering.','vision-ambition':'Win five paying pilot stores in the next 90 days.'};
  return s;
}

export const QUICK_VALUES=['not-yet','early','tested','unsure'];
// These six prompts triage the next experiment. They are not a shortened,
// validated version of the 150-point instrument and never populate its scores.
export const QUICK_QUESTIONS=[
 {id:'demand',area:'Customer demand',category:'Problem Gravity',question:'Have customers shown that this problem matters?',hint:'Think about what a specific group of customers has said or done',options:[['Still defining the problem','We’re still working out who needs this and why.'],['We’ve heard there’s a problem','We’ve spoken to customers, but haven’t seen a concrete commitment.'],['Customers have committed','People in our target group have committed time, data or money to solving it.']],criteria:['pg-customer','pg-evidence'],reason:'Customer interest still needs to become a concrete commitment.'},
 {id:'difference',area:'A reason to choose you',category:'Market Advantage',question:'Can buyers explain why they would choose you?',hint:'Compare your offer with their current product, workaround or doing nothing',options:[['We haven’t worked that out','Our offer or point of difference is still taking shape.'],['We have an offer to test','We can explain the difference, but haven’t tested it with buyers.'],['Buyers see a reason to switch','Target buyers have explained why our offer fits them better.']],criteria:['ma-positioning','ma-usp'],reason:'Your point of difference needs a response from real buyers.'},
 {id:'reach',area:'Reaching buyers',category:'Go-To-Market Engine',question:'Do you have a way to start conversations with buyers?',hint:'Count qualified conversations, rather than followers or impressions',options:[['No clear route yet','We haven’t chosen a channel or started reaching out.'],['We’ve tried a few things','Some outreach has happened, but results are inconsistent.'],['One channel brings conversations','A specific channel repeatedly reaches relevant potential buyers.']],criteria:['ge-channel','ge-channel'],reason:'A repeatable source of buyer conversations is still unproven.'},
 {id:'delivery',area:'Delivering the outcome',category:'Product Reality',question:'Has a customer received the outcome you promise?',hint:'A manual service or pilot counts if it delivers the promised result',options:[['Not yet','We’re still developing the offer or first version.'],['We’re ready to try','A version is available, but we haven’t seen a customer get the outcome.'],['A customer has received it','We have delivered the promised result for a real customer.']],criteria:['pr-mvp','pr-delivery'],reason:'The promised outcome needs an end-to-end customer test.'},
 {id:'price',area:'Willingness to pay',category:'Commercial Viability',question:'Has a real buyer agreed to your price?',hint:'Look for a payment or confirmed order, rather than a positive comment',options:[['No price to test yet','We’re still deciding what to charge.'],['We’ve named a price','We have a price, but no payment or confirmed order at that price.'],['A buyer has committed at that price','We have a payment or confirmed order from a real buyer.']],criteria:['cv-revenue','cv-pricing'],reason:'Your price has not yet been backed by a payment or confirmed order.'},
 {id:'nextTest',area:'Making it happen',category:'Founder Optimisation',question:'Is your next customer test booked?',hint:'Look for a real date and a clear owner',options:[['No test planned','We haven’t chosen the next thing to test with a customer.'],['We know what to test','The test is clear, but the date or owner is still missing.'],['It’s in the diary','There is a specific test, an owner and a booked date.']],criteria:['fo-speed','fo-speed'],reason:'A useful customer test still needs to become a dated commitment.'}
];
export function quickSummary(state){
 const answers=state.quickAnswers||{};
 const answered=QUICK_QUESTIONS.filter(q=>QUICK_VALUES.includes(answers[q.id])).length;
 const supported=QUICK_QUESTIONS.filter(q=>answers[q.id]==='tested').length;
 const unsure=QUICK_QUESTIONS.filter(q=>answers[q.id]==='unsure').length;
 return {answered,supported,unsure,complete:answered===QUICK_QUESTIONS.length};
}
export function quickPriorities(state){
 if(!quickSummary(state).complete)return [];
 const urgency={'not-yet':0,unsure:1,early:2};
 return QUICK_QUESTIONS.filter(q=>state.quickAnswers[q.id]!=='tested').map(q=>{
  const response=state.quickAnswers[q.id];
  const id=q.criteria[response==='not-yet'?0:1];
  return {id,quickId:q.id,name:q.area,category:q.category,action:ACTIONS[id],response,reason:response==='unsure'?`You’re unsure about ${q.area.toLowerCase()}. A small test can make this clearer.`:q.reason};
 }).sort((a,b)=>urgency[a.response]-urgency[b.response]||b.action[4]-a.action[4]).slice(0,3);
}
export function selectedPlan(state,data){
 const full=summary(state,data),quick=quickSummary(state);
 if(full.complete&&(state.planSource==='full'||!quick.complete))return {source:'full',complete:true,actions:priorities(state,data)};
 if(quick.complete)return {source:'quick',complete:true,actions:quickPriorities(state)};
 return {source:state.planSource||'quick',complete:false,actions:[]};
}

// Six answers map to an evidence score out of 30. These points and bands are
// a reading of the short check only. They never write full-scorecard scores
// and they are not the 150-point launch-readiness bands.
export const EVIDENCE_POINTS={'not-yet':0,unsure:1,early:3,tested:5};
export const EVIDENCE_BANDS=[
 {id:'repeatable',label:'Repeatable evidence',min:24,max:30,description:'Customers have already committed, paid, or received the outcome you promise.',next:'Repeat the motion that worked before you add a new channel or feature.'},
 {id:'building',label:'Building evidence',min:16,max:23,description:'Some of the six areas have a real signal. The gaps are specific enough to test.',next:'Run the one experiment below before you widen the work.'},
 {id:'early',label:'Early signal',min:8,max:15,description:'You have heard interest, or started a test. Little of it is a commitment yet.',next:'Turn the thinnest area into one conversation you can count.'},
 {id:'untested',label:'Mostly untested',min:0,max:7,description:'The offer is still mostly a hypothesis. That is a normal place to start.',next:'Gather evidence in the thinnest area before you build more.'}
];
export function responseLabel(value){
 return {'not-yet':'Not in place yet',unsure:'Not sure',early:'Early signal',tested:'Customers have done it'}[value]||'Not answered';
}
export function evidenceScore(state){
 const answers=state?.quickAnswers||{};
 const areas=QUICK_QUESTIONS.map(q=>{
  const response=answers[q.id];
  const known=EVIDENCE_POINTS[response]!==undefined;
  return {id:q.id,name:q.area,category:q.category,response:known?response:null,points:known?EVIDENCE_POINTS[response]:0,max:5};
 });
 const complete=quickSummary(state||{quickAnswers:{}}).complete;
 const total=complete?areas.reduce((n,a)=>n+a.points,0):null;
 const band=complete?EVIDENCE_BANDS.find(b=>total>=b.min&&total<=b.max):null;
 return {complete,total,max:30,band,areas};
}
export function weakestAreas(state,data){
 const full=summary(state,data);
 if(full.complete){
  return [...full.categories].sort((a,b)=>a.score-b.score||a.title.localeCompare(b.title)).slice(0,3)
   .map(c=>({id:c.id,name:c.title,score:c.score,max:25,note:`${c.score} of 25`}));
 }
 const evidence=evidenceScore(state);
 if(!evidence.complete) return [];
 return evidence.areas.filter(a=>a.points<5).sort((a,b)=>a.points-b.points||a.name.localeCompare(b.name)).slice(0,3)
  .map(a=>({id:a.id,name:a.name,score:a.points,max:5,note:responseLabel(a.response)}));
}
export function fourMoves(answers={}){
 const text=id=>(answers[id]||'').trim();
 const parts=['problem-customer','problem-problem','problem-method','problem-outcome'].map(text);
 const sentence=parts.some(Boolean)?`We help ${parts[0]||'…'} solve ${parts[1]||'…'} by ${parts[2]||'…'} so they can ${parts[3]||'…'}.`:'';
 const steps=[['Lead','process-lead'],['Conversation','process-conversation'],['Offer','process-offer'],['Decision','process-decision'],['Close','process-close']]
  .map(([label,id])=>[label,text(id)]).filter(([,value])=>value);
 return [
  {number:1,id:'problem',title:'Write your problem in one sentence',text:sentence,prompt:'We help [customer] solve [problem] by [method] so they can [outcome].'},
  {number:2,id:'channels',title:'Pick one primary channel',text:text('channel-primary'),prompt:'Name the one place the next conversations will come from.'},
  {number:3,id:'pricing',title:'Say your price to a real prospect',text:text('price-aloud'),prompt:'Write the price you will say out loud, and to whom.'},
  {number:4,id:'funnel',title:'Put your sales process on one page',text:steps.map(([label,value])=>`${label}: ${value}`).join(' · '),prompt:'Lead, conversation, offer, decision, close.'}
 ];
}
export function ninetyDay(answers,data){
 return data.phases.map(phase=>({
  id:phase.id,fieldId:phase.fieldId,days:phase.days,name:phase.name,prompt:phase.prompt,
  text:(answers?.[phase.fieldId]||'').trim(),placeholder:phase.placeholder,workstreams:phase.workstreams
 }));
}
export function timingLabel(days){
 if(days<=7) return 'This week';
 if(days<=14) return 'Within two weeks';
 if(days<=21) return 'Within three weeks';
 return 'Within 30 days';
}
export function resultModel(state,data){
 const full=summary(state,data);
 const evidence=evidenceScore(state);
 const plan=selectedPlan(state,data);
 const useFull=full.complete;
 return {
  ready:useFull||evidence.complete,
  useFull,
  score:useFull?full.total:evidence.total,
  max:useFull?150:30,
  band:useFull?full.band:evidence.band,
  full,evidence,plan,
  experiment:plan.actions[0]||null,
  weakest:weakestAreas(state,data),
  moves:fourMoves(state.answers||{}),
  phases:ninetyDay(state.answers||{},data),
  name:(state.startupName||'').trim()
 };
}
export function reportPayload(state,data,date){
 const result=resultModel(state,data);
 const experiment=result.experiment;
 const action=experiment?.action;
 const sourceLine=result.plan.source==='full'
  ?'Chosen from the lowest scores on the 150-point scorecard.'
  :result.plan.complete?'Chosen from the six questions about what customers have done.':'Answer the six questions to get one experiment.';
 return {
  fictional:false,
  name:result.name||'Not named yet',
  date,
  ready:result.ready,
  useFull:result.useFull,
  score:result.ready?String(result.score):'–',
  max:String(result.max),
  band:result.band?.label||'No band yet',
  bandNote:result.band?.description||'Finish the six questions to see a score and a band.',
  bandNext:result.band?.next||'',
  scoreKind:result.useFull?'150-point scorecard':'Six-question evidence score',
  provisional:result.full.rated>0&&!result.full.complete,
  provisionalLine:result.full.rated>0&&!result.full.complete?`Full scorecard in progress: ${result.full.total} of 150 from ${result.full.rated} of 30 criteria. No launch-readiness band until all 30 are rated.`:'',
  evidenceLine:result.evidence.complete&&result.useFull?`Six-question evidence score: ${result.evidence.total} of 30, ${result.evidence.band.label}. This is separate from the 150-point band.`:(result.evidence.complete?'This band reads the six questions only. It is not a 150-point launch-readiness band.':''),
  weakest:result.weakest.map(area=>({name:area.name,note:area.note})),
  experiment:action?{
   title:action[0],
   why:experiment.reason||`${experiment.category} · ${experiment.name}${Number.isInteger(experiment.score)?' · '+experiment.score+'/5':''}`,
   detail:action[1],
   success:action[2],
   timing:timingLabel(action[5])
  }:null,
  sourceLine,
  moves:result.moves,
  phases:result.phases.map(phase=>({days:phase.days,name:phase.name,text:phase.text,placeholder:phase.placeholder,workstreams:phase.workstreams.join(', ')})),
  categories:result.full.rated?result.full.categories.map(c=>({title:c.title,score:c.score,max:25,rated:c.rated})):[],
  answers:result.evidence.areas.filter(area=>area.response).map(area=>({name:area.name,label:responseLabel(area.response),points:`${area.points} of 5`}))
 };
}
