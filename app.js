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
function setup(){
  $('view').onclick=e=>{
    if(e.target.id==='digest')save('reading-'+new Date().toISOString().slice(0,10)+'.md','# 文献阅读清单 · '+new Date().toISOString().slice(0,10)+'\n\n'+origin+'\n\n'+result.map(r=>'## '+r.title+'\n\n'+r.journal+' · '+r.date+'\n\n'+r.extract+'\n\nhttps://pubmed.ncbi.nlm.nih.gov/'+r.pmid+'/').join('\n\n'));
  };
}
function render(rows){
  unique(rows,'pmid');
  check(rows.every(r=>/^\d+$/.test(r.pmid)&&r.title&&r.date),'请检查 PMID、日期及标题');
  const term=$('find').value.trim().toLowerCase();
  const a=rows.filter(r=>(r.title+' '+(r.abstract||'')).toLowerCase().includes(term)).map(r=>({...r,extract:extract(r.abstract)})).sort((a,b)=>b.date.localeCompare(a.date));
  return {rows:a,html:cards([['阅读条目',a.length],['期刊数',new Set(a.map(r=>r.journal)).size],['可提取摘要',count(a,r=>r.extract)]])+
    panel('阅读清单 · 按首次发表日期排序','<button id="digest" '+(a.length?'':'disabled')+'>保存 Markdown 日报</button><p class="sub">本地按词频向量挑选两句原文。内置样例仅含书目信息，点击联网检索获取摘要。</p>'+
    a.map(r=>'<article><small>'+esc(r.date)+'　'+esc(r.journal)+'</small><p><b><a href="https://pubmed.ncbi.nlm.nih.gov/'+r.pmid+'/" target="_blank" rel="noopener">'+esc(r.title)+' ↗</a></b></p>'+
      (r.extract?'<mark>自动摘句</mark><p>'+esc(r.extract)+'</p><details><summary>查看原摘要</summary>'+esc(r.abstract)+'</details>':'<small>PMID '+r.pmid+' · 仅题录</small>')+'</article>').join(''))};
}

