// Data awal. Nama pemain = placeholder acak (bukan data resmi); ganti lewat tab Editor (JSON Import/Export).
const T=[
['arema','Arema FC','Malang','Stadion Gajayana',74,'#1d4ed8','#ffffff'],
['bali','Bali United FC','Gianyar','Stadion Kapten I Wayan Dipta',76,'#dc2626','#facc15'],
['bhayangkara','Bhayangkara Presisi Lampung FC','Bandar Lampung','Stadion Pahoman',70,'#f59e0b','#111827'],
['borneo','Borneo FC Samarinda','Samarinda','Stadion Segiri',79,'#f97316','#ffffff'],
['dewa','Dewa United Banten FC','Serang','Banten International Stadium',77,'#1e293b','#ef4444'],
['garudayaksa','Garudayaksa FC','Kab. Bogor','Stadion Pakansari',62,'#b91c1c','#fbbf24'],
['kalteng','Isenmulang Kalteng FC','Palangka Raya','Stadion Tuah Pahoe',60,'#15803d','#ffffff'],
['java','Java United FC','Semarang','Stadion Jatidiri',63,'#7c3aed','#ffffff'],
['madura','Madura United FC','Pamekasan','Stadion Ratu Pamelingan',72,'#dc2626','#ffffff'],
['persebaya','Persebaya Surabaya','Surabaya','Stadion Gelora Bung Tomo',78,'#16a34a','#ffffff'],
['persib','Persib Bandung','Bandung','Stadion GBLA',84,'#1e40af','#ffffff'],
['persija','Persija Jakarta','Jakarta','Jakarta International Stadium',81,'#ea580c','#ffffff'],
['persijap','Persijap Jepara','Jepara','Stadion Gelora Bumi Kartini',61,'#2563eb','#ffffff'],
['persik','Persik Kediri','Kediri','Stadion Brawijaya',66,'#7e22ce','#ffffff'],
['persita','Persita Tangerang','Tangerang','Stadion Indomilk Arena',65,'#eab308','#1e3a8a'],
['psim','PSIM Yogyakarta','Yogyakarta','Stadion Mandala Krida',68,'#b91c1c','#ffffff'],
['psm','PSM Makassar','Parepare','Stadion Gelora BJ Habibie',75,'#dc2626','#ffffff'],
['pss','PSS Sleman','Sleman','Stadion Maguwoharjo',69,'#16a34a','#ffffff']];
const F='Ahmad Budi Rizky Dimas Fajar Yoga Arif Ilham Hendra Rafli Egi Bagas Taufik Zaki Wahyu Gilang Reza Andre Yusuf Dani'.split(' ');
const L='Pratama Saputra Wijaya Hidayat Nugroho Setiawan Kurniawan Ramadhan Firmansyah Santoso Maulana Permana Syahputra Aditya'.split(' ');
const FO=['Marcos Silva','Jonathan Alves','Kim Joon','Ivan Petrov','Diego Rojas','Abdoulaye Diallo','Kenji Mori','Luka Horvat','Tomas Ruiz','Amadou Keita'];
const POS='GK GK GK DF DF DF DF DF DF DF MF MF MF MF MF MF MF FW FW FW FW FW'.split(' ');
const ATT={FW:[2,6,-2,-18,0],MF:[-2,-2,6,-6,0],DF:[-4,-14,-2,8,4],GK:[-18,-25,-10,-5,0]};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function genClubs(){
  const r=rng(2026),pick=a=>a[Math.floor(r()*a.length)];
  return T.map(([id,name,city,stadium,rep,c1,c2])=>{
    const base=56+(rep-60)*.5;
    const players=POS.map((pos,i)=>{
      const foreign=[5,10,13,18].includes(i);
      const ovr=Math.max(40,Math.min(90,Math.round(base+(r()+r()-1)*10+(foreign?4:0))));
      const age=18+Math.floor(r()*18);
      const [pace,shooting,passing,defending,physical]=ATT[pos].map(x=>Math.max(25,Math.min(95,Math.round(ovr+x+(r()-.5)*12))));
      const value=Math.round((ovr-45)**2*8*(age<26?1.3:1));
      return {id:`${id}-${i+1}`,name:foreign?pick(FO):`${pick(F)} ${pick(L)}`,pos,age,foreign,ovr,cond:100,morale:70,value,wage:Math.max(5,Math.round(value/400)),pace,shooting,passing,defending,physical,goals:0};
    });
    return {id,name,city,stadium,rep,c1,c2,budget:Math.round((rep-50)*1500),wageCap:Math.round(players.reduce((s,p)=>s+p.wage,0)*1.15),players};
  });
}
