(() => {
'use strict';
const $=id=>document.getElementById(id);
const {history:read,songs,check,print,fmt}=window.StationChart;
let frames=read(),pos=frames.length-1,open=false,timer=0,direction=0,lastCheck=0,catalogue;
const zone=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'});
function day(n){
 const d=Object.fromEntries(zone.formatToParts(n).map(x=>[x.type,x.value]));
 return Date.UTC(+d.year,d.month-1,+d.day)/86400000;
}
const ranks=()=>open?[8,0,1,9,10,2,3,4]:[0,1,2,3,4,5,6,7];
const awards=[[1000,'Spark'],[10000,'On Air'],[50000,'Bronze'],[100000,'Silver'],[500000,'Gold'],[1000000,'Platinum']];
function badges(n){
 const b=awards.filter(([t])=>n>=t).map(x=>x[1]);
 for(let m=2;m<=Math.min(100,n/1e6);m++)b.push(m+'× Platinum');
 return b;
}
function next(n){
 const mark=awards.find(([t])=>t>n)||[(Math.floor(n/1e6)+1)*1e6,(Math.floor(n/1e6)+1)+'× Platinum'];
 return print(mark[0]-n)+' to '+mark[1];
}
const make=(tag,s,cls)=>{const e=document.createElement(tag);e.textContent=s;if(cls)e.className=cls;return e};
function video(a,id,title){
 a.href='https://youtu.be/'+id;a.dataset.tv=id;a.dataset.title=title;
 a.setAttribute('aria-haspopup','dialog');a.setAttribute('aria-label','Play '+title);a.textContent=title;return a;
}
function sort(f){
 return ranks().filter(i=>f?.rows[i]).sort((a,b)=>f.rows[b].count-f.rows[a].count);
}
function rank(f,i){return 1+sort(f).filter(j=>f.rows[j].count>f.rows[i].count).length}
const diff=x=>x==null?'—':(x>0?'+':'')+print(x);
function deltas(i){
 const frame=frames[pos],p=frame.rows[i],date=day(frame.at);
 const points=frames.slice(0,pos+1).filter(f=>f.fresh[i]).map(f=>f.rows[i]);
 if(day(p.at)!==date)return [null,null];
 const first=points.find(x=>day(x.at)===date),prev=points.filter(x=>day(x.at)===date-1).at(-1);
 return [first&&first.at<p.at?p.count-first.count:null,prev?p.count-prev.count:null];
}
function draw(){
 if(pos<0){$('state').textContent='Waiting for a verified reading.';return}
 const f=frames[pos],order=sort(f),i=order[0],leader=f.rows[i],ties=order.filter(j=>f.rows[j].count===leader.count);
 $('claudia').setAttribute('aria-pressed',!open);$('open').setAttribute('aria-pressed',open);
 $('kicker').textContent=(open?'Open':'Claudia')+' / '+(ties.length>1?'Tied for first':(order.length===8?'No. 1':'Provisional leader · '+order.length+' of 8'));
 $('disc').textContent=ties.length>1?'=':'01';
 video($('lead'),songs[i][0],songs[i][1]);$('artist').textContent=ties.map(j=>songs[j][2]).join(' · ');
 $('views').textContent=print(leader.count)+(f.fresh[i]?'':'*');
 $('record').textContent=badges(leader.count).at(-1)||'First spin';$('next').textContent=next(leader.count);
 $('stamp').dateTime=new Date(f.at).toISOString();$('stamp').textContent=fmt.format(f.at);
 $('frame').textContent=(pos===frames.length-1?'Latest':'Replay')+' · '+(pos+1)+' / '+frames.length;
 $('seek').max=frames.length-1;$('seek').value=pos;$('seek').setAttribute('aria-valuetext',$('stamp').textContent);
 $('ranks').replaceChildren();$('sources').replaceChildren();
 order.forEach(j=>{
  const [id,title,maker]=songs[j],r=f.rows[j],row=document.createElement('tr'),place=rank(f,j);
  const num=make('td',String(place).padStart(2,'0'));
  if(pos>0&&frames[pos-1].rows[j]){
   const change=rank(frames[pos-1],j)-place;
   if(change)num.append(make('small',(change>0?'↑':'↓')+Math.abs(change),change>0?'up':'down'));
  }
  const track=make('td',''),a=video(make('a',''),id,title);
  track.append(a,make('small',maker));const v=make('td',print(r.count)+(f.fresh[j]?'':'*'));
  v.title=fmt.format(r.at);v.append(make('small',badges(r.count).at(-1)||''));
  row.append(num,track,v,...deltas(j).map(x=>make('td',diff(x),x>0?'up':x<0?'down':'')));$('ranks').append(row);
  const p=make('p',maker+' · '+fmt.format(r.at)+' · '),link=make('a',r.source==='youtube'?'YouTube':'attention.gallery');
  link.href=(r.source==='youtube'?'https://youtu.be/':'https://attention.gallery/v/')+id;
  p.append(link);$('sources').append(p);
 });
 wall();
}
function wall(){
 const f=frames[pos],pool=new Map(),latest=pos===frames.length-1;
 if(latest&&catalogue)for(const v of catalogue.videos.values()){
  if(!/^[\w-]{11}$/.test(v.v)||typeof v.t!=='string'||v.vw<1000)continue;
  pool.set(v.v,{id:v.v,title:v.t,maker:v.maker,at:v.vwAt,count:v.vw});
 }
 for(const frame of frames.slice(0,pos+1))frame.rows.forEach((r,j)=>{
  if(!r||r.count<1000)return;
  const [id,title,maker]=songs[j];
  if(!pool.has(id)||pool.get(id).count<=r.count)pool.set(id,{id,title,maker,...r});
 });
 const query=$('filter').value.toLowerCase().trim(),all=[...pool.values()].sort((a,b)=>b.count-a.count);
 const shown=all.filter(x=>(x.title+' '+x.maker).toLowerCase().includes(query));
 $('rollstamp').textContent=(latest&&catalogue?'Pinned uploads & gallery':'Pinned uploads')+' · '+shown.length+' of '+all.length+' qualifying films · highest observed counts through this reading';
 const mount=$('awards');mount.replaceChildren();
 for(const x of shown){
  const card=document.createElement('details'),summary=document.createElement('summary'),b=badges(x.count);
  summary.append(make('b',b.at(-1)),make('span',x.title+' · '+x.maker));card.append(summary);
  const a=video(make('a',''),x.id,x.title);a.textContent='▶ Play original';
  card.append(make('p',b.join('　/　')),make('p',print(x.count)+' views · '+fmt.format(x.at)+' · '+next(x.count)),a);mount.append(card);
 }
}
for(const [t,name] of [...awards,[2e6,'2× Platinum']]){
 const badge=make('div',name);badge.append(make('small',print(t)));$('scale').append(badge);
}
function stop(){
 clearInterval(timer);timer=direction=0;$('play').textContent='▶';$('play').setAttribute('aria-label','Play history');
}
function go(n){pos=Math.max(0,Math.min(n,frames.length-1));draw()}
function run(step,ms){
 if(direction===step){stop();return}
 stop();direction=step;
 if(step===1&&pos===frames.length-1)go(0);
 $('play').textContent='Ⅱ';$('play').setAttribute('aria-label','Pause history');
 const advance=()=>{go(pos+Math.sign(step));if(pos===0||pos===frames.length-1)stop()};
 timer=setInterval(advance,ms);if(step!==1)advance();
}
$('back').onclick=()=>run(-2,500);$('skip').onclick=()=>run(2,500);
$('play').onclick=()=>timer?stop():run(1,1450);
$('last').onclick=()=>{stop();go(frames.length-1)};
$('seek').oninput=e=>{stop();go(+e.target.value)};
$('claudia').onclick=()=>{open=false;draw()};$('open').onclick=()=>{open=true;draw()};
$('filter').oninput=wall;
async function refresh(){
 if($('check').disabled)return;
 $('check').disabled=true;lastCheck=Date.now();$('state').textContent='Checking attention.gallery…';
 try{
  const info=await check(),follow=!timer&&pos===frames.length-1,old=frames[pos]?.at;
  catalogue=info;frames=read();pos=follow?frames.length-1:Math.max(0,frames.findIndex(f=>f.at===old));
  $('state').textContent=(info.updated?'New reading':'Gallery checked')+' · feed '+fmt.format(info.at);
  draw();
 }catch{$('state').textContent='Gallery unavailable. Showing recorded counts.'}
 finally{$('check').disabled=false}
}
$('check').onclick=refresh;
function maybe(){if(document.hidden)stop();else if(Date.now()-lastCheck>=900000)refresh()}
document.addEventListener('visibilitychange',maybe);setInterval(maybe,900000);
draw();refresh();
})();