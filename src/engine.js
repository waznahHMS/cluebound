import { findCase } from './cases.js';
export const VERSION = 1;
export const XP_PER_CLUE = 40;
export const blank = () => ({version:VERSION, active:null, completed:{}, earned:{}, labs:{}, journal:{}});
export function start(state,id) {
  if (!findCase(id)) return state;
  return {...state, active:{id, stage:0, unlocked:[], phase:'question', wrong:0, hints:0}};
}
export function answer(state,index) {
  const a=state.active, c=findCase(a?.id);
  if (!a || !c || a.phase!=='question') return {state, status:'invalid'};
  const q=c.stages[a.stage];
  if (!q || !Number.isInteger(index) || index<0 || index>=q.choices.length) return {state,status:'invalid'};
  if (index!==q.correct) return {state:{...state,active:{...a,wrong:a.wrong+1}},status:'wrong'};
  const key=c.id+':'+q.evidence.id;
  const already=!!state.earned[key];
  return {state:{...state,earned:{...state.earned,[key]:true},active:{...a,unlocked:[...new Set([...a.unlocked,q.evidence.id])],phase:'clue'}},status:'correct',xp:already?0:XP_PER_CLUE};
}
export function hint(state) {
  const a=state.active;
  if (!a || a.phase!=='question') return state;
  return {...state,active:{...a,hints:a.hints+1}};
}
export function advance(state) {
  const a=state.active,c=findCase(a?.id);
  if (!a || !c || a.phase!=='clue') return state;
  const next=a.stage+1;
  return {...state,active:{...a,stage:Math.min(next,c.stages.length-1),phase:next===c.stages.length?'verdict':'question'}};
}
export function verdict(state,choice,evidence,reason) {
  const a=state.active,c=findCase(a?.id);
  if (!a || !c || a.phase!=='verdict') return {state,status:'invalid'};
  if (!Number.isInteger(choice) || choice<0 || choice>=c.verdict.choices.length || typeof reason!=='string' || !reason.trim()) return {state,status:'incomplete'};
  const relevant=c.verdict.required.every(id=>a.unlocked.includes(id)&&evidence.includes(id));
  if (choice!==c.verdict.correct || !relevant) return {state,status:'retry'};
  const result={id:c.id,wrong:a.wrong,hints:a.hints,reason:reason.trim().slice(0,1000),closedAt:new Date().toISOString(),unlocked:[...a.unlocked]};
  return {state:{...state,active:{...a,phase:'closed'},completed:{...state.completed,[c.id]:result}},status:'closed'};
}
export const xp = state => Object.keys(state.earned).length*XP_PER_CLUE;
export function normalize(raw) {
  if (!raw || raw.version!==VERSION || typeof raw.completed!=='object' || !raw.completed || typeof raw.earned!=='object' || !raw.earned) return blank();
  const s=blank();
  for (const [key,value] of Object.entries(raw.earned)) {
    const [caseId,evidenceId]=key.split(':');
    if (value===true && findCase(caseId)?.stages.some(q=>q.evidence.id===evidenceId)) s.earned[key]=true;
  }
  for (const [id,r] of Object.entries(raw.completed)) {
    if (findCase(id) && r && Array.isArray(r.unlocked) && typeof r.closedAt==='string') s.completed[id]=r;
  }
  const a=raw.active,c=findCase(a?.id);
  if (c && Number.isInteger(a.stage) && a.stage>=0 && a.stage<c.stages.length && ['question','clue','verdict','closed'].includes(a.phase) && Array.isArray(a.unlocked)) {
    const expected=a.phase==='question'?a.stage:a.phase==='clue'?a.stage+1:c.stages.length;
    const ids=c.stages.slice(0,expected).map(q=>q.evidence.id);
    if (ids.length===a.unlocked.length && ids.every(id=>a.unlocked.includes(id))) s.active={id:c.id,stage:a.stage,phase:a.phase,unlocked:ids,wrong:Math.max(0,Number(a.wrong)||0),hints:Math.max(0,Number(a.hints)||0)};
  }
  for (const [id,r] of Object.entries(raw.labs||{})) {
    if (findCase(id) && r && typeof r==='object') s.labs[id]={order:r.order===true,match:r.match===true};
  }
  for (const [id,note] of Object.entries(raw.journal||{})) {
    if (findCase(id) && typeof note==='string') s.journal[id]=note.slice(0,2000);
  }
  return s;
}
