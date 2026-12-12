import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDocumentCase,validSource,validDocumentCase,readDocumentCases,writeDocumentCases} from '../src/document-case.js';
import {registerCase,findCase} from '../src/cases.js';
import {blank,start,answer,advance,normalize,verdict,xp} from '../src/engine.js';
const text='Photosynthesis converts sunlight into chemical energy stored in organic molecules. Chlorophyll absorbs wavelengths of visible light to power chemical reactions in leaves. Cellular respiration releases stored chemical energy from glucose to support metabolism. Organisms depend on carbon dioxide and oxygen cycling through ecosystems.';
test('source-grounded document case with page refs, distinct correct positions, full game and save compatibility',()=>{
 const c=generateDocumentCase('Biology',[{page:4,text}],'https://example.org/notes.pdf');
 assert.equal(validDocumentCase(c),true);
 assert.equal(c.stages.length,3);
 assert.equal(new Set(c.stages.map(q=>q.correct)).size,3);
 for(const q of c.stages){assert.ok(text.includes(q.evidence.text));assert.ok(q.evidence.title.includes('Page 4'));assert.ok(q.evidence.text.includes(q.choices[q.correct]));assert.equal(q.choices.length,4);assert.ok(q.question.includes('[ missing word ]'));}
 assert.equal(c.reading[0].url,'https://example.org/notes.pdf');
 registerCase(c);assert.equal(findCase(c.id).title,'Biology');
 let s=start(blank(),c.id);for(const q of c.stages)s=advance(answer(s,q.correct).state);s=verdict(s,c.verdict.correct,c.verdict.required,'Source-based explanation').state;
 assert.equal(s.active.phase,'closed');assert.equal(xp(s),120);assert.equal(normalize(s).completed[c.id].reason,'Source-based explanation');
 const map=new Map();globalThis.localStorage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 assert.equal(writeDocumentCases([c]),true);assert.equal(readDocumentCases()[0].id,c.id);
});
test('short, scanned-like text is rejected; URL permits only HTTPS without credentials',()=>{
 assert.throws(()=>generateDocumentCase('Empty',[{page:1,text:'short'}]),/Not enough readable/);
 assert.equal(validSource('javascript:alert(1)'),'');
 assert.equal(validSource('https://user:pass@example.org/file.pdf'),'');
 assert.equal(validSource('https://example.org/file.pdf'),'https://example.org/file.pdf');
});
