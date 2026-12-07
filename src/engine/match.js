export const FORMS={'4-3-3':[4,3,3],'4-2-3-1':[4,5,1],'4-4-2':[4,4,2],'3-5-2':[3,5,2]};
export const MENT=['Bertahan','Seimbang','Menyerang'];
export const STYLE=['Penguasaan Bola','Serangan Balik Cepat','Direct Play'];
const eff=p=>p.ovr*(0.7+p.cond/333)*(0.92+p.morale/1250);
const pick=a=>a[Math.floor(Math.random()*a.length)];
export function autoXI(ps,f){const [d,m,a]=FORMS[f];const g=(pos,n)=>ps.filter(p=>p.pos===pos).sort((x,y)=>eff(y)-eff(x)).slice(0,n).map(p=>p.id);return[...g('GK',1),...g('DF',d),...g('MF',m),...g('FW',a)]}
export function lines(t){
  const [d,m,a]=FORMS[t.form];const x=t.xi.map(id=>t.ps.find(p=>p.id===id)).filter(Boolean);
  const c={GK:0,DF:0,MF:0,FW:0};x.forEach(p=>c[p.pos]++);
  const pen=(Math.abs(c.GK-1)+Math.abs(c.DF-d)+Math.abs(c.MF-m)+Math.abs(c.FW-a))*2.5+(11-x.length)*4;
  const av=pos=>{const l=x.filter(p=>p.pos===pos);return l.length?l.reduce((s,p)=>s+eff(p),0)/l.length:35};
  let att=av('FW')*.55+av('MF')*.45,mid=av('MF')+(t.cap&&t.xi.includes(t.cap)?.5:0),def=av('DF')*.55+av('GK')*.25+av('MF')*.2;
  const M={Bertahan:[.95,1.05],Seimbang:[1,1],Menyerang:[1.06,.95]}[t.mental];att*=M[0];def*=M[1];
  if(t.style==='Penguasaan Bola')mid*=1.04;if(t.style==='Serangan Balik Cepat')att*=1.02;if(t.style==='Direct Play'){att*=1.03;mid*=.97}
  return{att:att-pen,mid:mid-pen/2,def:def-pen,pen:Math.round(pen*10)/10,x,rating:Math.round((att+mid+def)/3-pen)};
}
export const aiTeam=c=>{const form=pick(['4-3-3','4-4-2','4-2-3-1']);return{name:c.name,ps:c.players,xi:autoXI(c.players,form),form,mental:pick(['Seimbang','Seimbang','Menyerang','Bertahan']),style:pick(['Penguasaan Bola','Direct Play','Serangan Balik Cepat'])}};
const say=(m,txt)=>m.log.unshift({min:m.min,txt});
const nm=(t,id)=>t.ps.find(p=>p.id===id)?.name;
export function newMatch(h,a){
  const m={min:0,g:[0,0],st:[0,1].map(()=>({sh:0,sot:0,xg:0,yc:0,rc:0,pos:0})),log:[],t:[h,a],goals:[],subs:[0,0],done:false};
  m.s=m.t.map(lines);m.s[0].att*=1.02;m.s[0].mid*=1.02;say(m,'Peluit kick-off dibunyikan!');return m;
}
const SAVE=['{n} melepas tembakan, tapi ditepis kiper!','Sundulan {n} melambung tipis di atas mistar.','{n} menembak dari luar kotak, melebar.','Peluang emas {n} digagalkan bek di garis gawang!'];
export function step(m){
  if(m.done)return;m.min++;
  const side=Math.random()<m.s[0].mid/(m.s[0].mid+m.s[1].mid)?0:1;const me=m.s[side],op=m.s[1-side],st=m.st[side],t=m.t[side];st.pos++;
  const r=me.att/op.def;
  if(Math.random()<.23*r*r){
    st.sh++;const xg=Math.max(.03,.07+.1*(r-1)+.08*Math.random());st.xg+=xg;
    const pool=me.x.filter(p=>p.pos!=='GK'),w=p=>(p.pos==='FW'?3:p.pos==='MF'?1.5:.5)*p.shooting;
    let u=Math.random()*pool.reduce((s,p)=>s+w(p),0),who=pool[0];for(const p of pool){u-=w(p);if(u<=0){who=p;break}}
    if(Math.random()<.38+.2*(r-1)){st.sot++;
      if(Math.random()<xg*2.7){m.g[side]++;m.goals.push({side,id:who.id});say(m,`⚽ GOL! ${who.name} mencetak gol untuk ${t.name}! (${m.g[0]}-${m.g[1]})`)}
      else say(m,pick(SAVE).replace('{n}',who.name));
    }else if(Math.random()<.4)say(m,`${who.name} (${t.name}) menembak, tapi tidak mengarah ke gawang.`);
  }
  if(Math.random()<.014){const s=Math.random()<.5?0:1,tt=m.t[s],p=pick(m.s[s].x);
    if(Math.random()<.07){m.st[s].rc++;tt.xi=tt.xi.filter(i=>i!==p.id);m.s[s]=lines(tt);say(m,`🟥 Kartu merah! ${p.name} (${tt.name}) diusir wasit.`)}
    else{m.st[s].yc++;say(m,`🟨 ${p.name} (${tt.name}) menerima kartu kuning.`)}}
  if(m.min===45)say(m,'Turun minum.');
  if(m.min>=90){m.done=true;say(m,`Peluit panjang! Skor akhir ${m.g[0]}-${m.g[1]}.`)}
}
export function sub(m,s,o,i){const t=m.t[s];const k=t.xi.indexOf(o);if(m.subs[s]>=3||k<0||t.xi.includes(i))return false;t.xi[k]=i;m.subs[s]++;m.s[s]=lines(t);say(m,`🔁 ${t.name}: ${nm(t,i)} masuk menggantikan ${nm(t,o)}.`);return true}
export function setMent(m,s,v){m.t[s].mental=v;m.s[s]=lines(m.t[s]);say(m,`${m.t[s].name} mengubah mentalitas: ${v}.`)}
