/* Final results use the newest saved submission status, never score estimates. */
function finalResultState(paper){
 const s=String(paper.submission||'');
 if(s==='Accepted Submission')return '录用';
 if(s==='Rejected Submission')return '拒稿';
 if(s==='Withdrawn Submission')return '撤稿';
 if(s==='Desk Rejected Submission')return 'Desk Reject';
 return '待公布';
}
function finalQueryMatches(paper,q){
 q=q.trim();if(!q)return true;
 if(/^\d+$/.test(q))return String(window.openReviewNumbers?.[paper.id])===q;
 if(/^https?:\/\//i.test(q)){try{const u=new URL(q);return /(^|\.)openreview\.net$/i.test(u.hostname)&&u.searchParams.get('id')===paper.id;}catch{return false;}}
 return q.toLowerCase().split(/\s+/).every(w=>(paper.title+' '+paper.id).toLowerCase().includes(w));
}
let finalPage=0;const finalSize=30;
const finalStatuses=['录用','拒稿','待公布','撤稿','Desk Reject'];
function renderFinalResults(){
 const counts=Object.fromEntries(finalStatuses.map(x=>[x,0]));papers.forEach(p=>counts[finalResultState(p)]++);
 byId('finalSummary').textContent=finalStatuses.map(x=>`${x} ${counts[x].toLocaleString()} 篇`).join(' · ');

 let chart=byId('finalChart');if(!chart){const section=document.createElement('section');section.className='panel tools';const heading=document.createElement('h3');heading.textContent='全场结果分布（论文篇数）';chart=document.createElement('div');chart.id='finalChart';chart.className='final-bars';chart.setAttribute('role','img');section.append(heading,chart);byId('finalSummary').after(section);}
 chart.replaceChildren();const max=Math.max(1,...Object.values(counts));chart.setAttribute('aria-label',finalStatuses.map(x=>x+' '+counts[x]+'篇').join('，'));
 const colors=['#146755','#ae4937','#9aafa6','#b39154','#687587'];
 finalStatuses.forEach((label,index)=>{const col=document.createElement('div');col.className='final-bar';const n=document.createElement('strong');n.textContent=counts[label].toLocaleString()+' 篇';const bar=document.createElement('i');bar.style.height=(counts[label]/max*190)+'px';bar.style.background=colors[index];const caption=document.createElement('span');caption.textContent=label;const percent=document.createElement('small');percent.textContent=' '+(papers.length?counts[label]/papers.length*100:0).toFixed(1)+'%';col.append(n,bar,caption,percent);chart.append(col);});
 const select=byId('finalStatus'),selected=select.value;
 select.replaceChildren(new Option(`全部状态（${papers.length.toLocaleString()}）`,''),...finalStatuses.map(x=>new Option(`${x}（${counts[x].toLocaleString()}）`,x)));select.value=selected;
 const q=byId('finalQuery').value,rows=papers.filter(p=>(!selected||finalResultState(p)===selected)&&finalQueryMatches(p,q));
 const pages=Math.max(1,Math.ceil(rows.length/finalSize));finalPage=Math.min(finalPage,pages-1);
 const body=byId('finalRows');body.replaceChildren();
 for(const p of rows.slice(finalPage*finalSize,(finalPage+1)*finalSize)){
  const row=body.insertRow();cell(row,String(window.openReviewNumbers?.[p.id]??'未记录'));
  const a=document.createElement('a');a.textContent=p.title||p.id;a.href=forum(p);a.target='_blank';a.rel='noopener';cell(row,a);
  cell(row,finalResultState(p));cell(row,p.area||'未记录');cell(row,p.scores||'—');
 }
 byId('finalResultStatus').textContent=`找到 ${rows.length.toLocaleString()} 篇 · 第 ${finalPage+1}/${pages} 页`;
 byId('finalPrev').disabled=finalPage===0;byId('finalNext').disabled=finalPage>=pages-1;
 byId('finalSnapshot').textContent='结果依据最新爬取批次：'+(window.openReviewSnapshot||history[0][0])+'（北京时间）。在审稿或状态未明确的论文显示“待公布”，不根据评分推测录用。';
}
byId('finalForm').addEventListener('submit',e=>{e.preventDefault();finalPage=0;renderFinalResults();});
byId('finalQuery').addEventListener('input',()=>{finalPage=0;renderFinalResults();});
byId('finalStatus').addEventListener('change',()=>{finalPage=0;renderFinalResults();});
byId('finalPrev').addEventListener('click',()=>{finalPage--;renderFinalResults();});
byId('finalNext').addEventListener('click',()=>{finalPage++;renderFinalResults();});
renderFinalResults();
