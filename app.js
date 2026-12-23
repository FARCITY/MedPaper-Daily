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
  mountTopics();
  try{library=new Map(JSON.parse(localStorage.getItem(NAME+'-reading')||'[]'));}catch{}
  $('view').onclick=e=>{
    if(e.target.id==='digest')save('reading-'+new Date().toISOString().slice(0,10)+'.md','# 文献阅读清单 · '+new Date().toISOString().slice(0,10)+'\n\n'+origin+'\n\n'+result.map(r=>'## '+r.title+'\n\n'+r.journal+' · '+r.date+' · '+r.reading+'\n\n'+paperTags(r.pmid)+'\n\n'+r.extract+'\n\nhttps://pubmed.ncbi.nlm.nih.gov/'+r.pmid+'/').join('\n\n'));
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
  const a=articles.filter(r=>(state==='全部'||state===(library.get(r.pmid)||'未标记'))&&(r.title+' '+(r.abstract||'')+' '+(paperTags(r.pmid))).toLowerCase().includes(term))
    .map(r=>({...r,reading:library.get(r.pmid)||'未标记',extract:extract(r.abstract)})).sort((a,b)=>b.date.localeCompare(a.date));
  const action=(r,label)=>'<button data-state="'+label+'" data-pmid="'+r.pmid+'" aria-pressed="'+(r.reading===label)+'">'+(r.reading===label?'✓ ':'')+label+'</button>';
  const disabled=a.length?'':' disabled';
  return {rows:a,html:cards([['筛选后文献',a.length],['合并重复 PMID',rows.length-articles.length],['全表待精读',count(articles,r=>library.get(r.pmid)==='待精读')]])+
    panel('阅读清单 · 按首次发表日期排序','<div class="row"><button id="digest"'+disabled+'>保存 Markdown 日报</button><button id="ris"'+disabled+'>导出 RIS 题录</button></div><p class="sub">按 PMID 去重，优先保留含摘要的记录。内置样例仅含题录，联网获取摘要。再次点击相同标记即可取消。</p>'+
    (a.map(r=>'<article><div class="row"><small>'+esc(r.date)+'　'+esc(r.journal)+'</small><div>'+action(r,'待精读')+' '+action(r,'已读')+'</div></div><p><b><a href="https://pubmed.ncbi.nlm.nih.gov/'+r.pmid+'/" target="_blank" rel="noopener">'+esc(r.title)+' ↗</a></b></p>'+
      paperNote(r.pmid)+(r.extract?'<mark>自动摘句</mark><p>'+esc(r.extract)+'</p><details><summary>查看原摘要</summary>'+esc(r.abstract)+'</details>':'<small>PMID '+r.pmid+' · 仅题录</small>')+'</article>').join('')||'没有匹配的题录，请调整筛选条件。'))};
}

const IS_PAPER=true;
function topicPapers(index){
  return TOPICS.papers.filter(p=>!index||p.group===index-1);
}
function topicIDs(index){
  return [...new Set(topicPapers(index).flatMap(p=>p.ids))];
}
function topicTrials(index){
  return TOPICS.sample.filter(r=>topicIDs(index).includes(r.nct));
}
function topicMatrix(index){
  return topicPapers(index).flatMap(p=>(p.ids.length?p.ids:['']).map(id=>({
    topic:TOPICS.groupNames[p.group],pmid:p.pmid,nct:id,study_design:p.design,
    question:p.question,pubmed:'https://pubmed.ncbi.nlm.nih.gov/'+p.pmid+'/',
    registration:id?'https://clinicaltrials.gov/study/'+id:''
  })));
}
function paperTags(id){
  const p=TOPICS.papers.find(r=>r.pmid===id);
  return p?[p.label,p.design,p.question,...p.ids].join(' · '):'';
}
function paperNote(id){
  const p=TOPICS.papers.find(r=>r.pmid===id);
  if(!p)return '';
  const links=p.ids.map(x=>'<a target="_blank" rel="noopener" href="https://clinicaltrials.gov/study/'+x+'">'+x+' ↗</a>').join('　');
  return '<div class="study"><b>'+esc(p.label)+'</b>　'+esc(p.design)+'<p>'+esc(p.question)+'</p>'+(links||'摘要未列出登记号')+'</div>';
}
function trialNote(id){
  const items=TOPICS.papers.filter(p=>p.ids.includes(id));
  if(!items.length)return '';
  return '<div class="study">相关报告 · '+items.map(p=>'<a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/'+p.pmid+'/">'+p.date.slice(0,4)+' '+esc(p.label)+' ↗</a>').join('　')+'</div>';
}
async function topicOnline(index){
  const articles=topicPapers(index);
  if(IS_PAPER){
    const query='SRC:MED AND ('+articles.map(p=>'EXT_ID:'+p.pmid).join(' OR ')+')';
    const list=unpack(await getJSON(api,{query,format:'json',pageSize:15,resultType:'core'}));
    const matched=articles.map(p=>list.find(r=>r.pmid===p.pmid)||p);
    check(matched.some(r=>r.abstract),'未获取到摘要');
    return [matched,'Europe PMC · 已返回 '+count(matched,r=>r.abstract)+' / '+articles.length+' 篇摘要，缺失项保留题录'];
  }
  const ids=topicIDs(index);
  const params={'filter.ids':ids.join(','),fields:'NCTId,BriefTitle,OverallStatus,Phase,LastUpdatePostDate'};
  let j;
  try{j=await getJSON(api,params);}catch{j=await getJSON(api.replace('www.',''),params);}
  const list=unpack(j);
  check(ids.every(id=>list.some(r=>r.nct===id))&&ids.length===list.length,'部分登记未返回，未替换当前列表');
  return [list,'ClinicalTrials.gov · 按专题登记号实时查询'];
}
function mountTopics(){
  const selected=()=>Number($('topic').value);
  const describe=()=>{
    const k=selected();
    $('topicInfo').textContent='所选范围 · '+topicPapers(k).length+' 篇论文 / '+topicIDs(k).length+' 个登记号。'+
    (IS_PAPER?'专题不受普通检索日期限制，留意同一登记号下的人群重叠。':'部分记录的 UNKNOWN 表示状态不明，请核对登记日期。')+' 对照表按所选范围导出。';
  };
  describe();$('topic').onchange=describe;
  $('topicExport').onclick=()=>save('evidence-map.csv',csv(topicMatrix(selected())));
  const apply=(rows,label,k)=>{
    $('find').value='';
    if(IS_PAPER)$('reading').value='全部';
    else{$('only').checked=false;$('recruit').checked=false;}
    loadData(rows,label+' · '+(TOPICS.groupNames[k-1]||'全部主题'));
  };
  $('topicLoad').onclick=()=>run(()=>{
    const k=selected();
    apply(IS_PAPER?topicPapers(k).map(({pmid,title,date,journal,abstract})=>({pmid,title,date,journal,abstract})):topicTrials(k),'专题快照 · 2026-12-23',k);
  });
  $('topicFetch').onclick=()=>run(async()=>{
    const k=selected(),id=++requestId;
    $('topicFetch').disabled=true;setStatus('正在核对公开记录…');
    try{const [rows,label]=await topicOnline(k);if(id===requestId)apply(rows,label,k);}
    catch(e){if(id===requestId)throw e;}
    finally{$('topicFetch').disabled=false;}
  });
}
