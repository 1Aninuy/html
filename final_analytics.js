(()=>{
function acceptanceStats(rows){const accepted=rows.filter(p=>finalResultState(p)==='录用').length,rejected=rows.filter(p=>finalResultState(p)==='拒稿').length,pending=rows.filter(p=>finalResultState(p)==='待公布').length;return {total:rows.length,accepted,rejected,pending};}
function acceptanceText(rows){const s=acceptanceStats(rows);if(!s.accepted&&!s.rejected)return '待结果公布';const rate=s.total?(100*s.accepted/s.total).toFixed(2)+'%':'—';return rate+(s.pending?'（当前已知，尚有待公布）':'');}
const analytics=document.createElement('section');analytics.className='panel tools';
const rateTitle=document.createElement('h3');rateTitle.textContent='总体与分赛道录用率';
const overall=document.createElement('p');overall.style.fontWeight='bold';overall.style.color='#146755';overall.textContent='总体录用率：'+acceptanceText(papers);
const rateNote=document.createElement('p');rateNote.textContent='统一口径：录用篇数 ÷ 全部投稿篇数（含撤稿、Desk Reject）。结果未公布时不显示0%作为最终录用率。';
const scroller=document.createElement('div');scroller.className='scroll';const table=document.createElement('table');
const head=table.createTHead().insertRow();['赛道','全部投稿','录用','拒稿','待公布','录用率'].forEach(t=>{const th=document.createElement('th');th.textContent=t;head.append(th);});
const groups=new Map();papers.forEach(p=>{const key=p.area||'未记录';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);});
const tbody=table.createTBody();for(const [name,rows] of [...groups].sort((a,b)=>b[1].length-a[1].length)){const s=acceptanceStats(rows),tr=tbody.insertRow();[name,s.total,s.accepted,s.rejected,s.pending,acceptanceText(rows)].forEach(v=>cell(tr,String(v)));}
scroller.append(table);analytics.append(rateTitle,overall,rateNote,scroller);byId('finalSummary').after(analytics);

const acSection=document.createElement('section');acSection.className='panel tools';
acSection.innerHTML='<h3>AC batch目录与排名查询</h3><p id="acDataStatus"></p><div class="toolbar"><label>AC batch<select id="acBatchSelect"><option value="">全部batch</option></select></label><label>Submission number / 标题 / OpenReview链接<input id="acPaperQuery" type="search" placeholder="输入编号、标题或链接"></label></div><p id="acMatchStatus"></p><div class="scroll"><table><thead><tr><th>AC batch</th><th>Submission number</th><th>论文</th><th>录用状态</th><th>AC官方排名</th><th>Batch内均分排名</th></tr></thead><tbody id="acPaperRows"></tbody></table></div><nav class="toolbar"><button type="button" id="acPrev">上一页</button><button type="button" id="acNext">下一页</button></nav>';
const acMount=byId('acBatchMount');if(acMount)acMount.replaceWith(acSection);else analytics.after(acSection);
const acData=window.openReviewACBatches||{papers:{}};
const acPapers=papers.filter(p=>acData.papers[p.id]?.batch);const acGroups=new Map();acPapers.forEach(p=>{const key=acData.papers[p.id].batch;if(!acGroups.has(key))acGroups.set(key,[]);acGroups.get(key).push(p);});
const acScore=p=>{const v=String(p.scores||'').split('/').map(Number).filter(n=>n>=1&&n<=4);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null;};
const acRanks=new Map();for(const [name,rows] of acGroups){byId('acBatchSelect').add(new Option(name+'（'+rows.length+'篇）',name));const sorted=rows.filter(p=>acScore(p)!==null).sort((a,b)=>acScore(b)-acScore(a));sorted.forEach((p,i)=>{let first=i,last=i;while(first>0&&Math.abs(acScore(sorted[first-1])-acScore(p))<1e-9)first--;while(last+1<sorted.length&&Math.abs(acScore(sorted[last+1])-acScore(p))<1e-9)last++;acRanks.set(p.id,`${first+1}${first===last?'':'–'+(last+1)} / ${sorted.length}`);});}
byId('acDataStatus').textContent=acPapers.length?`已有 ${acGroups.size} 个batch、${acPapers.length}篇论文。均分排名由本地计算，同分显示区间；官方排名仅在来源明确提供时显示。`:'当前爬取数据尚未包含AC batch分组及官方排名，暂无法查询。结果公布并获取分组数据后，这里将显示目录和论文排名；不以赛道代替AC batch。';
let acPage=0;function renderAC(){const batch=byId('acBatchSelect').value,q=byId('acPaperQuery').value,rows=acPapers.filter(p=>(!batch||acData.papers[p.id].batch===batch)&&finalQueryMatches(p,q));const pages=Math.max(1,Math.ceil(rows.length/30));acPage=Math.min(acPage,pages-1);const body=byId('acPaperRows');body.replaceChildren();for(const p of rows.slice(acPage*30,(acPage+1)*30)){const meta=acData.papers[p.id],tr=body.insertRow();cell(tr,meta.batch);cell(tr,String(window.openReviewNumbers?.[p.id]??'未记录'));const a=document.createElement('a');a.textContent=p.title;a.href=forum(p);a.target='_blank';a.rel='noopener';cell(tr,a);cell(tr,finalResultState(p));cell(tr,meta.official_rank!=null?String(meta.official_rank):'未公开');cell(tr,acRanks.get(p.id)||'无评分');}byId('acMatchStatus').textContent=`匹配 ${rows.length} 篇 · 第 ${acPage+1}/${pages} 页`;byId('acPrev').disabled=acPage===0;byId('acNext').disabled=acPage===pages-1;}
for(const id of ['acBatchSelect','acPaperQuery'])byId(id).addEventListener(id==='acPaperQuery'?'input':'change',()=>{acPage=0;renderAC();});byId('acPrev').onclick=()=>{acPage--;renderAC();};byId('acNext').onclick=()=>{acPage++;renderAC();};renderAC();

})();
