import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {blankState,normaliseState,summary,priorities,demoState,ACTIONS,QUICK_QUESTIONS,QUICK_VALUES,quickSummary,quickPriorities,selectedPlan,evidenceScore,EVIDENCE_BANDS,weakestAreas,fourMoves,resultModel,reportPayload} from './model.mjs';
const data=JSON.parse(await readFile(new URL('./data.json',import.meta.url)));
const criteria=data.categories.flatMap(c=>c.criteria);
const stateAt=total=>{const s=blankState();let remaining=total;for(const c of criteria){s.scores[c.id]=Math.min(5,remaining);remaining-=s.scores[c.id];}return s;};

test('source framework is complete, uniquely keyed and actionable',()=>{
 assert.equal(data.categories.length,6);assert.equal(criteria.length,30);assert.equal(data.elements.length,20);
 assert.equal(new Set(criteria.map(c=>c.id)).size,30);
 for(const c of criteria){assert.ok(ACTIONS[c.id]);assert.ok(data.elements.some(e=>e.id===ACTIONS[c.id][3]));assert.ok(ACTIONS[c.id][5]<=30);}
 assert.ok(data.categories.every(c=>c.criteria.length===5));
});
test('unrated questions stay unknown and cannot produce a band or priorities',()=>{
 const s=blankState();assert.equal(summary(s,data).rated,0);assert.equal(summary(s,data).band,null);assert.deepEqual(priorities(s,data),[]);
 s.scores[criteria[0].id]=0;assert.equal(summary(s,data).rated,1);assert.equal(summary(s,data).total,0);assert.equal(summary(s,data).band,null);
 const all=stateAt(150);delete all.scores[criteria[29].id];assert.equal(summary(all,data).total,145);assert.equal(summary(all,data).band,null);assert.deepEqual(priorities(all,data),[]);
});
test('all original readiness band boundaries are retained',()=>{
 for(const [total,band] of [[0,'idea'],[69,'idea'],[70,'stalling'],[99,'stalling'],[100,'momentum'],[129,'momentum'],[130,'launch'],[150,'launch']]){
  const s=summary(stateAt(total),data);assert.equal(s.total,total);assert.equal(s.band.id,band);assert.equal(s.complete,true);
 }
});
test('sample adds to 104 with an explicit, stable three-action order',()=>{
 const s=demoState(data);assert.equal(summary(s,data).total,104);assert.deepEqual(summary(s,data).categories.map(c=>c.score),[20,18,14,21,12,19]);
 assert.deepEqual(priorities(s,data).map(p=>p.id),['cv-pricing','cv-sales','ge-channel']);
 s.scores['pg-clarity']=0;assert.equal(priorities(s,data)[0].id,'pg-clarity');
});
test('completing a task does not inflate the score or hide the evidence gap',()=>{
 const s=demoState(data);s.completed['cv-pricing']=true;assert.equal(summary(s,data).total,104);assert.equal(priorities(s,data)[0].id,'cv-pricing');
 s.scores['cv-pricing']=5;assert.equal(summary(s,data).total,108);assert.ok(!priorities(s,data).some(p=>p.id==='cv-pricing'));
});
test('fully proven assessment has no invented weaknesses',()=>{
 assert.deepEqual(priorities(stateAt(150),data),[]);
 assert.equal(priorities(stateAt(0),data).length,3);
});
test('backup restores known fields and rejects invalid scores and foreign keys',()=>{
 const input={version:2,startupName:'Example startup',scores:{'cv-pricing':0,'cv-sales':6,'pg-clarity':2.5,'pr-ux':'5',unknown:5},evidence:{'cv-pricing':'A note',unknown:'No'},answers:{'price-aloud':'Our pilot costs…',unknown:'No'},tasks:{'cv-pricing':{owner:'Me',date:'2026-12-17'}},completed:{'cv-pricing':true}};
 const s=normaliseState(input,data);assert.deepEqual(s.scores,{'cv-pricing':0});assert.deepEqual(s.evidence,{'cv-pricing':'A note'});assert.deepEqual(s.answers,{'price-aloud':'Our pilot costs…'});assert.equal(s.tasks['cv-pricing'].date,'2026-12-17');assert.equal(s.completed['cv-pricing'],true);
 assert.throws(()=>normaliseState({version:0},data));assert.throws(()=>normaliseState(null,data));
});
test('legacy version-one backup and current backup retain original workbook fields',()=>{
 const s=demoState(data);const restored=normaliseState(JSON.parse(JSON.stringify({...s,version:1})),data);assert.equal(summary(restored,data).total,104);assert.deepEqual(restored.answers,s.answers);
 for(const phase of data.phases){const s=blankState();s.answers[phase.fieldId]='Milestone';assert.equal(normaliseState(s,data).answers[phase.fieldId],'Milestone');}
});
test('resume locations survive a backup and stay inside the framework',()=>{
 const s=blankState();s.category=5;s.element=19;const restored=normaliseState(s,data);assert.equal(restored.category,5);assert.equal(restored.element,19);
 const legacy=normaliseState({version:1,scoreIndex:3,stepIndex:12},data);assert.equal(legacy.category,3);assert.equal(legacy.element,12);
 const invalid=normaliseState({version:2,category:200,element:-5},data);assert.equal(invalid.category,5);assert.equal(invalid.element,0);
});

test('six short prompts cover six distinct decisions and all actions have workbook destinations',()=>{
 assert.equal(QUICK_QUESTIONS.length,6);assert.equal(new Set(QUICK_QUESTIONS.map(q=>q.id)).size,6);
 for(const q of QUICK_QUESTIONS){assert.equal(q.options.length,3);for(const id of q.criteria)assert.ok(ACTIONS[id]);}
});
test('six quick answers can produce a plan without fabricating any full scores',()=>{
 const s=blankState();for(const q of QUICK_QUESTIONS)s.quickAnswers[q.id]='early';
 assert.equal(quickSummary(s).complete,true);assert.equal(summary(s,data).rated,0);assert.equal(summary(s,data).band,null);
 assert.equal(quickPriorities(s).length,3);assert.equal(selectedPlan(s,data).source,'quick');
 assert.equal(quickPriorities(s)[0].id,'cv-pricing');
});
test('unknown answers remain explicit unknowns, not failure scores',()=>{
 const s=blankState();for(const q of QUICK_QUESTIONS)s.quickAnswers[q.id]='unsure';
 assert.deepEqual(quickSummary(s),{answered:6,supported:0,unsure:6,complete:true});assert.deepEqual(s.scores,{});
 assert.ok(quickPriorities(s).every(p=>p.response==='unsure'&&p.reason.includes('unsure')));
 delete s.quickAnswers.demand;assert.equal(quickSummary(s).complete,false);assert.deepEqual(quickPriorities(s),[]);
});
test('quick priorities respect response context and do not invent gaps when all signals are present',()=>{
 const s=blankState();for(const q of QUICK_QUESTIONS)s.quickAnswers[q.id]='tested';
 assert.deepEqual(quickPriorities(s),[]);s.quickAnswers.price='not-yet';assert.equal(quickPriorities(s)[0].id,'cv-revenue');
 s.quickAnswers.price='early';assert.equal(quickPriorities(s)[0].id,'cv-pricing');
 s.quickAnswers.nextTest='not-yet';assert.equal(quickPriorities(s)[0].id,'fo-speed');
});
test('quick completion does not inflate either assessment or suppress the evidence gap',()=>{
 const s=demoState(data);const before=JSON.stringify(s.scores);s.completed['cv-pricing']=true;
 assert.equal(quickPriorities(s)[0].id,'cv-pricing');assert.equal(JSON.stringify(s.scores),before);assert.equal(summary(s,data).total,104);
});
test('old version-two backups retain their full scores without inferred quick answers',()=>{
 const old=demoState(data);delete old.quickAnswers;delete old.quickIndex;delete old.assessmentMode;delete old.planSource;old.version=2;
 const s=normaliseState(old,data);assert.equal(summary(s,data).total,104);assert.deepEqual(s.quickAnswers,{});assert.equal(s.assessmentMode,'full');assert.equal(selectedPlan(s,data).source,'full');
});
test('new backups retain quick answers, owners, dates and resume location',()=>{
 const s=demoState(data);s.quickIndex=4;s.quickAnswers.delivery='unsure';s.tasks['cv-pricing']={owner:'Me',date:'2026-12-17'};
 const restored=normaliseState(JSON.parse(JSON.stringify(s)),data);assert.deepEqual(restored.quickAnswers,s.quickAnswers);assert.equal(restored.quickIndex,4);assert.deepEqual(restored.tasks,s.tasks);assert.equal(restored.assessmentMode,'quick');
});
test('invalid quick values and foreign fields are ignored on restore',()=>{
 const s=normaliseState({version:3,quickIndex:88,quickAnswers:{demand:0,price:'unsure',other:'early'},assessmentMode:'bad',planSource:'bad'},data);
 assert.deepEqual(s.quickAnswers,{price:'unsure'});assert.equal(s.quickIndex,5);assert.equal(s.assessmentMode,'quick');assert.equal(s.planSource,'quick');
});
test('plan provenance stays explicit when both assessments exist',()=>{
 const s=demoState(data);assert.equal(selectedPlan(s,data).source,'quick');
 s.planSource='full';assert.equal(selectedPlan(s,data).source,'full');
 delete s.scores['pg-clarity'];assert.equal(selectedPlan(s,data).source,'quick');
});

function withQuick(points){
 const s=blankState();
 const values=[];
 for(const [value,weight] of [['tested',5],['early',3],['unsure',1],['not-yet',0]]){
  while(points>=weight&&values.length<6){values.push(value);points-=weight;}
 }
 while(values.length<6) values.push('not-yet');
 QUICK_QUESTIONS.forEach((q,i)=>s.quickAnswers[q.id]=values[i]);
 return s;
}
test('six answers produce an evidence score and band without touching the 150-point scores',()=>{
 for(const [total,band] of [[0,'untested'],[7,'untested'],[8,'early'],[15,'early'],[16,'building'],[23,'building'],[24,'repeatable'],[30,'repeatable']]){
  const s=withQuick(total);
  const score=evidenceScore(s);
  assert.equal(score.complete,true);assert.equal(score.total,total);assert.equal(score.band.id,band);
  assert.deepEqual(s.scores,{});assert.equal(summary(s,data).band,null);
 }
 assert.equal(EVIDENCE_BANDS.length,4);
 const empty=blankState();assert.equal(evidenceScore(empty).complete,false);assert.equal(evidenceScore(empty).band,null);
});
test('a finished full scorecard leads with its band, and the sample weakest areas stay stable',()=>{
 const s=demoState(data);
 const result=resultModel(s,data);
 assert.equal(result.useFull,true);assert.equal(result.score,104);assert.equal(result.band.id,'momentum');
 assert.deepEqual(result.weakest.map(area=>area.name),['Commercial Viability','Go-To-Market Engine','Market Advantage']);
 assert.equal(result.experiment.action[0],'Test your price with five buyers');
 const report=reportPayload(s,data,'15 December 2026');
 assert.equal(report.band,'Momentum Building');assert.equal(report.score,'104');assert.equal(report.name,'Wattwise');
 assert.equal(report.moves.length,4);assert.equal(report.phases.length,3);
 assert.match(report.moves[0].text,/independent Australian retailers/);
});
test('quick-only results name an evidence band and the thinnest areas',()=>{
 const s=blankState();
 s.quickAnswers={demand:'tested',difference:'early',reach:'not-yet',delivery:'unsure',price:'early',nextTest:'tested'};
 const result=resultModel(s,data);
 assert.equal(result.useFull,false);assert.equal(result.score,17);assert.equal(result.band.id,'building');
 assert.equal(result.weakest[0].name,'Reaching buyers');
 assert.equal(result.experiment.id,'ge-channel');
 assert.equal(summary(s,data).rated,0);
});
test('four moves read workbook fields and stay blank when those fields are empty',()=>{
 const empty=fourMoves({});
 assert.deepEqual(empty.map(move=>move.title),['Write your problem in one sentence','Pick one primary channel','Say your price to a real prospect','Put your sales process on one page']);
 assert.ok(empty.every(move=>move.text===''));
 const filled=fourMoves({'price-aloud':'AUD 90 a month','channel-primary':'Founder outreach'});
 assert.equal(filled[1].text,'Founder outreach');assert.equal(filled[2].text,'AUD 90 a month');
});
test('backups keep the experiment log and the restored view',()=>{
 const s=demoState(data);s.view='result';s.log=[{title:'Test the price',area:'Willingness to pay',success:'Five conversations',at:'2026-12-15'},{title:''},{nope:true}];
 const restored=normaliseState(JSON.parse(JSON.stringify(s)),data);
 assert.equal(restored.view,'result');assert.equal(restored.log.length,1);assert.equal(restored.log[0].title,'Test the price');
 const legacy=normaliseState({version:2,view:'workbook',scores:{'cv-pricing':1}},data);
 assert.equal(legacy.view,'plan');assert.deepEqual(legacy.log,[]);
});
