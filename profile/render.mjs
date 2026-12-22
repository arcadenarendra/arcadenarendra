import {readFile,writeFile,mkdir,readdir,unlink} from 'node:fs/promises';
const root=new URL('./',import.meta.url), cfg=JSON.parse(await readFile(new URL('config.json',root)));
const load=async(p)=>{try{return await readFile(new URL(p,root));}catch{return null;}};
const cached=await load('data/github.json');let data=null;try{const d=JSON.parse(cached);if(d?.source==='GitHub GraphQL API'&&d.period&&d.metrics&&Array.isArray(d.days))data=d;}catch{}
let icons={},sharp=null;try{icons=await import('simple-icons');}catch{}try{sharp=(await import('sharp')).default;}catch{}
let portrait=null;const avatar=await load('assets/avatar.png');if(sharp&&avatar){try{portrait=await sharp(avatar).resize(40,40,{fit:'cover',position:sharp.strategy.attention}).greyscale().removeAlpha().raw().toBuffer();}catch{}}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const hex=s=>/^#[0-9a-f]{6}$/i.test(s);const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const palette=name=>{let t=structuredClone(cfg.themes[name]);if(hex(cfg.accentOverride??'')){const a=cfg.accentOverride, dark=name==='dark';t.bg=mix(a,dark?'#090909':'#FFFFFF',.94);t.surface=mix(a,t.bg,.9);t.border=mix(a,t.bg,.78);t.text=dark?'#F8F5F5':'#201C1C';t.muted=dark?'#B9ADAD':'#6C6060';t.accent=a;t.levels=[mix(a,t.bg,.92),mix(a,t.bg,.70),mix(a,t.bg,.42),mix(a,dark?'#000000':'#FFFFFF',.05),mix(a,dark?'#FFFFFF':'#000000',.28)];}return {...t,accent:t.accent??t.levels[4]};};
const rect=(x,y,w,h,fill,rx=5,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const line=(x,y,x2,y2,stroke,width=2,extra='')=>`<path d="M${x} ${y} L${x2} ${y2}" stroke="${stroke}" stroke-width="${width}" fill="none" ${extra}/>`;
const text=(x,y,s,size,color,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${extra}>${esc(s)}</text>`;
const anim=i=>`class="reveal" style="--d:${(i%32*.043).toFixed(3)}s"`;
const wrap=(s,n)=>{let result=[],row='';for(let word of String(s).split(/\s+/)){while(word.length>n){if(row){result.push(row);row='';}result.push(word.slice(0,n));word=word.slice(n);}if(!word)continue;if(row&&row.length+word.length+1>n){result.push(row);row='';}row+=(row?' ':'')+word;}if(row)result.push(row);return result;};
const lines=(x,y,s,n,size,leading,color,extra='')=>wrap(s,n).map((v,i)=>text(x,y+i*leading,v,size,color,extra)).join('');
const bold='font-weight="700"', middle='text-anchor="middle"';
const stamp=(t,x,y,word)=>text(x,y,word,15,t.muted,'letter-spacing="2"');
const heading=(t,title,sub,w=1280)=>stamp(t,34,40,sub)+text(34,78,title,w<700?27:32,t.text,bold)+[0,1,2,3].map((v)=>rect(w-34-15*(4-v),27,11,11,v===3?t.accent:t.border,2,anim(v))).join('');
const panel=(t,x,y,w,h)=>rect(x,y,w,h,t.levels[0],10,`stroke="${t.border}"`);
const pixels={A:['01110','10001','10001','11111','10001','10001','10001'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],N:['10001','11001','11001','10101','10011','10011','10001'],R:['11110','10001','10001','11110','10100','10010','10001'],P:['11110','10001','10001','11110','10000','10000','10000'],B:['11110','10001','10001','11110','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],F:['11111','10000','10000','11110','10000','10000','10000'],G:['01111','10000','10000','10111','10001','10001','01111'],H:['10001','10001','10001','11111','10001','10001','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],J:['00111','00010','00010','00010','10010','10010','01100'],K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10101','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],Q:['01110','10001','10001','10001','10101','10010','01101'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],V:['10001','10001','10001','10001','10001','01010','00100'],W:['10001','10001','10001','10101','10101','11011','10001'],X:['10001','10001','01010','00100','01010','10001','10001'],Y:['10001','10001','01010','00100','00100','00100','00100'],Z:['11111','00001','00010','00100','01000','10000','11111']};
function pixelWord(t,s,x,y,step,all=false,initials=false){let out='';[...s.toUpperCase()].forEach((ch,k)=>{let rows=pixels[ch]??['00000','00000','00000','00000','00000','00000','00000'];rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1'||all)out+=rect(x+(k*6+i)*step,y+j*step,step-2,step-2,v==='1'?t.accent:t.surface,2,v==='1'&&!initials?anim(k*3+i+j):'');}));});return out;}
function header(t){let b=panel(t,32,32,356,356);if(portrait){for(let i=0;i<1600;i++){let q=Math.round(portrait[i]/255*6), color=mix(t.surface,t.accent,q/6);b+=rect(40+i%40*8.5,40+Math.floor(i/40)*8.5,7.3,7.3,color,1.3,anim(i));}}else{for(let y=0;y<40;y++)for(let x=0;x<40;x++){let d=(x-19.5)**2+(y-19.5)**2;let lev=d<278&&((x+y)%3===0)?1:0;b+=rect(40+x*8.5,40+y*8.5,7.2,7.2,lev?t.accent:t.surface,1.4,lev?anim(x+y):'');}let initials=cfg.name.split(/\s+/).map(x=>x[0]).slice(0,2).join('');b+=pixelWord(t,initials,100,148,20,false,true);b+=text(210,355,'INITIALS / AVATAR',17,t.text,middle);}
let x=424;b+=stamp(t,x,67,'PERSONAL PROFILE');let step=Math.min(16,Math.floor(806/(cfg.displayName.length*6-1)));b+=pixelWord(t,cfg.displayName,x,103,step,true);b+=text(x,270,cfg.location,25,t.text)+text(x,309,cfg.educationShort,22,t.muted);b+=rect(x,339,310,39,t.levels[0],7)+rect(x+13,351,13,13,t.accent,3,anim(1))+text(x+36,366,cfg.status,21,t.text);return b;}
// Local vector logos are the primary source, so every rebuild retains them offline.
const brandIcons=JSON.parse(await load('assets/brand-icons.json'));
const concepts={
 'Windows Event Viewer':'M5 2h10l4 4v16H5z M15 2v5h4 M8 11h8 M8 15h8 M8 19h5',
 'OpenSSH':'M3 4h18v16H3z M6 8l4 4-4 4 M12 16h5',
 'REST APIs':'M8 5L2 12l6 7 M16 5l6 7-6 7 M14 3l-4 18',
 'Role-Based Access Control (RBAC)':'M12 2l9 4v6c0 5-4 8-9 10-5-2-9-5-9-10V6z M9 12l2 2 4-4',
 'Retrieval-Augmented Generation (RAG)':'M3 3h10v14H3z M6 7h4 M6 10h4 M15 10h6v10h-9v-2 M15 14h3 M15 17h3',
 'pgvector':'M4 6c0-4 16-4 16 0s-16 4-16 0z M4 6v12c0 4 16 4 16 0V6 M4 12c0 4 16 4 16 0 M9 17l3-4 3 4',
 'BullMQ':'M3 5h12v4H3z M3 11h12v4H3z M3 17h12v4H3z M18 6v12 M16 16l2 2 4-4',
 'Supertest':'M8 3h8v3l-2 2v4l6 7c1 1 0 2-1 2H5c-1 0-2-1-1-2l6-7V8L8 6z M8 17h8 M10 18l2 2 4-4'
};
const slugMap={'Ubuntu Linux':'Ubuntu','Oracle VirtualBox':'Virtualbox','Node.js':'Nodedotjs','Express.js':'Express','C++':'Cplusplus','HTML5':'Html5','CSS3':'Css3','Visual Studio Code':'Visualstudiocode','GitHub Actions':'Githubactions','OpenSSH':'Openssh','PowerShell':'Powershell','JSON Web Tokens (JWT)':'Jsonwebtokens','Gemini API':'Googlegemini','Docker Compose':'Docker','Email':'Gmail'};
function mark(t,name,x,y,size=48,neutral=false){
 let icon=brandIcons[name];let slug=slugMap[name]??name.replace(/[^a-z0-9]/gi,'');
 if(!icon&&!concepts[name]){let i=Object.entries(icons).find(([k,v])=>k.toLowerCase()===('si'+slug).toLowerCase()&&v?.path)?.[1];if(i)icon={path:i.path,color:'#'+i.hex,size:24};}
 if(icon){let color=icon.color;let dark=t.bg===cfg.themes.dark.bg||parseInt(t.bg.slice(1,3),16)<100;
  // Preserve brand hues; neutral marks adapt to the card theme for contrast.
  if(['#000000','#181717'].includes(color))color=dark?'#F5F5F5':color;
  let backing=['#F7DF1E','#61DAFB','#A8B9CC','#FFA116'].includes(color)&&!dark?rect(x-5,y-5,size+10,size+10,'#24292F',9):dark&&['#183A61','#00599C','#4169E1','#880000','#3E67B1','#4479A1','#EA2D2E'].includes(color)?rect(x-5,y-5,size+10,size+10,(neutral?'#F4F4F5':'#21262D'),9):'';
  let [x0,y0,x1,y1]=icon.bounds??[0,0,icon.width??icon.size,icon.height??icon.size];let scale=size/Math.max(x1-x0,y1-y0),dx=x+(size-(x1-x0)*scale)/2-x0*scale,dy=y+(size-(y1-y0)*scale)/2-y0*scale;
  return backing+`<path data-icon-kind="brand" d="${esc(icon.path)}" transform="translate(${dx} ${dy}) scale(${scale})" fill="${color}" fill-rule="${icon.rule??'nonzero'}"/>`;
 }
 let d=concepts[name]??'M3 3h18v18H3z M8 8l-3 4 3 4 M16 8l3 4-3 4 M13 7l-2 10';
 return `<path data-icon-kind="concept" d="${d}" transform="translate(${x} ${y}) scale(${size/24})" fill="none" stroke="${neutral?(parseInt(t.bg.slice(1,3),16)<100?'#D4D4D8':'#52525B'):t.accent}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function stack(t,title,groups,part){let b=heading(t,title,`02 / TOOLKIT${part?' / '+part:''}`);let y=100;for(let [cat,items] of groups){b+=text(34,y+22,cat.toUpperCase(),19,t.muted,'letter-spacing="1.2"');y+=36;for(let i=0;i<items.length;i++){let x=34+(i%8)*152,yy=y+Math.floor(i/8)*145;let iconSize=48,iconX=x+(138-iconSize)/2,iconY=yy+43-iconSize/2;let dark=parseInt(t.bg.slice(1,3),16)<100;b+=rect(x,yy,138,132,t.surface,10,`stroke="${t.border}"`)+`<g ${anim(i)}>${mark(t,items[i],iconX,iconY,iconSize,true)}</g>`+lines(x+69,yy+92,items[i]==='Retrieval-Augmented Generation (RAG)'?'Retrieval Aug. Generation (RAG)':items[i],15,14,17,t.text,middle);}y+=Math.ceil(items.length/8)*145+15;}return {body:b,height:y+12};}
function learning(t){let b=heading(t,'CURRENT LEARNING FOCUS','03 / IN PROGRESS');let yy=109;for(let i=0;i<cfg.learning.length;i++){let col=i%2,row=Math.floor(i/2),x=34+col*606,y=yy+row*51;b+=rect(x,y,12,12,t.accent,3,anim(i))+text(x+24,y+14,cfg.learning[i],22,t.text);}return {body:b,height:yy+Math.ceil(cfg.learning.length/2)*51+12};}
const fmt=n=>Number.isFinite(n)?n.toLocaleString('en-US'):'—';
const period=()=>data?`${data.period.from} to ${data.period.to}`:'No verified API snapshot';
const metricLabels=[['commits','COMMITS'],['pullRequests','PRs'],['issues','ISSUES'],['stars','STARS'],['repositories','REPOS']];
function stats(t){let b=heading(t,'ACTIVITY METRICS','04 / GITHUB',630);let max=Math.max(1,...metricLabels.map(([k])=>data?.metrics[k]??0));for(let i=0;i<5;i++){let [key,label]=metricLabels[i],x=74+i*120,v=data?.metrics[key],n=v>0?Math.max(1,Math.round(8*Math.log1p(v)/Math.log1p(max))):0;b+=text(x,127,fmt(v),27,t.text,`${middle} ${bold}`);for(let j=0;j<8;j++)b+=rect(x-22,304-j*19,44,15,j<n?t.levels[3]:t.levels[0],3,j<n?anim(i*3+j):'');b+=text(x,349,label,16,t.muted,middle);}b+=text(34,386,period(),17,t.muted)+text(34,415,data?'Commits/PRs/issues: period; stars/repos: snapshot.':'Data unavailable · no fabricated values.',16,t.muted)+text(34,440,'Tower height: logarithmic scale · non-fork repos',15,t.muted);return b;}
function lang(t){let b=heading(t,'LANGUAGE DISTRIBUTION','05 / PUBLIC REPOSITORY BYTES',630);let raw=Object.entries(data?.languages??{}).filter(([,v])=>v.bytes>0).sort((a,b)=>b[1].bytes-a[1].bytes||a[0].localeCompare(b[0])),total=raw.reduce((s,[,v])=>s+v.bytes,0),rows=raw.slice(0,6);if(raw.length>6)rows.push(['Other',{bytes:raw.slice(6).reduce((s,[,v])=>s+v.bytes,0),color:t.muted}]);let shares=rows.map(([name,v],i)=>({name,color:hex(v.color??'')?v.color:t.muted,exact:v.bytes/total*100,count:Math.floor(v.bytes/total*100),i}));let remaining=100-shares.reduce((s,v)=>s+v.count,0);if(shares.length)[...shares].sort((a,b)=>(b.exact-b.count)-(a.exact-a.count)||a.i-b.i).slice(0,remaining).forEach(v=>v.count++);let cells=shares.flatMap(v=>Array(v.count).fill(v.color));for(let i=0;i<100;i++)b+=rect(34+i%10*25,111+Math.floor(i/10)*25,21,21,cells[i]??t.levels[0],3,cells[i]?anim(i):'');if(!shares.length)b+=lines(308,150,'Data unavailable. Run the GitHub fetch to populate this chart.',25,19,27,t.muted);shares.forEach((v,i)=>{let y=130+i*31;b+=rect(305,y-14,15,15,v.color,3)+text(329,y,v.name.length>16?v.name.slice(0,15)+'…':v.name,17,t.text)+text(598,y,`${v.exact.toFixed(1)}%`,17,t.text,'text-anchor="end"');});b+=text(34,386,'100 cells ≈ 100% of measured language bytes',16,t.muted)+text(34,415,'Not a measure of skill or proficiency.',16,t.muted)+text(34,440,data?`Snapshot: ${data.retrieved}`:'No verified API snapshot',15,t.muted);return b;}
function history(t){let b=heading(t,'CONTRIBUTION HISTORY','06 / ACTIVITY CALENDAR');const days=data?.days??[];if(days.length){let first=new Date(days[0].date+'T00:00:00Z').getUTCDay();let prevMonth='';for(let i=0;i<days.length;i++){let d=days[i],q=i+first,x=80+Math.floor(q/7)*21,y=132+(q%7)*21,month=d.date.slice(0,7);if(month!==prevMonth){if(i===0||Math.floor(q/7)>Math.floor((q-1)/7))b+=text(x,116,new Date(d.date+'T00:00:00Z').toLocaleString('en-US',{month:'short',timeZone:'UTC'}),14,t.muted);prevMonth=month;}let ls=data.streaks?.longest;let highlight=ls?.length&&d.date>=ls.start&&d.date<=ls.end;b+=`<g><title>${esc(d.date)}: ${d.count} contributions</title>${rect(x,y,17,17,t.levels[Math.min(4,Math.max(0,d.level))],2,highlight?`class="streak" style="--d:${(i%50*.08).toFixed(2)}s" stroke="${t.levels[4]}"`:'')}</g>`;}}else{for(let i=0;i<53*7;i++)b+=rect(80+Math.floor(i/7)*21,132+(i%7)*21,17,17,t.levels[0],2);b+=rect(400,174,480,55,t.bg,8,`stroke="${t.border}"`)+text(640,209,'DATA UNAVAILABLE',23,t.text,`${middle} ${bold}`);}
for(let [j,s] of [[1,'Mon'],[3,'Wed'],[5,'Fri']])b+=text(34,145+j*21,s,14,t.muted);b+=text(80,300,days.length?period():'Calendar layout only · not zero activity',18,t.muted);b+=text(1015,300,'Less',15,t.muted);for(let i=0;i<5;i++)b+=rect(1065+i*20,286,16,16,t.levels[i],2);b+=text(1170,300,'More',15,t.muted);let values=[['TOTAL CONTRIBUTIONS',data?.metrics.total,null],['CURRENT STREAK',data?.streaks?.current?.length,data?.streaks?.current],['LONGEST STREAK',data?.streaks?.longest?.length,data?.streaks?.longest]];values.forEach(([label,v,s],i)=>{let x=34+i*407;b+=panel(t,x,327,390,112)+stamp(t,x+18,353,label)+text(x+18,393,fmt(v)+(i&&v!=null?' days':''),30,t.text,bold)+text(x+18,420,s?.start?`${s.start} → ${s.end}`:data?'UTC calendar convention':'Awaiting API data',16,t.muted);});b+=text(34,466,'Calendar dates as returned by GitHub · current streak can include activity through yesterday.',16,t.muted);return b;}
const projectPaths={shield:'M12 2L21 6V12Q21 19 12 22Q3 19 3 12V6Z M8 12L11 15L16 9',document:'M5 2H15L20 7V21H5Z M15 2V7H20 M8 11H16 M8 15H14 M14 17L19 22',link:'M10 7L13 4Q17 0 21 4Q25 8 21 12L17 16 M14 17L11 20Q7 24 3 20Q-1 16 3 12L7 8 M8 16L16 8',building:'M2 8L12 2L22 8Z M4 21H20 M2 23H22 M6 10V19 M12 10V19 M18 10V19'};
function project(t,p,i){
 let b=stamp(t,30,38,`PROJECT ${String(i+1).padStart(2,'0')}${i===0?' / SECURITY INVESTIGATION':''}`);
 if(i===2){
  b+=rect(1190,25,65,65,t.levels[0],9)+`<path d="${projectPaths[p.icon]??projectPaths.document}" transform="translate(1205 40) scale(1.5)" fill="none" stroke="${t.accent}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>`;
  b+=lines(30,85,p.name,52,28,35,t.text,bold)+lines(30,137,p.description,105,20,27,t.muted);
  b+=text(30,213,p.language,19,t.accent,bold);
  let x=250;for(let tag of p.tags.slice(0,3)){let w=tag.length*10+22;b+=rect(x,192,w,29,t.levels[0],5)+text(x+11,212,tag,15,t.text);x+=w+9;}
  b+=line(30,242,1250,242,t.border)+text(30,270,'VIEW REPOSITORY',18,t.accent,bold)+text(1250,270,'↗',24,t.accent,'text-anchor="end"');
  return b;
 }
 b+=rect(535,25,65,65,t.levels[0],9)+`<path d="${projectPaths[p.icon]??projectPaths.document}" transform="translate(550 40) scale(1.5)" fill="none" stroke="${t.accent}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>`;
 b+=lines(30,85,p.name,28,28,35,t.text,bold)+lines(30,167,p.description,46,20,28,t.muted)+text(30,300,p.language,19,t.accent,bold);
 let x=30;for(let tag of p.tags.slice(0,3)){let w=tag.length*10+22;b+=rect(x,320,w,29,t.levels[0],5)+text(x+11,340,tag,15,t.text);x+=w+9;}
 b+=line(30,370,600,370,t.border)+text(30,399,'VIEW REPOSITORY',18,t.accent,bold)+text(600,399,'↗',24,t.accent,'text-anchor="end"');
 if(i===0)b+=rect(1,18,6,385,t.accent,3);
 return b;
}
const validLink=s=>typeof s==='string'&&(/^(https:\/\/[^\s<>]+|mailto:[^\s<>@]+@[^\s<>@]+)$/.test(s));
const links=Object.entries(cfg.links).filter(([,v])=>validLink(v));
function linkCard(t,n){return mark(t,n,19,26,38)+text(71,51,n,24,t.text,bold)+text(71,77,'CONNECT',14,t.muted)+[0,1,2].map(i=>rect(258+i*11,28,8,8,i===2?t.accent:t.border,2,anim(i))).join('');}
function footer(t){let b=text(34,43,cfg.footer.command,23,t.text,bold);for(let i=0;i<43;i++)b+=rect(34+i*28,59,23,15,t.border,3,anim(i));b+=text(34,108,cfg.footer.result,21,t.accent)+text(1244,108,cfg.footer.tagline,20,t.muted,'text-anchor="end"')+text(34,133,'Decorative terminal sequence',14,t.muted);return b;}
const cards=[];function add(id,w,h,alt,fn,url=null){cards.push({id,w,h,alt,fn,url});}
add('header',1280,420,`${cfg.name} — ${cfg.location}; ${cfg.educationShort}; ${cfg.status}`,header);
// Portfolio evidence precedes toolkits and optional statistics.
cfg.projects.forEach((p,i)=>{let compact=i===2;add(`project-${i+1}`,compact?1280:630,compact?290:423,`${p.name}: ${p.description}`,t=>project(t,p,i),p.url);});
const security=Object.entries(cfg.stack).filter(([k])=>k==='Security and systems');const dev=Object.entries(cfg.stack).filter(([k])=>k!=='Security and systems');
function pack(groups){let pages=[],current=[],count=0;for(let [cat,items] of groups){for(let i=0;i<items.length;){if(count===16){pages.push(current);current=[];count=0;}let take=Math.min(16-count,items.length-i);current.push([cat+(i?' (continued)':''),items.slice(i,i+take)]);count+=take;i+=take;}}if(current.length)pages.push(current);return pages;}
for(let [id,title,g] of [['security-stack','SECURITY TOOLKIT',security],['dev-stack','DEVELOPMENT STACK',dev]]){pack(g).forEach((groups,i)=>{let alt=groups.flatMap(([_,v])=>v).join(', '),part=i?`CONTINUED ${i+1}`:'';let h=stack(palette('light'),title,groups,part).height;add(id+(i?`-${i+1}`:''),1280,h,`${title}: ${alt}`,t=>stack(t,title,groups,part).body);});}
if(cfg.display.showLearning){let h=learning(palette('light')).height;add('learning',1280,h,'Learning focus: '+cfg.learning.join(', '),t=>learning(t).body);}
if(cfg.display.showMetrics){add('stats',630,464,'GitHub activity metrics',stats);add('languages',630,464,'Public repository language distribution',lang);add('streak',1280,492,'Contribution history and streaks',history);}
const duration=Math.max(10,Math.min(14,Number(cfg.animation.seconds)||12));
function svg(card,mode){
 let t=palette(mode),body=card.fn(t);
 const motion=cfg.animation.enabled?`.reveal{animation:reveal ${duration}s ease-in-out infinite;animation-delay:var(--d,0s);transform-box:fill-box;transform-origin:center}.branch{stroke-dasharray:600;animation:branch ${duration}s ease-in-out infinite}.streak{animation:streak ${duration}s ease-in-out infinite;animation-delay:var(--d,0s)}@keyframes reveal{0%{opacity:.35;transform:scale(.88)}13%,88%{opacity:1;transform:scale(1)}96%,100%{opacity:.35;transform:scale(.88)}}@keyframes branch{0%{stroke-dashoffset:600}20%,100%{stroke-dashoffset:0}}@keyframes streak{0%,100%{opacity:.65}15%,85%{opacity:1}}`:'';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${card.w}" height="${card.h}" viewBox="0 0 ${card.w} ${card.h}" role="img" aria-label="${esc(card.alt)}"><title>${esc(card.alt)}</title><style>text{font-family:system-ui,sans-serif}${motion}@media(prefers-reduced-motion:reduce){.reveal,.branch,.streak{animation:none!important;opacity:1!important;stroke-dashoffset:0!important}}</style>${rect(1,1,card.w-2,card.h-2,t.bg,15,`stroke="${t.border}" stroke-width="2"`)}${body}</svg>`;
}
await mkdir(new URL('cards/',root),{recursive:true});const expected=new Set();for(const card of cards)for(let mode of ['light','dark']){let name=`${card.id}-${mode}.svg`;expected.add(name);await writeFile(new URL('cards/'+name,root),await svg(card,mode));}for(const name of await readdir(new URL('cards/',root)))if(name.endsWith('.svg')&&!expected.has(name))await unlink(new URL('cards/'+name,root));
function picture(c,width='100%'){let path=`profile/cards/${c.id}`,p=`<picture><source media="(prefers-color-scheme: dark)" srcset="${path}-dark.svg"><img alt="${esc(c.alt)}" src="${path}-light.svg" width="${width}"></picture>`;return c.url?`<a href="${esc(c.url)}">${p}</a>`:p;}
const grouped=[];for(let i=0;i<cards.length;){let c=cards[i];if(c.w===630&&cards[i+1]?.w===630){grouped.push(cards.slice(i,i+2));i+=2;}else if(c.w===300){let group=[];while(cards[i]?.w===300)group.push(cards[i++]);for(let j=0;j<group.length;j+=4)grouped.push(group.slice(j,j+4));}else{grouped.push([c]);i++;}}
const bio=cfg.bio.join('\n\n');
const contacts=links.map(([n,u])=>`[${n}](${u})`).join(' · ');
const projectDetails=cfg.projects.map(p=>`- [${p.name}](${p.url}) — ${p.status}`).join('\n');
const support=(cfg.supportingSkills??[]).join(', ');
const focus=(cfg.learning??[]).join(', ');
const cardBlock=g=>{let w=g.length===2?'49%':'100%';return `<p align="center">\n${g.map(c=>picture(c,w)).join('\n')}\n</p>\n\n`;};
let readme=`<!-- Generated by profile/render.mjs; edit profile/config.json or the renderer, not this file. -->\n\n# ${cfg.name}\n\n`;
let sections=new Set(),metricOpen=false;
for(let g of grouped){
  const id=g[0].id;
  if(id==='header'){
    readme+=cardBlock(g)+`## About me\n\n${bio}\n\n${contacts}\n\n`;
    continue;
  }
  if(id.startsWith('project-')&&!sections.has('projects')){
    sections.add('projects');
    readme+=`## Selected projects\n\n${projectDetails}\n\n`;
  }
  if(id.includes('stack')&&!sections.has('toolkit')){
    sections.add('toolkit');
    readme+=`## Technical toolkit\n\n**Supporting development skills:** ${support}\n\n**Currently learning:** ${focus}\n\n`;
  }
  if(id==='stats'){metricOpen=true;readme+='## GitHub activity\n\n<details>\n<summary>View GitHub statistics and contribution history</summary>\n\n';}
  readme+=cardBlock(g);
}
if(metricOpen)readme+='</details>\n';
await writeFile(new URL('../README.md',root),readme.trimEnd()+'\n');

const previewAbout='<h2>About me</h2>'+cfg.bio.map(p=>'<p>'+esc(p)+'</p>').join('')+'<p>'+links.map(([n,u])=>'<a href="'+esc(u)+'">'+esc(n)+'</a>').join(' · ')+'</p>';
const previewProjects='<h2>Selected projects</h2><ul>'+cfg.projects.map(p=>'<li><a href="'+esc(p.url)+'">'+esc(p.name)+'</a> — '+esc(p.status)+'</li>').join('')+'</ul>';
const previewToolkit='<h2>Technical toolkit</h2><p><b>Supporting development skills:</b> '+esc(support)+'</p><p><b>Currently learning:</b> '+esc(focus)+'</p>';
let previewRows='',previewSections=new Set(),previewMetricOpen=false;
for(let g of grouped){
  let id=g[0].id;
  if(id.startsWith('project-')&&!previewSections.has('projects')){previewSections.add('projects');previewRows+=previewProjects;}
  if(id.includes('stack')&&!previewSections.has('toolkit')){previewSections.add('toolkit');previewRows+=previewToolkit;}
  if(id==='stats'){previewMetricOpen=true;previewRows+='<h2>GitHub activity</h2><details><summary>View GitHub statistics and contribution history</summary>';}
  const images=g.map(c=>{const img='<img data-card="'+c.id+'" src="../cards/'+c.id+'-light.svg" alt="'+esc(c.alt)+'">';return c.url?'<a href="'+esc(c.url)+'">'+img+'</a>':img;}).join('');
  previewRows+='<div class="row '+(g.length>1?'pair':'')+'">'+images+'</div>';
  if(id==='header')previewRows+=previewAbout;
}
if(previewMetricOpen)previewRows+='</details>';
let html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(cfg.name)} · README preview</title><style>body{margin:0;background:#fff;color:#1f2328;font:16px/1.55 system-ui,sans-serif}body.dark{background:#0d1117;color:#e6edf3}a{color:#0969da}body.dark a{color:#2f81f7}.bar{position:sticky;top:0;z-index:2;background:inherit;padding:12px;text-align:center;border-bottom:1px solid #d0d7de}body.dark .bar{border-color:#30363d}button{padding:8px 12px;margin:3px;border:1px solid #d0d7de;border-radius:6px;background:transparent;color:inherit;cursor:pointer}body.dark button{border-color:#30363d}main{box-sizing:border-box;max-width:928px;margin:24px auto;padding:0 16px}main.mobile{max-width:375px}.row{display:flex;gap:8px;justify-content:center;margin:12px 0}.row img{width:100%;height:auto;display:block}.row a,.row>img{min-width:0}.row a{display:block;flex:1}.row>img{flex:1}.row.links a{max-width:30%}.mobile .row.pair{flex-direction:column}.mobile .row.links{flex-wrap:wrap}.mobile .row.links a{min-width:29%}h1{font-size:25px}</style><body><div class="bar"><button id="theme">Toggle theme</button><button id="size">Desktop / mobile</button><button id="motion">Reduced motion</button></div><main><h1>${esc(cfg.name)}</h1>${previewRows}</main><script>let dark=false,reduce=false,seq=0;async function refresh(){const run=++seq;for(const img of document.querySelectorAll('img[data-card]')){const path='../cards/'+img.dataset.card+'-'+(dark?'dark':'light')+'.svg';if(!reduce){img.src=path;continue;}let s=await (await fetch(path)).text();if(run!==seq)return;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace('</style>','.reveal,.branch,.streak{animation:none!important;opacity:1!important;stroke-dashoffset:0!important}</style>'));}}document.getElementById('theme').onclick=()=>{dark=!dark;document.body.classList.toggle('dark',dark);refresh()};document.getElementById('size').onclick=()=>document.querySelector('main').classList.toggle('mobile');document.getElementById('motion').onclick=e=>{reduce=!reduce;e.target.textContent=reduce?'Enable motion':'Reduced motion';refresh()};</script></body></html>`;
await writeFile(new URL('preview/index.html',root),html);await writeFile(new URL('preview/manifest.json',root),JSON.stringify(cards.map(({id,w,h,alt,url})=>({id,w,h,alt,url})),null,2)+'\n');console.log(`Rendered ${cards.length*2} SVGs + README + preview (${data?'API snapshot':'offline'}).`);

await import('./standalone.mjs');
