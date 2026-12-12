import test from 'node:test';
import assert from 'node:assert/strict';
import {blank,start,answer,advance} from '../src/engine.js';
import {findCase} from '../src/cases.js';
import {findLab} from '../src/lab.js';
test('interactive click handlers, retry, badge and notebook persistence for both case screens',async()=>{
 const nodes=new Map(),events={};
 const node=()=>({innerHTML:'',textContent:'',addEventListener(type,fn){events[type]=fn},focus(){},insertAdjacentHTML(){},querySelector:s=>s==='#journal-status'?nodes.get(s):null,querySelectorAll:()=>[]});
 for(const x of ['#main','#xp','#active-case','#journal-status'])nodes.set(x,node());
 globalThis.document={querySelector:s=>nodes.get(s),querySelectorAll:()=>[]};
 globalThis.window={addEventListener(type,fn){events['window:'+type]=fn}};
 globalThis.location={hash:''};
 for(const id of ['road-to-war','vanishing-energy']){
  const c=findCase(id),lab=findLab(id);let saved=c.stages.reduce((s,q)=>advance(answer(s,q.correct).state),start(blank(),id));
  globalThis.localStorage={getItem:()=>JSON.stringify(saved),setItem(k,v){if(k==='cluebound:v1')saved=JSON.parse(v)}};
  location.hash='#lab/'+id;
  await import('../src/app.js?lab='+id);
  const main=nodes.get('#main');
  assert.match(main.innerHTML,/Evidence fragments/);
  const click=(action,item,mode)=>events.click({target:{closest:()=>({dataset:{action,item,mode,case:id}})}});
  for(const x of [...lab.order].reverse())click('lab-add',x);
  click('lab-check',undefined,'order');
  assert.ok(main.innerHTML.includes(lab.orderFeedback));
  assert.equal(saved.labs[id],undefined);
  click('lab-reset',undefined,'order');
  for(const x of lab.order){click('lab-add',x);assert.ok(main.innerHTML.includes('Remove step'));}
  click('lab-check',undefined,'order');
  assert.equal(saved.labs[id].order,true);
  assert.match(main.innerHTML,/Reconstruction verified/);
  for(const [e,m] of Object.entries(lab.matches)){click('lab-select',e);click('lab-link',m);}
  click('lab-check',undefined,'match');
  assert.equal(saved.labs[id].match,true);
  assert.match(main.innerHTML,/Master detective badge earned/);
  events.input({target:{id:'lab-journal',dataset:{case:id},value:'My evidence notes'}});
  assert.equal(saved.journal[id],'My evidence notes');
  await import('../src/app.js?reload='+id);
  assert.match(main.innerHTML,/Master detective badge earned/);
  assert.match(main.innerHTML,/My evidence notes/);
  assert.match(main.innerHTML,/Build final verdict/);
 }
});
