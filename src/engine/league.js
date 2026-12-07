import {newMatch,step,aiTeam} from './match.js';
export const cl=(n,id)=>n.clubs.find(c=>c.id===id);
export function fixtures(ids){const n=ids.length;let a=[...ids];const R=[];
  for(let r=0;r<n-1;r++){const w=[];for(let i=0;i<n/2;i++){const h=a[i],b=a[n-1-i];w.push(r%2?[b,h]:[h,b])}R.push(w);a=[a[0],a[n-1],...a.slice(1,n-1)]}
  return[...R,...R.map(w=>w.map(([h,b])=>[b,h]))]}
export function table(ids,res){
  const t=Object.fromEntries(ids.map(i=>[i,{id:i,P:0,W:0,D:0,L:0,GF:0,GA:0,Pts:0}]));
  res.forEach(({h,a,hg,ag})=>{const H=t[h],A=t[a];if(!H||!A)return;H.P++;A.P++;H.GF+=hg;H.GA+=ag;A.GF+=ag;A.GA+=hg;
    if(hg>ag){H.W++;A.L++;H.Pts+=3}else if(hg<ag){A.W++;H.L++;A.Pts+=3}else{H.D++;A.D++;H.Pts++;A.Pts++}});
  return Object.values(t).map(x=>({...x,GD:x.GF-x.GA})).sort((a,b)=>b.Pts-a.Pts||b.GD-a.GD||b.GF-a.GF);
}
const cp=v=>Math.max(0,Math.min(100,v));
export function playWeek(n,um){
  const w=n.week;let mine;
  n.fix[w].forEach(([h,a])=>{let m=um;
    if(h!==n.me&&a!==n.me){m=newMatch(aiTeam(cl(n,h)),aiTeam(cl(n,a)));while(!m.done)step(m)}
    const r={w,h,a,hg:m.g[0],ag:m.g[1]};n.res.push(r);if(h===n.me||a===n.me)mine=r;
    m.goals.forEach(o=>{const p=cl(n,o.side?a:h).players.find(q=>q.id===o.id);if(p)p.goals++});
    n.news.unshift(`Pekan ${w+1}: ${cl(n,h).name} ${r.hg}-${r.ag} ${cl(n,a).name}`.replace(/^/,h===n.me||a===n.me?'★ ':''));});
  const my=cl(n,n.me),won=mine.h===n.me?mine.hg-mine.ag:mine.ag-mine.hg;
  const rec={Fisik:8,Taktik:12,'Penyelesaian Akhir':10,Pemulihan:28}[n.train];
  n.clubs.forEach(c=>c.players.forEach(p=>{
    if(c.id!==n.me){p.cond=85+Math.floor(Math.random()*15);return}
    const pl=n.tac.xi.includes(p.id);
    p.cond=cp(p.cond-(pl?20:0)+rec);if(pl)p.morale=Math.max(20,Math.min(100,p.morale+(won>0?5:won<0?-5:0)));
    if(n.train==='Fisik'&&Math.random()<.25)p.physical=Math.min(95,p.physical+1);
    if(n.train==='Penyelesaian Akhir'&&p.pos!=='GK'&&p.pos!=='DF'&&Math.random()<.3)p.shooting=Math.min(95,p.shooting+1);
    if(n.train==='Taktik')p.morale=Math.min(100,p.morale+2);}));
  n.news=n.news.slice(0,14);n.week++;
  if(n.week>=n.fix.length)n.news.unshift('🏁 Musim 2026/27 selesai! Cek klasemen akhir.');
}
