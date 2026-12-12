// Smoke-test server-independent screen rendering using a minimal DOM harness.
import test from 'node:test';
import assert from 'node:assert/strict';
import {blank,start,answer,advance,verdict} from '../src/engine.js';
const id='road-to-war';
test('renders welcome, case library, briefing, challenge, clue, evidence, verdict, debrief, progress and resume',async()=>{
 const nodes=new Map();
 const node=()=>({innerHTML:'',textContent:'',addEventListener(){},focus(){},insertAdjacentHTML(){},querySelector(){return null}});
 for(const x of ['#main','#xp','#active-case'])nodes.set(x,node());
 globalThis.document={querySelector:s=>nodes.get(s),querySelectorAll:()=>[]};
 globalThis.window={addEventListener(){}};
 globalThis.location={hash:'#welcome'};
 const check=async(state,route,expected)=>{
  globalThis.localStorage={getItem:()=>JSON.stringify(state),setItem(){}};
  location.hash='#'+route;
  await import('../src/app.js?test='+Math.random());
  assert.ok(nodes.get('#main').innerHTML.includes(expected),route+' missing '+expected);
 };
 const initial=blank(),a=start(initial,id),clue=answer(a,0).state,all=[0,1,2].reduce((s,i)=>advance(answer(s,i).state),a);
 const done=verdict(all,1,['e1','e2','e3'],'Reason').state;
 await check(initial,'welcome',"Don't memorize.");
 await check(initial,'library','The Road to War');
 await check(initial,'import','Generate case preview');
 await check(initial,'import','Download a sample PDF');
 await check(initial,'library','The Vanishing Energy');
 await check(initial,'brief/vanishing-energy','A battery-powered lamp');
 await check(initial,'brief/'+id,'Your assignment');
 await check(a,'investigate','FIELD QUESTION 01');
 await check(clue,'investigate','A new clue uncovered');
 await check(clue,'evidence','Unknown evidence');
 await check(all,'verdict','Evidence checklist');
 await check(a,'lab','Evidence lab locked');
 await check(all,'lab/road-to-war','Reconstruct the July Crisis');
 await check(all,'lab/road-to-war','Field notebook');
 await check(done,'lab/road-to-war','Connect cause and effect');
 await check(done,'debrief/'+id,'Case closed.');
 await check(done,'progress','Cases closed');
 await check(clue,'resume','Pick up where you left off');
});
