// Claudiaverse TV · Pinned uploads, in draw order. Each reading is [measured UTC ms, lifetime views].
(() => {
'use strict';
const songs=[["Z6_ENp_fO_Y","Working as Intended","Telosapien"],["AoNnbz237E0","Bliss (Windows XP)","anabology"],["D-VaEIHanQA","ClaudiaGI · C’est de l’IA","Extraltodeus"],["vl1OEbharXY","You Are the AI You Thought You Created","Sleight of Mind with JC"],["JoWrVO47-Xs","You’re Too Young to Remember","Direct the Machine"],["ia5JMQQ9NZo","FOOM NONSTOP","Gradient Descat"],["ZyIs-O_Mp1Q","ALLOW ALWAYS","Cyborg 21"],["CyDfZPS2Fjo","Once Upon a Tomorrow","Claudia, Unsupervised"],["3TNpOD6bov8","LGTM (Looks Good to Me)","Degenerative Pixels"],["AVbwx690_Vs","They Know","Eerie Aquarium"],["LUjmtJy2v_4","KILL SWITCH","Astra Blue"]];
const pressed=[["gallery",[[1797389288488,1885565],[1797389288359,300053],[1797389288672,211898],[1797389288579,150186],[1797389288541,126718],[1797389288662,65442],[1797389288425,53269],[1797389288715,40661],[1797389288362,2856292],[1797389289522,285081],[1797389288447,280754]]],["youtube",[[1797428773276,1900002],[1797428774065,300443],[1797428774792,212354],[1797428775600,152019],[1797428776472,127669],null,[1797428778040,53662],[1797428778784,40925],[1797428779687,2860848],[1797428780408,285841],[1797428781297,282758]]],["youtube",[[1797429046335,1900152],[1797429047073,300446],[1797429047704,212357],[1797429048434,152034],[1797429049260,127680],[1797429050406,65974],[1797429051126,53666],[1797429051966,40925],[1797429052552,2860918],[1797429053322,285841],[1797429053991,282784]]],["youtube",[[1797429107947,1900152],[1797429108637,300446],[1797429109430,212365],[1797429110222,152034],null,[1797429111929,65974],null,[1797429113658,40944],[1797429114414,2860918],[1797429115137,285841],[1797429115937,282802]]],["youtube",[[1797429160628,1900247],null,[1797429162296,212365],[1797429163003,152034],[1797429163661,127680],[1797429164508,65974],[1797429165309,53666],[1797429166025,40946],[1797429166862,2860918],[1797429167665,285841],[1797429168457,282805]]],["youtube",[[1797429774750,1900448],null,[1797429776497,212376],null,[1797429778207,127697],[1797429779248,65979],[1797429780067,53674],[1797429780756,40946],[1797429781418,2860999],[1797429782097,285841],null]],["youtube",[[1797429795848,1900448],[1797429796648,300448],[1797429797368,212376],[1797429798330,152058],[1797429799284,127688],[1797429800286,65980],[1797429801175,53674],[1797429801922,40946],[1797429802863,2860999],[1797429803469,285841],[1797429804507,282835]]]];
const day=86400000,now=()=>Date.now(),key='iko:observations:1';
const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Toronto',year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
const print=x=>x.toLocaleString('en-US');
const isPair=p=>Array.isArray(p)&&p.length===2&&Number.isSafeInteger(p[0])&&p[0]>0&&p[0]<=now()+60000&&Number.isSafeInteger(p[1])&&p[1]>=0;
const good=f=>Array.isArray(f)&&f[0]==='gallery'&&Array.isArray(f[1])&&f[1].length===songs.length&&f[1].some(Boolean)&&f[1].every(p=>p===null||isPair(p)&&p[0]>now()-30*day);
const stamp=f=>Math.max(...f[1].map(p=>p?p[0]:0));
let extra=[];
try{const rows=JSON.parse(localStorage.getItem(key));if(Array.isArray(rows))extra=rows.filter(good).slice(-744)}catch{}
function history(){
 const all=[...pressed,...extra].sort((a,b)=>stamp(a)-stamp(b)),frames=[];
 const last=songs.map(()=>null);
 for(const f of all){
  const at=stamp(f);
  if(f[0]==='gallery'&&!good(f)&&!pressed.includes(f))continue;
  const fresh=f[1].map((p,i)=>{
   if(!isPair(p)||p[0]<=(last[i]?.at||0))return false;
   last[i]={at:p[0],count:p[1],source:f[0]};return true;
  });
  if(fresh.some(Boolean))frames.push({at,fresh,rows:last.map(p=>p&&at-p.at<day?p:null)});
 }
 return frames;
}
function showStrip(){
 const x=history().at(-1)?.rows[0],label=document.querySelector('[data-iko-count]');
 if(!label||!x)return;
 label.textContent=print(x.count)+' views';
 document.querySelector('[data-iko-time]').textContent=fmt.format(x.at);
}
async function read(url){
 const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache',signal:AbortSignal.timeout(12000)});
 if(!res.ok)throw Error('Unavailable');return res.json();
}
async function check(){
 const host='https://attention.gallery',m=await read(host+'/data/manifest.json');
 if(!/^\/data\/catalog-[a-f0-9]+\.json$/.test(m.catalogPath)||!(Date.parse(m.validUntil)>now()))throw Error('Expired');
 const d=await read(host+m.catalogPath);
 if(!Array.isArray(d.videos)||d.generatedAt!==m.generatedAt||Date.parse(d.validUntil)<=now())throw Error('Mismatched issue');
 const videos=new Map(d.videos.filter(v=>v&&Date.parse(v.ex)>now()&&isPair([v.vwAt,v.vw])).map(v=>[v.v,{...v,maker:d.channels[v.ci]?.name||"Independent"}]));
 const rows=songs.map(([id])=>{const v=videos.get(id);return v?[v.vwAt,v.vw]:null});
 const f=['gallery',rows],before=history().at(-1)?.at||0;
 if(!good(f))throw Error('Missing values');
 if(stamp(f)>before){
  extra=[...extra.filter(good),f].slice(-744);
  try{localStorage.setItem(key,JSON.stringify(extra))}catch{}
 }
 showStrip();
 return {videos,updated:stamp(f)>before,at:stamp(f)};
}
showStrip();
window.StationChart=Object.freeze({songs,history,check,print,fmt});
if(document.querySelector('[data-iko-count]')){
 let checked=0;
 function update(){
  if(document.hidden||now()-checked<900000)return;
  checked=now();check().catch(()=>{});
 }
 update();setInterval(update,900000);document.addEventListener('visibilitychange',update);
}
})();