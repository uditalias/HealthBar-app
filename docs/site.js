{
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)');

/* The icons are the apps' own, unaltered, with the margin and shadow macOS gives them: the icon itself is 412 of 512 points. */
/* The heap. One icon per app, with its colour in the bar and what it uses: GB of memory, % of CPU, GB written since yesterday. */
const apps=[
['chrome','Google Chrome','#f7b90f',8.48,2.92,0],
['docker','Docker','#1d63d8',6.69,0,3.35],
['utm','UTM','#2a4fd0',4.89,0,4.4],
['firefox','Firefox','#ff6a2b',4.24,0,0],
['figma','Figma','#a259ff',3.75,0,0],
['slack','Slack','#e01e5a',3.18,0,0],
['vscode','Visual Studio Code','#1f8ad2',2.77,0,0],
['datagrip','DataGrip','#e23bd0',2.28,0,0],
['excel','Excel','#1f8a4c',1.88,0,0],
['photos','Photos','#ff5f6d',1.55,0,6],
['claude','Claude','#dd6440',1.47,0,0],
['discord','Discord','#5865f2',1.3,0,0],
['zoom','Zoom','#0b5cff',0.98,3.65,0],
['chatgpt','ChatGPT','#3f4048',0.9,0,0],
['whatsapp','WhatsApp','#1faa52',0.73,0,1.33],
['obsidian','Obsidian','#7c4ddb',0.57,0,0],
['telegram','Telegram','#2aa5e0',0.49,0,1.12],
['notes','Notes','#f5c521',0.33,0,0],
['blender','Blender','#e87d0d',0,17.52,0],
['finalcut','Final Cut Pro','#8a3fc4',0,9.49,4.05],
['xcode','Xcode','#1f8fff',0,7.3,4.96],
['logic','Logic Pro','#4a78a8',0,5.11,0],
['unity','Unity','#6b8fb5',0,4.38,2.79],
['pixelmator','Pixelmator Pro','#c2182f',0,2.19,0],
['chess','Chess','#4b4d55',0,1.46,0],
['facetime','FaceTime','#3ed158',0,1.17,0],
['safari','Safari','#33b5f5',0,1.02,0],
['garageband','GarageBand','#e8622a',0,0.88,1.82],
['keynote','Keynote','#1b7fe0',0,0.66,0],
['terminal','Terminal','#55565c',0,0.58,0],
['maps','Maps','#5fc26a',0,0.58,0],
['postman','Postman','#ff6c37',0,0.44,0],
['music','Music','#fa3c55',0,0.37,0],
['weather','Weather','#3d9bf5',0,0.22,0],
['epic','Epic Games','#6d7078',0,0,9.91],
['imovie','iMovie','#6a3be0',0,0,3.77],
['tv','TV','#2c2c30',0,0,2.16],
['podcasts','Podcasts','#a24bd8',0,0,1.54],
['messages','Messages','#58d868',0,0,0.84],
['books','Books','#ff8a1f',0,0,0.56],
['githubdesktop','GitHub Desktop','#8a3fb0',0,0,0.49],
['mail','Mail','#2a7df0',0,0,0.42],
['photoshop','Photoshop','#1f7fd6',2.77,3.29,0],
['teams','Teams','#6a6fe0',1.96,0.66,0],
['notion','Notion','#8b8d94',1.22,0,0],
['spotify','Spotify','#1ed760',0.9,0.37,1.19],
['word','Word','#2b6fd6',0.82,0,0],
['miro','Miro','#ffd02f',0.65,0,0],
['outlook','Outlook','#2a8fe6',0.65,0,0],
['perplexity','Perplexity','#2f7f86',0.49,0,0],
['linear','Linear','#5a5c66',0.41,0,0],
['signal','Signal','#3a45ff',0.33,0,0.56],
['onepassword','1Password','#0a6cff',0.33,0,0],
['davinci','DaVinci Resolve','#3f6f8f',0,5.84,3.07],
['premiere','Premiere','#8f7cf0',0,4.02,0],
['minecraft','Minecraft','#6aa84f',0,2.92,1.05],
['roblox','Roblox','#335fff',0,2.04,0],
['lightroom','Lightroom','#2f9fe0',0,1.75,3.49],
['affinity','Affinity','#7fdc4a',0,1.17,0],
['steam','Steam','#1a5f8f',0,0,6.98],
['dropbox','Dropbox','#0061fe',0,0,2.23],
['onedrive','OneDrive','#1f9bea',0,0,1.33],
['vlc','VLC','#f58a0a',0,0,0.77],
['drive','Google Drive','#1fa463',0,0,0.84]];
const sum=k=>apps.reduce((a,b)=>a+b[k],0);
const modes={
mem:{k:3,c:'light-dark(#e0660a,#ff9a3d)',of:64,big:t=>`<b>${Math.round(t)}</b> of 64 GB used`},
cpu:{k:4,c:'light-dark(#178a43,#5fdc83)',of:100,big:t=>`<b>${Math.round(t)}%</b> of the CPU busy`},
disk:{k:5,c:'light-dark(#1a66f5,#6fa8ff)',of:0,big:t=>`<b>${Math.round(t)}</b> GB written since yesterday`}};
let mode='mem';
const box=$('pile'),tag=$('tag'),hero=$('top');
$('share').innerHTML=apps.map(a=>`<i style="background:${a[2]};width:0"></i>`).join('');

/* Rigid rounded squares. Each is five circles: four corners and one in the middle. Positions are corrected first, and speed follows from them. */
const K=.24,R=[.26,.26,.26,.26,.5],OX=[-K,K,K,-K,0],OY=[-K,-K,K,K,0];
let W=0,H=0,mid=0,raf=0,quiet=0,seen=true,over=null,grab=null,mx=0,my=0;
const all=apps.map((a,i)=>{const e=new Image;e.alt='';e.hidden=true;e.draggable=false;box.append(e);return{a,e,x:0,y:0,r:0,s:50,to:50,vx:0,vy:0,vr:0,i}});
let heap=[]; /* the apps that use some of the reading shown */
const target=()=>{const k=modes[mode].k,phone=W<700,room=W*H*(phone?.155:W<1001?.2:.25),t=sum(k),least=phone?34:50;
 for(const b of all)if(b.a[k])b.to=Math.min(W*.42,phone?1e4:H*.35,Math.max(least,Math.sqrt(b.a[k]/t*room)))};
/* Apps that use none of the reading leave, and new ones drop in from above, the biggest first. */
const cast=()=>{const k=modes[mode].k,was=heap;heap=all.filter(b=>b.a[k]);age=0;
 for(const b of was)if(!b.a[k])b.e.hidden=true;
 const o=heap.filter(b=>!was.includes(b)).sort((a,b)=>b.to-a.to);let y=-60;
 o.forEach((b,i)=>{b.e.src||=`img/apps/${b.a[0]}.webp`;b.e.hidden=false;b.s=b.to;const f=[.72,.3,.5,.12,.88,.4,.6,.2,.8,.05,.95,.5,.33,.66,.15,.85,.45][i%17];b.x=Math.min(W-b.s*.6,Math.max(b.s*.6,f*W));b.y=y-b.s*.5;y-=b.s*(i%2?.62:.3);b.r=((i*37)%50-25)/60;b.vx=b.vy=b.vr=b.idle=0;b.in=false;if(free&&gy<0)b.y=H-b.y})};
const push=(b,px,py,nx,ny,d,o)=>{ /* moves b (and o, if any) apart by d along n, which points away from b */
 const rx=px-b.x,ry=py-b.y,m=1/(b.s*b.s),I=6*m/(b.s*b.s),c=rx*ny-ry*nx;let w=m+c*c*I,ox,oy,M,J,e;
 if(o){ox=px-o.x;oy=py-o.y;M=1/(o.s*o.s);J=6*M/(o.s*o.s);e=ox*ny-oy*nx;w+=M+e*e*J}
 const l=Math.min(d,b.s*.02+1)/w;b.x-=nx*l*m;b.y-=ny*l*m;b.r-=c*l*I;if(o){o.x+=nx*l*M;o.y+=ny*l*M;o.r+=e*l*J}
 /* friction */
 const tx=-ny,ty=nx;let v=(b.x-b.px-(b.r-b.pr)*ry)*tx+(b.y-b.py+(b.r-b.pr)*rx)*ty;if(o)v-=(o.x-o.px-(o.r-o.pr)*oy)*tx+(o.y-o.py+(o.r-o.pr)*ox)*ty;
 const g=rx*ty-ry*tx;let q=m+g*g*I,h;if(o){h=ox*ty-oy*tx;q+=M+h*h*J}
 let f=v/q;const top=grip*l;f=Math.max(-top,Math.min(top,f));b.x-=tx*f*m;b.y-=ty*f*m;b.r-=g*f*I;if(o){o.x+=tx*f*M;o.y+=ty*f*M;o.r+=h*f*J}};
const DT=1/360;let age=0,gx=0,gy=1,lean=0,grip=.45,free=false;const soft=!still.matches&&matchMedia('(pointer:coarse)').matches; /* which way is down: straight down, until a phone is turned. Then the heap is free: it can fall to any side, and the top holds it too. */
const step=()=>{for(const b of heap){b.s+=(b.to-b.s)*.012;if(!b.in&&b.y>b.s*.75&&b.y<H-b.s*.75)b.in=true;if(b.in){b.vx+=gx*2600*DT;b.vy+=gy*2600*DT}else b.vy+=(b.y<H/2?2600:-2600)*DT; /* one that is not in yet falls in, whichever way is down */
  b.vr-=Math.sin(b.r+lean)*70*DT; /* icons lean back towards upright */
  if(mid)b.vx-=(b.x/W-.5)*mid*DT; /* on a large screen nothing stands at the sides, so the heap gathers in the middle */
  if(b===grab){b.vx=(mx-b.x)*14;b.vy=(my-b.y)*14;b.vr*=.96}
  b.E=b.vx*b.vx+b.vy*b.vy+b.vr*b.vr*b.s*b.s/6;b.px=b.x;b.py=b.y;b.pr=b.r;b.x+=b.vx*DT;b.y+=b.vy*DT;b.r+=b.vr*DT}
 for(let i=0;i<heap.length;i++){const b=heap[i],c=Math.cos(b.r),s=Math.sin(b.r);b.cx??=[];b.cy??=[];for(let j=0;j<5;j++){b.cx[j]=b.x+(OX[j]*c-OY[j]*s)*b.s;b.cy[j]=b.y+(OX[j]*s+OY[j]*c)*b.s}}
 for(let i=0;i<heap.length;i++){const b=heap[i];for(let k=i+1;k<heap.length;k++){const o=heap[k],D=(b.s+o.s)*.71,X=o.x-b.x,Y=o.y-b.y;if(X*X+Y*Y>D*D)continue;
   for(let p=0;p<5;p++)for(let q=0;q<5;q++){const dx=o.cx[q]-b.cx[p],dy=o.cy[q]-b.cy[p],r=R[p]*b.s+R[q]*o.s,d2=dx*dx+dy*dy;if(d2>=r*r||!d2)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,t=R[p]*b.s-(r-d)/2;push(b,b.cx[p]+nx*t,b.cy[p]+ny*t,nx,ny,r-d,o)}}
  for(let p=0;p<4;p++){const r=R[p]*b.s,x=b.cx[p],y=b.cy[p];if(y+r>H&&(b.in||b.y<H))push(b,x,y+r,0,1,y+r-H);if(free&&b.in&&y-r<0)push(b,x,y-r,0,-1,r-y);if(x-r<0)push(b,x-r,y,-1,0,r-x);if(x+r>W)push(b,x+r,y,1,0,x+r-W)}}
 /* Being pushed apart moves an icon but never gives it more energy than it had, or small ones would be thrown out. Only while the heap slides after a turn do they carry each other along. An icon that has been slow for a while stays where it is, and what counts as slow grows with time, so the heap comes to rest. */
 age=grab||heap.some(b=>Math.abs(b.to-b.s)>.5)?0:age+DT;const slow=(10+12*Math.max(0,age))**2;
 for(const b of heap){const vx=(b.x-b.px)/DT,vy=(b.y-b.py)/DT,vr=(b.r-b.pr)/DT,e=vx*vx+vy*vy+vr*vr*b.s*b.s/6,E=age<0?b.E*1.1+3600:b.E,f=(e>E?Math.sqrt(E/e):1)*(e<900?.97:free&&e<8100?.99:.9985);b.vx=vx*f;b.vy=vy*f;b.vr=vr*f;
  b.idle=age>0&&e<slow?b.idle+1:0;if(b.idle>90){b.x=b.px;b.y=b.py;b.r=b.pr;b.vx=b.vy=b.vr=0}}};
/* A heap that is free to fall to any side needs to come to rest many times, in any shape, so its contacts are solved as speeds and not as shoves: icons that touch stop against each other, and setting overlaps right gives no speed. What the last round found is the start for the next, which is what keeps a pile still. */
let touch=new Map,rest=0,calm=0;const wake2=()=>{rest=calm=0};
const flow=()=>{const h=1/120,grow=heap.some(b=>Math.abs(b.to-b.s)>.5);if(grow||grab)wake2();if(rest>24)return;calm+=h;
 for(const b of heap){b.s+=(b.to-b.s)*.036;if(!b.in&&b.y>b.s*.75&&b.y<H-b.s*.75)b.in=true;if(b.in){b.vx+=gx*2600*h;b.vy+=gy*2600*h}else b.vy+=(b.y<H/2?2600:-2600)*h;b.vr-=Math.sin(b.r+lean)*30*h;
  const k=1-0.5*h;b.vx*=k;b.vy*=k;b.vr*=1-3*h;b.m=1/(b.s*b.s);b.I=6*b.m/(b.s*b.s);if(b===grab){b.vx=(mx-b.x)*14;b.vy=(my-b.y)*14;b.vr*=.9;b.m=b.I=0}
  const c=Math.cos(b.r),s=Math.sin(b.r);b.cx??=[];b.cy??=[];for(let j=0;j<5;j++){b.cx[j]=b.x+(OX[j]*c-OY[j]*s)*b.s;b.cy[j]=b.y+(OX[j]*s+OY[j]*c)*b.s}}
 const C=[],now=new Map,add=(b,o,px,py,nx,ny,d,key)=>{const t={b,o,nx,ny,d,rx:px-b.x,ry:py-b.y,ox:0,oy:0,n:0,t:0};if(o){t.ox=px-o.x;t.oy=py-o.y}
  const c=t.rx*ny-t.ry*nx,g=t.rx*nx+t.ry*ny,e=t.ox*ny-t.oy*nx,f=t.ox*nx+t.oy*ny,M=o?o.m:0,J=o?o.I:0;t.wn=b.m+c*c*b.I+M+e*e*J;t.wt=b.m+g*g*b.I+M+f*f*J;if(!t.wn)return;
  const was=touch.get(key);if(was){t.n=was.n;t.t=was.t}now.set(key,t);C.push(t);hit(t,t.n,t.t)};
 const hit=(t,n,f)=>{const{b,o}=t,X=t.nx*n-t.ny*f,Y=t.ny*n+t.nx*f;b.vx-=X*b.m;b.vy-=Y*b.m;b.vr-=(t.rx*Y-t.ry*X)*b.I;if(o){o.vx+=X*o.m;o.vy+=Y*o.m;o.vr+=(t.ox*Y-t.oy*X)*o.I}};
 for(let i=0;i<heap.length;i++){const b=heap[i];for(let k=i+1;k<heap.length;k++){const o=heap[k],D=(b.s+o.s)*.71+2,X=o.x-b.x,Y=o.y-b.y;if(X*X+Y*Y>D*D)continue;
   for(let p=0;p<5;p++)for(let q=0;q<5;q++){const dx=o.cx[q]-b.cx[p],dy=o.cy[q]-b.cy[p],r=R[p]*b.s+R[q]*o.s,d2=dx*dx+dy*dy;if(d2>=(r+1)*(r+1)||!d2)continue;const l=Math.sqrt(d2),nx=dx/l,ny=dy/l,w=R[p]*b.s-(r-l)/2;add(b,o,b.cx[p]+nx*w,b.cy[p]+ny*w,nx,ny,r-l,(b.i*99+o.i)*25+p*5+q)}}
  for(let p=0;p<4;p++){const r=R[p]*b.s,x=b.cx[p],y=b.cy[p],w=-(b.i*16+p*4)-1;if(y+r>H-1&&(b.in||b.y<H))add(b,0,x,y+r,0,1,y+r-H,w);if(b.in&&y-r<1)add(b,0,x,y-r,0,-1,r-y,w-1);if(x-r<1)add(b,0,x-r,y,-1,0,r-x,w-2);if(x+r>W-1)add(b,0,x+r,y,1,0,x+r-W,w-3)}}
 touch=now;
 for(let k=0;k<14;k++)for(const t of C){const{b,o}=t;let vx=b.vx-b.vr*t.ry,vy=b.vy+b.vr*t.rx;if(o){vx-=o.vx-o.vr*t.oy;vy-=o.vy+o.vr*t.ox}
  let f=t.t+(vy*t.nx-vx*t.ny)/t.wt;const top=0.06*t.n;f=Math.max(-top,Math.min(top,f));const n=Math.max(0,t.n+(vx*t.nx+vy*t.ny+Math.min(0,t.d)/h)/t.wn);hit(t,n-t.n,f-t.t);t.n=n;t.t=f}
 let most=0;for(const b of heap){most=Math.max(most,Math.hypot(b.vx,b.vy),Math.abs(b.vr)*b.s*.5);b.x+=b.vx*h;b.y+=b.vy*h;b.r+=b.vr*h}
 for(const t of C){const l=Math.min(2,(t.d-.5)*.15);if(l<=0)continue;const{b,o}=t,w=l/(b.m+(o?o.m:0)||1);b.x-=t.nx*w*b.m;b.y-=t.ny*w*b.m;if(o){o.x+=t.nx*w*o.m;o.y+=t.ny*w*o.m}}
 rest=most<4+3*Math.max(0,calm-1)?rest+1:0;if(rest>24)for(const b of heap)b.vx=b.vy=b.vr=0};
const label=()=>{const k=modes[mode].k,top=heap.reduce((a,b)=>b.a[k]>a.a[k]?b:a),b=over||top;
 tag.classList.toggle('other',b!==top);tag.children[1].textContent=b.a[1];tag.b=b};
const draw=()=>{for(const b of heap){const z=b.s/412,c=Math.cos(b.r)*z,s=Math.sin(b.r)*z;b.e.style.transform=`matrix(${c},${s},${-s},${c},${b.x-(c-s)*256},${b.y-(s+c)*256})`}
 const b=tag.b,w=tag.offsetWidth;tag.style.transform=`translate(${Math.max(8,Math.min(W-w-8,b.x-w/2))}px,${Math.max(free?8:-1e4,b.y-b.s*(b.s>110?.36:.5)-(b.s>110?22:52))}px)`;tag.classList.toggle('on',b.y>0)};
let last=0,owed=0;
const loop=now=>{raf=0;owed=Math.min(1/30,owed+(now-last)/1000);last=now;if(soft)while(owed>1/120){flow();owed-=1/120}else while(owed>DT){step();owed-=DT}draw();
 /* At rest once nothing has moved half a pixel in half a second. Then no more frames are drawn. */
 if(++quiet>=30){quiet=0;let far=grab?9:0;for(const b of heap){far=Math.max(far,Math.abs(b.x-(b.ox??1e4)),Math.abs(b.y-b.oy),Math.abs(b.r-b.or)*b.s,Math.abs(b.to-b.s));b.ox=b.x;b.oy=b.y;b.or=b.r}if(far<.5)return}
 if(seen)raf=requestAnimationFrame(loop)};
const wake=()=>{quiet=age=0;wake2();for(const b of heap){b.ox=1e4;b.idle=0}if(still.matches){for(let i=0;i<2600;i++)step();draw()}else if(!raf&&seen)raf=requestAnimationFrame(loop)};
const show=m=>{mode=m;const o=modes[m],t=sum(o.k);hero.style.setProperty('--m',o.c);$('big').innerHTML=o.big(t);
 [...$('share').children].forEach((e,i)=>{const v=apps[i][o.k];e.style.width=v/(o.of||t)*100+'%';e.style.order=-Math.round(v*100);e.className=v?'':'none'});
 document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));over=null;if(W){target();cast();label();wake()}};
$('meter').onclick=e=>{const m=e.target.dataset.m;if(m)show(m)};
new ResizeObserver(()=>{const w=box.clientWidth,h=box.clientHeight,first=!W;if(w===W&&h===H)return;const f=first?1:w/W,g=h-H;W=w;H=h;mid=hero.clientWidth-w>80?700:0;target();if(first)cast();else for(const b of heap){b.x*=f;b.y+=g}label();wake()}).observe(box);
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)wake()}).observe(hero);
const at=e=>{const r=box.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top};
all.forEach(b=>{b.e.onpointerenter=e=>{if(!grab&&e.pointerType!=='touch'){over=b;label();draw()}};b.e.onpointerleave=e=>{if(!grab&&e.pointerType!=='touch'){over=null;label();draw()}};
 b.e.onpointerdown=e=>{if(e.pointerType==='touch'||e.button)return;at(e);grab=b;b.e.setPointerCapture(e.pointerId);wake()};
 b.e.onpointermove=e=>{if(grab===b&&e.pointerType!=='touch')at(e)};b.e.onpointerup=b.e.onpointercancel=e=>{if(grab===b&&e.pointerType!=='touch')grab=null}});
show('mem');

/* A finger on the heap. A quick move up or down scrolls the page, as anywhere else. A short hold, or a move to the side, picks the icon up, and from then on the page stays where it is. A tap makes it jump. */
let under=null,from=null,wait,named,firm;const loosen=()=>{grip=free?.03:.06;clearTimeout(firm);firm=setTimeout(()=>{grip=.45},free?2500:1600)}; /* the icons slip past each other for a moment, then hold again */
const near1=()=>{let best=null,d=1;for(const b of heap){const c=Math.cos(b.r),s=Math.sin(b.r),x=mx-b.x,y=my-b.y,q=Math.max(Math.abs(x*c+y*s),Math.abs(y*c-x*s))/(b.s*.5+4);if(q<d){d=q;best=b}}return best};
const pick=()=>{clearTimeout(wait);grab=under;grab.e.style.zIndex=1;wake()},drop=()=>{clearTimeout(wait);if(grab)grab.e.style.zIndex='';grab=under=null;clearTimeout(named);named=setTimeout(()=>{over=null;label();draw()},1600)};
box.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!e.isPrimary)return;at(e);under=near1();if(!under)return;from=[e.clientX,e.clientY];clearTimeout(named);over=under;label();draw();wait=setTimeout(pick,140)});
box.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'||!e.isPrimary||!under)return;if(grab)return at(e);const x=Math.abs(e.clientX-from[0]),y=Math.abs(e.clientY-from[1]);if(x>6&&x>y){at(e);pick()}else if(y>8)drop()});
box.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'||!e.isPrimary||!under)return;const b=under,still1=Math.hypot(e.clientX-from[0],e.clientY-from[1])<8;drop();if(still1){b.vy=-1000;b.vr=2;loosen();wake()}});
box.addEventListener('pointercancel',e=>{if(e.pointerType==='touch'&&under)drop()});
box.addEventListener('touchmove',e=>{if(grab)e.preventDefault()},{passive:false});

/* On a phone the heap falls to the side that is down, however the phone is held. The readings are used here and go nowhere. An iPhone asks before it gives them, and only after a tap, so it asks when an icon is tapped. Anyone who says no keeps the heap as it is. */
if(!still.matches&&matchMedia('(pointer:coarse)').matches&&'DeviceOrientationEvent' in window){
 const hint=$('tilt'),ask=DeviceOrientationEvent.requestPermission,rad=Math.PI/180;let fx=0,fy=1,told=false,turning=false;
 const turn=e=>{if(e.beta===null||e.gamma===null)return;
  /* Down, on the phone's own axes, and then on the screen's. */
  const x=Math.cos(e.beta*rad)*Math.sin(e.gamma*rad),y=Math.sin(e.beta*rad),a=(screen.orientation?.angle||0)*rad,X=(x*Math.cos(a)-y*Math.sin(a))*2.2,Y=x*Math.sin(a)+y*Math.cos(a),l=Math.hypot(X,Y);
  if(!told){told=free=true;hint.textContent='Turn your phone.'}
  /* On a table no side is down, so the last one stays. */
  if(l>.25){fx+=(X/l-fx)*.3;fy+=(Y/l-fy)*.3}
  /* A hand is never still. Small shakes are left out, and a real turn is followed until it ends. */
  const far=Math.hypot(fx-gx,fy-gy);if(far>0.25&&!turning){turning=true;hint.textContent='';if(seen)wake()}
  if(turning){gx=fx;gy=fy;lean=Math.atan2(gx,gy);loosen();quiet=0;wake2(); /* nothing holds its place until the slide is over */
   if(Math.hypot(X/l-fx,Y/l-fy)<.05)turning=false}};
 const listen=()=>{removeEventListener('deviceorientation',turn);addEventListener('deviceorientation',turn)};listen();
 if(ask){hint.textContent='Drag an icon, or tap one and turn your phone.'; /* other browsers may have this too, and give the readings without it */
  const tap=async()=>{if(!near1())return;box.removeEventListener('click',tap);if(told)return;let ok='denied';try{ok=await ask.call(DeviceOrientationEvent)}catch{}if(ok==='granted')listen();else hint.textContent='Drag an icon.'};box.addEventListener('click',tap)}
}
addEventListener('load',()=>setTimeout(()=>all.forEach(b=>b.e.src||=`img/apps/${b.a[0]}.webp`),1500)); /* the other readings' icons, once the page is ready */

/* The HUD lies over a wall of apps. It shows until the section is reached, then the key presses itself once, and after that it is the visitor's. */
const hud=$('hud'),key=$('hold');let mine=false,near=false,timer;
const hold=v=>hud.classList.toggle('on',v),take=v=>{mine=true;clearTimeout(timer);hold(v)};
$('wall').innerHTML='finder spotify xcode notion excel steam figma photos discord blender chrome minecraft firefox docker photoshop githubdesktop music miro slack garageband chatgpt zoom davinci notes vscode dropbox podcasts signal finalcut whatsapp canva obsidian appstore datagrip claude roblox teams terminal books vlc epic lightroom things onepassword trello perplexity evernote maps affinity word telegram linear powerpoint imovie todoist'.split(' ').map(n=>`<img src="img/small/${n}.webp" alt="" loading="lazy" width="360" height="360">`).join('');
new IntersectionObserver(([e])=>{near=e.isIntersecting;if(near&&!mine&&!still.matches){clearTimeout(timer);hold(false);timer=setTimeout(()=>{hold(true)},500)}},{threshold:.45}).observe(hud);
key.onpointerdown=e=>{if(e.button)return;key.setPointerCapture(e.pointerId);if(!mine)hold(false);requestAnimationFrame(()=>take(true))};
key.onpointerup=key.onpointercancel=()=>take(false);key.oncontextmenu=e=>e.preventDefault();
key.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();take(true)}};key.onkeyup=e=>{if(e.key===' '||e.key==='Enter')take(false)};key.onblur=()=>mine&&hold(false);

/* The menu bar */
const bar=[['Free disk space','#2f7c9c',.87,'127 GB',1],['CPU','#2c8f4a',.43,'CPU 43%',1],['Memory','#8a45d6',.72,'RAM 26 GB',1],['Chip temperature','#c4512d',.38,'58°',1],['GPU','#3b63d6',.34,'GPU 34%',0],['Network','',0,'↓ 2.4 MB/s  ↑ 180 KB/s',0],['Battery','#6f8a00',.82,'BAT 82%',0]];
const strip=()=>{$('strip').innerHTML=bar.filter(b=>b[4]).map(b=>`<span${b.warn?` style="color:${b.warn}"`:''}>${b[1]?`<i style="--c:${b[1]};--f:${b[2]*100}%"></i>`:''}${b[3]}</span>`).join('')};
$('gb').oninput=e=>{const g=127-e.target.value,c=g<25?2:g<50?1:0;e.target.ariaValueText=g+' GB free';Object.assign(bar[0],['Free disk space',['#2f7c9c','#d97000','#d3302f'][c],(995-g)/995,g+' GB']);bar[0].warn=['','light-dark(#b85200,#ffa24d)','light-dark(#c8102e,#ff7a86)'][c];strip()};
$('pick').innerHTML=bar.map((b,i)=>`<button type="button" role="switch" data-i="${i}" aria-checked="${!!b[4]}">${b[0]}<i></i></button>`).join('');
$('pick').onclick=e=>{const t=e.target.closest('button'),b=t&&bar[t.dataset.i];if(!b)return;b[4]=b[4]?0:1;t.setAttribute('aria-checked',!!b[4]);strip();if(b[4])reach(bar.slice(0,t.dataset.i).filter(b=>b[4]).length)};
/* The readings stay on one line. Where even the whole bar is too narrow for them they scroll, and the one just turned on comes into view. */
const line=$('strip'),ends=()=>{const l=line.scrollLeft>1,r=line.scrollLeft+line.clientWidth<line.scrollWidth-1;line.style.setProperty('--l',l?'2.5em':'0em');line.style.setProperty('--r',r?'2.5em':'0em')},reach=i=>{const e=line.children[i];line.scrollLeft=e.offsetLeft-line.offsetLeft-(line.clientWidth-e.offsetWidth)/2;ends()};
line.onscroll=ends;new ResizeObserver(ends).observe(line);strip();ends();

$('dock').innerHTML='finder chrome spotify slack notion whatsapp photoshop icon figma vscode discord steam docker teams blender chatgpt'.split(' ').map(n=>n==='icon'?'<img class="hb" src="img/icon.webp" alt="">':`<img src="img/small/${n}.webp" alt="" loading="lazy">`).join('');
/* It magnifies as the Dock does: every icon grows by how near the pointer is, and the others and the shelf make room. The spot under the pointer stays under it. */
{const dock=$('dock'),far=2.6,most=.95;let x=0,on=0,want=0,was=0,frame=0;
const lay=()=>{const e=[...dock.children].filter(i=>i.offsetWidth),c=e.map(i=>i.offsetLeft+i.offsetWidth/2),n=e.length,w=c[1]-c[0],from=c[0]-w/2,at=Math.max(from,Math.min(from+n*w-.01,x)),
 z=c.map(m=>{const d=Math.abs(at-m)/w/far;return 1+(d<1?on*most*(1+Math.cos(Math.PI*d))/2:0)}),k=Math.floor((at-from)/w);let l=at-(at-from-k*w)*z[k];for(let i=k;i--;)l-=z[i]*w;const start=l;
 e.forEach((i,j)=>{i.style.transform=on?`translateX(${l+z[j]*w/2-c[j]}px) scale(${z[j]})`:'';l+=z[j]*w});dock.style.setProperty('--a',start-from+'px');dock.style.setProperty('--b',from+n*w-l+'px')};
const tick=now=>{const t=Math.min(50,now-was);was=now;on+=(want-on)*(1-Math.exp(-t/55));if(Math.abs(want-on)<.004)on=want;lay();frame=on===want?0:requestAnimationFrame(tick)};
const go=v=>{want=v;if(still.matches){on=v;lay()}else if(!frame){was=performance.now();frame=requestAnimationFrame(tick)}};
dock.onpointermove=e=>{if(e.pointerType==='touch')return;x=e.clientX-dock.getBoundingClientRect().left-dock.clientLeft;if(want)lay();else go(1)};dock.onpointerleave=()=>go(0)}
/* The pictures follow the page's theme when something else than the system sets it. */
const root=document.documentElement,theme=()=>{const t=root.dataset.theme;document.querySelectorAll('source').forEach(s=>s.media=t==='dark'?'all':t==='light'?'not all':'(prefers-color-scheme:dark)')};new MutationObserver(theme).observe(root,{attributes:true,attributeFilter:['data-theme']});theme();

/* Where the links do not fit beside the name, they open from a button. */
const menu=$('menu'),parts=$('parts'),open=v=>{menu.ariaExpanded=String(v);menu.textContent=v?'Close':'Menu';parts.classList.toggle('open',v)};
menu.onclick=()=>open(menu.ariaExpanded!=='true');parts.onclick=e=>e.target.closest('a')&&open(false);
addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.ariaExpanded==='true'){open(false);menu.focus()}});document.addEventListener('pointerdown',e=>{if(!e.target.closest('#bar'))open(false)});

let back;$('copy').onclick=async()=>{const b=$('copy'),c=b.previousElementSibling;try{await navigator.clipboard.writeText(c.textContent);b.textContent='Copied'}catch{getSelection().selectAllChildren(c);b.textContent='Press ⌘C'}clearTimeout(back);back=setTimeout(()=>b.textContent='Copy',2000)};
}
