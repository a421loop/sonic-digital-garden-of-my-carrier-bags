/* ===== where the garden grows from =====
   Paste your Google Sheet's ID between the quotes. It is the long part of the sheet's address:
   docs.google.com/spreadsheets/d/  THIS PART  /edit
   The sheet must be shared as "Anyone with the link can view". */
const SHEET_ID = "1rvDHgfA6cRVarUilAnMd3APSILua4jeHywCwn-bguWE";
const TABS_IN_SHEET=["Places","Worlds","Symbols","Seeds","People's Paths","Learning Trail","Sources","Tending Log"];
function rawCSV(t){const rows=[];let row=[],f="",q=false;for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}
  else if(c==='"')q=true;else if(c===','){row.push(f);f="";}else if(c==='\n'){row.push(f);rows.push(row);row=[];f="";}else if(c!=='\r')f+=c;}
  if(f||row.length){row.push(f);rows.push(row);}return rows;}
function parseCSV(t){const rows=rawCSV(t);
  const h=(rows.shift()||[]).map(x=>x.trim());return rows.filter(r=>r.some(x=>x.trim())).map(r=>Object.fromEntries(h.map((k,i)=>[k,(r[i]||"").trim()])));}
// the subtitle lives in the sheet's Read me tab, cell B1
let SUB="for the worlds I want to be a part of";
function setSub(v){SUB=v;document.querySelectorAll("#home .sub, #aboutcard .subline").forEach(e=>{e.textContent=v;e.title=v;});document.title="my carrier bags: "+v;}
function subReady(){document.documentElement.classList.add("subready");}
try{const c=localStorage.getItem("subtitle");if(c){setSub(c);subReady();}}catch(e){}
setTimeout(subReady,2500);
async function readSubtitle(){try{const r=await fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=0&range=A1:B1&sheet=${encodeURIComponent("Read me")}`);
  if(!r.ok)return;const v=((rawCSV(await r.text())[0]||[])[1]||"").replace(/\s+/g," ").trim();if(v&&v.length<=400){setSub(v);try{localStorage.setItem("subtitle",v)}catch(e){}}}catch(e){}finally{subReady();}}
async function readSheet(){if(!SHEET_ID){subReady();throw new Error("no sheet id");}const T={};readSubtitle();
  await Promise.all(TABS_IN_SHEET.map(async name=>{const r=await fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(name)}`);
    if(!r.ok){if(name==="Places")throw new Error(name);T[name]=[];return;}T[name]=parseCSV(await r.text());}));return T;}
const fmtDate=v=>{if(!v)return "";const m=String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return new Date(+m[1],+m[2]-1,+m[3]).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
  const d=new Date(v);return isNaN(d)?String(v):d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});};
const listOf=cell=>String(cell||"").split("\n").map(l=>l.replace(/^\s*\\?-\s*/,"").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").trim()).filter(Boolean);
let PLACES,PLACE_TEXT,WORLDS2,SEEDS2,SYMBOLS,INFLUENCES,LOOK,VISITS,SOURCES,LOG,META={};
let RAW={};
function fromTables(T){RAW=T;
  const g=(r,k)=>r[k]||"";
  PLACE_TEXT={};PLACES=(T["Places"]||[]).filter(r=>r.Place).map(r=>{const n=r.Place;
    PLACE_TEXT[n]={ethos:g(r,"Ethos"),q:g(r,"Questions I'm interested in here"),works:g(r,"Works that influenced me"),doors:g(r,"Other doors"),learn:g(r,"Where I can learn"),show:g(r,"Where to publish & show"),wander:g(r,"Where to wander")};
    META["p:"+n]={planted:fmtDate(r.Planted),where:r["Where I was"],react:r["First reaction"],last:fmtDate(r["Last tended"]),sound:r.Sound||""};
    return [n,listOf(r["Who brought me here"]),listOf(r["People to look into"])];});
  WORLDS2=(T["Worlds"]||[]).filter(r=>r.World).map(r=>{META["w:"+r.World]={planted:fmtDate(r.Planted),where:r["Where I was"],react:r["First reaction"],last:fmtDate(r["Last tended"]),sound:r.Sound||""};
    return [r.World,(r.Status||"").replace(/\s*\(.*\)/,""),r.Year,r["What it is"],r["Symbols it uses"],listOf(r["Places it grew from"]),r.Link?(/^\[/.test(r.Link)?r.Link:`[See it](${r.Link})`):""];});
  SYMBOLS=(T["Symbols"]||[]).filter(r=>r.Symbol).map(r=>[r.Symbol,r["What it means in my work"],r["Where it has appeared"],r["Places it draws from"]]);
  SEEDS2=(T["Seeds"]||[]).filter(r=>r.Seed).map(r=>{META["s:"+r.Seed]={planted:fmtDate(r.Planted),where:r["Where I was"],react:r["First reaction"],sound:r.Sound||""};
    return [r.Seed,r["What it is"],r["Where it comes from"],r["Possible nodal point to explore"],r.Kind,listOf(r["Could grow in"])];});
  INFLUENCES=[];LOOK={};(T["People's Paths"]||[]).filter(r=>r.Person).forEach(r=>{const n=listOf(r.Person)[0]||r.Person;
    if(/influence/i.test(r["Influence or look into"]))INFLUENCES.push([n,r.Link,r["What they did"],r["Their work"],r["Nodal points for me"]]);
    else LOOK[n]=[r.Link,r["Their work"],r["Nodal points for me"],r["What they did"]];});
  VISITS=(T["Learning Trail"]||T["Visits"]||[]).filter(r=>r["What I'm learning from"]||r["What I visited"]).map(r=>{const w=r["What I'm learning from"]||r["What I visited"];
    return [fmtDate(r.Date),r.Link?`[${w}](${r.Link})`:w,r["Made by"],r.Kind,r["Where I was"],r["First reaction"],r["Linked to"],/^(yes|true|y|x)$/i.test(r["Show in garden"]||""),r["Who led me to it"]||"",(r["Who else should be here"]||r["Who might be missing"])||"",r.Sound||""];});
  SOURCES=(T["Sources"]||[]).map(r=>[r.Link?`[${r.Source}](${r.Link})`:r.Source,r["Curated by"],r["What I took from it"]]);
  LOG=(T["Tending Log"]||[]).filter(r=>r["What changed"]).map(r=>[fmtDate(r.Date),r["What changed"]]);
  if(!LOG.length)LOG=[["",""]];
}
const SNAPSHOT=window.GARDEN_SNAPSHOT||{};
let SOURCE_NOTE="";
(async()=>{try{fromTables(await readSheet());SOURCE_NOTE="growing from the Google Sheet";}
  catch(e){fromTables(SNAPSHOT);SOURCE_NOTE=SHEET_ID?"showing a saved copy":"showing a saved copy";}
  start();})();
function start(){
const PLANTED="Dec 3, 2026", START=new Date("2026-12-03");
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function md(s){ if(!s) return ""; const link=t=>esc(t).replace(/\[([^\]]+)\]\(([^)\s]+(?:\([^)]*\))?[^)\s]*)\)/g,(m,a,u)=>`<a href="${u}" target="_blank" rel="noopener">${a}</a>`);
  const lines=String(s).split("\n"); let out="",inList=false;
  lines.forEach(l=>{const m=l.match(/^\\?-\s+(.*)/); if(m){if(!inList){out+="<ul>";inList=true;} out+=`<li>${link(m[1])}</li>`;} else {if(inList){out+="</ul>";inList=false;} if(l.trim()) out+=`<p>${link(l)}</p>`;}});
  return out+(inList?"</ul>":""); }

/* ---------- one model of the whole bag ---------- */
const P={},W={},S={},Y={},H={};
PLACES.forEach(([n,inf,look])=>P[n]={name:n,inf,look,worlds:[],seeds:[],visits:[],...(PLACE_TEXT[n]||{})});
WORLDS2.forEach(([n,st,yr,what,sym,fields,link])=>{const pl=(Array.isArray(fields)?fields:String(fields).split(", ")).filter(f=>P[f]);
  W[n]={name:n,status:st,year:yr,what,symbols:sym?sym.split(", "):[],places:pl,link,visits:[]}; pl.forEach(p=>P[p].worlds.push(n));});
SEEDS2.forEach(([n,what,from,node,kind,pl])=>{S[n]={name:n,what,from,node,kind,places:pl};pl.forEach(p=>P[p]&&P[p].seeds.push(n));});
SYMBOLS.forEach(([n,mean,where,fields])=>Y[n]={name:n,mean:mean||"",where:where||"",fields:fields||""});
INFLUENCES.forEach(([n,link,did,work,nodal])=>H[n]={name:n,link,did,work,nodal,inf:true,places:[]});
Object.entries(LOOK).forEach(([n,[link,work,nodal,did]])=>H[n]??={name:n,link,work,nodal,did,inf:false,places:[]});
PLACES.forEach(([n,inf,look])=>[...inf,...look].forEach(x=>{if(x==="Are.na")x="Charles Broskoski";(H[x]??={name:x,inf:false,places:[]}).places.push(n);}));
const VIS=VISITS.map(([d,what,by,kind,where,react,linked,show,led,missing,sound],i)=>{const v={i,date:d,what,by,kind,where,react,linked,show,led,missing,sound};
  if(P[linked])P[linked].visits.push(i); if(W[linked])W[linked].visits.push(i); return v;});
const stageOf=p=>p.worlds.length>=3?"Bloomed":p.worlds.length>=1?"Bud":"Shoot";
const symbolKey=name=>Object.keys(Y).find(k=>k.toLowerCase().replace(/[^a-z]/g,"").startsWith(name.toLowerCase().replace(/[^a-z]/g,"").slice(0,8)));

/* ---------- pixel sprites ---------- */
const PAL={g:"#4f6b3f",l:"#8fae6a",f:"#c4553a",y:"#e6c45a",b:"#7a5c3e",n:"#5c4430",s:"#c98d6f",o:"#a4492f",w:"#f4f1ea",k:"#6d7fa6",x:"#3a3833",
 q:"#d8cf9c",r:"#c4607a",p:"#dcb8ae",d:"#6b0f2d",m:"#a3264f",z:"#4a0c20",h:"#8a9550",j:"#c2c98a",v:"#5f6b2e",e:"#7f8b45"};
const SPR={ // places are stargazer lilies: an olive shoot, a closed bud, an open lily
 Shoot:[".e...",".ev.e","..ve.","..v..","..v.."],
 Bud:["...q...","..prp..","..rmr..","..rmr..","..pmp..","..jpj..","...h...","...v...",".e.v...","..ev.e.","...ve..","...v...","...v..."],
 Bloomed:["..........qq...........",".........ppp...........",".........przp..........","...q.....zrrp..........","...qprz..pmmz..........","...przrmzjdjd.z........","....rrdmmjdjz.jppzrpqq.","....pddmzzjjdjpmdmzrp..",".....zmmzzjjjjddmdrr...","......ppzdhjjddddmp....","........phhhjhzpzp.....","......pddzhhhdddmpp....",".....pmmzdpdhdzddmrp...","....pdmdzpdzppdmmzrrp..","...pzzmdpzdzz.ppmrzpq..","...przrppmmmz....pppq..","...qzp..pmmdp..........","........prrrp..........",".........rrz...........",".........ppp...........",".........qq............","...........v...........","........ee.v...........",".........eev..ee.......","...........v.e.........","...........v..........."],
 Bench:["bbbbbbbbbb","..........","bbbbbbbbbb","n........n","n........n"],
 Seed:[".s.","sos","sos",".s."],
 Visit:["x....","..x..","....x"],
};
const TRAIL=(sz)=>`<svg class="pi" viewBox="0 0 32 32" width="${sz}" height="${sz}" style="fill:none;stroke:var(--ink);stroke-width:1.6;stroke-linecap:round"><g filter="url(#pencil)"><circle cx="7.5" cy="7.5" r="2.6"/><circle cx="16" cy="16" r="2.6"/><circle cx="24.5" cy="24.5" r="2.6"/></g><g opacity=".35" transform="translate(.6 .4)"><circle cx="7.5" cy="7.5" r="2.6"/><circle cx="16" cy="16" r="2.6"/><circle cx="24.5" cy="24.5" r="2.6"/></g></svg>`;
const sprite=(rows,px)=>{const h=rows.length,w=Math.max(...rows.map(r=>r.length));let s=`<svg width="${w*px}" height="${h*px}" viewBox="0 0 ${w} ${h}">`;
  rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(PAL[c])s+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${PAL[c]}"/>`;}));return s+"</svg>";};

/* ---------- layout: things that belong together drift together ---------- */
const nodes=[],idx={};
const add=(key,r)=>{idx[key]=nodes.length;nodes.push({key,r,x:0,y:0,vx:0,vy:0});};
Object.keys(P).forEach(n=>add("p:"+n,70));Object.keys(W).forEach(n=>add("w:"+n,60));Object.keys(S).forEach(n=>add("s:"+n,48));
VIS.filter(v=>v.show&&(P[v.linked]||W[v.linked])).forEach(v=>add("v:"+v.i,30));
const links=[];
Object.values(W).forEach(w=>w.places.forEach(p=>links.push([idx["w:"+w.name],idx["p:"+p],"w"])));
Object.values(S).forEach(s=>s.places.forEach(p=>links.push([idx["s:"+s.name],idx["p:"+p],"s"])));
VIS.forEach(v=>{if(idx["v:"+v.i]!=null)links.push([idx["v:"+v.i],idx[(P[v.linked]?"p:":"w:")+v.linked],"v"]);});
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
nodes.forEach(n=>{n.x=200+rnd()*1900;n.y=180+rnd()*1200;});
for(let it=0;it<520;it++){const a=0.9*(1-it/520)+0.05;
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const A=nodes[i],B=nodes[j];const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1,m=(A.r+B.r+40)*2.1;
    if(d<m){const f=(m-d)/d*0.06*a;A.vx-=dx*f;A.vy-=dy*f;B.vx+=dx*f;B.vy+=dy*f;}}
  links.forEach(([i,j,k])=>{const A=nodes[i],B=nodes[j];const L=k==="v"?70:170;const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1,f=(d-L)/d*0.03*a;A.vx+=dx*f;A.vy+=dy*f;B.vx-=dx*f;B.vy-=dy*f;});
  nodes.forEach(n=>{n.vx+=(1150-n.x)*0.0006*a;n.vy+=(790-n.y)*0.0009*a;n.x+=n.vx;n.y+=n.vy;n.vx*=0.55;n.vy*=0.55;n.x=Math.max(120,Math.min(2180,n.x));n.y=Math.max(160,Math.min(1470,n.y));});}
const pos=k=>nodes[idx[k]];

/* ---------- ground ---------- */
const cv=document.getElementById("cv"),cx=cv.getContext("2d");
let focusKey=null;
function drawGround(){
  const night=document.body.classList.contains("night"),st=getComputedStyle(document.body);
  cx.clearRect(0,0,1150,775);seed=11;
  for(let i=0;i<950;i++){const x=Math.floor(rnd()*1150),y=Math.floor(rnd()*775);cx.fillStyle=night?"rgba(150,170,200,.10)":"rgba(95,125,70,.16)";cx.fillRect(x,y,1,rnd()<.5?2:1);if(rnd()<.3)cx.fillRect(x+1,y-1,1,1);}
  for(let i=0;i<60;i++){const x=Math.floor(rnd()*1150),y=Math.floor(rnd()*775);cx.fillStyle=night?"rgba(230,210,150,.3)":"rgba(196,85,58,.35)";cx.fillRect(x,y,1,1);}
  const near=focusKey?neighbors(focusKey):null;
  links.forEach(([i,j,k])=>{const A=nodes[i],B=nodes[j];const on=near&&(A.key===focusKey||B.key===focusKey);
    cx.fillStyle= k==="s"? st.getPropertyValue("--accent") : k==="v"? st.getPropertyValue("--soft") : st.getPropertyValue("--stone");
    cx.globalAlpha= near? (on?1:.15) : (k==="w"?1:.6);
    const mx=(A.x+B.x)/2+(A.y-B.y)*0.12,my=(A.y+B.y)/2+(B.x-A.x)*0.12,L=Math.hypot(B.x-A.x,B.y-A.y),steps=Math.floor(L/(k==="w"?24:18));
    for(let q=1;q<steps;q++){const t=q/steps,x=(1-t)*(1-t)*A.x+2*(1-t)*t*mx+t*t*B.x,y=(1-t)*(1-t)*(A.y+6)+2*(1-t)*t*my+t*t*(B.y+6);
      if(k==="w")cx.fillRect(Math.round(x/2)-1,Math.round(y/2),on?4:3,2);else cx.fillRect(Math.round(x/2),Math.round(y/2),1,1);}});
  cx.globalAlpha=1;
}
function neighbors(key){const n=new Set([key]);links.forEach(([i,j])=>{const a=nodes[i].key,b=nodes[j].key;if(a===key)n.add(b);if(b===key)n.add(a);});return n;}

/* ---------- things on the ground ---------- */
const ground=document.getElementById("ground"),els={};
function put(key,cls,html,label){const n=pos(key);const e=document.createElement("div");e.className="thing "+cls;e.innerHTML=html+`<div class="lbl">${esc(label)}</div>`;
  e.style.left=n.x+"px";e.style.top=n.y+"px";e.onclick=ev=>{ev.stopPropagation();location.hash=key;};
  e.onmouseenter=()=>{hear(key);if(!sel)focus(key);};e.onmouseleave=()=>{if(!sel)focus(null);};ground.appendChild(e);els[key]=e;}
Object.values(P).forEach(p=>put("p:"+p.name,"place",sprite(SPR[stageOf(p)],stageOf(p)==="Bloomed"?3:4),p.name));
Object.values(W).forEach(w=>put("w:"+w.name,"world",sprite(SPR.Bench,4),w.name));
Object.values(S).forEach(s=>put("s:"+s.name,"seed",sprite(SPR.Seed,4),s.name));
VIS.forEach(v=>{if(idx["v:"+v.i]!=null)put("v:"+v.i,"visit",TRAIL(26),v.by);});
function focus(key){focusKey=key;Object.values(els).forEach(e=>e.classList.remove("near"));
  if(key){const n=neighbors(key);n.forEach(k=>els[k]&&els[k].classList.add("near"));ground.classList.add("focus");}else ground.classList.remove("focus");drawGround();}

/* ---------- sound: each thing sounds once ---------- */
let ac=null,soundOn=true;const heard=new Set();const scale=[196,220,261.63,293.66,329.63,392,440,523.25];
function soundURL(key){let u=key[0]==="v"?VIS[+key.slice(2)]?.sound:META[key]?.sound;if(!u)return "";u=String(u).trim();
  const d=u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);if(d)return `https://drive.google.com/uc?export=download&id=${d[1]}`;
  if(/dropbox\.com/.test(u))return u.replace(/[?&]dl=0/,"").replace(/(\?|$)/,"?dl=1&").replace(/&$/,"");
  return u;}
function hear(key){if(heard.has(key)||!soundOn)return;heard.add(key);els[key].classList.add("heard");
  const u=soundURL(key);if(u){const a=new Audio(u);a.play().catch(()=>{});}}
function tone(key){
  const i=idx[key],t=ac.currentTime,f=scale[i%8]*(key[0]==="s"?2:1)*R(.99,1.01);ping(t,f,f*R(.98,1.02),R(1.4,2),R(1.4,1.8),R(45,70));ping(t+.02,f*2,f*2,R(.8,1.2),R(.35,.5),R(40,60));hiss(t,1.6);}
/* ---------- garden click sounds: a different one every click ---------- */
const R=(a,b)=>a+Math.random()*(b-a);let lastFx=-1;
function noise(d){const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;const n=ac.createBufferSource();n.buffer=b;return n;}
function env(g,t,peak,att,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(0.0001,t+att+dec);}
let BUS=null;
function bus(){if(BUS)return BUS;const m=ac.createGain();m.gain.value=.9;const lp=ac.createBiquadFilter();lp.type="lowpass";lp.frequency.value=3600;const ws=ac.createWaveShaper(),cu=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;cu[i]=Math.tanh(2.2*x)/Math.tanh(2.2);}ws.curve=cu;ws.oversample="2x";
  const cv=ac.createConvolver(),len=ac.sampleRate*2.4,ir=ac.createBuffer(2,len,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2);}cv.buffer=ir;
  const wet=ac.createGain();wet.gain.value=.5;m.connect(ws);ws.connect(lp);lp.connect(ac.destination);lp.connect(cv);cv.connect(wet);wet.connect(ac.destination);return BUS=m;}
function out(){const g=ac.createGain();g.connect(bus());return g;}
function bp(type,f,q){const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;if(q)b.Q.value=q;return b;}
function swell(t,dur,f0,f1,peak,q){const n=noise(dur+.05),f=bp("bandpass",f0,q||.7),g=out();f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+dur*R(.35,.55));g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f);f.connect(g);n.start(t);n.stop(t+dur+.05);}
function grains(t,span,count,fLo,fHi,amp,q){for(let i=0;i<count;i++){const s=t+Math.pow(Math.random(),1.4)*span,d=R(.015,.05),n=noise(d+.01),f=bp("bandpass",R(fLo,fHi),q||R(1,3)),g=out();env(g,s,R(amp*.3,amp),.003,d);n.connect(f);f.connect(g);n.start(s);n.stop(s+d+.01);}}
function ping(t,f0,f1,dur,amp,q){const n=noise(dur+.05),f=bp("bandpass",f0,q||R(18,30)),g=out();f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,amp,R(.006,.02),dur);n.connect(f);f.connect(g);n.start(t);n.stop(t+dur+.05);}
function hiss(t,dur){const n=noise(dur),f=bp("lowpass",R(900,1600)),g=out();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(R(.02,.035),t+dur*.3);g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f);f.connect(g);n.start(t);n.stop(t+dur);
  grains(t,dur,Math.floor(R(3,7)),200,900,.05,1);}
const FX={
 breeze(t){hiss(t,R(.6,1));const d=R(.7,1.1);swell(t,d,R(300,500),R(1400,2400),R(.10,.16),.6);grains(t+d*.3,d*.6,Math.floor(R(4,9)),2500,6000,.04);},
 leaves(t){hiss(t,R(.6,1));swell(t,R(.5,.7),R(1800,2600),R(3500,5000),.05,.9);grains(t,R(.45,.7),Math.floor(R(14,24)),1800,6500,.09);},
 grass(t){hiss(t,R(.6,1));const d=R(.5,.8);swell(t,d,R(4000,6000),R(1800,2600),R(.07,.11),1.2);grains(t+.05,d,Math.floor(R(6,12)),4000,8000,.035);},
 drop(t){const f=R(700,1100);ping(t,f*.75,f*.5,R(.18,.28),R(.35,.5),R(20,35));grains(t+.01,.15,6,700,2200,.06,3);hiss(t,.5);},
 soil(t){hiss(t,R(.6,1));grains(t,R(.25,.45),Math.floor(R(10,18)),300,1600,.14,R(1.5,4));swell(t,.4,250,180,.05,.8);},
 twig(t){hiss(t,R(.6,1));grains(t,R(.12,.25),Math.floor(R(4,8)),900,2600,.22,6);grains(t+.05,.4,8,2500,6000,.03);},
 bird(t){swell(t,R(.9,1.3),R(500,800),R(1200,1800),.06,.5);hiss(t,1.1);const k=Math.floor(R(2,4)),s0=t+R(.15,.35);for(let i=0;i<k;i++){const s=s0+i*R(.1,.16),f=R(2200,3000);ping(s,f,f*R(1.1,1.35),R(.07,.11),R(.12,.2),R(30,45));}},
 bamboo(t){hiss(t,R(.6,1));swell(t,R(.8,1.1),R(400,600),R(1000,1500),.06,.6);const base=R(380,620);for(let i=0;i<Math.floor(R(2,4));i++){const s=t+.12+i*R(.09,.2),n=noise(.4),f=bp("bandpass",base*[1,1.33,1.5,2][i%4],R(25,40)),g=out();env(g,s,R(.25,.4),.002,R(.25,.4));n.connect(f);f.connect(g);n.start(s);n.stop(s+.45);}},
 trickle(t){swell(t,1.2,600,900,.05,.5);hiss(t,1.3);for(let i=0;i<12;i++){const st=t+i*R(.05,.1),f=R(700,1400);ping(st,f,f*.6,R(.05,.09),R(.12,.25),R(18,30));}grains(t,1.1,18,1200,4000,.025);},
 page(t){hiss(t,R(.6,1));const d=R(.45,.65);swell(t,d,R(5000,7000),R(700,1100),R(.08,.12),.5);grains(t+d*.2,d*.6,Math.floor(R(5,9)),2000,5000,.05);}
};
const FXN=Object.keys(FX);
const SAMPLE_FILES={ambient:"sounds/ambient.mp3",bench:"sounds/bench.mp3",steps:"sounds/steps.mp3",seed:"sounds/seed.mp3",planted:"sounds/planted.mp3",bud:"sounds/bud.mp3",stone1:"sounds/stone1.mp3",stone2:"sounds/stone2.mp3",stone3:"sounds/stone3.mp3",grass1:"sounds/grass1.mp3",grass2:"sounds/grass2.mp3"};const SAMPLE={};
function loadSamples(){Object.entries(SAMPLE_FILES).forEach(([k,url])=>{if(SAMPLE[k])return;
  fetch(url).then(r=>r.arrayBuffer()).then(buf=>ac.decodeAudioData(buf)).then(buf=>{SAMPLE[k]=buf;if(k==="ambient")ambient(soundOn);}).catch(()=>{});});}
let AMB=null;
function ambient(on){if(!ac)return;const t=ac.currentTime;
  if(on&&!AMB&&SAMPLE.ambient){const n=ac.createBufferSource(),g=ac.createGain();n.buffer=SAMPLE.ambient;n.loop=true;n.loopStart=.05;n.loopEnd=SAMPLE.ambient.duration-.05;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6,t+3);n.connect(g);g.connect(ac.destination);n.start(t,Math.random()*30);AMB={n,g};}
  else if(!on&&AMB){const {n,g}=AMB;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+1.2);n.stop(t+1.3);AMB=null;}}
function sample(k){if(!k||!ac)return false;const buf=SAMPLE[k];if(!buf)return false;if(ac.state==="suspended")ac.resume();const n=ac.createBufferSource(),g=ac.createGain();n.buffer=buf;g.gain.value=.9;n.connect(g);g.connect(ac.destination);n.start(ac.currentTime+.01);return true;}
/* a walk: the sound lasts as long as the path, looping the recording for long paths */
function walkSound(k,secs){if(!ac)return 0;const buf=SAMPLE[k];if(!buf)return 0;if(ac.state==="suspended")ac.resume();
  const t=ac.currentTime+.01,n=ac.createBufferSource(),g=ac.createGain();n.buffer=buf;n.loop=secs>buf.duration;
  g.gain.setValueAtTime(.9,t);g.gain.setValueAtTime(.9,t+Math.max(0,secs-.3));g.gain.linearRampToValueAtTime(0,t+secs);
  n.connect(g);g.connect(ac.destination);n.start(t);n.stop(t+secs+.05);return secs;}
/* one brick knock for every stepping stone drawn between two things */
/* grass: planting plays the soft scrape; each grow plays the dig, louder as it gets taller */
function grassSound(level){if(!soundOn||!ac)return;if(ac.state==="suspended")ac.resume();const buf=SAMPLE[level?"grass2":"grass1"];if(!buf)return;
  const n=ac.createBufferSource(),g=ac.createGain();n.buffer=buf;g.gain.value=level?[0,.7,1,1.4,1.9][Math.min(level,4)]:.8;n.connect(g);g.connect(ac.destination);n.start(ac.currentTime+.01);}
function stoneCount(a,b){const i=nodes.findIndex(n=>n.key===a),j=nodes.findIndex(n=>n.key===b);if(i<0||j<0)return 0;
  const A=nodes[i],B=nodes[j],L=Math.hypot(B.x-A.x,B.y-A.y);return Math.max(0,Math.floor(L/24)-1);}
function stoneWalk(n){if(!ac||!n)return 0;if(ac.state==="suspended")ac.resume();let t=ac.currentTime+.02,last=-1;
  for(let q=0;q<n;q++){let v;do{v=1+Math.floor(Math.random()*3)}while(v===last&&Math.random()<.8);last=v;const buf=SAMPLE["stone"+v];
    if(buf){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;g.gain.value=.55+Math.random()*.4;s.connect(g);g.connect(ac.destination);s.start(t);}
    t+=.17+Math.random()*.26+(Math.random()<.15?.25:0);}
  return t-ac.currentTime+.15;}
function pathLength(a,b){const A=els[a],B=els[b];if(!A||!B)return 400;return Math.hypot(parseFloat(A.style.left)-parseFloat(B.style.left),parseFloat(A.style.top)-parseFloat(B.style.top));}
function keySample(k){if(!k)return null;if(k[0]==="s")return "seed";if(k[0]==="w")return "bench";if(k[0]==="p"&&P[k.slice(2)]){const st=stageOf(P[k.slice(2)]);return st==="Shoot"?"planted":st==="Bud"?"bud":null;}return null;}
function sampleFor(el){const th=el.closest(".thing");if(!th)return null;const k=Object.keys(els).find(x=>els[x]===th)||"";
  if(k[0]==="s")return "seed";if(k[0]==="w")return "bench";if(k[0]==="p"&&P[k.slice(2)]){const st=stageOf(P[k.slice(2)]);return st==="Shoot"?"planted":st==="Bud"?"bud":null;}return null;}
function fxFor(el){const th=el.closest(".thing");if(th){const k=Object.keys(els).find(x=>els[x]===th)||"";return k[0]==="p"?["leaves","drop","breeze"]:k[0]==="w"?["bird","twig","grass"]:k[0]==="s"?["soil"]:k[0]==="v"?["bamboo"]:k[0]==="h"?["bird","leaves"]:["leaves","breeze"];}
  if(el.closest(".dl,#takebag"))return["trickle"];if(el.closest("#bagbtn,#emptybag"))return["soil"];if(el.closest("#help,#about,.seg,#tabs"))return["page"];
  if(el.closest(".chip"))return["twig","grass"];if(el.closest(".log,.trail,a"))return["bamboo","leaves","breeze"];return["breeze","grass","leaves"];}
function garden(el){if(!soundOn||!ac)return;if(ac.state==="suspended")ac.resume();return;let opts=fxFor(el).filter(n=>FXN.indexOf(n)!==lastFx);if(!opts.length)opts=FXN.filter(n=>FXN.indexOf(n)!==lastFx);
  const n=opts[Math.floor(Math.random()*opts.length)];lastFx=FXN.indexOf(n);FX[n](ac.currentTime+.01);}
document.addEventListener("click",e=>{if(e.target.closest("#sound"))return;if(e.target.closest("button,a,.thing,.chip,.log div,tr.go,.ib,[onclick]"))garden(e.target);},true);
const ICON={bag:`<svg class="pi" viewBox="0 0 32 32" width="26" height="26"><g filter="url(#pencil)"><path d="M9 12 C8 20 9 27 16 28 C23 27 24 20 23 12 Z"/><path d="M11 12 C11 7 14 5 16 5 C18 5 21 7 21 12"/><path d="M10 16 L22 16 M9.5 20 L22.5 20 M10.5 24 L21.5 24"/><path d="M12.5 12 L11.5 27 M16 12 L16 28 M19.5 12 L20.5 27"/></g><g transform="translate(.6 .4)" opacity=".35"><path d="M9 12 C8 20 9 27 16 28 C23 27 24 20 23 12 Z"/><path d="M11 12 C11 7 14 5 16 5 C18 5 21 7 21 12"/><path d="M10 16 L22 16 M9.5 20 L22.5 20 M10.5 24 L21.5 24"/><path d="M12.5 12 L11.5 27 M16 12 L16 28 M19.5 12 L20.5 27"/></g></svg>`,moon:`<svg class="pi" viewBox="0 0 32 32" width="26" height="26"><g filter="url(#pencil)"><path d="M20 5 C13 6 9 11 10 17 C11 23 17 27 24 25 C18 24 14 20 14 15 C14 10 16 7 20 5 Z"/><path d="M24 9 l1 2 M22.5 10.5 l3 0"/></g><g transform="translate(.6 .4)" opacity=".35"><path d="M20 5 C13 6 9 11 10 17 C11 23 17 27 24 25 C18 24 14 20 14 15 C14 10 16 7 20 5 Z"/><path d="M24 9 l1 2 M22.5 10.5 l3 0"/></g></svg>`,sun:`<svg class="pi" viewBox="0 0 32 32" width="26" height="26"><g filter="url(#pencil)"><circle cx="16" cy="16" r="5.5"/><path d="M16 4 v4 M16 24 v4 M4 16 h4 M24 16 h4 M7.5 7.5 l2.8 2.8 M21.7 21.7 l2.8 2.8 M7.5 24.5 l2.8 -2.8 M21.7 10.3 l2.8 -2.8"/></g><g transform="translate(.6 .4)" opacity=".35"><circle cx="16" cy="16" r="5.5"/><path d="M16 4 v4 M16 24 v4 M4 16 h4 M24 16 h4 M7.5 7.5 l2.8 2.8 M21.7 21.7 l2.8 2.8 M7.5 24.5 l2.8 -2.8 M21.7 10.3 l2.8 -2.8"/></g></svg>`,soundoff:`<svg class="pi" viewBox="0 0 32 32" width="26" height="26"><g filter="url(#pencil)"><path d="M6 13 h4 l6 -5 v16 l-6 -5 h-4 z"/><path d="M20 12 l6 8 M26 12 l-6 8"/></g><g transform="translate(.6 .4)" opacity=".35"><path d="M6 13 h4 l6 -5 v16 l-6 -5 h-4 z"/><path d="M20 12 l6 8 M26 12 l-6 8"/></g></svg>`,soundon:`<svg class="pi" viewBox="0 0 32 32" width="26" height="26"><g filter="url(#pencil)"><path d="M6 13 h4 l6 -5 v16 l-6 -5 h-4 z"/><path d="M20 12 C22 14 22 18 20 20 M23 9 C27 13 27 19 23 23"/></g><g transform="translate(.6 .4)" opacity=".35"><path d="M6 13 h4 l6 -5 v16 l-6 -5 h-4 z"/><path d="M20 12 C22 14 22 18 20 20 M23 9 C27 13 27 19 23 23"/></g></svg>`,labels:`<svg class="pi" viewBox="0 0 32 32" width="26" height="26"><g filter="url(#pencil)"><path d="M5 9 h13 l7 7 l-7 7 h-13 z"/><circle cx="10" cy="16" r="1.6"/></g><g transform="translate(.6 .4)" opacity=".35"><path d="M5 9 h13 l7 7 l-7 7 h-13 z"/><circle cx="10" cy="16" r="1.6"/></g></svg>`,nolabels:`<svg class="pi" viewBox="0 0 32 32" width="26" height="26"><g filter="url(#pencil)"><path d="M5 9 h13 l7 7 l-7 7 h-13 z"/><path d="M4 26 L26 5"/></g><g transform="translate(.6 .4)" opacity=".35"><path d="M5 9 h13 l7 7 l-7 7 h-13 z"/><path d="M4 26 L26 5"/></g></svg>`,help:`<svg class="pi" viewBox="0 0 32 32" width="26" height="26"><g filter="url(#pencil)"><path d="M11 11 C11 7 14 5.5 16.5 5.5 C19.5 5.5 22 7.5 22 10.5 C22 14 17 14.5 17 18.5 L17 20"/><path d="M16.6 25 l0.8 0.6"/></g><g transform="translate(.6 .4)" opacity=".35"><path d="M11 11 C11 7 14 5.5 16.5 5.5 C19.5 5.5 22 7.5 22 10.5 C22 14 17 14.5 17 18.5 L17 20"/><path d="M16.6 25 l0.8 0.6"/></g></svg>`};
const sb=document.getElementById("sound");sb.innerHTML=ICON.soundon;sb.title="mute";
function wake(){if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();if(soundOn){loadSamples();ambient(true);}}
["pointerdown","keydown","touchstart"].forEach(ev=>document.addEventListener(ev,function first(e){if(e.target.closest&&e.target.closest("#sound"))return;wake();["pointerdown","keydown","touchstart"].forEach(x=>document.removeEventListener(x,first,true));},true));
sb.onclick=()=>{soundOn=!soundOn;if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();sb.innerHTML=soundOn?ICON.soundon:ICON.soundoff;sb.title=soundOn?"mute":"sound";if(soundOn){if(ac.state==="suspended")ac.resume();loadSamples();}ambient(soundOn);};
document.getElementById("bagi").innerHTML=ICON.bag;document.getElementById("help").innerHTML=ICON.help;
let showAll=true;const lb=document.getElementById("lbls");lb.innerHTML=ICON.labels;lb.onclick=()=>{showAll=!showAll;ground.classList.toggle("nolabels",!showAll);lb.innerHTML=showAll?ICON.labels:ICON.nolabels;lb.title=showAll?"labels":"labels on hover";};

/* ---------- time ---------- */
const CAN=["..eee......",".e...e.....","eeeeeee...e","eeeeeee..e.","eeeeeeeee..","eeeeeee....",".eeeee....."];
function tend(){const last=LOG[LOG.length-1][0],d=new Date(last),el=document.getElementById("tended");
  const days=isNaN(d)?null:Math.round((new Date(new Date().toLocaleDateString("en-US",{timeZone:MY_TZ}))-new Date(d.toDateString()))/864e5);
  const when=days===null?last:days<=0?"today":days===1?"yesterday":days<7?`${days} days ago`:days<14?"last week":`on ${last}`;
  const short=isNaN(d)?last:d.toLocaleDateString("en-US",{month:"short",day:"numeric"});const L=LOG[LOG.length-1];
  el.innerHTML=`${sprite(CAN,2)}<span class="pop" id="tendpop"><b>last tended</b>${when} &middot; ${esc(last)}<b>what I did</b>${esc(L[1]||"")}</span>`;el.title="";}
function popToggle(id,ev){ev.stopPropagation();const p=document.getElementById(id),on=!p.classList.contains("on");document.querySelectorAll(".pop.on").forEach(x=>x.classList.remove("on"));if(on)p.classList.add("on");}
document.getElementById("tended").addEventListener("click",e=>{if(e.target.closest(".pop"))return;popToggle("tendpop",e);});
document.getElementById("sky").addEventListener("click",e=>{if(e.target.closest(".pop"))return;popToggle("skypop",e);});
document.addEventListener("click",e=>{if(!e.target.closest(".pop"))document.querySelectorAll(".pop.on").forEach(x=>x.classList.remove("on"));});

/* ---------- key, intro, help ---------- */
const STONES=`<svg width="30" height="12" viewBox="0 0 15 6" style="shape-rendering:crispEdges"><rect x="0" y="2" width="3" height="2" fill="var(--stone)"/><rect x="6" y="2" width="3" height="2" fill="var(--stone)"/><rect x="12" y="2" width="3" height="2" fill="var(--stone)"/></svg>`;
const TUFTS0=["....j....","..j.j....","..h..j.j.","...h.h.h.","j..h.h.h.",".h.h.hh..","..hehe...","...ee...."];
const KEY=[
 [sprite(SPR.Bloomed,1.4),"A place in bloom: a field I practice in. Three or more of my works grew from it, so it holds my questions and some of my answers."],
 [sprite(SPR.Bud,2),"A place in bud: a field I've started making in. One or two works so far, and the questions are still open."],
 [sprite(SPR.Shoot,3),"A place just planted: a field that formed how I think. I carry its ideas before I've made anything with them."],
 [sprite(SPR.Bench,3),"A bench: a work I made. Where you sit and speak, like telling a friend something in a park late at night."],
 [sprite(SPR.Seed,4),"A seed: an idea I'm holding, with the field where it could grow and the person whose work could start it."],
 [TRAIL(22),"A learning trail \u22f1: what I'm reading, watching and listening to now. Each step credits who made it, who led me there and who else should be here, after Multidimensional Citation."],
 [STONES,"Stepping stones: the path between a work and the fields it grew from."],
 [sprite(TUFTS0,3),"Grass you stamp: your trace in the garden. Plant grass or grow anyone's. Every visitor tends the same lawn, so the garden holds more than me."]];

{const lg=document.getElementById("legend");lg.innerHTML=KEY.map(([s,t])=>`<div class="lg"><span class="lgi">${s}</span><span>${t.split(":")[0]}</span></div>`).join("");
  const foot=document.createElement("div");foot.className="lgfoot";{const hb=document.getElementById("help");hb.className="tellmore";hb.innerHTML="tell me more";foot.appendChild(hb);}
  const hk=document.createElement("button");hk.id="hidekey";hk.className="ib";hk.setAttribute("aria-controls","legend");
  hk.innerHTML=`<svg class="pi" viewBox="0 0 32 32" width="24" height="24"><g filter="url(#pencil)"><path d="M19 9 L12 16 L19 23"/></g><g transform="translate(.6 .4)" opacity=".35"><path d="M19 9 L12 16 L19 23"/></g></svg>`;
  foot.appendChild(hk);lg.appendChild(foot);
  const setKey=min=>{lg.classList.toggle("min",min);hk.setAttribute("aria-expanded",String(!min));hk.title=min?"show key":"hide key";hk.setAttribute("aria-label",hk.title);try{localStorage.setItem("keymin",min?"1":"0")}catch(e){}};
  let min=window.innerWidth<=800;try{const v=localStorage.getItem("keymin");if(v!==null)min=v==="1"}catch(e){}setKey(min);hk.onclick=()=>setKey(!lg.classList.contains("min"));
  const hp=document.createElement("button");hp.id="hidepanel";hp.className="ib";hp.setAttribute("aria-controls","panel");hp.innerHTML=`<svg class="pi" viewBox="0 0 32 32" width="24" height="24"><g filter="url(#pencil)"><path d="M19 9 L12 16 L19 23"/></g><g transform="translate(.6 .4)" opacity=".35"><path d="M19 9 L12 16 L19 23"/></g></svg>`;document.body.appendChild(hp);
  window.setPanel=closed=>{document.body.classList.toggle("nopanel",closed);hp.setAttribute("aria-expanded",String(!closed));hp.title=closed?"show panel":"hide panel";hp.setAttribute("aria-label",hp.title);try{localStorage.setItem("panelmin",closed?"1":"0")}catch(e){}};
  let pm=false;try{pm=localStorage.getItem("panelmin")==="1"}catch(e){}setPanel(pm);hp.onclick=()=>setPanel(!document.body.classList.contains("nopanel"));}
function about(first){
  document.getElementById("aboutcard").innerHTML=`<div class="aboutscroll">
  <h1>my carrier bags</h1><div class="by subline" style="font-style:italic;margin:-2px 0 4px">${esc(SUB)}</div><div class="by">Sarena Yousuf &middot; planted Dec 3, 2026</div>
  <p>This is a digital sonic garden of my carrier bags. I attempt to garden using the things I have gathered.</p>
  <p>According to Le Guin, the first human tool was a carrier bag, a tool to bring energy home, instead of the spear, a tool of destruction.</p>
  <p>So where will you put your carrier bag, and what will you gather for your worlds?</p>
  <h3>To gather</h3>
  <ol class="steps"><li>Walk the garden. Click anything growing to visit it.</li><li>Press <b>gather this</b> to put it in your bag, then <b>annotate</b> why it connects, if you want.</li><li>Press <b>take your bag with you</b> to carry it home as a PDF, with your path and your name on the cover.</li></ol>
  <p>Click the lawn to plant grass. Everyone sees it.</p>
  <h3>How to read it</h3>
  <div class="key">${KEY.map(([s,t])=>`${s}<span>${t}</span>`).join("")}</div>
  <p class="credits">After Ursula K. Le Guin, the <a href="https://cyberfeminismindex.com/" target="_blank" rel="noopener">Cyberfeminism Index</a> ⋱ and <a href="https://www.are.na/" target="_blank" rel="noopener">Are.na</a> ⋱. Learning trail from <a href="https://laurelschwulst.com/e/multidimensional-citation/" target="_blank" rel="noopener">Multidimensional Citation</a> by Laura Coombs ⋱, Laurel Schwulst ⋱ and Mindy Seu ⋱. Lawn on <a href="https://playhtml.fun/" target="_blank" rel="noopener">playhtml</a> by Spencer Chang ⋱. Sounds by <a href="https://freesound.org/s/863053/" target="_blank" rel="noopener">freekit</a>, <a href="https://freesound.org/s/496739/" target="_blank" rel="noopener">16gpanskakomarkova_marina</a>, <a href="https://freesound.org/s/454378/" target="_blank" rel="noopener">kyles</a>, <a href="https://freesound.org/s/730197/" target="_blank" rel="noopener">saha213131</a>, <a href="https://freesound.org/s/765521/" target="_blank" rel="noopener">kadin_soares</a> and <a href="https://mixkit.co/" target="_blank" rel="noopener">Mixkit</a>.</p>
  <div class="go"><button onclick="closeAbout()">${first?"enter the garden":"back to the garden"}</button></div></div>`;
  document.getElementById("about").classList.remove("hide");}
window.closeAbout=()=>{document.getElementById("about").classList.add("hide");try{localStorage.setItem("bag-seen","1")}catch(e){}};
document.getElementById("help").onclick=()=>about(false);
document.getElementById("about").onclick=e=>{if(e.target.id==="about")closeAbout();};

/* ---------- the panel ---------- */
const panel=document.getElementById("panel");
const blank=t=>"";
const rec=(rows,key)=>{const pl=(rows.find(r=>r[0]==="Planted")||[])[1];rows=rows.filter(([k,v])=>!(k==="Last tended"&&v===pl));if(!rows.some(([k,v])=>v))return "";
  return `<h3>Gardening log</h3><div class="recwrap"><table class="rec">${rows.filter(([k,v])=>v).map(([k,v])=>`<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</table></div>`;};
const go=k=>`location.hash='${encodeURIComponent(k).replace(/'/g,"%27")}'`;
const chips=(list,pre,cls="")=>list.length?`<div class="chips">${list.map(n=>`<span class="chip ${cls}" onclick="${go(pre+":"+n)}">${esc(n)}</span>`).join("")}</div>`:"";
const sect=(title,body,rel)=>body?`<h3>${title}</h3>${rel?`<div class="rel">${rel}</div>`:""}${body}`:"";
function home(){panel.innerHTML=`<h3 style="margin-top:4px">On the learning trail ⋱</h3><div class="log slips">${VIS.slice().reverse().map(v=>`<div><b>${esc(v.date)} &middot; ${esc(v.kind)}</b><a style="cursor:pointer" onclick="${go("v:"+v.i)}">${esc(v.what.replace(/\[([^\]]+)\]\([^)]*\)/,"$1"))}</a> <span class="empty">${esc(v.by)}</span></div>`).join("")}</div>
  <h3>Recently tended</h3><div class="log stones">${LOG.slice().reverse().map(([d,t])=>`<div><b>${d}</b>${esc(t)}</div>`).join("")}</div>`;}
function pageHTML(key){
  const t=key.slice(0,1),name=key.slice(2);let html=null;const M=META[key]||{};const SND=soundURL(key)?`<h3>Its sound</h3><audio controls preload="none" src="${esc(soundURL(key))}" style="width:100%"></audio>`:"";
  if(t==="p"&&P[name]){const p=P[name];html=`<div class="kind">Place &middot; ${stageOf(p)}</div><h2>${esc(name)}</h2>
    ${rec([["Planted",M.planted||PLANTED],["Where I was",esc(M.where)],["First reaction",esc(M.react)],["Last tended",M.last||PLANTED]])}${SND}
    ${sect(/[“”"]/.test(p.ethos||"")?"Ethos":"What it is",md(p.ethos))}
    ${sect("What I'm asking here",md(p.q))}
    ${p.worlds.length?`<h3>What I made here</h3>${chips(p.worlds,"w","w")}`:""}
    ${p.seeds.length?sect("Seeds here",chips(p.seeds,"s","s")):""}
    ${p.inf.length?`<h3>Who brought me here</h3>${chips(p.inf.map(x=>x==="Are.na"?"Charles Broskoski":x),"h")}`:""}
    ${sect("Works that influenced me",md(p.works))}
    ${sect("Other doors",md(p.doors))}
    ${p.look.length?sect("People to look into",chips(p.look,"h")):""}
    ${sect("Where I can learn",md(p.learn))}${sect("Where to show it",md(p.show))}${sect("Where to wander",md(p.wander))}
    ${p.visits.length?sect("Learning trail ⋱",`<ul>${p.visits.map(i=>`<li>${md(VIS[i].what).replace(/<\/?p>/g,"")} <span class="empty">${esc(VIS[i].date)}</span></li>`).join("")}</ul>`):""}`;}
  else if(t==="w"&&W[name]){const w=W[name];html=`<div class="kind">World &middot; ${esc(w.status)}</div><h2>${esc(name)}</h2>
    <p class="lede">${esc(w.what)}</p>
    ${rec([["Made",esc(w.year)],["Planted",M.planted||PLANTED],["Where I was",esc(M.where)],["First reaction",esc(M.react)],["Status",w.status],["Last tended",M.last||PLANTED]])}${SND}
    <h3>Grew from</h3>${chips(w.places,"p")}
    ${w.symbols.length?`<h3>Symbols</h3>${chips(w.symbols.map(s=>symbolKey(s)||s),"y")}`:""}
    ${w.link?sect("See it",md(w.link)):""}`;}
  else if(t==="s"&&S[name]){const s=S[name];html=`<div class="kind">Seed &middot; ${esc(s.kind)}</div><h2>${esc(name)}</h2>
    <p class="lede">${esc(s.what)}</p>
    ${rec([["Planted",M.planted||PLANTED],["Where it came from",esc(s.from)],["Where I was",esc(M.where)],["First reaction",esc(M.react)]])}${SND}
    ${sect("Where it could start",md(s.node))}<h3>Could grow in</h3>${chips(s.places,"p")}`;}
  else if(t==="y"&&Y[name]){const y=Y[name];const ws=Object.keys(W).filter(w=>y.where.includes(w.split(" (")[0].split(":")[0]));
    html=`<div class="kind">Symbol</div><h2>${esc(name)}</h2><p class="lede">${esc(y.mean)}</p>
    <h3>Where it shows up</h3>${ws.length?chips(ws,"w","w"):""}<p class="rel">${esc(y.where)}</p>
    <h3>Draws from</h3>${chips(y.fields.split(", ").filter(f=>P[f]),"p")}`;}
  else if(t==="h"&&H[name]){const h=H[name];html=`<div class="kind">${h.inf?"Someone who brought me here":"Someone to look into"}</div><h2>${h.link?`<a href="${h.link}" target="_blank" rel="noopener">${esc(name)}</a>`:esc(name)}</h2>
    ${h.nodal?sect("Nodal points for me",`<p class="lede">${esc(h.nodal)}</p>`):""}
    ${h.did?sect("What they did",`<p>${esc(h.did)}</p>`):""}
    ${h.work?sect("Their work",`<p>${esc(h.work)}</p>`):""}
    <h3>${h.inf?"Brought me to":"A door into"}</h3>${chips(h.places,"p")}`;}
  else if(t==="v"&&VIS[+name]){const v=VIS[+name];html=`<div class="kind" style="display:flex;align-items:center;gap:6px">${TRAIL(18)} Learning trail &middot; ${esc(v.kind)}</div><h2>${md(v.what).replace(/<\/?p>/g,"")}</h2>
    ${rec([["Date",esc(v.date)],["Made by",esc(v.by)],["Where I was",esc(v.where)],["First reaction",esc(v.react)]])}${SND}
    ${sect("Who led me to it",v.led?`<p>${esc(v.led)}</p>`:"")}
    ${sect("Who else should be here",v.missing?`<p>${esc(v.missing)}</p>`:"")}
    ${P[v.linked]?`<h3>Feeds</h3>${chips([v.linked],"p")}`:W[v.linked]?`<h3>Feeds</h3>${chips([v.linked],"w","w")}`:""}`;}
  return html;
}
let sel=null;
function show(key){
  if(key&&window.setPanel&&document.body.classList.contains("nopanel"))setPanel(false);
  if(key==="bag"){showBag();return;}
  const html=key?pageHTML(key):null;
  if(!html){home();sel=null;focus(null);Object.values(els).forEach(e=>e.classList.remove("sel"));return;}
  const hs=spriteFor(key);panel.innerHTML=`<div class="gbar" id="gbar"></div>`+(hs?`<div class="hero">${sprite(hs,key[0]==="p"&&stageOf(P[key.slice(2)])==="Bloomed"?3:4)}</div>`:"")+html;
  gbar(key);panel.scrollTop=0;sel=key;
  Object.values(els).forEach(e=>e.classList.remove("sel"));
  if(els[key]){els[key].classList.add("sel");focus(key);const n=pos(key);field.scrollTo({left:n.x-field.clientWidth/2,top:n.y-field.clientHeight/2,behavior:"smooth"});}
  else focus(null);
}

/* ---------- your carrier bag: what you open, in the order you walked ---------- */
let BAG=[];try{BAG=JSON.parse(localStorage.getItem("bag")||"[]")}catch(e){}
let NOTE="";try{NOTE=localStorage.getItem("bag-name")||""}catch(e){}
function saveBag(){try{localStorage.setItem("bag",JSON.stringify(BAG));localStorage.setItem("bag-name",NOTE)}catch(e){}document.getElementById("bagn").textContent=BAG.length;}
const inBag=k=>BAG.find(b=>b.k===k);
function annotator(item,done){ // a line for why it connects
  const w=document.createElement("div");w.className="annot";
  w.innerHTML=`<label class="fld"><input class="note" placeholder="why does this connect?"></label><div class="arow"><button class="pxb">annotate</button><button class="pxb soft">skip</button></div>`;
  const inp=w.querySelector("input");inp.value=item.n||"";
  const fin=save=>{if(save)item.n=inp.value.trim();saveBag();done();};
  w.querySelectorAll("button")[0].onclick=()=>fin(true);w.querySelectorAll("button")[1].onclick=()=>fin(false);
  inp.onkeydown=e=>{if(e.key==="Enter")fin(true);};setTimeout(()=>inp.focus(),30);return w;}
function gbar(key){const g=document.getElementById("gbar");if(!g)return;const it=inBag(key);
  if(!it){g.innerHTML=`<button class="pxb">gather this</button>`;g.firstChild.onclick=()=>{const item={k:key,t:Date.now(),n:""};BAG.push(item);saveBag();
      let once=false;try{once=localStorage.getItem("gathered-once")==="1";localStorage.setItem("gathered-once","1")}catch(e){}
      g.innerHTML=`<span class="pxb on">gathered</span>`;g.appendChild(annotator(item,()=>gbar(key)));
      if(!once){const m=document.createElement("p");m.className="firstnote";m.textContent="It's in your bag now. Mindy Seu calls gathering “the tender and thoughtful collection of goods for your kin”. Keep going.";g.appendChild(m);}};return;}
  g.innerHTML=`<span class="pxb on">gathered</span>${it.n?`<p class="mynote">${esc(it.n)}</p>`:`<button class="pxb soft">annotate</button>`}`;
  const b=g.querySelector("button.soft");if(b)b.onclick=()=>{b.remove();g.appendChild(annotator(it,()=>gbar(key)));};
  const mn=g.querySelector(".mynote");if(mn)mn.onclick=()=>{mn.remove();g.appendChild(annotator(it,()=>gbar(key)));};}
const titleOf=k=>{const t=k[0],n=k.slice(2);return t==="v"?String(VIS[+n]?.what||"").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1"):n;};
const kindOf=k=>({p:"Place",w:"World",s:"Seed",y:"Symbol",h:"Person",v:"Learning trail"})[k[0]];
function showBag(){sel=null;focus(null);
  panel.innerHTML=`<div class="kind" style="display:flex;align-items:center;gap:6px">${ICON.bag} your carrier bag</div><h2 class="px">you're carrying ${BAG.length}</h2>
  ${BAG.length?`<label class="fld"><input class="note" id="note" placeholder="your name" value="${esc(NOTE)}"></label>
  <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="pxb main" id="takebag">take your bag with you</button><button class="pxb soft" id="emptybag">empty it</button></div><div class="status" id="status"></div>
  <ol class="trail">${BAG.map((b,i)=>`<li><span class="tic" title="${kindOf(b.k)}">${trailIcon(b.k)}</span><a onclick="${go(b.k)}">${esc(titleOf(b.k))}</a><span class="why" data-i="${i}">${b.n?esc(b.n):`<span class="pxa">annotate</span>`}</span></li>`).join("")}</ol>`
  :`<p class="empty" style="margin-top:14px">Your bag is empty, for now.</p>`}`;
  const n=document.getElementById("note");if(n)n.oninput=e=>{NOTE=e.target.value;saveBag();};
  const tb=document.getElementById("takebag");if(tb)tb.onclick=()=>window.savePDF(BAG.map(b=>b.k),true);
  const eb=document.getElementById("emptybag");if(eb)eb.onclick=()=>{BAG=[];saveBag();showBag();};
  panel.querySelectorAll(".why").forEach(w=>w.onclick=()=>{const it=BAG[+w.dataset.i];w.innerHTML="";w.onclick=null;w.appendChild(annotator(it,showBag));});
}

/* ---------- PDFs ---------- */
const clean=s=>String(s??"").replace(/\u22F1/g,"\u00A4").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^\x00-\xFF‘’“”–…]/g,"").replace(/—/g,", ");
let PXFONT=null;async function pxFont(){if(PXFONT!==null)return PXFONT;try{const r=await fetch("fonts/pixelify-sans.ttf");if(!r.ok)throw 0;const b=new Uint8Array(await r.arrayBuffer());if(!(b[0]===0&&b[1]===1&&b[2]===0&&b[3]===0))throw 0;let str="";for(let i=0;i<b.length;i+=8192)str+=String.fromCharCode.apply(null,b.subarray(i,i+8192));PXFONT=btoa(str);}catch(e){PXFONT="";}return PXFONT;}
function docOf(key){ // read a page's HTML back into title, lines and links
  const d=new DOMParser().parseFromString(`<div>${pageHTML(key)}</div>`,"text/html").body.firstChild;
  const out={kind:"",title:"",blocks:[]};let cur=null;
  d.childNodes.forEach(n=>{if(n.nodeType!==1)return;const c=n.className||"";
    if(c.includes("kind")){out.kind=n.textContent.trim();return;}
    if(n.tagName==="H2"){out.title=n.textContent.trim();return;}
    if(n.tagName==="H3"){cur={h:n.textContent.trim(),items:[]};out.blocks.push(cur);return;}
    if(!cur){cur={h:"",items:[]};out.blocks.push(cur);}
    if(n.tagName==="TABLE"||c.includes("recwrap")){n.querySelectorAll("tr").forEach(r=>cur.items.push({text:r.cells[0].textContent+": "+r.cells[1].textContent.replace("to fill in","to fill in")}));return;}
    if(c.includes("chips")){cur.items.push({text:[...n.querySelectorAll(".chip")].map(x=>x.textContent).join("  /  ")});return;}
    const lis=n.tagName==="UL"?[...n.children]:[n];
    lis.forEach(li=>{const a=li.querySelector("a");const t=li.textContent.trim();if(t)cur.items.push({text:(n.tagName==="UL"?"- ":"")+t,url:a&&a.href.startsWith("http")?a.href:null});});
  });
  out.blocks=out.blocks.filter(b=>b.items.length);return out;}
const iconOf=k=>spriteFor(k)||(k[0]==="h"?["..e..",".eee.","..e..",".eee.","e.e.e","..e..",".e.e.","e...e"]:k[0]==="y"?["..m..",".mmm.","mm.mm",".mmm.","..m.."]:null);
function trailIcon(k){const sp=iconOf(k);return sp?sprite(sp,3):"";}
function spriteFor(k){const t=k[0];return t==="p"?SPR[stageOf(P[k.slice(2)])]:t==="w"?SPR.Bench:t==="s"?SPR.Seed:t==="v"?SPR.Visit:null;}
function drawSprite(pdf,rows,x,y,px){rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(PAL[c]){pdf.setFillColor(PAL[c]);pdf.rect(x+i*px,y+j*px,px,px,"F");}}));}
async function savePDF(keys,isBag){
  const st=document.getElementById("status");const say=m=>{if(st)st.textContent=m;};
  if(!window.jspdf){say("Try again in a moment.");return;}
  let dl=null;if(window.claude&&window.claude.use){dl=await window.claude.use("downloads").catch(()=>null);}
  if(!dl)dl={save:async({filename,data})=>{const u=URL.createObjectURL(new Blob([data],{type:"application/pdf"}));const a=document.createElement("a");a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return {status:"saved"};}};
  const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:"pt",format:"letter"});
  const fb=await pxFont();let PX="helvetica";if(fb){try{pdf.addFileToVFS("pixelify.ttf",fb);pdf.addFont("pixelify.ttf","Pixelify","normal");PX="Pixelify";}catch(e){}}
  const M=56,Wd=612-2*M,H=792;let y=M;let IND=0;const now=new Date();
  const stamp=now.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"});
  const ink=()=>pdf.setTextColor(42,40,34),soft=()=>pdf.setTextColor(131,124,107),leaf=()=>pdf.setTextColor(111,123,57),acc=()=>pdf.setTextColor(164,73,47);
  const paper=cover=>{if(cover)pdf.setFillColor(239,233,218);else pdf.setFillColor(250,247,239);pdf.rect(0,0,612,792,"F");};
  const foot=()=>{pdf.setFont(PX,"normal");pdf.setFontSize(8);soft();pdf.text(clean("my carrier bags  /  "+(NOTE?"gathered by "+NOTE+"  /  ":"")+stamp),M,H-30);};
  const newPage=()=>{foot();pdf.addPage();paper(false);y=M;};
  const need=h=>{if(y+h>H-M)newPage();};
  const dots=(x,yb,size,rgb)=>{const d=Math.max(1.2,size*.13);pdf.setFillColor(...rgb);[0,1,2].forEach(i=>pdf.rect(x+i*d*1.5,yb-size*.62+i*d*1.5,d,d,"F"));return d*4.5;};
  const RGB={ink:[42,40,34],soft:[131,124,107],leaf:[111,123,57],acc:[164,73,47]};
  const line=(ln,x,yb,size,rgb)=>{const parts=ln.split("\u00A4");let cx=x;parts.forEach((pt,i)=>{if(pt){pdf.text(pt,cx,yb);cx+=pdf.getTextWidth(pt);}if(i<parts.length-1)cx+=dots(cx+1,yb,size,rgb)+2;});};
  const para=(txt,size,font,style,col,gap,url)=>{pdf.setFont(font,style);pdf.setFontSize(size);const rgb=RGB[col];pdf.setTextColor(...rgb);
    const lines=pdf.splitTextToSize(clean(txt),Wd-IND);lines.forEach((ln,i)=>{need(size*1.4);line(ln,M+IND,y+size,size,rgb);if(url&&i===0)pdf.link(M+IND,y,pdf.getTextWidth(ln),size*1.2,{url});y+=size*1.4;});y+=gap||0;};
  const noteOf=k=>(BAG.find(b=>b.k===k)||{}).n||"";
  paper(isBag);
  if(isBag){ // cover: their name, their path drawn, their reasons
    para(NOTE?NOTE+"'s carrier bag":"my carrier bag",28,"times","normal","ink",4);
    para("gathered in Sarena Yousuf's garden, "+stamp,11,"times","italic","soft",14);
    const ks=keys.filter(k=>pos(k));
    if(ks.length){const xs=ks.map(k=>pos(k).x),ys=ks.map(k=>pos(k).y);const bx=M,by=y+26,bw=Wd-150,bh=230,minx=Math.min(...xs)-40,maxx=Math.max(...xs)+40,miny=Math.min(...ys)-40,maxy=Math.max(...ys)+40;
      const sc=Math.min(bw/(maxx-minx),bh/(maxy-miny),.6);const X=v=>bx+(v-minx)*sc+(bw-(maxx-minx)*sc)/2,Y=v=>by+(v-miny)*sc+(bh-(maxy-miny)*sc)/2;
      // stepping stones between gathered things, like the garden's paths
      pdf.setFillColor(214,202,172);for(let i=1;i<ks.length;i++){const ax=X(xs[i-1]),ay=Y(ys[i-1]),cx=X(xs[i]),cy=Y(ys[i]);const L=Math.hypot(cx-ax,cy-ay),n=Math.max(1,Math.floor(L/13)-1);
        for(let j=1;j<=n;j++){const t=j/(n+1),wob=Math.sin(j*1.7+i)*2.2;pdf.roundedRect(ax+(cx-ax)*t-2.6+wob*.4,ay+(cy-ay)*t-1.6+wob*.5,5.2+((j*7)%3)*.6,3.2,1.4,1.4,"F");}}
      const boxes=ks.map((k,i)=>{const sp=iconOf(k);const cx=X(xs[i]),cy=Y(ys[i]);const px=sp?Math.min(3,28/sp.length,28/sp[0].length):0;
        if(sp)drawSprite(pdf,sp,cx-sp[0].length*px/2,cy-sp.length*px/2,px);const hw=sp?sp[0].length*px/2:0,hh=sp?sp.length*px/2:0;return {cx,cy,hw,hh,x0:cx-hw,x1:cx+hw,y0:cy-hh,y1:cy+hh};});
      pdf.setFont(PX,"normal");pdf.setFontSize(8);ink();
      ks.forEach((k,i)=>{const b=boxes[i];const t0=titleOf(k).replace(/\s*\u22F1$/,"");const t=clean((keys.indexOf(k)+1)+"  "+(t0.length>30?t0.slice(0,29)+"…":t0));const w=pdf.getTextWidth(t);
        const lx=b.x1+6;let ly=b.cy+3;const hit=yy=>boxes.some(o=>o.x0<lx+w&&o.x1>lx&&o.y0<yy+2&&o.y1>yy-8);let g=0;while(hit(ly)&&g++<12)ly+=9;
        boxes.push({x0:lx,x1:lx+w,y0:ly-8,y1:ly+2});pdf.text(t,lx,ly);});
      y=by+bh+22;}
    para("path",10,PX,"normal","leaf",6);
    keys.forEach((k,i)=>{const n=noteOf(k);para(`${i+1}.  ${titleOf(k)}`,11,"times","normal","ink",n?1:5);if(n){IND=17;para(n,10,"times","italic","soft",5);IND=0;}});
    y+=10;para("after Ursula K. Le Guin, the Cyberfeminism Index \u22F1 and Are.na \u22F1",8.5,"times","italic","soft",0);
    newPage();}
  [...new Set(keys)].forEach((k,idx)=>{const d=docOf(k);if(!d.title)return;
    if(idx>0)newPage();
    const sp=iconOf(k);if(sp){drawSprite(pdf,sp,M,y,3);y+=sp.length*3+10;}
    para(d.kind.toLowerCase(),9,PX,"normal","soft",2);para(d.title,22,"times","normal","ink",6);
    
    d.blocks.forEach(b=>{if(b.h){need(30);y+=6;para(b.h.toLowerCase(),9,PX,"normal","leaf",3);}b.items.forEach(it=>para(it.text,10.5,"times","normal",it.url?"acc":"ink",2,it.url));});});
  foot();
  const name=isBag?`${NOTE?clean(NOTE).replace(/[^A-Za-z0-9 _.-]/g,"").trim()+" ":"my "}carrier bag ${now.toISOString().slice(0,10)}.pdf`:`${clean(titleOf(keys[0])).replace(/[^A-Za-z0-9 _.-]/g,"").trim()}.pdf`;
  try{await dl.save({filename:name,data:pdf.output("arraybuffer")});say("");}
  catch(e){say(e&&e.code==="declined"?"":"Try again in a moment.");}
}
const savePDF0=savePDF;window.savePDF=async(...a)=>{try{await savePDF0(...a);}catch(e){const st=document.getElementById("status");if(st)st.textContent="Try again in a moment.";console.error(e);}};saveBag();
let prevKey=null,arriveT=null;
window.addEventListener("hashchange",()=>{const k=decodeURIComponent(location.hash.slice(1));clearTimeout(arriveT);
  if(soundOn&&ac&&k&&k!==prevKey&&els[k]){const dest=keySample(k);
    const linked=prevKey&&els[prevKey]&&neighbors(prevKey).has(k),a=prevKey?prevKey[0]:"",b=k[0];
    const trail=linked&&(a==="v"||b==="v"),stones=linked&&((a==="p"&&b==="w")||(a==="w"&&b==="p"));
    const far=linked?pathLength(prevKey,k):0;
    if(trail){const d=walkSound("steps",Math.min(7,Math.max(1.2,far/160)));if(dest)arriveT=setTimeout(()=>sample(dest),Math.max(0,d-.25)*1000);}
    else if(stones){const d=stoneWalk(stoneCount(prevKey,k));if(dest)arriveT=setTimeout(()=>sample(dest),Math.max(0,d-.2)*1000);}
    else if(b==="v")walkSound("steps",.6);
    else if(dest)sample(dest);}
  prevKey=k||null;show(k);});
document.getElementById("home").onclick=()=>{location.hash="";};

/* ---------- the sheet view: the bag as I keep it ---------- */
const L=list=>list.map(x=>"- "+x).join("\n");
// the Sheet view shows every tab and every column exactly as the sheet has them, so new columns appear on their own
const KEYCOL={"Places":["Place","p"],"Worlds":["World","w"],"Seeds":["Seed","s"],"Symbols":["Symbol","y"],"People's Paths":["Person","h"]};
const DATECOL=/^(date|planted|last tended)$/i;
function cellHTML(col,v){if(v==null||v==="")return "";v=String(v);
  if(/^sound$/i.test(col)&&/^https?:|\.(mp3|wav|ogg|m4a)$/i.test(v))return `<a href="${esc(v)}" target="_blank" rel="noopener">listen</a>`;
  if(/^https?:\/\/\S+$/.test(v))return `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v.replace(/^https?:\/\/(www\.)?/,"").slice(0,40))}</a>`;
  if(DATECOL.test(col))return esc(fmtDate(v));
  return md(v);}
const TABS={};
function buildTabs(){Object.keys(RAW).forEach(name=>{const rows=RAW[name]||[];const cols=[];rows.forEach(r=>Object.keys(r).forEach(k=>{if(k&&!cols.includes(k))cols.push(k);}));
  let li=0;TABS[name]={cols,rows:()=>rows.map(r=>{let k="";const kc=KEYCOL[name];
    if(kc&&r[kc[0]])k=kc[1]+":"+(kc[1]==="h"?(listOf(r[kc[0]])[0]||r[kc[0]]):r[kc[0]]);
    if(/learning trail|visits/i.test(name)&&(r["What I'm learning from"]||r["What I visited"]))k="v:"+(li++);
    return [k,cols.map(c=>r[c]??"")];})};});}
buildTabs();let tab="Places";const sheet=document.getElementById("sheet"),tabs=document.getElementById("tabs");
function drawSheet(){const T=TABS[tab],Lt=i=>String.fromCharCode(65+i);
  sheet.innerHTML=`<table><thead><tr class="letters"><th class="n"></th>${T.cols.map((c,i)=>`<th>${Lt(i)}</th>`).join("")}</tr>
  <tr class="heads"><th class="n">1</th>${T.cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead>
  <tbody>${T.rows().map(([k,r],i)=>`<tr class="${k?"go":""}" data-k="${esc(k)}"><td class="n">${i+2}</td>${r.map((v,j)=>`<td>${cellHTML(T.cols[j],v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  sheet.querySelectorAll("tbody tr.go").forEach(r=>r.onclick=e=>{if(e.target.closest("a"))return;location.hash=r.dataset.k;});
  tabs.innerHTML=Object.keys(TABS).map(t=>`<button class="${t===tab?"on":""}">${t}</button>`).join("");
  tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>{tab=b.textContent;drawSheet();});}
const vg=document.getElementById("vg"),vs=document.getElementById("vs");window.vs=vs;
vg.onclick=()=>{document.body.classList.remove("sheetview");vg.classList.add("on");vs.classList.remove("on");};
vs.onclick=()=>{document.body.classList.add("sheetview");vs.classList.add("on");vg.classList.remove("on");drawSheet();};

/* ---------- night, drag ---------- */
const nb=document.getElementById("night");
const SKY={sun:["....e....",".e..e..e.","..e...e..","...eee...","ee.eee.ee","...eee...","..e...e..",".e..e..e.","....e...."],moon:["....eee...e",".eeee.....",".eee......","eee.......","eee.......","eee......e",".eee...ee.","..eeeeee..","....eee..."]};
function setNight(n){const was=document.body.classList.contains("night");document.body.classList.toggle("night",n);nb.innerHTML=sprite(n?SKY.moon:SKY.sun,2);if(was!==n)drawGround();}
/* my sky: the garden is day or night by the sun where I am (Pacific time) */
const MY_LAT=46.06,MY_LON=-118.34,MY_TZ="America/Los_Angeles";
function sunTimes(d){const rad=Math.PI/180,J=d.getTime()/864e5+2440587.5-2451545,n=Math.round(J-0.0009+MY_LON/360);
  const Jt=n+0.0009-MY_LON/360,M=(357.5291+0.98560028*Jt)%360,C=1.9148*Math.sin(M*rad)+0.02*Math.sin(2*M*rad)+0.0003*Math.sin(3*M*rad);
  const L=(M+C+180+102.9372)%360,Jtr=2451545+Jt+0.0053*Math.sin(M*rad)-0.0069*Math.sin(2*L*rad),dec=Math.asin(Math.sin(L*rad)*Math.sin(23.44*rad));
  const w=Math.acos((Math.sin(-0.833*rad)-Math.sin(MY_LAT*rad)*Math.sin(dec))/(Math.cos(MY_LAT*rad)*Math.cos(dec)))/rad;
  const toDate=j=>new Date((j-2440587.5)*864e5);return{rise:toDate(Jtr-w/360),set:toDate(Jtr+w/360)};}
const myClock=d=>d.toLocaleTimeString("en-US",{timeZone:MY_TZ,hour:"numeric",minute:"2-digit"}).toLowerCase().replace(" ","");
function mySky(){const now=new Date(),t=sunTimes(now),night=now<t.rise||now>t.set;setNight(night);
  let msg;if(night){const next=now>t.set?sunTimes(new Date(now.getTime()+864e5)).rise:t.rise;msg=`it is ${myClock(now)} and night where I am &middot; my sun is back at ${myClock(next)}`;}
  else msg=`it is ${myClock(now)} where I am &middot; my sun sets at ${myClock(t.set)}`;
  document.getElementById("skyline").innerHTML=msg;
  const sp=document.getElementById("skypop");if(sp){const nx=night?(now>t.set?sunTimes(new Date(now.getTime()+864e5)).rise:t.rise):null;
    sp.innerHTML=night?`${myClock(now)} where I am<b>sun's back at ${myClock(nx)}</b>`:`${myClock(now)} where I am<b>sun sets at ${myClock(t.set)}</b>`;}
}
const field=document.getElementById("field");let dr=null;
field.addEventListener("mousedown",e=>{if(e.target.closest(".thing"))return;dr={x:e.clientX,y:e.clientY,l:field.scrollLeft,t:field.scrollTop,m:0};field.classList.add("drag");});
window.addEventListener("mousemove",e=>{if(!dr)return;dr.m++;field.scrollLeft=dr.l-(e.clientX-dr.x);field.scrollTop=dr.t-(e.clientY-dr.y);});
const TUFTS=[["....j....","..j.j....","..h..j.j.","...h.h.h.","j..h.h.h.",".h.h.hh..","..hehe...","...ee...."],["......j..",".j....h..",".h...h...","..h..h.j.","..h.h..h.","...hh.h..","...ehe..."],["j.......",".h..j...",".h..h..j","..h.h.h.","..h.hh..","...eh..."]];
const stampLayer=document.createElement("div");stampLayer.id="lawn";ground.insertBefore(stampLayer,ground.children[1]||null);
let STAMPS=[];try{STAMPS=JSON.parse(localStorage.getItem("stamps")||"[]")}catch(e){}
const tKey=st=>st.x+","+st.y+","+st.v;const tPx=st=>2;const tTall=st=>1+0.55*Math.min(st.g||0,4);
let SHOWN=null;
function renderLawn(list){const prev=SHOWN;SHOWN={};stampLayer.innerHTML="";
  list.forEach(st=>{const k=tKey(st),g=st.g||0;SHOWN[k]=g;const d=document.createElement("div");
    d.className="tuft"+(prev&&(!(k in prev)||prev[k]<g)?" fresh":"");d.style.left=st.x+"px";d.style.top=st.y+"px";
    d.innerHTML=sprite(TUFTS[st.v%TUFTS.length],2);const sv=d.firstElementChild;if(sv&&g){sv.setAttribute("preserveAspectRatio","none");sv.setAttribute("height",Math.round(TUFTS[st.v%TUFTS.length].length*2*tTall(st)));}d.style.setProperty("--d",((st.x*7+st.y*3)%40)/10+"s");stampLayer.appendChild(d);});}
function tuftAt(list,x,y){let best=-1,bd=1e9;list.forEach((st,i)=>{const w=9+3,h=16*tTall(st)+4;
  if(Math.abs(x-st.x)<=w&&y<=st.y+4&&y>=st.y-h){const dd=Math.abs(x-st.x)+Math.abs(y-(st.y-h/2));if(dd<bd){bd=dd;best=i;}}});return best;}
renderLawn(STAMPS);
/* a shared lawn: everyone's grass, through playhtml by Spencer Chang (falls back to this browser only if it can't connect) */
let LAWN=null,lawnLive=false;
const saveLocal=()=>{try{localStorage.setItem("stamps",JSON.stringify(STAMPS))}catch(err){}};
const lawnList=()=>lawnLive&&LAWN?((LAWN.getData()||{}).tufts||[]):STAMPS;
(async()=>{try{const {playhtml}=await import("https://unpkg.com/playhtml@latest");
  LAWN=playhtml.register("lawn",{defaultData:{tufts:[]},update:({data})=>{const t=(data&&data.tufts)||[];
    if(!lawnLive){lawnLive=true;SHOWN=null;if(STAMPS.length){const mine=STAMPS.slice();STAMPS=[];saveLocal();LAWN.setData(d=>{d.tufts.push(...mine);});}}
    renderLawn(t);}});
  playhtml.init({room:"my-carrier-bags-lawn",cursors:{enabled:false}});}catch(err){LAWN=null;}})();
function stampAt(e){const r=ground.getBoundingClientRect(),x=Math.round(e.clientX-r.left),y=Math.round(e.clientY-r.top);
  const list=lawnList(),hit=tuftAt(list,x,y);
  if(hit>=0){const k=tKey(list[hit]),cur=list[hit].g||0;if(cur<4)grassSound(cur+1);
    if(LAWN&&lawnLive){LAWN.setData(d=>{const t=d.tufts.find(s=>tKey(s)===k);if(t)t.g=Math.min((t.g||0)+1,4);});return;}
    const t=STAMPS.find(s=>tKey(s)===k);if(t){t.g=Math.min((t.g||0)+1,4);saveLocal();renderLawn(STAMPS);}return;}
  const st={x,y:y+6,v:Math.floor(Math.random()*TUFTS.length),g:0};grassSound(0);
  if(LAWN&&lawnLive){LAWN.setData(d=>{d.tufts.push(st);if(d.tufts.length>2000)d.tufts.splice(0,d.tufts.length-2000);});return;}
  STAMPS.push(st);if(STAMPS.length>400)STAMPS.shift();saveLocal();renderLawn(STAMPS);}
window.addEventListener("mouseup",e=>{if(dr&&dr.m<3){if(sel)location.hash="";else if(e.target.closest&&e.target.closest("#ground")&&!e.target.closest(".thing"))stampAt(e);}dr=null;field.classList.remove("drag");});

mySky();setInterval(mySky,60000);tend();
const k0=decodeURIComponent(location.hash.slice(1));show(k0);
if(!k0)field.scrollTo(Math.max(0,1150-field.clientWidth/2),Math.max(0,790-field.clientHeight/2));
let seen=false;try{seen=localStorage.getItem("bag-seen")==="1"}catch(e){}
if(!seen&&!k0)about(true);

}

document.getElementById("bagbtn").addEventListener("click",()=>{location.hash="bag";});
