{
const still=matchMedia('(prefers-reduced-motion:reduce)'),$=(q,e=document)=>e.querySelector(q);
/* Runs only while it can be seen. */
const watch=(el,into,out)=>new IntersectionObserver(([e])=>{el.classList.toggle('away',!e.isIntersecting);e.intersectionRatio>=.4?into():e.isIntersecting||out()},{threshold:[0,.1,.2,.3,.4]}).observe(el);
/* Each scene stands alone, so that one that fails cannot stop the others. */
const scene=f=>{try{f()}catch(e){console.error(e)}};
/* What the falling and flying scenes share. Every movement is kept in a list, so that a new turn can stop what is left of the last one, and all of them rest while the scene cannot be seen. */
const box=(e,st)=>{const a=e.getBoundingClientRect(),y=st.getBoundingClientRect();return{x:a.left-y.left,y:a.top-y.top,w:a.width,h:a.height}};
const path=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n)),ease=t=>t<.5?4*t*t*t:1-(2-2*t)**3/2;
const reel=(st,play,more=st)=>{const r={live:[],turn:0,
 move(el,frames,o){const m=el.animate(frames,o);r.live.push(m);return m.finished.catch(()=>new Promise(()=>{}))},
 after(ms,f){const t=r.turn;r.move(st,[{},{}],{duration:Math.max(1,ms)}).then(()=>t===r.turn&&f())},
 clear(){r.turn++;st.classList.remove('early');r.live.forEach(m=>m.cancel());r.live=[];st.querySelectorAll('.copy').forEach(e=>e.remove())}};let seen=false;if(!still.matches)st.classList.add('early');
 if(!still.matches)new IntersectionObserver(([e])=>{const on=e.isIntersecting;more.classList.toggle('away',!on);r.live.forEach(m=>m.playState!=='finished'&&(on?m.play():m.pause()));if((e.intersectionRatio>=.4||e.intersectionRect.height>innerHeight*.55)&&!seen){seen=true;st.classList.remove('early');play()}},{threshold:[0,.1,.2,.3,.4]}).observe(st);return r};
/* A fall: where something is, t seconds after it was let go h above its place. It bounces less and less. */
const drop=(h,G=3600,k=.3,n=3)=>{const T=Math.sqrt(2*h/G),hops=[];let at=T,v=G*T;for(let i=0;i<n;i++){v*=k;hops.push([at,v,2*v/G]);at+=2*v/G}return{hit:T,end:at,y:t=>{if(t<T)return-h+G*t*t/2;const b=hops.findLast(b=>t>=b[0]);if(!b)return 0;const d=Math.min(t-b[0],b[2]);return-(b[1]*d-G*d*d/2)}}};
const slide=(r,el,x,y)=>r.move(el,[{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:620,easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'});

/* The disk fills. */
scene(()=>{const st=$('#fill'),free=$('.free',st),num=$('b',free),fos=[...st.querySelectorAll('.fo')],rows=[...st.querySelectorAll('.took li')],alert=$('.alert',st),gb=[18.6,12.4,6.9,5.2,4.1,3],again=$('.tap',$('#agents'));
const say=v=>{num.textContent=v.toFixed(1);free.classList.toggle('low',v<50)};
const play=()=>{r.clear();st.classList.add('new');rows.forEach(e=>e.classList.add('wait'));say(92);let left=92;
 const W=st.clientWidth;r.move(alert,[{visibility:'hidden'},{visibility:'hidden'}],{duration:1e6});const hide=r.live.at(-1);
 fos.forEach((e,i)=>{const b=box(e,st),d=drop(b.y+b.h+30),T=d.end+.05,turn=(i%2?7:-7),wait=300+i*620;
  r.move(e,path(70,o=>{const t=o*T,a=t<d.hit?1:Math.max(0,1-(t-d.hit)/(d.end-d.hit));return{transform:`translateY(${d.y(t)}px) rotate(${turn*a*a}deg)`}}),{duration:T*1000,delay:wait,fill:'backwards'});
  const from=left;left-=gb[i];const to=left;for(let k=1;k<=8;k++)r.after(wait+d.hit*1000+k*40,()=>say(from+(to-from)*k/8))});
 r.after(4700,()=>{hide.cancel();slide(r,alert,W-box(alert,st).x,0)});
 r.after(6000,()=>{st.classList.remove('new');fos.forEach((e,i)=>r.after(i*170,()=>{const im=$('img',e),a=box(im,st),s=$('.slot',rows[i]),b=box(s,st),c=im.cloneNode(),k=b.w/a.w,A=[a.x+a.w/2,a.y+a.h/2],B=[b.x+b.w/2,b.y+b.h/2],C=[(A[0]+B[0])/2,Math.min(A[1],B[1])-70],q=(t,d)=>(1-t)**2*A[d]+2*t*(1-t)*C[d]+t*t*B[d],t0=r.turn;
   c.className='copy fly';c.style.width=a.w+'px';c.style.height=a.h+'px';st.append(c);
   r.move(c,path(40,o=>{const t=ease(o);return{transform:`translate(${q(t,0)-a.w/2}px,${q(t,1)-a.h/2}px) scale(${1+(k-1)*t})`}}),{duration:800,fill:'forwards'}).then(()=>{if(t0===r.turn){rows[i].classList.remove('wait');c.remove()}})}))})};
const r=reel(st,play);say(still.matches?41.8:92);if(!still.matches){st.classList.add('new');rows.forEach(e=>e.classList.add('wait'))}again.onclick=()=>still.matches||play();again.hidden=still.matches});

scene(()=>{
/* Servers: four steps. They play once, and a press on a step or on a button in the scene takes over. */
const sec=$('#servers'),st=$('#ports'),keys=[...sec.querySelectorAll('.steps button')],times=[4200,5000,5200];let at=0,auto=!still.matches,timer,bits=[];
/* The same shop on every screen, laid out for each. */
const goods=$('#knock .lap .goods').innerHTML;st.querySelectorAll('[data-shop]').forEach(e=>e.innerHTML=goods);
const yard=$('.yard',st),pill=n=>[...$('#state').children].forEach((p,i)=>{p.classList.toggle('on',i===n);p.ariaHidden=i!==n});
const go=n=>{at=n;clearTimeout(timer);bits.forEach(clearTimeout);bits=[];sec.classList.toggle('play',auto&&n<4);sec.style.setProperty('--t',(times[n-1]||0)+'ms');
 keys.forEach((k,i)=>{i===n-1?k.setAttribute('aria-current','step'):k.removeAttribute('aria-current');k.classList.toggle('done',i<n-1)});
 const on=(q,c,v)=>$(q,st).classList.toggle(c,v),late=(ms,f)=>{auto&&n===1?bits.push(setTimeout(f,ms)):f()};
 on('.talk','end',n>2);$('.talk header span',st).textContent=n>2?'Session ended':'Session open';
 const out=n===2||n===3;yard.classList.toggle('hot',out);on('.telly','lit',out);on('.cell','lit',out);
 st.querySelectorAll('.talk .l').forEach((l,i)=>{l.classList.toggle('late',auto&&n===1);late(500+i*1300,()=>l.classList.remove('late'))});
 if(auto&&n===1){pill(0);on('.lap','lit',false)}late(1900,()=>{pill([1,2,2,3][n-1]);on('.lap','lit',n<4)});
 [...$('.shows',st).children].forEach((e,i)=>e.classList.toggle('on',i===n-1));
 if(auto&&n<4)timer=setTimeout(()=>go(n+1),times[n-1]);else auto=false};
const take=n=>{auto=false;go(n)};keys.forEach((k,i)=>k.onclick=()=>take(i+1));
st.onclick=e=>{const b=e.target.closest('[data-to]');if(b){take(+b.dataset.to);if(b.dataset.to==='4')$('[data-again]',st).focus({preventScroll:true})}};
$('[data-again]',st).onclick=()=>{auto=!still.matches;go(1)};
if(still.matches)go(3);else{go(1);clearTimeout(timer);bits.forEach(clearTimeout);sec.classList.remove('play');at=0}
watch(st,()=>{if(auto&&!st.live){st.live=1;go(at||1)}},()=>{if(st.live){st.live=0;clearTimeout(timer);bits.forEach(clearTimeout)}})});

scene(()=>{
/* The firewall: the visitor answers the alert. Without an answer the connection is blocked, as in the app. */
const st=$('#knock'),yard=$('.yard',st),pk=$('.pk',st),gate=$('.gate',st),lap=$('.lap',st),ask=$('.alert',st),said=$('.said',st),rule=$('.ever',st),pass=$('.now4',st),shown=[ask,said,rule,pass];let f='idle',kept=false,turn=0,seen=false,live=[];
const words={block:'Blocked. The other device keeps loading and gets nothing.',none:'No answer, so it was blocked. In the app that takes a minute.'};
const show=(n,...c)=>{f=st.dataset.f=n;yard.className='yard '+c.join(' ');const e=n==='wait'?ask:n==='always'?rule:n==='once'?pass:words[n]?said:null;shown.forEach(x=>x.classList.toggle('on',x===e));ask.classList.toggle('count',n==='wait'&&!still.matches);if(words[n])$('p',said).textContent=words[n]};
/* Every movement is kept in a list, so that a new turn can stop what is left of the last one. */
const move=(el,frames,o)=>{const m=el.animate(frames,o);live.push(m);return m.finished.catch(()=>new Promise(()=>{}))};
const after=(ms,t,f)=>move(yard,[{},{}],{duration:ms}).then(()=>t===turn&&f());
const clear=()=>{turn++;live.forEach(m=>m.cancel());live=[];yard.querySelectorAll('.fly').forEach(e=>e.remove())};
const slots=[...yard.querySelectorAll('.page .good')],fill=on=>slots.forEach(e=>e.classList.toggle('here',on));
const box=e=>{const a=e.getBoundingClientRect(),y=yard.getBoundingClientRect();return{x:a.left-y.left,y:a.top-y.top,w:a.width,h:a.height}},x=n=>({transform:`translateX(${n}px)`}),gap=()=>innerWidth>1000?16:6;
/* Frames worked out from a formula, close enough to each other to be smooth. */
const path=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n)),ease=t=>t<.5?4*t*t*t:1-(2-2*t)**3/2;
const thud=(n,ms=420)=>move(gate,[x(0),{...x(n),offset:.16},{...x(-n*.5),offset:.42},{...x(n*.2),offset:.7},x(0)],{duration:ms,easing:'ease-out'});
/* Two knocks, a rest, and again until there is an answer. */
const knock=()=>{const g=gap(),o={duration:2300,iterations:Infinity,delay:500};move(pk,[{...x(0),offset:0},{...x(-g*.8),offset:.06},{...x(g),offset:.12,easing:'ease-out'},{...x(-g*.5),offset:.19},{...x(g),offset:.25,easing:'ease-out'},{...x(0),offset:.38},{...x(0),offset:1}],o);
 move(gate,[{...x(0),offset:0},{...x(0),offset:.12},{...x(5),offset:.14},{...x(0),offset:.19},{...x(0),offset:.25},{...x(5),offset:.27},{...x(-1),offset:.33},{...x(0),offset:.38},{...x(0),offset:1}],o)};
/* Allow: the request goes in behind the screen, and the page comes back out, piece by piece. */
const through=async(n,t,from=0)=>{const p=box(pk),l=box(lap),far=l.x+l.w*.35-p.x+from,down=l.y+l.h*.45-p.y-p.h/2;show(n,'ask','open');
 await move(pk,[x(from),{...x(innerWidth>1000?-20:-3),offset:.34,easing:'cubic-bezier(.6,0,.6,1)'},{transform:`translate(${far}px,${down}px)`}],{duration:900});if(t!==turn)return;show(n,'open');
 await move(lap,[{transform:'translateX(-50%)'},{transform:'translateX(-50%) scale(1.025)',offset:.4},{transform:'translateX(-50%)'}],{duration:260,easing:'ease-in-out'});if(t!==turn)return;
 const g=box(gate),mid=yard.clientHeight/2;
 await Promise.all([...yard.querySelectorAll('.lap .good')].map(async(e,i)=>{await move(yard,[{},{}],{duration:1+i*120});if(t!==turn)return;
  const a=box(e),b=box(slots[i]),c=e.cloneNode(true),k=b.w/a.w,A=[a.x+a.w/2,a.y+a.h/2],B=[b.x+b.w/2,b.y+b.h/2],C=[2*(g.x+g.w/2)-(A[0]+B[0])/2,2*mid-(A[1]+B[1])/2];c.classList.add('fly');c.style.width=a.w+'px';c.style.height=a.h+'px';yard.append(c);
  const q=(t,d)=>(1-t)**2*A[d]+2*t*(1-t)*C[d]+t*t*B[d];if(!i)after(420,t,()=>yard.classList.add('got'));
  await move(c,path(40,o=>{const t=ease(o),s=1+(k-1)*t;return{transform:`translate(${q(t,0)-a.w/2}px,${q(t,1)-a.h/2}px) scale(${s}) rotate(${Math.sin(Math.PI*t)*(i%2?6:-6)}deg)`}}),{duration:900,fill:'forwards'});if(t!==turn)return;
  slots[i].classList.add('here');c.remove()}));if(t!==turn)return;show(n,'got')};
/* Block: the gate kicks the request back. It falls, bounces and stays on the floor. */
const stop=async(n,t,from=0)=>{const p=box(pk),c=box($('.cell',st)),floor=c.y+c.h-p.y-p.h,room=Math.min(0,c.x+c.w+(innerWidth>1000?26:3)-p.x),T=1500;show(n,'ask');
 move(gate,[x(0),{...x(7),offset:.2,easing:'cubic-bezier(.5,0,1,.6)'},{...x(-gap()-6),offset:.38,easing:'ease-out'},{...x(3),offset:.7},x(0)],{duration:420});
 await move(pk,[x(from),x(gap())],{duration:105,fill:'forwards'});if(t!==turn)return;show(n,'shut');
 const G=3000,v0=-430,fall=(-v0+Math.sqrt(v0*v0+2*G*floor))/G,hops=[[0,v0,fall]];let at=fall,v=G*fall+v0;for(let i=0;i<3;i++){v*=.38;hops.push([at,-v,2*v/G]);at+=2*v/G}
 const y=s=>{const h=hops.findLast(h=>s>=h[0]),d=s-h[0];return d>=h[2]?floor:(h===hops[0]?0:floor)+h[1]*d+G*d*d/2};
 after(at*1000,t,()=>yard.classList.add('rest'));
 move(pk,path(90,o=>{const s=o*T/1000,w=Math.min(1,s/at),r=Math.min(1,s/fall);return{transform:`translate(${gap()+(room*.92-gap())*(1-(1-w)**2)}px,${Math.min(floor,y(s))}px) rotate(${-360*r}deg)`}}),{duration:T,fill:'forwards'})};
const answer=n=>{const from=new DOMMatrix(getComputedStyle(pk).transform).e;kept=(n==='always'||n==='once')&&n;clear();if(still.matches){const ok=!!kept;fill(ok);return show(n,ok?'got':'')}(kept?through:stop)(n,turn,from)};
const come=async()=>{const old=$('.page .goods',st),lies=yard.classList.contains('shut');if(still.matches){clear();fill(kept);return kept?show(kept,'got'):show('wait','ask')}
 const t=++turn;show('come',...(lies?['shut','rest']:[]));await Promise.all([move(old,[{opacity:1},{opacity:0}],{duration:200}),move(pk,[{opacity:lies?1:0},{opacity:0}],{duration:200})]);if(t!==turn)return;fill(false);clear();const u=turn;show('come','ask');
 const a=box($('.cell',st)),p=box(pk),from=a.x+a.w/2-p.x-p.w/2;
 await move(pk,[{transform:`translateX(${from}px) scale(.6)`,easing:'cubic-bezier(.3,0,.9,.6)'},x(kept?0:gap())],{duration:800,delay:250,fill:'both'});if(u!==turn)return;
 if(kept)return through(kept,u);show('wait','ask');thud(13);move(pk,[x(gap()),{...x(-gap()*1.6),offset:.35,easing:'ease-in-out'},x(0)],{duration:480,easing:'ease-out'});knock()};
ask.onclick=e=>{const a=e.target.dataset.a;if(!a)return;answer(a);$('button',a==='always'?rule:a==='once'?pass:said).focus({preventScroll:true})};
$('.time i',ask).onanimationend=()=>f==='wait'&&answer('none');$('button',said).onclick=come;rule.onclick=pass.onclick=e=>{const a=e.target.dataset.a;if(a){if(a==='remove')kept=false;come()}};
show('idle');if(still.matches)come();
new IntersectionObserver(([e])=>{const on=e.isIntersecting;st.classList.toggle('away',!on);live.forEach(m=>m.playState!=='finished'&&(on?m.play():m.pause()));if((e.intersectionRatio>=.4||e.intersectionRect.height>innerHeight*.55)&&!seen){seen=true;if(!still.matches)come()}},{threshold:[0,.1,.2,.3,.4]}).observe(st)});

/* An app that stays busy behind the others, and a week of them. */
scene(()=>{const st=$('#week'),aps=[...st.querySelectorAll('.ap')],now=$('.now',st),mins=$('.min',st),alert=$('.alert',st),again=$('.tap',$('#busy')),from=[9,4,5,6,2],to=[7,3,31,5,2];
const size=v=>(st.clientWidth>760?Math.min(1.16,st.clientWidth/1040):Math.min(.72,st.clientWidth/490))*(28+26*Math.sqrt(v));
const at=p=>{const v=from.map((a,i)=>a+(to[i]-a)*p),s=v.map(size),gap=st.clientWidth>760?6:2,all=s.reduce((a,b)=>a+b*.87+gap,-gap);let x=(now.clientWidth-all)/2;return s.map((z,i)=>{const c=x+z*.435;x+=z*.87+gap;return{x:c,z:z/200,v:v[i]}})};
const put=p=>at(p).forEach((q,i)=>{aps[i].style.transform=`translateX(${q.x}px)`;aps[i].firstChild.style.transform=`scale(${q.z})`;aps[i].lastChild.textContent=Math.round(q.v)+'%'});
/* The week. Each hour is a bar, and the hours when this Mac slept are empty. */
const weeks=[{h:'Xcode worked this Mac hardest',p:'Three busy times in the last 7 days. The rest was calm.',u:'%',t:[['xcode','Xcode','Sunday, 14:00 to 16:00. Took most of the CPU.',88,38,2],['blender','Blender','Thursday, 11:00 to 12:00. Took most of the CPU.',79,131,1],['chrome','Chrome','Tuesday, 21:00 to midnight. Busy while you were away.',71,93,3]],lo:10,hi:42},
{h:'Memory ran short',p:'Two short times in the last 7 days. The rest was calm.',u:'%',t:[['docker','Docker','Monday, 15:00 to 17:00. Used the most memory.',94,63,2],['blender','Blender','Thursday, 11:00 to 13:00. Used most of the memory.',91,131,2]],lo:46,hi:70},
{h:'The chip ran hot',p:'Two hot times in the last 7 days. The rest was calm.',u:'°',t:[['xcode','Xcode','Sunday, 14:00 to 16:00. Took most of the CPU.',93,38,2],['blender','Blender','Thursday, 11:00 to 12:00. Took most of the CPU.',90,131,1]],lo:42,hi:60}];
const bars=$('.bars',st),tops=$('.tops',st),list=$('.times',st),segs=[...st.querySelectorAll('.seg button')];bars.innerHTML='<i></i>'.repeat(168);
const noise=i=>{const s=Math.sin(i*127.1+3.7)*43758.5;return s-Math.floor(s)},up=i=>{const h=i%24,d=Math.floor(i/24);return h>=8+d%2&&h<=(d%3?22:20)};
const week=(n,anim)=>{const w=weeks[n],hot=w.t.flatMap(t=>Array.from({length:t[5]},(_,i)=>t[4]+i));$('.hist h3',st).textContent=w.h;$('.hist .top p',st).textContent=w.p;segs.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
 [...bars.children].forEach((e,i)=>{const t=w.t.find(t=>i>=t[4]&&i<t[4]+t[5]);e.className=t?'hot':'';e.style.transitionDelay=anim?i*3+'ms':'0s';e.style.transform=`scaleY(${t?(t[3]-(i-t[4])*2)/100:up(i)||hot.includes(i)?(w.lo+noise(i+n*200)*(w.hi-w.lo))/100:0})`});
 tops.innerHTML=w.t.map(t=>`<img src="img/small/${t[0]}.webp" alt="" style="left:${(t[4]+t[5]/2)/1.68}%">`).join('');
 list.innerHTML=w.t.map(t=>`<li><img src="img/small/${t[0]}.webp" width="34" height="34" alt=""><span><b>${t[1]}</b>${t[2]}</span><em>${t[3]}${w.u}</em></li>`).join('');
 if(anim)[...tops.children].forEach((e,i)=>{const d=drop(20,900,.32,2);r.move(e,path(40,o=>({transform:`translateY(${d.y(o*d.end)}px)`,opacity:Math.min(1,o*5)})),{duration:d.end*1000,delay:500+w.t[i][4]*3,fill:'backwards'})})};
const play=()=>{r.clear();put(0);mins.textContent=1;const T=4200;r.move(alert,[{visibility:'hidden'},{visibility:'hidden'}],{duration:1e6});const hide=r.live.at(-1);
 const f=path(60,o=>at(ease(o)));aps.forEach((e,i)=>{r.move(e,f.map(q=>({transform:`translateX(${q[i].x}px)`})),{duration:T,delay:500,fill:'forwards'});r.move(e.firstChild,f.map(q=>({transform:`scale(${q[i].z})`})),{duration:T,delay:500,fill:'forwards'})});
 for(let k=1;k<=30;k++)r.after(500+T*k/30,()=>{const q=at(ease(k/30));aps.forEach((e,i)=>e.lastChild.textContent=Math.round(q[i].v)+'%');mins.textContent=1+Math.floor(k*9/30)});
 r.after(T+900,()=>{put(1);hide.cancel();const b=box(alert,st);slide(r,alert,-b.x-b.w-20,0)})};
/* On a phone the week lies below the apps, so it waits until it is seen itself. */
const r=reel(st,()=>{play();if(st.clientWidth>760)return week(0,true);new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();week(0,true)}},{threshold:.4}).observe($('.hist',st))});
segs.forEach((b,i)=>b.onclick=()=>week(i,!still.matches));again.onclick=play;again.hidden=still.matches;put(still.matches?1:0);mins.textContent=still.matches?10:1;
if(still.matches)week(0);else{week(0);[...bars.children].forEach(e=>e.style.transform='scaleY(0)');tops.innerHTML=''}
let wide=st.clientWidth;new ResizeObserver(()=>{if(st.clientWidth===wide)return;wide=st.clientWidth;r.clear();put(1);mins.textContent=10}).observe(st)});

/* Clearing from a conversation. It plays once with a pointer of its own, and the first press makes it the visitor's. */
scene(()=>{const sec=$('#chat'),st=$('#clear'),keys=[...sec.querySelectorAll('.steps button')],picks=[...st.querySelectorAll('.picks button')],move=$('#move'),foot=$('.foot p',st),sure=$('.sure',st),items=[...st.querySelectorAll('.sure li')],yes=$('[data-yes]',st),no=$('[data-no]',st),hand=$('.hand',st),bin=$('.bin',st),me=$('.conv .me',st),safe=$('.safe',st),again=$('.tap',$('.again',sec)),note=foot.textContent,times=[3000,5200,3600];let auto=!still.matches,step=0;
const on=()=>picks.filter(p=>p.ariaChecked==='true'),sum=()=>on().reduce((a,p)=>a+ +p.dataset.gb,0).toFixed(1)+' GB',many=n=>n===1?'1 folder':n+' folders';
const draw=()=>{const n=on().length,gone=step===4;st.classList.toggle('some',n>0);if(n){$('.p1 b',st).textContent=sum();$('.p1 span',st).textContent=gone?'waiting in the Trash':`in ${many(n)} you picked`}
 move.disabled=!n||step>2;move.textContent=step===3?'Waiting for your answer…':n?`Move ${sum()} to the Trash…`:'Move to the Trash…';foot.textContent=step===3?'Answer in HealthBar’s window.':note;
 $('.q',sure).textContent=`Move ${many(n)} to the Trash?`;items.forEach((e,i)=>e.hidden=picks[i].ariaChecked!=='true');st.classList.toggle('busy',step>2)};
const tick=(i,v)=>{picks[i].ariaChecked=String(v);draw()};
const mark=n=>{step=n;sec.classList.toggle('play',auto&&n<4);sec.style.setProperty('--t',(times[n-1]||0)+'ms');keys.forEach((k,i)=>{i===n-1?k.setAttribute('aria-current','step'):k.removeAttribute('aria-current');k.classList.toggle('done',i<n-1)});st.classList.toggle('asked',n===3);st.classList.toggle('gone',n===4);if(n<4)st.classList.remove('held');draw()};
/* The pointer: it goes to a place, presses, and waits there. */
let spot=[0,0];const point=(e,ms,f)=>{const b=box(e,st),to=[b.x+b.w*.55,b.y+b.h*.55],a=spot;spot=to;const t=r.turn;r.move(hand,path(30,o=>{const k=ease(o);return{transform:`translate(${a[0]+(to[0]-a[0])*k}px,${a[1]+(to[1]-a[1])*k-Math.sin(Math.PI*k)*18}px)`,opacity:1}}),{duration:ms,fill:'forwards'}).then(()=>{if(t!==r.turn)return;r.move(hand,[{transform:`translate(${to[0]}px,${to[1]}px) scale(1)`,opacity:1},{transform:`translate(${to[0]}px,${to[1]}px) scale(.84)`,opacity:1,offset:.45},{transform:`translate(${to[0]}px,${to[1]}px) scale(1)`,opacity:1}],{duration:240,fill:'forwards'});r.after(110,f)})};
const press=(b,f)=>{b.classList.add('down');r.after(130,()=>{b.classList.remove('down');f()})};
const go=n=>{r.clear();picks.concat(move,yes).forEach(b=>b.classList.remove('down'));
 if(n===1||(n===2&&auto))picks.forEach(p=>p.ariaChecked='false');if(n>2&&!on().length)picks.forEach((p,i)=>p.ariaChecked=String(i<2));if(n===2&&!auto&&step===4)picks.forEach(p=>p.ariaChecked='false');const was=step;mark(n);if(still.matches){st.classList.toggle('held',n===4);return}
 const w=st.clientWidth,h=st.clientHeight;
 if(n===1){r.move(me,[{transform:'translateY(24px)',opacity:0},{transform:'none',opacity:1}],{duration:380,delay:250,easing:'ease-out',fill:'backwards'});r.move(safe,[{transform:'translateY(50px)',opacity:0},{transform:'none',opacity:1}],{duration:560,delay:1150,easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'});if(auto)r.after(times[0],()=>go(2))}
 if(n===2&&auto){spot=[w*.62,h+40];r.after(200,()=>point(picks[0].firstChild,900,()=>{tick(0,true);r.after(350,()=>point(picks[1].firstChild,520,()=>{tick(1,true);r.after(500,()=>point(move,800,()=>press(move,()=>go(3))))}))}))}
 if(n===3){if(was!==3){const b=box(sure,st),d=drop(b.y+b.h+20,4200,.16,2);r.move(sure,path(50,o=>({transform:`translateY(${d.y(o*d.end)}px)`})),{duration:d.end*1000,fill:'backwards'})}
  if(auto){const a=spot;r.move(hand,[{transform:`translate(${a[0]}px,${a[1]}px)`,opacity:1},{transform:`translate(${a[0]}px,${a[1]}px)`,opacity:1}],{duration:1,fill:'forwards'});r.after(1900,()=>point(yes,900,()=>press(yes,()=>go(4))))}}
 if(n===4){const byWindow=was===3;if(!byWindow)st.classList.add('asked');const t=r.turn,B=box(bin,st),from=items.filter(e=>!e.hidden).map(e=>{const im=$('img',e);return[im,box(im,st)]}),s=box(sure,st);
  from.forEach(([im,a],i)=>{const c=im.cloneNode(),z=B.w*.4,C0=[a.x+a.w/2,a.y+a.h/2],E=[B.x+B.w/2+(i-(from.length-1)/2)*B.w*.1,B.y+B.h*.5],top=B.y-B.h*.34,T=900;c.className='copy fall';c.style.width=c.style.height=z+'px';st.append(c);
   /* Out of the window and over the rim, then straight down behind the front of the Trash. */
   r.move(c,path(60,o=>{const u=Math.min(1,o/.62),k=ease(u),d=Math.max(0,(o-.62)/.38),x=C0[0]+(E[0]-C0[0])*k,y=C0[1]+(top-C0[1])*k-Math.sin(Math.PI*k)*20+(E[1]-top)*d*d,sc=a.w/z+(1-a.w/z)*k;return{transform:`translate(${x-z/2}px,${y-z/2}px) scale(${sc}) rotate(${d*(i%2?14:-14)}deg)`}}),{duration:T,delay:i*190,fill:'both'}).then(()=>{if(t!==r.turn||i<from.length-1)return;st.classList.add('held');r.after(220,()=>st.querySelectorAll('.copy').forEach(e=>e.remove()));r.move(bin,[{transform:'none'},{transform:'translateY(4px)',offset:.35},{transform:'none'}],{duration:200})})});
  st.classList.remove('asked');r.move(sure,[{visibility:'visible',opacity:1,transform:'none'},{visibility:'visible',opacity:0,transform:'scale(.97)'}],{duration:220});
  if(auto){const a=spot;r.move(hand,[{transform:`translate(${a[0]}px,${a[1]}px)`,opacity:1},{transform:`translate(${a[0]+26}px,${a[1]+40}px)`,opacity:0}],{duration:420});auto=false;sec.classList.remove('play')}}};
const r=reel(st,()=>auto&&go(1),sec);
const mine=f=>{if(auto){auto=false;r.clear();sec.classList.remove('play')}f()};
picks.forEach((p,i)=>p.onclick=()=>step<3&&mine(()=>{if(step!==2){const was=on();go(2);was.forEach(q=>q.ariaChecked='true')}tick(i,p.ariaChecked!=='true')}));
move.onclick=()=>mine(()=>{go(3);yes.focus({preventScroll:true})});no.onclick=()=>mine(()=>{go(2);move.focus({preventScroll:true})});yes.onclick=()=>mine(()=>{go(4);again.focus({preventScroll:true})});
keys.forEach((k,i)=>k.onclick=()=>mine(()=>go(i+1)));again.onclick=()=>{auto=!still.matches;go(1)};
mark(still.matches?2:1)});

/* The iPhone hears about the Mac mini. */
scene(()=>{const p=$('#push');if(still.matches)p.classList.add('on');else new IntersectionObserver(([e],o)=>{if(e.isIntersecting){p.classList.add('on');o.disconnect()}},{threshold:.4}).observe(p.parentElement)});

/* Diagnostics finds one setting that is off, and System Settings turns it on. */
scene(()=>{const st=$('#fix'),open=$('[data-a=open]',st),sw=$('[data-a=switch]',st),test=$('[data-a=test]',st),said=$('[data-said]',st),was=said.textContent,again=$('#checks .duo>div>.tap');
const set=(up,on,ok)=>{st.classList.toggle('up',up);st.classList.toggle('ok2',ok);sw.ariaChecked=String(on)};
const reset=()=>{r.clear();set(false,false,false);st.classList.remove('ping');said.textContent=was;st.querySelectorAll('.press').forEach(e=>e.classList.remove('press'))};
const tap=(el,f)=>{el.classList.add('press');r.after(170,()=>{el.classList.remove('press');f()})};
/* macOS gets a moment to show the switch on, then HealthBar is in front again and checks. */
const flip=f=>{set(true,true,false);r.after(750,()=>{set(false,true,false);r.after(420,()=>{set(false,true,true);f&&f()})})};
const play=()=>{reset();r.after(1900,()=>tap(open,()=>{set(true,false,false);r.after(1350,()=>flip())}))};
const r=reel(st,play);
open.onclick=()=>{r.clear();set(true,false,false);sw.focus({preventScroll:true})};
sw.onclick=()=>{if(sw.ariaChecked==='true')return;r.clear();flip(()=>test.focus({preventScroll:true}))};
test.onclick=()=>{r.clear();st.classList.add('ping');said.textContent='Sent. If you did not see it, check whether a Focus is on.';r.after(4200,()=>st.classList.remove('ping'))};
again.onclick=()=>{still.matches?reset():play()}});
}
