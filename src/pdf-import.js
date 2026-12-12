const MAX_BYTES=12*1024*1024,MAX_PAGES=20;
export async function fetchPdf(url){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{
  const parsed=new URL(url);
  if(parsed.protocol!=='https:'||parsed.username||parsed.password)throw new Error('Enter a public HTTPS PDF URL.');
  let res;
  try{res=await fetch(parsed.href,{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal})}catch{throw new Error('Could not access the link. The site may block cross-origin access or the request timed out. Download the PDF and upload it instead.');}
  if(!res.ok)throw new Error('The link returned HTTP '+res.status+'. Download the PDF and upload it instead.');
  if(Number(res.headers.get('content-length'))>MAX_BYTES)throw new Error('PDF exceeds the 12 MB limit.');
  const reader=res.body?.getReader();if(!reader)throw new Error('No downloadable PDF data returned.');
  let parts=[],size=0;
  try{for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES){await reader.cancel();throw new Error('PDF exceeds the 12 MB limit.');}parts.push(value);}}finally{reader.releaseLock();}
  const bytes=new Uint8Array(size);let pos=0;for(const part of parts){bytes.set(part,pos);pos+=part.byteLength;}return bytes;
 }finally{clearTimeout(timer);}
}
export async function extractPdf(bytes,onProgress=()=>{}){
 if(bytes.byteLength>MAX_BYTES)throw new Error('PDF exceeds the 12 MB limit.');
 if(!new TextDecoder().decode(bytes.slice(0,1024)).includes('%PDF-'))throw new Error('This file or link does not appear to contain a PDF. Try a direct PDF download.');
 const pdfjs=await import('../vendor/pdfjs/pdf.min.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
 const task=pdfjs.getDocument({data:bytes,isEvalSupported:false,useSystemFonts:true,disableFontFace:true,verbosity:0});let doc;
 try{
  doc=await task.promise;let pages=[];
  for(let page=1;page<=Math.min(doc.numPages,MAX_PAGES);page++){
   onProgress(page,Math.min(doc.numPages,MAX_PAGES));const p=await doc.getPage(page),content=await p.getTextContent();pages.push({page,text:content.items.map(i=>i.str||'').join(' ')});p.cleanup();
  }
  return {pages,totalPages:doc.numPages,readPages:pages.length};
 }finally{await task.destroy();}
}
