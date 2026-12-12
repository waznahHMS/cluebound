import {cases,findCase,registerCase} from './cases.js';
import {start,answer,hint,advance,verdict,xp} from './engine.js';
import {load,save} from './storage.js';
import {initTheme} from './theme.js';
import {findLab,available,markLab,labCount} from './lab.js';
import {generateDocumentCase,validSource,writeDocumentCases} from './document-case.js';
import {fetchPdf,extractPdf} from './pdf-import.js';

const main=document.querySelector('#main');
let state=load(), route='', subjectFilter='All', wrong=false, showHint=false, gained=0, verdictDraft={choice:null,ids:[],reason:''}, verdictError='', storageOK=true;
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const attrs=(id,extra='')=>`data-action="${id}" ${extra}`;
const btn=(text,action,cls='',extra='')=>`<button class="btn ${cls}" type="button" ${attrs(action,extra)}>${esc(text)}</button>`;
const link=(text,to,cls='')=>`<a class="btn ${cls}" href="#${to}">${esc(text)}</a>`;
const badge=(text,cls='')=>`<span class="pill ${cls}">${esc(text)}</span>`;
const bar=(n,total)=>`<div class="progressbar" role="progressbar" aria-label="Evidence collected" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total}"><span style="width:${n/total*100}%"></span></div>`;
const head=(title,desc='')=>`<div class="section-head"><h1>${esc(title)}</h1><p class="lead">${esc(desc)}</p></div>`;
const panel=(title,body,extra='')=>`<section class="card">${extra}<h2>${esc(title)}</h2>${body}</section>`;
const artwork=c=> './assets/cases/'+(c.custom?'document':c.id)+'.svg';
const caseImage=c=>`<div class="case-cover"><img src="${artwork(c)}" alt="" loading="lazy"><span class="case-caption">CASE ${c.number} · ${esc(c.subject.toUpperCase())}</span></div>`;
const steps=(a,c)=>`<div class="game-steps" aria-label="Investigation stages">${c.stages.map((q,i)=>`<div class="game-step ${a.unlocked.includes(q.evidence.id)?'done':a.stage===i?'current':''}"><strong>${a.unlocked.includes(q.evidence.id)?'✓ ':''}Stage ${i+1}</strong>${esc(q.label)}</div>`).join('')}</div>`;
const cActive=()=>findCase(state.active?.id);
const labDrafts={};
function draftFor(id){return labDrafts[id]??=( {order:[],matches:{},selected:null,orderMessage:'',matchMessage:'',orderOK:false,matchOK:false} );}
function labLink(c){return findLab(c.id)?link('Open evidence lab','lab/'+c.id,'secondary'):''}
function labScreen(id){
  const c=findCase(id)||cActive();
  if(!c)return `${head('Evidence lab','Practice reconstructing and connecting academic evidence.')}<section class="card"><h2>Choose an investigation</h2><p>Unlock all three clues in a case to enter its lab.</p>${cases.map(x=>`<div class="log-row"><div><h3>${esc(x.title)}</h3><p class="muted">${esc(x.subject)}</p></div>${available(state,x)&&findLab(x.id)?labLink(x):link('Open case file','brief/'+x.id,'secondary')}</div>`).join('')}</section>`;
  const l=findLab(c.id);if(!l)return `${head('Evidence lab','The curated History and Physics cases include practical labs.')}<section class="card"><p>Imported cases use source reconstruction challenges. You can continue your imported investigation or open a curated case.</p>${link('Continue investigation','investigate')}${link('Browse cases','library','secondary')}</section>`;
  if(!available(state,c))return `${head('Evidence lab locked',c.title)}<section class="card"><h2>Collect all three clues first</h2><p>Once you uncover the evidence, return here for two hands-on detective challenges.</p>${link('Continue investigation','investigate')}${link('Browse cases','library','secondary')}</section>`;
  const d=draftFor(c.id),record=state.labs?.[c.id]||{},master=record.order&&record.match;
  const feedback=(message,ok)=>message?`<div role="status" class="feedback ${ok?'lab-success':'error'}">${esc(message)}</div>`:'';
  return `${head('The evidence lab',c.title+' / Practical detective training')}<section class="lab-banner"><div><p class="eyebrow">CASE ${esc(c.number)} · PRACTICAL CHALLENGES</p><h2>Prove your detective skills.</h2><p>Reconstruct the event, connect evidence and earn a case mastery badge. Optional — your verdict is always available.</p></div><div class="lab-stamp ${master?'earned':''}"><span>${master?'MASTERED':'MASTERY'}</span><strong>${master?'✓':'◇'}</strong><span>${Number(!!record.order)+Number(!!record.match)} / 2 activities</span></div></section>
  <div class="lab-grid">
  <section class="card lab-card"><p class="eyebrow">ACTIVITY 01 · RECONSTRUCTION</p><h2>${esc(l.title)}</h2><p>${esc(l.prompt)}</p>${record.order?badge('RECONSTRUCTED','good'):badge('NOT YET SOLVED')}
  <h3 class="lab-label">Evidence fragments</h3><div class="lab-pool">${l.cards.map(x=>`<button type="button" class="lab-fragment" data-action="lab-add" data-case="${c.id}" data-item="${x.id}" ${d.order.includes(x.id)?'disabled':''}><span class="lab-plus">${d.order.includes(x.id)?'✓':'+'}</span>${esc(x.text)}</button>`).join('')}</div>
  <h3 class="lab-label">Your reconstruction <span class="muted">${d.order.length}/${l.order.length}</span></h3><div class="lab-timeline">${l.order.map((_,i)=>{const item=l.cards.find(x=>x.id===d.order[i]);return `<div class="lab-slot"><span class="slot-num">${String(i+1).padStart(2,'0')}</span>${item?`<span>${esc(item.text)}</span><button type="button" class="lab-remove" aria-label="Remove step ${i+1}" data-action="lab-remove" data-case="${c.id}" data-item="${item.id}">×</button>`:'<span class="muted">Select the next fragment</span>'}</div>`}).join('')}</div>
  ${feedback(d.orderMessage,d.orderOK)}<div class="actions"><button type="button" class="btn" data-action="lab-check" data-mode="order" data-case="${c.id}" ${d.order.length!==l.order.length?'disabled':''}>Check reconstruction</button>${btn('Reset','lab-reset','secondary',`data-mode="order" data-case="${c.id}"`)}</div></section>
  <section class="card lab-card"><p class="eyebrow">ACTIVITY 02 · EVIDENCE CONNECTIONS</p><h2>${esc(l.matchTitle)}</h2><p>${esc(l.matchPrompt)}</p>${record.match?badge('CONNECTIONS VERIFIED','good'):badge('NOT YET SOLVED')}
  <h3 class="lab-label">1. Select a clue</h3><div class="lab-pool">${c.stages.map(q=>{const key=q.evidence.id;const target=l.concepts.find(t=>t.id===d.matches[key]);return `<button type="button" class="lab-fragment lab-match ${d.selected===key?'selected':''}" data-action="lab-select" data-case="${c.id}" data-item="${key}" aria-pressed="${d.selected===key}"><span class="lab-plus">${target?'✓':'◇'}</span><span><strong>${esc(q.evidence.title)}</strong><small>${target?'Linked to: '+esc(target.text):esc(q.evidence.note)}</small></span></button>`}).join('')}</div>
  <h3 class="lab-label">2. Link its interpretation</h3><div class="lab-pool">${l.concepts.map(x=>`<button type="button" class="lab-fragment lab-target" data-action="lab-link" data-case="${c.id}" data-item="${x.id}" ${!d.selected?'disabled':''}><span class="lab-plus">↗</span>${esc(x.text)}</button>`).join('')}</div>
  ${feedback(d.matchMessage,d.matchOK)}<div class="actions"><button type="button" class="btn" data-action="lab-check" data-mode="match" data-case="${c.id}" ${Object.keys(d.matches).length!==c.stages.length?'disabled':''}>Verify connections</button>${btn('Reset','lab-reset','secondary',`data-mode="match" data-case="${c.id}"`)}</div></section></div>
  ${master?`<section class="card lab-celebrate"><span class="lab-medal" aria-hidden="true">✓</span><div><h2>Master detective badge earned!</h2><p>You reconstructed the case and verified all its connections. Your badge is saved in My progress.</p></div></section>`:''}
  <section class="card"><h2>Field notebook</h2><p class="muted">Record what surprised you, or jot down a useful explanation before submitting the verdict. Notes are local to this device.</p><label for="lab-journal" class="eyebrow">YOUR INVESTIGATION NOTES</label><textarea id="lab-journal" data-case="${c.id}" maxlength="2000" rows="4" placeholder="My key finding is…">${esc(state.journal?.[c.id]||'')}</textarea><p class="small muted" id="journal-status" role="status">Changes save automatically.</p><div class="actions">${state.active?.id===c.id&&state.active.phase==='clue'?link('Return to final clue','investigate'):state.active?.id===c.id&&state.active.phase==='verdict'?link('Build final verdict','verdict'):state.completed[c.id]?link('Review debrief','debrief/'+c.id):link('Return to investigation','investigate')}${link('Back to case library','library','secondary')}</div></section>`;
}
function handleLab(action,b){
  const c=findCase(b.dataset.case);if(!available(state,c))return;const l=findLab(c.id),d=draftFor(c.id),item=b.dataset.item,mode=b.dataset.mode;
  if(action==='lab-add'&&l.cards.some(x=>x.id===item)&&!d.order.includes(item)){d.order.push(item);d.orderMessage='';}
  else if(action==='lab-remove'){d.order=d.order.filter(x=>x!==item);d.orderMessage='';}
  else if(action==='lab-select'&&c.stages.some(q=>q.evidence.id===item)){d.selected=d.selected===item?null:item;d.matchMessage='';}
  else if(action==='lab-link'&&d.selected&&l.concepts.some(x=>x.id===item)){for(const k of Object.keys(d.matches))if(d.matches[k]===item)delete d.matches[k];d.matches[d.selected]=item;d.selected=null;d.matchMessage='';}
  else if(action==='lab-reset'){if(mode==='order'){d.order=[];d.orderMessage='';}else{d.matches={};d.selected=null;d.matchMessage='';}}
  else if(action==='lab-check'&&['order','match'].includes(mode)){const result=markLab(state,c,mode,mode==='order'?d.order:d.matches);if(result.ok)commit(result.state);if(mode==='order'){d.orderOK=result.ok;d.orderMessage=result.ok?'Reconstruction verified! You followed the evidence in the correct order.':l.orderFeedback;}else{d.matchOK=result.ok;d.matchMessage=result.ok?'Connections verified! Each clue supports the right interpretation.':l.matchFeedback;}}
  render();const next=[...main.querySelectorAll('[data-action]')].find(x=>x.dataset.action===action&&x.dataset.item===item&&x.dataset.mode===mode&&!x.disabled);if(next)next.focus();else if(action==='lab-add')main.querySelector('.lab-fragment:not(:disabled)')?.focus();else if(action==='lab-select')main.querySelector('.lab-target:not(:disabled)')?.focus();else if(action==='lab-link')main.querySelector('.lab-match:not([aria-pressed=true])')?.focus();else main.focus();
}

const commit=s=>{state=s;storageOK=save(s)};
const go=(next)=>{if(location.hash==='#'+next){render();main.focus()}else location.hash=next};
const resetTransient=()=>{wrong=false;showHint=false;gained=0;verdictDraft={choice:null,ids:[],reason:''};verdictError=''};
const reading=c=>`<p class="small muted">${esc(c.sourceNote)}</p>${c.reading.length?`<ul>${c.reading.map(r=>`<li><a class="inline-link" target="_blank" rel="noopener noreferrer" href="${esc(r.url)}">${esc(r.label)}</a></li>`).join('')}</ul>`: ""}`;

function shell(){
  document.querySelector('#xp').textContent=xp(state)+' XP';
  const nav=route==='brief'||route==='welcome'?'library':route==='investigate'||route==='verdict'?'investigate':route==='debrief'?'progress':route==='resume'?'progress':route;
  document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  const a=state.active,c=cActive();
  document.querySelector('#active-case').innerHTML=a&&a.phase!=='closed'?`<div class="active"><p class="eyebrow">ACTIVE CASE</p><h3>${esc(c.title)}</h3><p class="small muted">${a.unlocked.length} / ${c.stages.length} clues</p>${bar(a.unlocked.length,c.stages.length)}<a href="#progress">Save &amp; exit</a></div>`:'';
}
function welcome(){
  return `<div class="stack"><section class="hero"><div><p class="eyebrow">THE STUDY ARCHIVE</p><h1>Don't memorize.<br>Investigate.</h1><p>Turn your study sessions into mysteries. Solve academic challenges, uncover clues and build an evidence-based verdict.</p><div class="actions">${link('Open case library','library','secondary')}${state.active&&state.active.phase!=='closed'?link('Resume case','resume','secondary'):''}</div></div><div class="folio"><div class="folio-inner"><p class="eyebrow">CASE 001</p><h2>The Road<br>to War</h2><p class="small">HISTORY / FIELD FILE</p></div></div></section><div class="grid3">${[['Investigate','Read a case brief.'],['Uncover','Solve challenges, earn clues and try evidence puzzles.'],['Conclude','Connect evidence and receive feedback.']].map(([a,b],i)=>panel(a,`<p>${b}</p>`,badge('0'+(i+1)))).join('')}</div><p class="small muted">No account needed. Progress stays on this device. No AI service or personal information required.</p></div>`;
}
function caseCards(search=''){
  const filtered=cases.filter(c=>(subjectFilter==='All'||c.subject===subjectFilter)&&[c.title,c.subject,c.summary].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  return filtered.length?filtered.map(c=>`<article class="card case-card">${caseImage(c)}<div>${badge(state.completed[c.id]?'CASE CLOSED':'READY TO OPEN',state.completed[c.id]?'good':'dark')}</div><h2>${esc(c.title)}</h2><p>${esc(c.summary)}</p><p class="small muted">${c.stages.length} challenges · ${esc(c.duration)} · ${esc(c.difficulty)}</p><div class="actions">${link('Open case','brief/'+c.id)}</div></article>`).join(''):'<p>No matching case. Try another search.</p>';
}
function library(){
  return `${head('The case library','Pick a mystery to investigate. Each case is built around a learning topic.')}<div class="stack"><section class="card import-promo"><div><p class="eyebrow">YOUR OWN STUDY MATERIAL</p><h2>Turn a PDF into a case</h2><p>Create a source-recall investigation from an accessible public PDF, a local document or pasted text.</p></div>${link('Import a document','import')}</section><label for="case-search" class="eyebrow">SEARCH CASES</label><input id="case-search" class="search" type="search" placeholder="Search cases by title or topic"><div class="filters" aria-label="Filter by subject">${["All",...new Set(cases.map(c=>c.subject))].map(v=>`<button class="filter" type="button" data-action="filter" data-subject="${v}" aria-pressed="${subjectFilter===v}">${esc(v)}</button>`).join("")}</div><div id="case-results" class="grid3 case-grid">${caseCards()}</div><section class="card"><h3>More ways to investigate.</h3><p class="muted">Investigate History, Physics or your own imported study material.</p></section></div>`;
}
function briefing(id){
  const c=findCase(id);
  if(!c)return empty('Case not found');
  const same=state.active?.id===c.id&&state.active.phase!=='closed';
  return `${head(c.title,`Case ${c.number} / ${c.subject} / ${c.difficulty} / ${c.duration}`)}<div class="case-banner"><img src="${artwork(c)}" alt=""><span class="case-caption">CASE ${c.number} / ${esc(c.subject)}</span></div><div class="grid2"><section class="card">${badge('CONFIDENTIAL FILE','dark')}<h2>Your assignment</h2><p class="lead">${esc(c.briefing)}</p><h3>Learning objectives</h3><ol>${c.objectives.map(v=>`<li>${esc(v)}</li>`).join('')}</ol><div class="note"><h3>Reading and sources</h3>${reading(c)}</div><div class="actions">${btn(same?'Resume investigation':'Begin investigation',same?'resume':'start','',`data-case="${c.id}"`)}${link('Back to library','library','secondary')}</div></section><div class="stack">${panel('Case structure',`<p>${c.stages.length} questions, ${c.stages.length} clues and one final verdict.</p>`,badge('FIELD GUIDE'))}${panel('Your toolkit','<p>Evidence board, optional hints and a debrief. Curated cases also include the hands-on evidence lab. Progress is saved locally when available.</p>',badge('NO TIMER'))}</div></div>`;
}
function empty(title='No investigation yet'){
  return `${head(title,'Open a case to begin learning.')}<div class="card"><p>There is no active case on this device.</p>${link('Open case library','library')}</div>`;
}
function investigate(){
  const a=state.active,c=cActive();
  if(!c)return empty();
  if(a.phase==='closed')return debrief(c.id);
  if(a.phase==='verdict')return verdictScreen();
  const q=c.stages[a.stage];
  if(a.phase==='clue')return `${head('A new clue uncovered',`Case ${c.number} / Challenge ${a.stage+1} of ${c.stages.length} completed`)}<section class="card">${badge('CORRECT ANSWER','good')}<h2>Evidence ${String(a.stage+1).padStart(2,'0')}: ${esc(q.evidence.title)}</h2><p class="lead">${esc(q.evidence.text)}</p><div class="note"><p class="eyebrow">WHY THIS MATTERS</p><p>${esc(q.rationale)}</p>${reading(c)}</div><p class="reward">${gained? '+'+gained+' XP · ':''}${a.unlocked.length} of ${c.stages.length} clues collected</p>${bar(a.unlocked.length,c.stages.length)}<div class="actions">${btn(a.stage===c.stages.length-1?'Proceed to verdict':'Continue investigation','advance')}${link('View evidence board','evidence','secondary')}${a.unlocked.length===c.stages.length?labLink(c):''}</div></section>`;
  return `${head(c.title,`Case ${c.number} / ${c.subject} / Challenge ${a.stage+1} of ${c.stages.length}`)}${steps(a,c)}${bar(a.unlocked.length,c.stages.length)}<p class="small muted">${esc(q.label)} · ${a.stage+1} / ${c.stages.length}</p><div class="grid2"><section class="card"><p class="eyebrow">FIELD QUESTION ${String(a.stage+1).padStart(2,'0')}</p><h2>${esc(q.question)}</h2><form id="answer-form"><fieldset class="fieldset"><legend>Select one answer</legend>${q.choices.map((v,i)=>`<label class="choice"><input type="radio" name="answer" value="${i}" required><span>${esc(v)}</span></label>`).join('')}</fieldset>${wrong?'<div class="feedback error" role="status"><strong>Not quite.</strong> You can try again. Review the hint if needed.</div>':''}${showHint?`<div class="feedback" role="status"><strong>Hint:</strong> ${esc(q.hint)}</div>`:''}<div class="actions"><button type="submit" class="btn" id="submit-answer" disabled>Submit answer</button>${btn(showHint?'Hide hint':'Get a hint','hint','secondary')}</div></form></section><div class="stack">${panel('Evidence file','<p>Solve the challenge to unlock the next evidence card.</p>',badge('LOCKED'))}${panel('Case notes','<p>Collect facts before drawing a conclusion. Each clue helps you understand the wider story.</p>')}</div></div>`;
}
function evidenceBoard(){
  const a=state.active,c=cActive();
  if(!c)return empty();
  const all=a.unlocked.length===c.stages.length;
  return `${head('The evidence board','Review unlocked facts and connect them before submitting a verdict.')}<section class="card"><div class="split"><strong>Case ${c.number} · ${esc(c.title)}</strong><span class="reward">${a.unlocked.length} / ${c.stages.length} collected</span></div>${bar(a.unlocked.length,c.stages.length)}</section><div class="grid3 compact">${c.stages.map((q,i)=>{const open=a.unlocked.includes(q.evidence.id);return `<article class="card ${open?'':'locked'}">${badge(open?'EVIDENCE '+String(i+1).padStart(2,'0'):'LOCKED',open?'dark':'')}<h2>${open?esc(q.evidence.title):'Unknown evidence'}</h2><p>${open?esc(q.evidence.text):'Complete the corresponding challenge to reveal this clue.'}</p>${open?`<p class="small muted">${esc(q.evidence.note)}</p>`:''}</article>`}).join('')}</div><section class="card compact"><h2>Connect the evidence</h2><p>${all?esc(c.verdict.question):'Find all clues before building a final verdict.'}</p><div class="actions">${a.phase==='closed'?link('Review debrief','debrief/'+c.id):a.phase==='clue' ? link('Return to clue','investigate'):all?link('Build final verdict','verdict'):link('Return to investigation','investigate')}${all?labLink(c):''}</div></section>`;
}
function verdictScreen(){
  const a=state.active,c=cActive();if(!c)return empty();
  if(a.phase==='closed')return debrief(c.id);
  if(a.phase!=='verdict')return `${head('Verdict locked','Collect all evidence before delivering a verdict.')}<div class="card">${link('Return to investigation','investigate')}</div>`;
  const v=c.verdict;
  return `${head('Deliver your verdict',`Case ${c.number} / All ${c.stages.length} clues unlocked`)}${verdictError?`<div class="feedback error" role="alert"><strong>Reopen your reasoning.</strong> ${esc(verdictError)}</div>`:''}<form id="verdict-form" class="grid2"><section class="card"><h2>${esc(v.question)}</h2><fieldset class="fieldset"><legend>Choose a conclusion</legend>${v.choices.map((x,i)=>`<label class="choice"><input type="radio" name="verdict" required value="${i}" ${verdictDraft.choice===i?'checked':''}><span>${esc(x)}</span></label>`).join('')}</fieldset><label for="reason"><strong>Explain your reasoning</strong></label><p class="small muted">Write at least one sentence connecting the evidence. Your explanation is saved for reflection; automated grading checks the chosen conclusion and evidence selections, not the writing quality.</p><textarea id="reason" name="reason" required maxlength="1000" placeholder="Explain how the clues support your conclusion...">${esc(verdictDraft.reason)}</textarea><div class="actions"><button class="btn" type="submit">Submit verdict</button>${link('Review clues','evidence','secondary')}${labLink(c)}</div></section><section class="card"><h2>Evidence checklist</h2><p>Select each clue supporting your conclusion.</p><fieldset class="fieldset"><legend>Supporting evidence</legend>${c.stages.map(q=>`<label class="choice"><input type="checkbox" name="evidence" value="${q.evidence.id}" ${verdictDraft.ids.includes(q.evidence.id)?'checked':''}><span>${esc(q.evidence.title)}</span></label>`).join('')}</fieldset></section></form>`;
}
function debrief(id){
  const c=findCase(id),r=state.completed[id];if(!c||!r)return empty('Case not completed');
  return `${head('Case closed.',c.title+' / Investigation completed')}<div class="closed"><p class="eyebrow">INVESTIGATION COMPLETE</p><h2>You connected the clues.</h2><p>${c.stages.length} / ${c.stages.length} evidence items · Verdict accepted · ${c.stages.length*40} possible XP from this case</p></div><div class="grid2 compact"><section class="card"><h2>What you learned</h2>${c.stages.map((q,i)=>`<h3>${i+1}. ${esc(q.evidence.title)}</h3><p>${esc(q.rationale)}</p>`).join('')}<div class="note"><strong>Model conclusion</strong><p>${esc(c.verdict.explanation)}</p><strong>Your reasoning</strong><p>${esc(r.reason)}</p></div>${reading(c)}</section><div class="stack">${panel('Investigation summary',`<p><strong>${r.wrong}</strong> incorrect attempts</p><p><strong>${r.hints}</strong> hints requested</p><p class="small muted">XP is awarded once per unique clue, including across replays.</p>`)}${panel('Next steps',`<div class="actions">${btn('Replay case','restart','',`data-case="${id}"`)}${link('Back to case library','library','secondary')}${labLink(c)}</div>`)}</div></div>`;
}
function progress(){
  const a=state.active,c=cActive();
  return `${head('My investigation log','Local progress on this device. Come back whenever you are ready.')}<div class="grid3 progress-stats">${[['XP earned',xp(state)],['Cases closed',Object.keys(state.completed).length],['Unique clues collected',Object.keys(state.earned).length],['Master detective badges',labCount(state)]].map(([l,n])=>`<div class="card"><p class="muted">${l}</p><div class="stat">${n}</div></div>`).join('')}</div><section class="card compact"><h2>Case history</h2>${a&&a.phase!=='closed'?`<div class="log-row"><div>${badge('IN PROGRESS')}<h3>${esc(c.title)}</h3><p class="muted">${a.unlocked.length} / ${c.stages.length} clues</p></div>${link('Resume case','resume')}</div>`:''}${Object.keys(state.completed).map(id=>{const item=findCase(id);return `<div class="log-row"><div>${badge('CLOSED','good')}<h3>${esc(item.title)}</h3><p class="muted">${esc(item.subject)} · ${item.stages.length} / ${item.stages.length} clues</p></div>${link('Review debrief','debrief/'+id,'secondary')}${available(state,item)?labLink(item):''}</div>`}).join('')}${!a&&!Object.keys(state.completed).length?'<p>No investigations recorded yet.</p>':''}<div class="actions">${link('Open case library','library','secondary')}</div></section>`;
}
function resume(){
  const a=state.active,c=cActive();if(!c)return empty();
  if(a.phase==='closed')return debrief(c.id);
  return `${head('Pick up where you left off','Your investigation is saved on this device when local storage is available.')}<section class="card">${badge('IN PROGRESS','dark')}<h2>${esc(c.title)}</h2><p class="lead">${a.unlocked.length} of ${c.stages.length} evidence items collected.</p>${bar(a.unlocked.length,c.stages.length)}<div class="actions">${btn('Resume investigation','resume')}${btn('Restart case','restart','secondary',`data-case="${c.id}"`)}</div><p class="small muted compact">Restart resets this attempt. Previously earned XP is not duplicated.</p></section>`;
}
let importDraft=null,importMessage='',importBusy=false,importInputs={title:'',url:'',text:''};
function documentImporter(){
 const count=cases.filter(c=>c.custom).length;
 return `${head('Import study material','Turn the source itself into an investigation.')}<section class="card import-promo"><div><p class="eyebrow">DOCUMENT DETECTIVE</p><h2>Bring a real PDF to the archive.</h2><p>Read three source excerpts, reconstruct missing terms and deliver your own explanation. No AI API or account required.</p></div>${badge(count+' / 10 saved cases')}</section>
 <div class="grid2 compact"><form id="import-form" class="card"><h2>Choose your source</h2><p class="small"><a class="inline-link" href="./docs/sample-study-notes.pdf" download>Download a sample PDF</a> to try the importer.</p><label for="doc-title" class="eyebrow">CASE TITLE (OPTIONAL)</label><input id="doc-title" name="title" class="search" maxlength="80" value="${esc(importInputs.title)}" placeholder="e.g. My climate policy notes">
 <label for="doc-url" class="eyebrow import-label">PUBLIC PDF LINK</label><input id="doc-url" name="url" class="search" type="url" value="${esc(importInputs.url)}" placeholder="https://example.org/document.pdf"><p class="small muted">The website must allow cross-origin access. If it does not, use the file upload below.</p>
 <label for="doc-file" class="eyebrow import-label">OR UPLOAD A PDF</label><input id="doc-file" name="file" type="file" accept=".pdf,application/pdf" class="doc-file"><p class="small muted">Text-based PDFs only; up to 12 MB and the first 20 pages. Scanned images need OCR first.</p>
 <label for="doc-text" class="eyebrow import-label">OR PASTE A STUDY EXCERPT</label><textarea name="text" id="doc-text" rows="5" maxlength="30000" placeholder="Paste at least three complete English sentences…">${esc(importInputs.text)}</textarea>
 <p class="small muted">Only one source: pasted text takes priority, then file, then URL. Use material you are allowed to study or share.</p>
 <div class="actions"><button class="btn" type="submit" ${importBusy||count>=10?'disabled':''}>${importBusy?'Reading document…':'Generate case preview'}</button>${link('Back to library','library','secondary')}</div><p id="import-status" role="status" class="small muted">${esc(importMessage)}</p></form>
 <aside class="card"><h2>What happens?</h2><ol><li>Extract readable text from the source.</li><li>Choose three distinct excerpts.</li><li>Mask a key term in each excerpt.</li><li>Review and save your case.</li></ol><p class="note">The generated questions are rule-based recall practice, not AI subject analysis. PDF content is processed locally in your browser. The app saves excerpts, not the entire PDF.</p></aside></div>
 ${importDraft?`<section class="card compact"><p class="eyebrow">PREVIEW · CHECK SOURCE ACCURACY</p><h2>${esc(importDraft.title)}</h2><p>Confirm that the extracted excerpts and answers make sense before saving. This is a snapshot of the source, not continuous live monitoring.</p>${importDraft.stages.map((q,i)=>`<div class="doc-preview"><h3>Challenge ${i+1}</h3><p>${esc(q.question)}</p><div class="note"><strong>Answer:</strong> ${esc(q.choices[q.correct])}<p>${esc(q.evidence.title)}: ${esc(q.evidence.text)}</p></div></div>`).join('')}<div class="actions">${btn('Save and open this case','import-save')}${btn('Discard preview','import-reset','secondary')}</div></section>`:''}`;
}
async function runImport(form){
 if(importBusy)return;
 const data=new FormData(form),title=String(data.get('title')||'').trim(),url=String(data.get('url')||'').trim(),file=data.get('file'),pasted=String(data.get('text')||'').trim();
 importInputs={title,url,text:pasted};importBusy=true;importDraft=null;importMessage='Reading source…';const update=t=>{importMessage=t;const el=main.querySelector('#import-status');if(el)el.textContent=t};
 const submit=form.querySelector('button[type="submit"]');if(submit)submit.disabled=true;update(importMessage);
 try{
   let pages,source='',fallback='Imported study document',info='';
   if(pasted){pages=[{page:null,text:pasted}];fallback='Pasted study notes';}
   else if(file&&file.size){if(file.size>12*1024*1024)throw new Error('PDF exceeds 12 MB.');fallback=file.name.replace(/\.pdf$/i,'');const r=await extractPdf(new Uint8Array(await file.arrayBuffer()),(n,total)=>update('Reading page '+n+' of '+total+'…'));pages=r.pages;info=r.readPages<r.totalPages?' (first '+r.readPages+' pages only)':'';}
   else if(url){source=validSource(url);if(!source)throw new Error('Enter a public HTTPS PDF URL.');fallback=decodeURIComponent(new URL(source).pathname.split('/').pop()||'Public PDF').replace(/\.pdf$/i,'');const r=await extractPdf(await fetchPdf(source),(n,total)=>update('Reading page '+n+' of '+total+'…'));pages=r.pages;info=r.readPages<r.totalPages?' (first '+r.readPages+' pages only)':'';}
   else throw new Error('Choose a PDF link, upload a PDF or paste study text.');
   importDraft=generateDocumentCase(title||fallback,pages,source);importMessage='Three challenges generated'+info+'. Review them below.';
 }catch(e){importMessage=e?.message||'Import failed. Try a local PDF or pasted text.';}finally{importBusy=false;if(route==='import')render();}
}
function saveImported(){
 if(!importDraft)return;
 const current=cases.filter(c=>c.custom);
 if(current.length>=10&&!findCase(importDraft.id)){importMessage='The local archive is full (10 imported cases).';render();return;}
 const existing=findCase(importDraft.id),list=existing?current:[...current,importDraft];
 if(!writeDocumentCases(list)){importMessage='Could not save the case locally. Check browser storage or use another browser.';render();return;}
 const c=registerCase(importDraft);importDraft=null;importMessage='';importInputs={title:'',url:'',text:''};subjectFilter='All';go('brief/'+c.id);
}

function render(){
  const [path,id]=(location.hash.slice(1)||'welcome').split('/');
  route=path;
  const views={welcome,library,brief:()=>briefing(id),investigate,evidence:evidenceBoard,verdict:verdictScreen,progress,resume,import:documentImporter,lab:()=>labScreen(id),debrief:()=>debrief(id)};
  if(!Object.hasOwn(views,path)){route='welcome';main.innerHTML=welcome()}else main.innerHTML=views[path]();
  if(!storageOK)main.insertAdjacentHTML('afterbegin','<p class="flash" role="alert">Local storage is unavailable. Progress may be lost when this page closes.</p>');
  shell();
}
main.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');if(!b)return;
  const action=b.dataset.action,id=b.dataset.case;
  if(action==='import-save'){saveImported();return;}
  if(action==='import-reset'){importDraft=null;importMessage='';render();return;}
  if(action.startsWith('lab-')){handleLab(action,b);return;}
  if(action==='filter'){
    subjectFilter=b.dataset.subject;
    for(const el of main.querySelectorAll('[data-action="filter"]'))el.setAttribute('aria-pressed',String(el.dataset.subject===subjectFilter));
    document.querySelector('#case-results').innerHTML=caseCards(document.querySelector('#case-search').value);
  }else if(action==='start'||action==='restart'){
    if(action==='restart'&&!confirm('Restart this case? Your current attempt will reset, but earned XP stays.'))return;
    if(action==='start'&&state.active&&state.active.phase!=='closed'&&state.active.id!==id&&!confirm('Start a different case? Your current attempt will be replaced.'))return;
    resetTransient();commit(start(state,id));go('investigate');
  }else if(action==='resume'){go(state.active?.phase==='verdict'?'verdict':'investigate')}
  else if(action==='hint'){
    showHint=!showHint;if(showHint)commit(hint(state));
    const selected=main.querySelector('[name="answer"]:checked')?.value;
    render();
    if(selected!==undefined){const input=main.querySelector('[name="answer"][value="'+selected+'"]');if(input){input.checked=true;main.querySelector('#submit-answer').disabled=false}}
    main.querySelector('[data-action="hint"]')?.focus();
  }else if(action==='advance'){
    wrong=false;showHint=false;gained=0;commit(advance(state));go(state.active.phase==='verdict'?'verdict':'investigate');
  }
});
main.addEventListener('input',e=>{
  if(e.target.id==='lab-journal'){const id=e.target.dataset.case;if(findCase(id)){commit({...state,journal:{...state.journal,[id]:e.target.value.slice(0,2000)}});main.querySelector('#journal-status').textContent=storageOK?'Saved on this device.':'Unable to save on this device.';}return;}
  if(e.target.id==='case-search')document.querySelector('#case-results').innerHTML=caseCards(e.target.value);
  if(e.target.name==='answer')document.querySelector('#submit-answer').disabled=false;
  if(e.target.closest('#verdict-form')){
    const form=e.target.closest('#verdict-form');const data=new FormData(form),v=data.get('verdict');
    verdictDraft={choice:v===null?null:Number(v),ids:data.getAll('evidence'),reason:String(data.get('reason')||'')};
  }
});
main.addEventListener('submit',e=>{
  e.preventDefault();if(e.target.id==='import-form'){runImport(e.target);return;}const data=new FormData(e.target);
  if(e.target.id==='answer-form'){
    const raw=data.get('answer');if(raw===null)return;
    const result=answer(state,Number(raw));commit(result.state);wrong=result.status==='wrong';gained=result.xp||0;
    if(!wrong)showHint=false;
    render();main.focus();
  }else if(e.target.id==='verdict-form'){
    const choice=data.get('verdict'),reason=String(data.get('reason')||''),ids=data.getAll('evidence');
    verdictDraft={choice:choice===null?null:Number(choice),ids,reason};
    const result=verdict(state,verdictDraft.choice,ids,reason);commit(result.state);
    if(result.status==='closed'){verdictError='';go('debrief/'+state.active.id)}
    else{verdictError=result.status==='incomplete'?'Choose a conclusion and write an explanation.':cActive().verdict.feedback+' Select all supporting clues.';render();main.focus()}
  }
});
window.addEventListener('hashchange',()=>{render();main.focus()});
initTheme();
render();
