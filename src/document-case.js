// Source-grounded, deterministic question generation. No model or API calls.
const stop=new Set('about across after again almost along also among another around because before being between both could during each either every first found from further given have having however into itself last later least many might more most much must never other otherwise over perhaps rather really same should since some still such than that their them then there these they this those through under until upon used using very were what when where which while with within without would your'.split(' '));
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
const words=t=>Array.from(t.matchAll(/\b[A-Za-z][A-Za-z-]{4,}\b/g),m=>m[0]).filter(w=>!stop.has(w.toLowerCase())&&!/^[A-Z-]+$/.test(w));
const uniq=arr=>[...new Map(arr.map(x=>[x.toLowerCase(),x])).values()];
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
export function validSource(url){try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
function sentences(pages){return pages.flatMap(p=>{
 const txt=clean(p.text);
 return (txt.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g)||[]).map(clean).filter(s=>s.length>=50&&s.length<=340&&s.split(' ').length>=8&&words(s).length>=2).map(text=>({page:p.page,text}));
});}
export function generateDocumentCase(title,pages,source=''){
 title=clean(title).slice(0,80)||'Imported study document';
 const list=sentences(pages), vocab=uniq(words(pages.map(p=>p.text).join(' ')));
 if(list.length<3||vocab.length<8)throw new Error('Not enough readable English prose. Try a text-based PDF with at least three complete sentences, or paste a longer excerpt.');
 const used=new Set(),selected=[];
 for(const entry of list){
  if(selected.length===3)break;
  const pool=words(entry.text).filter(w=>!used.has(w.toLowerCase())).sort((a,b)=>b.length-a.length);
  const word=pool.find(w=>vocab.filter(v=>!entry.text.toLowerCase().includes(v.toLowerCase())&&v.toLowerCase()!==w.toLowerCase()).length>=3);
  if(!word||selected.some(x=>x.text===entry.text))continue;
  const distractors=vocab.filter(v=>!entry.text.toLowerCase().includes(v.toLowerCase())&&!used.has(v.toLowerCase())&&v.toLowerCase()!==word.toLowerCase()).sort((a,b)=>Math.abs(a.length-word.length)-Math.abs(b.length-word.length)).slice(0,3);
  if(distractors.length<3)continue;
  const plain=entry.text.replace(new RegExp('\\b'+word.replace(/[-/\\^$*+?.()|[\]{}]/g,'\\$&')+'\\b','i'),'[ missing word ]');
  if(plain===entry.text)continue;
  const position=(Number.parseInt(hash(selected[0]?.text||entry.text),36)+selected.length*3)%4,choices=[...distractors];choices.splice(position,0,word);
  selected.push({...entry,word,choices,correct:position,plain});used.add(word.toLowerCase());
 }
 if(selected.length!==3)throw new Error('Could not construct three distinct source challenges. Try a different PDF or paste more complete sentences.');
 const id='doc-'+hash(title+'|'+selected.map(x=>x.text).join('|'));
 const correctWords=selected.map(x=>x.word),wrongWords=selected.map(x=>x.choices.find((_,i)=>i!==x.correct));
 const right=correctWords.join(' · '),wrong1=[wrongWords[0],correctWords[1],wrongWords[2]].join(' · '),wrong2=[correctWords[0],wrongWords[1],correctWords[2]].join(' · ');
 const sourceLabel=source?'Public PDF link (imported snapshot)':'Uploaded PDF or pasted material (imported snapshot)';
 return {id,number:'DOC',title,subject:'Custom studies',difficulty:'Source recall',duration:'4–7 min',custom:true,source:validSource(source),
 summary:'Reconstruct three excerpts from your study document, then connect the source evidence.',
 briefing:'A study document has arrived at your desk. Rebuild three missing terms from its original excerpts, verify each clue and explain what the source teaches you.',
 objectives:['Recall key words in the source text.','Identify supporting excerpts with page references.','Summarize the connection between the evidence in your own words.'],
 stages:selected.map((x,i)=>({id:'source-'+i,label:'Reconstruct source excerpt',question:'Complete this source excerpt: '+x.plain,choices:x.choices,correct:x.correct,hint:'Review '+(x.page?'page '+x.page:'the original text')+' and look at how the missing term fits the sentence.',rationale:'The original passage reads: '+x.text,evidence:{id:'e'+(i+1),title:'Source excerpt '+(i+1)+(x.page?' · Page '+x.page:''),text:x.text,note:'Original supplied material; check the source for its wider context.'}})),
 verdict:{question:'Which sequence of words correctly completes the three excerpts?',choices:[wrong1,right,wrong2],correct:1,required:['e1','e2','e3'],feedback:'Revisit the exact words in each of your three source clues.',explanation:'The source terms are '+right+'. Use the original passages to check your own summary; the app does not grade its meaning.'},
 sourceNote:sourceLabel+'. Automatically generated verbatim-cloze practice, not AI-authored subject analysis. Review the excerpts before studying.',reading:validSource(source)?[{label:'Open the original PDF',url:validSource(source)}]:[]};
}
// Only store cases constructed by this module; verify shapes before restoring.
export function validDocumentCase(c){return !!(c&&c.custom===true&&typeof c.id==='string'&&/^doc-[a-z0-9]+$/.test(c.id)&&typeof c.title==='string'&&Array.isArray(c.objectives)&&Array.isArray(c.stages)&&c.stages.length===3&&c.stages.every(s=>s&&typeof s.question==='string'&&Array.isArray(s.choices)&&s.choices.length===4&&Number.isInteger(s.correct)&&s.correct>=0&&s.correct<4&&s.evidence&&typeof s.evidence.text==='string')&&c.verdict&&Array.isArray(c.verdict.choices)&&c.verdict.required?.length===3);}
const IMPORT_KEY='cluebound:document-cases';
export function readDocumentCases(){try{const items=JSON.parse(localStorage.getItem(IMPORT_KEY));return Array.isArray(items)?items.filter(validDocumentCase).slice(0,10).map(c=>({...c,reading:validSource(c.source)?[{label:'Open the original PDF',url:validSource(c.source)}]:[]})):[]}catch{return []}}
export function writeDocumentCases(items){try{localStorage.setItem(IMPORT_KEY,JSON.stringify(items));return true}catch{return false}}
