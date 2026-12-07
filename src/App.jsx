import {useState,useEffect,useRef} from 'react';
import {genClubs} from './data/clubs.js';
import {FORMS,MENT,STYLE,autoXI,lines,newMatch,step,sub,setMent,aiTeam} from './engine/match.js';
import {fixtures,table,playWeek,cl} from './engine/league.js';

const KEY='ifm_save_v1';
const rp=v=>v>=1000?`Rp ${(v/1000).toFixed(1)} M`:`Rp ${v} jt`;
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}};
const NAV=[['home','🏠','Beranda'],['squad','📋','Taktik'],['match','⚽','Laga'],['liga','🏆','Liga'],['tf','💸','Transfer'],['train','🏃','Latihan'],['edit','🛠','Editor']];
const ORD={GK:0,DF:1,MF:2,FW:3};
const Card=({t,children})=><div className="bg-[#12301f] rounded-xl p-3"><div className="text-xs text-emerald-200/60 mb-1.5">{t}</div>{children}</div>;
const Btn=({c='bg-amber-500 text-black',className='',...p})=><button {...p} className={`${c} active:opacity-70 rounded-lg px-3 min-h-[44px] text-sm font-semibold disabled:opacity-40 ${className}`}/>;
const Sel=({v,o,on})=><select value={v} onChange={e=>on(e.target.value)} className="bg-[#0b1f17] border border-emerald-900 rounded-lg px-2 min-h-[44px] text-sm w-full">{o.map(x=><option key={x}>{x}</option>)}</select>;

export default function App(){
  const [g,setG]=useState(load);const [tab,setTab]=useState('home');
  useEffect(()=>{g&&localStorage.setItem(KEY,JSON.stringify(g))},[g]);
  const upd=fn=>setG(p=>{const n=structuredClone(p);fn(n);return n});
  if(!g)return <Pick start={(id,clubs)=>{const c=clubs.find(x=>x.id===id);setG({me:id,week:0,clubs,fix:fixtures(clubs.map(x=>x.id)),res:[],news:[`Selamat datang di ${c.name}. Musim 2026/27 dimulai!`],tac:{form:'4-3-3',mental:'Seimbang',style:'Penguasaan Bola',xi:autoXI(c.players,'4-3-3'),cap:null},train:'Taktik'})}}/>;
  const P={g,upd,go:setTab};
  const pages={home:Home,squad:Squad,match:Match,liga:Liga,tf:Transfer,train:Train,edit:Editor};const Page=pages[tab];
  return <div className="h-[100dvh] flex flex-col max-w-md mx-auto text-emerald-50">
    <main className="flex-1 overflow-y-auto p-3 space-y-3 pt-[max(12px,env(safe-area-inset-top))]"><Page {...P}/></main>
    <nav className="grid grid-cols-7 bg-[#071510] border-t border-emerald-900 pb-[env(safe-area-inset-bottom)]">
      {NAV.map(([k,i,l])=><button key={k} onClick={()=>setTab(k)} className={`min-h-[52px] text-[10px] ${tab===k?'text-amber-400':'text-emerald-200/60'}`}><div className="text-lg leading-none">{i}</div>{l}</button>)}
    </nav></div>;
}

function Pick({start}){
  const cs=genClubs();
  return <div className="min-h-[100dvh] max-w-md mx-auto p-3 text-emerald-50">
    <h1 className="font-display text-4xl font-bold tracking-wide mt-2">INDONESIA FOOTBALL MANAGER</h1>
    <p className="text-sm text-emerald-200/70 mb-3">Pilih klub untuk musim 2026/27.</p>
    <div className="grid grid-cols-2 gap-2">{cs.map(c=><button key={c.id} onClick={()=>start(c.id,cs)} className="rounded-xl p-3 text-left min-h-[72px] active:opacity-70" style={{background:c.c1,color:c.c2}}>
      <div className="font-bold text-sm leading-tight">{c.name}</div><div className="text-xs opacity-80 mt-1">{c.city}, reputasi {c.rep}</div></button>)}</div></div>;
}

function Home({g,go}){
  const me=cl(g,g.me),t=table(g.clubs.map(c=>c.id),g.res),pos=t.findIndex(x=>x.id===g.me)+1,row=t[pos-1];
  const nx=g.fix[g.week]?.find(f=>f.includes(g.me));const avg=Math.round(me.players.reduce((s,p)=>s+p.cond,0)/me.players.length);
  const wages=me.players.reduce((s,p)=>s+p.wage,0);
  return <>
    <div className="rounded-xl p-4" style={{background:me.c1,color:me.c2}}><div className="font-display text-3xl font-bold leading-none">{me.name}</div><div className="text-xs opacity-80 mt-1">{me.stadium}, {me.city}</div></div>
    <div className="grid grid-cols-2 gap-3">
      <Card t="Klasemen"><div className="text-2xl font-bold">#{pos}</div><div className="text-xs text-emerald-200/70">{row.Pts} poin dari {row.P} laga</div></Card>
      <Card t="Kondisi skuad"><div className="text-2xl font-bold">{avg}%</div><div className="text-xs text-emerald-200/70">rata-rata stamina</div></Card>
      <Card t="Anggaran transfer"><div className="font-bold">{rp(me.budget)}</div></Card>
      <Card t="Gaji mingguan"><div className="font-bold">{rp(wages)}</div><div className="text-xs text-emerald-200/70">batas {rp(me.wageCap)}</div></Card></div>
    <Card t={`Laga berikutnya, pekan ${g.week+1}`}>{nx?<><div className="font-semibold">{cl(g,nx[0]).name} vs {cl(g,nx[1]).name}</div><Btn className="w-full mt-2" onClick={()=>go('match')}>Ke ruang laga</Btn></>:'Musim selesai.'}</Card>
    <Card t="Berita dan catatan">{g.news.slice(0,8).map((x,i)=><div key={i} className="text-sm py-0.5 border-b border-emerald-900/50 last:border-0">{x}</div>)}</Card>
  </>;
}

function Squad({g,upd}){
  const me=cl(g,g.me),T=g.tac,L=lines({...T,ps:me.players});
  const set=(k,v)=>upd(n=>{n.tac[k]=v;if(k==='form')n.tac.xi=autoXI(cl(n,n.me).players,v)});
  const tog=id=>upd(n=>{const x=n.tac.xi,i=x.indexOf(id);if(i>=0)x.splice(i,1);else if(x.length<11)x.push(id)});
  return <>
    <Card t="Rating tim"><div className="flex items-end gap-3"><div className="font-display text-5xl font-bold text-amber-400 leading-none">{L.rating}</div>
      <div className="text-xs text-emerald-200/70 flex-1">Serang {Math.round(L.att)} · Tengah {Math.round(L.mid)} · Bertahan {Math.round(L.def)}<br/>{L.pen>0?`⚠ Penalti posisi/jumlah pemain: -${L.pen}`:'✓ Susunan sesuai formasi'} · XI {T.xi.length}/11</div></div></Card>
    <div className="grid grid-cols-3 gap-2"><Sel v={T.form} o={Object.keys(FORMS)} on={v=>set('form',v)}/><Sel v={T.mental} o={MENT} on={v=>set('mental',v)}/><Sel v={T.style} o={STYLE} on={v=>set('style',v)}/></div>
    <Btn className="w-full" onClick={()=>upd(n=>{n.tac.xi=autoXI(cl(n,n.me).players,n.tac.form)})}>Susun otomatis Starting XI</Btn>
    <div className="text-xs text-emerald-200/60">Ketuk pemain untuk masuk/keluar XI. Tombol C = kapten. Sisanya cadangan.</div>
    <div className="space-y-1.5">{[...me.players].sort((a,b)=>ORD[a.pos]-ORD[b.pos]||b.ovr-a.ovr).map(p=>{const on=T.xi.includes(p.id);
      return <div key={p.id} onClick={()=>tog(p.id)} className={`flex items-center gap-2 rounded-lg px-2 min-h-[52px] ${on?'bg-emerald-700/60':'bg-[#12301f]'}`}>
        <span className="w-7 text-xs font-bold text-amber-400">{p.pos}</span>
        <div className="flex-1 min-w-0"><div className="text-sm truncate">{p.name}{p.foreign&&' 🌐'}</div><div className="text-[11px] text-emerald-200/60">U{p.age} · Kond {p.cond} · Moral {p.morale}</div></div>
        <b className="w-7 text-right">{p.ovr}</b>
        <button onClick={e=>{e.stopPropagation();upd(n=>{n.tac.cap=p.id})}} className={`w-9 h-9 rounded-full text-xs font-bold ${T.cap===p.id?'bg-amber-400 text-black':'bg-black/30'}`}>C</button></div>})}</div>
  </>;
}

function Match({g,upd}){
  const me=cl(g,g.me),fx=g.fix[g.week]?.find(f=>f.includes(g.me));
  const M=useRef(null),tm=useRef(),sp=useRef(1);const [,f]=useState(0);const [o,setO]=useState(''),[i,setI]=useState('');
  useEffect(()=>()=>clearInterval(tm.current),[]);
  if(!fx)return <Card t="Musim selesai">Musim 2026/27 telah selesai. Lihat klasemen akhir di tab Liga.</Card>;
  const home=fx[0]===g.me,us=home?0:1,opp=cl(g,fx[home?1:0]),m=M.current;
  const run=()=>{clearInterval(tm.current);
    if(sp.current===0){while(!M.current.done)step(M.current);f(x=>x+1);return}
    tm.current=setInterval(()=>{step(M.current);f(x=>x+1);if(M.current.done)clearInterval(tm.current)},700/sp.current)};
  const start=()=>{const u={name:me.name,ps:me.players,...g.tac,xi:[...g.tac.xi]},a=aiTeam(opp);M.current=home?newMatch(u,a):newMatch(a,u);f(x=>x+1);run()};
  const setSp=s=>{sp.current=s;if(M.current&&!M.current.done)run()};
  const finish=()=>{const mm=M.current;M.current=null;upd(n=>playWeek(n,mm));f(x=>x+1)};
  if(!m)return <Card t={`Pekan ${g.week+1}`}><div className="font-display text-3xl font-bold">{cl(g,fx[0]).name}<br/>vs {cl(g,fx[1]).name}</div>
    <div className="text-xs text-emerald-200/70 my-2">{cl(g,fx[0]).stadium}</div>
    <div className="grid grid-cols-4 gap-2">{[['1x',1],['2x',2],['4x',4],['Instan',0]].map(([l,s])=><Btn key={l} c={sp.current===s?'bg-amber-500 text-black':'bg-black/30'} onClick={()=>{sp.current=s;f(x=>x+1)}}>{l}</Btn>)}</div>
    <Btn className="w-full mt-3" onClick={start}>Mulai pertandingan</Btn></Card>;
  const pct=m.min?Math.round(m.st[0].pos/m.min*100):50;
  const R=(l,a,b)=><div className="flex justify-between text-sm py-0.5"><span className="w-12">{a}</span><span className="text-emerald-200/60">{l}</span><span className="w-12 text-right">{b}</span></div>;
  const xi=m.t[us].xi,bench=me.players.filter(p=>!xi.includes(p.id));
  return <>
    <Card t={`Menit ${m.min}'`}><div className="flex items-center justify-between"><div className="text-xs w-24">{m.t[0].name}</div><div className="font-display text-5xl font-bold">{m.g[0]}-{m.g[1]}</div><div className="text-xs w-24 text-right">{m.t[1].name}</div></div>
      <div className="grid grid-cols-4 gap-1 mt-2">{[['1x',1],['2x',2],['4x',4],['Instan',0]].map(([l,s])=><Btn key={l} c="bg-black/30" className="!min-h-[40px]" onClick={()=>setSp(s)}>{l}</Btn>)}</div></Card>
    <Card t="Statistik">{R('Penguasaan',pct+'%',100-pct+'%')}{R('Tembakan',m.st[0].sh,m.st[1].sh)}{R('Tepat sasaran',m.st[0].sot,m.st[1].sot)}{R('xG',m.st[0].xg.toFixed(2),m.st[1].xg.toFixed(2))}{R('Kuning/Merah',`${m.st[0].yc}/${m.st[0].rc}`,`${m.st[1].yc}/${m.st[1].rc}`)}</Card>
    {!m.done?<Card t={`Taktik langsung (pergantian ${m.subs[us]}/3)`}><div className="space-y-2">
      <Sel v={m.t[us].mental} o={MENT} on={v=>{setMent(m,us,v);f(x=>x+1)}}/>
      <div className="grid grid-cols-2 gap-2"><select value={o} onChange={e=>setO(e.target.value)} className="bg-[#0b1f17] border border-emerald-900 rounded-lg px-2 min-h-[44px] text-sm"><option value="">Keluar</option>{xi.map(id=>{const p=me.players.find(q=>q.id===id);return <option key={id} value={id}>{p.pos} {p.name}</option>})}</select>
        <select value={i} onChange={e=>setI(e.target.value)} className="bg-[#0b1f17] border border-emerald-900 rounded-lg px-2 min-h-[44px] text-sm"><option value="">Masuk</option>{bench.map(p=><option key={p.id} value={p.id}>{p.pos} {p.name}</option>)}</select></div>
      <Btn className="w-full" disabled={!o||!i} onClick={()=>{sub(m,us,o,i);setO('');setI('');f(x=>x+1)}}>Ganti pemain</Btn></div></Card>
      :<Btn className="w-full" onClick={finish}>Selesai, lanjut ke pekan berikutnya</Btn>}
    <Card t="Komentar">{m.log.slice(0,10).map((l,k)=><div key={k} className="text-sm py-0.5"><b className="text-amber-400">{l.min}'</b> {l.txt}</div>)}</Card>
  </>;
}

function Liga({g}){
  const ids=g.clubs.map(c=>c.id),t=table(ids,g.res);
  const sc=g.clubs.flatMap(c=>c.players.filter(p=>p.goals>0).map(p=>({...p,cn:c.name}))).sort((a,b)=>b.goals-a.goals).slice(0,10);
  return <>
    <Card t="Klasemen"><div className="overflow-x-auto"><table className="w-full text-xs"><thead className="text-emerald-200/60"><tr><td>#</td><td>Klub</td>{['Main','M','S','K','GM','GK','SG','Poin'].map(h=><td key={h} className="text-right px-1">{h}</td>)}</tr></thead>
      <tbody>{t.map((r,i)=><tr key={r.id} className={`${r.id===g.me?'text-amber-300 font-bold':''} border-t border-emerald-900/50`}><td className="py-1.5">{i+1}</td><td className="max-w-[90px] truncate">{cl(g,r.id).name.replace(/ FC.*/,'')}</td>{[r.P,r.W,r.D,r.L,r.GF,r.GA,r.GD,r.Pts].map((v,k)=><td key={k} className="text-right px-1">{v}</td>)}</tr>)}</tbody></table></div></Card>
    <Card t="Top skor">{sc.length?sc.map((p,i)=><div key={p.id} className="flex justify-between text-sm py-0.5"><span>{i+1}. {p.name} <span className="text-emerald-200/60">{p.cn}</span></span><b>{p.goals}</b></div>):'Belum ada gol.'}</Card>
    <Card t={`Jadwal pekan ${Math.min(g.week+1,g.fix.length)}`}>{(g.fix[g.week]||[]).map(([h,a])=><div key={h} className="text-sm py-0.5">{cl(g,h).name} vs {cl(g,a).name}</div>)}</Card>
  </>;
}

function Transfer({g,upd}){
  const [pf,setPf]=useState('ALL');const me=cl(g,g.me),wages=me.players.reduce((s,p)=>s+p.wage,0);
  const list=g.clubs.filter(c=>c.id!==g.me).flatMap(c=>c.players.map(p=>({...p,cid:c.id,cn:c.name}))).filter(p=>pf==='ALL'||p.pos===pf).sort((a,b)=>b.ovr-a.ovr).slice(0,30);
  const buy=p=>{if(me.budget<p.value||wages+p.wage>me.wageCap)return alert('Anggaran transfer atau batas gaji tidak cukup.');
    upd(n=>{const m=cl(n,n.me),s=cl(n,p.cid),k=s.players.findIndex(q=>q.id===p.id);if(k<0)return;const [x]=s.players.splice(k,1);m.budget-=x.value;s.budget+=x.value;m.players.push(x);n.news.unshift(`Transfer: ${x.name} dibeli dari ${s.name} seharga ${rp(x.value)}.`)})};
  const sell=p=>{if(me.players.length<=16)return alert('Skuad minimal 16 pemain.');
    upd(n=>{const m=cl(n,n.me),k=m.players.findIndex(q=>q.id===p.id);m.players.splice(k,1);m.budget+=Math.round(p.value*.8);n.tac.xi=n.tac.xi.filter(i=>i!==p.id);if(n.tac.cap===p.id)n.tac.cap=null;n.news.unshift(`Transfer: ${p.name} dijual seharga ${rp(Math.round(p.value*.8))}.`)})};
  return <>
    <Card t="Keuangan"><div className="text-sm">Anggaran {rp(me.budget)} · Gaji {rp(wages)} / {rp(me.wageCap)}</div></Card>
    <Sel v={pf} o={['ALL','GK','DF','MF','FW']} on={setPf}/>
    <Card t="Beli pemain (30 teratas)">{list.map(p=><div key={p.id} className="flex items-center gap-2 py-1.5 border-b border-emerald-900/50 last:border-0"><div className="flex-1 min-w-0"><div className="text-sm truncate">{p.pos} {p.name} · {p.ovr}</div><div className="text-[11px] text-emerald-200/60">{p.cn} · U{p.age} · {rp(p.value)} · gaji {p.wage} jt</div></div><Btn className="!min-h-[40px]" onClick={()=>buy(p)}>Beli</Btn></div>)}</Card>
    <Card t="Jual dari skuad">{[...me.players].sort((a,b)=>a.ovr-b.ovr).map(p=><div key={p.id} className="flex items-center gap-2 py-1.5 border-b border-emerald-900/50 last:border-0"><div className="flex-1 text-sm truncate">{p.pos} {p.name} · {p.ovr}<div className="text-[11px] text-emerald-200/60">Harga jual {rp(Math.round(p.value*.8))}</div></div><Btn c="bg-red-700" className="!min-h-[40px]" onClick={()=>sell(p)}>Jual</Btn></div>)}</Card>
  </>;
}

const TR={Fisik:'Stamina pulih sedang, peluang naik atribut fisik.','Taktik':'Stamina pulih baik, moral naik.','Penyelesaian Akhir':'Peluang naik atribut tembakan gelandang/penyerang.',Pemulihan:'Stamina pulih paling besar. Cocok setelah jadwal padat.'};
function Train({g,upd}){return <Card t="Sesi latihan antar-pertandingan">{Object.keys(TR).map(k=><button key={k} onClick={()=>upd(n=>{n.train=k})} className={`w-full text-left rounded-lg p-3 mb-2 min-h-[56px] ${g.train===k?'bg-emerald-700':'bg-black/30'}`}><div className="font-semibold">{k}{g.train===k&&' ✓'}</div><div className="text-xs text-emerald-200/70">{TR[k]}</div></button>)}</Card>}

function Editor({g,upd}){
  const [cid,setCid]=useState('all'),[txt,setTxt]=useState('');
  const data=cid==='all'?g.clubs:cl(g,cid);
  const apply=()=>{try{const d=JSON.parse(txt);
    if(cid==='all'){if(!Array.isArray(d)||d.map(c=>c.id).sort().join()!==g.clubs.map(c=>c.id).sort().join())throw Error('ID klub harus sama dengan data sekarang.');upd(n=>{n.clubs=d})}
    else{if(d.id!==cid||!Array.isArray(d.players))throw Error('ID klub tidak cocok atau players tidak ada.');upd(n=>{n.clubs[n.clubs.findIndex(c=>c.id===cid)]=d})}
    alert('Data diterapkan.')}catch(e){alert('JSON tidak valid: '+e.message)}};
  return <>
    <Card t="Squad Editor dan JSON Import/Export"><div className="space-y-2">
      <select value={cid} onChange={e=>{setCid(e.target.value);setTxt('')}} className="bg-[#0b1f17] border border-emerald-900 rounded-lg px-2 min-h-[44px] text-sm w-full"><option value="all">Semua klub</option>{g.clubs.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <textarea value={txt} onChange={e=>setTxt(e.target.value)} rows={12} className="w-full bg-[#0b1f17] border border-emerald-900 rounded-lg p-2 text-[11px] font-mono" placeholder="Muat data atau tempel JSON di sini"/>
      <div className="grid grid-cols-3 gap-2"><Btn c="bg-black/30" onClick={()=>setTxt(JSON.stringify(data,null,1))}>Muat</Btn><Btn c="bg-black/30" onClick={()=>navigator.clipboard?.writeText(txt||JSON.stringify(data))}>Salin</Btn><Btn onClick={apply}>Terapkan</Btn></div></div></Card>
    <Btn c="bg-red-800" className="w-full" onClick={()=>{if(confirm('Hapus save game dan mulai karier baru?')){localStorage.removeItem(KEY);location.reload()}}}>Karier baru (hapus save)</Btn>
  </>;
}
