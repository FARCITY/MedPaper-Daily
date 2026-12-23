const api='https://www.ebi.ac.uk/europepmc/webservices/rest/search';
function plain(s){
  return (s||'').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
}
// Rank sentences by cosine similarity to the document's word frequency vector.
function extract(text){
  const sentences=plain(text).split(/(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean);
  const tokens=s=>s.toLowerCase().match(/[a-z][a-z0-9-]{3,}/g)?.filter(x=>!['this','with','that','from','were','have','these','also','their','which','been','into'].includes(x))||[];
  function vector(s){
    const v=new Map();for(const w of tokens(s))v.set(w,(v.get(w)||0)+1);return v;
  }
  const norm=v=>Math.sqrt([...v.values()].reduce((s,x)=>s+x*x,0))||1;
  const center=vector(plain(text));
  const score=s=>{
    const v=vector(s);
    return [...v].reduce((sum,[k,n])=>sum+n*(center.get(k)||0),0)/norm(v)/norm(center);
  };
  return sentences.map((s,i)=>({s,i,score:score(s)})).sort((a,b)=>b.score-a.score).slice(0,2).sort((a,b)=>a.i-b.i).map(x=>x.s).join(' ');
}
function unpack(j){
  return j.resultList.result.map(p=>({pmid:p.pmid,title:plain(p.title),journal:p.journalInfo?.journal?.title||p.journalTitle||'—',date:p.firstPublicationDate,abstract:plain(p.abstractText)})).filter(r=>r.pmid&&r.date&&r.abstract);
}
async function online(){
  const t=$('term').value.trim(),n=+$('period').value;check(t,'请输入检索词');
  const day=x=>new Date(Date.now()-x*86400000).toISOString().slice(0,10);
  const query='('+t+') AND SRC:MED AND HAS_ABSTRACT:Y AND FIRST_PDATE:['+day(n-1)+' TO '+day(0)+']';
  const j=await getJSON(api,{query,format:'json',pageSize:30,resultType:'core',sort:'P_PDATE_D desc'});
  return [unpack(j),'Europe PMC · '+t+' · 近 '+n+' 天（UTC）· 最多 30 条'];
}
let library=new Map();
function mergeRecords(rows){
  const byID=new Map();
  for(const r of rows){
    check(/^\d+$/.test(r.pmid)&&r.title&&r.date,'请检查 PMID、日期及标题');
    const prev=byID.get(r.pmid);
    if(!prev||(!prev.abstract&&r.abstract))byID.set(r.pmid,r);
  }
  return [...byID.values()];
}
function ris(rows){
  const line=x=>String(x||'').replace(/[\r\n]+/g,' ');
  return rows.map(r=>['TY  - JOUR','TI  - '+line(r.title),'JO  - '+line(r.journal),'PY  - '+line(r.date).slice(0,4),'AN  - '+line(r.pmid),'UR  - https://pubmed.ncbi.nlm.nih.gov/'+r.pmid+'/','ER  - '].join('\r\n')).join('\r\n\r\n')+'\r\n';
}
function setup(){
  try{library=new Map(JSON.parse(localStorage.getItem(NAME+'-reading')||'[]'));}catch{}
  $('view').onclick=e=>{
    if(e.target.id==='digest')save('reading-'+new Date().toISOString().slice(0,10)+'.md','# 文献阅读清单 · '+new Date().toISOString().slice(0,10)+'\n\n'+origin+'\n\n'+result.map(r=>'## '+r.title+'\n\n'+r.journal+' · '+r.date+' · '+r.reading+'\n\n'+r.extract+'\n\nhttps://pubmed.ncbi.nlm.nih.gov/'+r.pmid+'/').join('\n\n'));
    if(e.target.id==='ris')save('reading-list.ris',ris(result));
    const id=e.target.dataset.pmid;
    if(!id)return;
    const next=e.target.dataset.state;
    if(library.get(id)===next)library.delete(id);else library.set(id,next);
    refresh();
    try{localStorage.setItem(NAME+'-reading',JSON.stringify([...library]));}catch{setStatus('阅读状态仅在本页保留');}
  };
}
function render(rows){
  const articles=mergeRecords(rows),state=$('reading').value||'全部';
  const term=$('find').value.trim().toLowerCase();
  const a=articles.filter(r=>(state==='全部'||state===(library.get(r.pmid)||'未标记'))&&(r.title+' '+(r.abstract||'')).toLowerCase().includes(term))
    .map(r=>({...r,reading:library.get(r.pmid)||'未标记',extract:extract(r.abstract)})).sort((a,b)=>b.date.localeCompare(a.date));
  const action=(r,label)=>'<button data-state="'+label+'" data-pmid="'+r.pmid+'" aria-pressed="'+(r.reading===label)+'">'+(r.reading===label?'✓ ':'')+label+'</button>';
  const disabled=a.length?'':' disabled';
  return {rows:a,html:cards([['筛选后文献',a.length],['合并重复 PMID',rows.length-articles.length],['全表待精读',count(articles,r=>library.get(r.pmid)==='待精读')]])+
    panel('阅读清单 · 按首次发表日期排序','<div class="row"><button id="digest"'+disabled+'>保存 Markdown 日报</button><button id="ris"'+disabled+'>导出 RIS 题录</button></div><p class="sub">按 PMID 去重，优先保留含摘要的记录。内置样例仅含题录，联网获取摘要。再次点击相同标记即可取消。</p>'+
    (a.map(r=>'<article><div class="row"><small>'+esc(r.date)+'　'+esc(r.journal)+'</small><div>'+action(r,'待精读')+' '+action(r,'已读')+'</div></div><p><b><a href="https://pubmed.ncbi.nlm.nih.gov/'+r.pmid+'/" target="_blank" rel="noopener">'+esc(r.title)+' ↗</a></b></p>'+
      (r.extract?'<mark>自动摘句</mark><p>'+esc(r.extract)+'</p><details><summary>查看原摘要</summary>'+esc(r.abstract)+'</details>':'<small>PMID '+r.pmid+' · 仅题录</small>')+'</article>').join('')||'没有匹配的题录，请调整筛选条件。'))};
}
