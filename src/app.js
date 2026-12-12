import {cases,findCase} from './cases.js';
import {start,answer,hint,advance,verdict,xp} from './engine.js';
import {load,save} from './storage.js';

const main=document.querySelector('#main');
let state=load(), route='', wrong=false, showHint=false, gained=0, verdictDraft={choice:null,ids:[],reason:''}, verdictError='', storageOK=true;
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const attrs=(id,extra='')=>`data-action="${id}" ${extra}`;
const btn=(text,action,cls='',extra='')=>`<button class="btn ${cls}" type="button" ${attrs(action,extra)}>${esc(text)}</button>`;
const link=(text,to,cls='')=>`<a class="btn ${cls}" href="#${to}">${esc(text)}</a>`;
const badge=(text,cls='')=>`<span class="pill ${cls}">${esc(text)}</span>`;
const bar=(n,total)=>`<div class="progressbar" role="progressbar" aria-label="Evidence collected" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total}"><span style="width:${n/total*100}%"></span></div>`;
const head=(title,desc='')=>`<div class="section-head"><h1>${esc(title)}</h1><p class="lead">${esc(desc)}</p></div>`;
const panel=(title,body,extra='')=>`<section class="card">${extra}<h2>${esc(title)}</h2>${body}</section>`;
const cActive=()=>findCase(state.active?.id);
const commit=s=>{state=s;storageOK=save(s)};
const go=(next)=>{if(location.hash==='#'+next){render();main.focus()}else location.hash=next};
const resetTransient=()=>{wrong=false;showHint=false;gained=0;verdictDraft={choice:null,ids:[],reason:''};verdictError=''};
const reading=c=>`<p class="small muted">${esc(c.sourceNote)}</p><ul>${c.reading.map(r=>`<li><a class="inline-link" target="_blank" rel="noopener noreferrer" href="${esc(r.url)}">${esc(r.label)}</a></li>`).join('')}</ul>`;

function shell(){
  document.querySelector('#xp').textContent=xp(state)+' XP';
  const nav=route==='brief'||route==='welcome'?'library':route==='investigate'||route==='verdict'?'investigate':route==='debrief'?'progress':route==='resume'?'progress':route;
  document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  const a=state.active,c=cActive();
  document.querySelector('#active-case').innerHTML=a&&a.phase!=='closed'?`<div class="active"><p class="eyebrow">ACTIVE CASE</p><h3>${esc(c.title)}</h3><p class="small muted">${a.unlocked.length} / ${c.stages.length} clues</p>${bar(a.unlocked.length,c.stages.length)}<a href="#progress">Save &amp; exit</a></div>`:'';
}
function welcome(){
  return `<div class="stack"><section class="hero"><div><p class="eyebrow">THE STUDY ARCHIVE</p><h1>Don't memorize.<br>Investigate.</h1><p>Turn your study sessions into mysteries. Solve academic challenges, uncover clues and build an evidence-based verdict.</p><div class="actions">${link('Open case library','library','secondary')}${state.active&&state.active.phase!=='closed'?link('Resume case','resume','secondary'):''}</div></div><div class="folio"><div class="folio-inner"><p class="eyebrow">CASE 001</p><h2>The Road<br>to War</h2><p class="small">HISTORY / FIELD FILE</p></div></div></section><div class="grid3">${[['Investigate','Read a case brief.'],['Uncover','Solve challenges and earn clues.'],['Conclude','Connect evidence and receive feedback.']].map(([a,b],i)=>panel(a,`<p>${b}</p>`,badge('0'+(i+1)))).join('')}</div><p class="small muted">No account needed. Progress stays on this device. No AI service or personal information required.</p></div>`;
}
function caseCards(search=''){
  const filtered=cases.filter(c=>[c.title,c.subject,c.summary].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  return filtered.length?filtered.map(c=>`<article class="card case-card"><div class="case-cover"><p class="eyebrow">CASE ${c.number}</p><h2>${esc(c.subject)}</h2></div><div>${badge(state.completed[c.id]?'CASE CLOSED':'READY TO OPEN',state.completed[c.id]?'good':'dark')}</div><h2>${esc(c.title)}</h2><p>${esc(c.summary)}</p><p class="small muted">${c.stages.length} challenges · ${esc(c.duration)} · ${esc(c.difficulty)}</p><div class="actions">${link('Open case','brief/'+c.id)}</div></article>`).join(''):'<p>No matching case. Try another search.</p>';
}
function library(){
  return `${head('The case library','Pick a mystery to investigate. Each case is built around a learning topic.')}<div class="stack"><label for="case-search" class="eyebrow">SEARCH CASES</label><input id="case-search" class="search" type="search" placeholder="Search cases by title or topic"><div id="case-results" class="grid3">${caseCards()}</div><section class="card"><h3>More cases are on the way.</h3><p class="muted">Science and additional History cases are planned. The sprint MVP includes one complete, playable investigation.</p></section></div>`;
}
function briefing(id){
  const c=findCase(id);
  if(!c)return empty('Case not found');
  const same=state.active?.id===c.id&&state.active.phase!=='closed';
  return `${head(c.title,`Case ${c.number} / ${c.subject} / ${c.difficulty} / ${c.duration}`)}<div class="grid2"><section class="card">${badge('CONFIDENTIAL FILE','dark')}<h2>Your assignment</h2><p class="lead">${esc(c.briefing)}</p><h3>Learning objectives</h3><ol>${c.objectives.map(v=>`<li>${esc(v)}</li>`).join('')}</ol><div class="note"><h3>Reading and sources</h3>${reading(c)}</div><div class="actions">${btn(same?'Resume investigation':'Begin investigation',same?'resume':'start','',`data-case="${c.id}"`)}${link('Back to library','library','secondary')}</div></section><div class="stack">${panel('Case structure',`<p>${c.stages.length} questions, ${c.stages.length} clues and one final verdict.</p>`,badge('FIELD GUIDE'))}${panel('Your toolkit','<p>Evidence board, optional hints and a debrief. Progress is saved locally when available.</p>',badge('NO TIMER'))}</div></div>`;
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
  if(a.phase==='clue')return `${head('A new clue uncovered',`Case ${c.number} / Challenge ${a.stage+1} of ${c.stages.length} completed`)}<section class="card">${badge('CORRECT ANSWER','good')}<h2>Evidence ${String(a.stage+1).padStart(2,'0')}: ${esc(q.evidence.title)}</h2><p class="lead">${esc(q.evidence.text)}</p><div class="note"><p class="eyebrow">WHY THIS MATTERS</p><p>${esc(q.rationale)}</p>${reading(c)}</div><p class="reward">${gained? '+'+gained+' XP · ':''}${a.unlocked.length} of ${c.stages.length} clues collected</p>${bar(a.unlocked.length,c.stages.length)}<div class="actions">${btn(a.stage===c.stages.length-1?'Proceed to verdict':'Continue investigation','advance')}${link('View evidence board','evidence','secondary')}</div></section>`;
  return `${head(c.title,`Case ${c.number} / ${c.subject} / Challenge ${a.stage+1} of ${c.stages.length}`)}${bar(a.unlocked.length,c.stages.length)}<p class="small muted">${esc(q.label)} · ${a.stage+1} / ${c.stages.length}</p><div class="grid2"><section class="card"><p class="eyebrow">FIELD QUESTION ${String(a.stage+1).padStart(2,'0')}</p><h2>${esc(q.question)}</h2><form id="answer-form"><fieldset class="fieldset"><legend>Select one answer</legend>${q.choices.map((v,i)=>`<label class="choice"><input type="radio" name="answer" value="${i}" required><span>${esc(v)}</span></label>`).join('')}</fieldset>${wrong?'<div class="feedback error" role="status"><strong>Not quite.</strong> You can try again. Review the hint if needed.</div>':''}${showHint?`<div class="feedback" role="status"><strong>Hint:</strong> ${esc(q.hint)}</div>`:''}<div class="actions"><button type="submit" class="btn" id="submit-answer" disabled>Submit answer</button>${btn(showHint?'Hide hint':'Get a hint','hint','secondary')}</div></form></section><div class="stack">${panel('Evidence file','<p>Solve the challenge to unlock the next evidence card.</p>',badge('LOCKED'))}${panel('Case notes','<p>Collect facts before drawing a conclusion. Each clue helps you understand the wider story.</p>')}</div></div>`;
}
function evidenceBoard(){
  const a=state.active,c=cActive();
  if(!c)return empty();
  const all=a.unlocked.length===c.stages.length;
  return `${head('The evidence board','Review unlocked facts and connect them before submitting a verdict.')}<section class="card"><div class="split"><strong>Case ${c.number} · ${esc(c.title)}</strong><span class="reward">${a.unlocked.length} / ${c.stages.length} collected</span></div>${bar(a.unlocked.length,c.stages.length)}</section><div class="grid3 compact">${c.stages.map((q,i)=>{const open=a.unlocked.includes(q.evidence.id);return `<article class="card ${open?'':'locked'}">${badge(open?'EVIDENCE '+String(i+1).padStart(2,'0'):'LOCKED',open?'dark':'')}<h2>${open?esc(q.evidence.title):'Unknown evidence'}</h2><p>${open?esc(q.evidence.text):'Complete the corresponding challenge to reveal this clue.'}</p>${open?`<p class="small muted">${esc(q.evidence.note)}</p>`:''}</article>`}).join('')}</div><section class="card compact"><h2>Connect the evidence</h2><p>${all?'Consider how the underlying conditions interacted with the immediate trigger.':'Find all clues before building a final verdict.'}</p><div class="actions">${a.phase==='closed'?link('Review debrief','debrief/'+c.id):a.phase==='clue' ? link('Return to clue','investigate'):all?link('Build final verdict','verdict'):link('Return to investigation','investigate')}</div></section>`;
}
function verdictScreen(){
  const a=state.active,c=cActive();if(!c)return empty();
  if(a.phase==='closed')return debrief(c.id);
  if(a.phase!=='verdict')return `${head('Verdict locked','Collect all evidence before delivering a verdict.')}<div class="card">${link('Return to investigation','investigate')}</div>`;
  const v=c.verdict;
  return `${head('Deliver your verdict',`Case ${c.number} / All ${c.stages.length} clues unlocked`)}${verdictError?`<div class="feedback error" role="alert"><strong>Reopen your reasoning.</strong> ${esc(verdictError)}</div>`:''}<form id="verdict-form" class="grid2"><section class="card"><h2>${esc(v.question)}</h2><fieldset class="fieldset"><legend>Choose a conclusion</legend>${v.choices.map((x,i)=>`<label class="choice"><input type="radio" name="verdict" required value="${i}" ${verdictDraft.choice===i?'checked':''}><span>${esc(x)}</span></label>`).join('')}</fieldset><label for="reason"><strong>Explain your reasoning</strong></label><p class="small muted">Write at least one sentence connecting the evidence. Your explanation is saved for reflection; automated grading checks the chosen conclusion and evidence selections, not the writing quality.</p><textarea id="reason" name="reason" required maxlength="1000" placeholder="Explain how the clues support your conclusion...">${esc(verdictDraft.reason)}</textarea><div class="actions"><button class="btn" type="submit">Submit verdict</button>${link('Review clues','evidence','secondary')}</div></section><section class="card"><h2>Evidence checklist</h2><p>Select each clue supporting your conclusion.</p><fieldset class="fieldset"><legend>Supporting evidence</legend>${c.stages.map(q=>`<label class="choice"><input type="checkbox" name="evidence" value="${q.evidence.id}" ${verdictDraft.ids.includes(q.evidence.id)?'checked':''}><span>${esc(q.evidence.title)}</span></label>`).join('')}</fieldset></section></form>`;
}
function debrief(id){
  const c=findCase(id),r=state.completed[id];if(!c||!r)return empty('Case not completed');
  return `${head('Case closed.',c.title+' / Investigation completed')}<div class="closed"><p class="eyebrow">INVESTIGATION COMPLETE</p><h2>You connected the clues.</h2><p>${c.stages.length} / ${c.stages.length} evidence items · Verdict accepted · ${c.stages.length*40} possible XP from this case</p></div><div class="grid2 compact"><section class="card"><h2>What you learned</h2>${c.stages.map((q,i)=>`<h3>${i+1}. ${esc(q.evidence.title)}</h3><p>${esc(q.rationale)}</p>`).join('')}<div class="note"><strong>Model conclusion</strong><p>${esc(c.verdict.explanation)}</p><strong>Your reasoning</strong><p>${esc(r.reason)}</p></div>${reading(c)}</section><div class="stack">${panel('Investigation summary',`<p><strong>${r.wrong}</strong> incorrect attempts</p><p><strong>${r.hints}</strong> hints requested</p><p class="small muted">XP is awarded once per unique clue, including across replays.</p>`)}${panel('Next steps',`<div class="actions">${btn('Replay case','restart','',`data-case="${id}"`)}${link('Back to case library','library','secondary')}</div>`)}</div></div>`;
}
function progress(){
  const a=state.active,c=cActive();
  return `${head('My investigation log','Local progress on this device. Come back whenever you are ready.')}<div class="grid3">${[['XP earned',xp(state)],['Cases closed',Object.keys(state.completed).length],['Unique clues collected',Object.keys(state.earned).length]].map(([l,n])=>`<div class="card"><p class="muted">${l}</p><div class="stat">${n}</div></div>`).join('')}</div><section class="card compact"><h2>Case history</h2>${a&&a.phase!=='closed'?`<div class="log-row"><div>${badge('IN PROGRESS')}<h3>${esc(c.title)}</h3><p class="muted">${a.unlocked.length} / ${c.stages.length} clues</p></div>${link('Resume case','resume')}</div>`:''}${Object.keys(state.completed).map(id=>{const item=findCase(id);return `<div class="log-row"><div>${badge('CLOSED','good')}<h3>${esc(item.title)}</h3><p class="muted">${esc(item.subject)} · ${item.stages.length} / ${item.stages.length} clues</p></div>${link('Review debrief','debrief/'+id,'secondary')}</div>`}).join('')}${!a&&!Object.keys(state.completed).length?'<p>No investigations recorded yet.</p>':''}<div class="actions">${link('Open case library','library','secondary')}</div></section>`;
}
function resume(){
  const a=state.active,c=cActive();if(!c)return empty();
  if(a.phase==='closed')return debrief(c.id);
  return `${head('Pick up where you left off','Your investigation is saved on this device when local storage is available.')}<section class="card">${badge('IN PROGRESS','dark')}<h2>${esc(c.title)}</h2><p class="lead">${a.unlocked.length} of ${c.stages.length} evidence items collected.</p>${bar(a.unlocked.length,c.stages.length)}<div class="actions">${btn('Resume investigation','resume')}${btn('Restart case','restart','secondary',`data-case="${c.id}"`)}</div><p class="small muted compact">Restart resets this attempt. Previously earned XP is not duplicated.</p></section>`;
}
function render(){
  const [path,id]=(location.hash.slice(1)||'welcome').split('/');
  route=path;
  const views={welcome,library,brief:()=>briefing(id),investigate,evidence:evidenceBoard,verdict:verdictScreen,progress,resume,debrief:()=>debrief(id)};
  if(!Object.hasOwn(views,path)){route='welcome';main.innerHTML=welcome()}else main.innerHTML=views[path]();
  if(!storageOK)main.insertAdjacentHTML('afterbegin','<p class="flash" role="alert">Local storage is unavailable. Progress may be lost when this page closes.</p>');
  shell();
}
main.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');if(!b)return;
  const action=b.dataset.action,id=b.dataset.case;
  if(action==='start'||action==='restart'){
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
  if(e.target.id==='case-search')document.querySelector('#case-results').innerHTML=caseCards(e.target.value);
  if(e.target.name==='answer')document.querySelector('#submit-answer').disabled=false;
  if(e.target.closest('#verdict-form')){
    const form=e.target.closest('#verdict-form');const data=new FormData(form),v=data.get('verdict');
    verdictDraft={choice:v===null?null:Number(v),ids:data.getAll('evidence'),reason:String(data.get('reason')||'')};
  }
});
main.addEventListener('submit',e=>{
  e.preventDefault();const data=new FormData(e.target);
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
render();
