const $=s=>document.querySelector(s),ui=$('#ui'),key='walk:'+D.slug+':1'
let i=0,mode='menu',taken=[],x=0,z=44,go=false,keys={},hold=0,phase=0,pics={},saved=true,stars=0,moving=false,dirty=true,prevT=0,lastDraw=0,miss=false
try{
 const old=JSON.parse(localStorage.getItem(key)||'{}')
 for(let n=0;n<3;n++)if(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(old[n]?.pic)&&[1,2,3].includes(old[n].stars))pics[n]=old[n]
}catch{saved=false}
const times=['아침','노을','밤'],count=()=>Object.keys(pics).length,score=k=>'★'.repeat(k)+'☆'.repeat(3-k),bind=(id,f)=>document.getElementById(id).onclick=f
function button(id,label,cl=''){return '<button id="'+id+'" class="'+cl+'">'+label+'</button>'}
function sheet(title,html,back){
 go=false;hold=0;keys={}
 $('#pop')?.remove()
 ui.insertAdjacentHTML('beforeend','<div id="pop"><section><div class="head"><h2>'+title+'</h2>'+(back?button('close','닫기'):'')+'</div>'+html+'</section></div>')
 if(back)bind('close',back);$('#pop button')?.focus({preventScroll:true})
}
function menu(idx=i){
 mode='menu';i=idx;go=false;hold=0;keys={};taken=[false,false,false];dirty=true;ui.className='menu';cv.style.visibility='hidden';if(skyLayer)skyLayer.style.display='none'
 ui.innerHTML='<div class="panorama" style="background-position:'+focusX[i]+'% center;background-image:url(./scenery-'+i+'.webp)" aria-hidden="true"></div><header><div class="brand"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="18" stroke="currentColor" stroke-width="1.6"/><path d="M6 26 16 11l6 9 4-6 9 13H6Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="9" r="2" fill="currentColor"/></svg> PLOMUS</div><nav>'+button('regions','전국 여행')+button('album','여권 '+count()+'/3')+'</nav></header><article><small>KOREA WALKS　·　'+D.en+'</small><h1>'+D.name+' 한 바퀴</h1><p>'+D.tag+'</p></article><footer data-label="실시간 3D 산책　·　표지는 AI 이미지"><div class="rail">'+D.places.map((p,n)=>button('course'+n,'<small>'+(pics[n]?'✓ ':'')+times[n]+'</small>'+p.name,n===i?'selected':'')).join('')+'</div>'+button('play','3D로 걷기','gold')+'</footer>'
 D.places.forEach((p,n)=>{const b=$('#course'+n);b.style.setProperty?.('--photo','url(./scenery-'+n+'.webp)');b.setAttribute?.('aria-pressed',String(i===n));bind('course'+n,()=>menu(n))});bind('play',play);bind('album',album);bind('regions',directory)
}
function directory(){
 sheet('전국 여행','<p>지역마다 다른 코스가 열려요. 여권은 각 사이트의 이 브라우저에 저장됩니다.</p><div class="links">'+destinations.map(o=>o.slug===D.slug?'<b>'+o.name+'</b>':'<a href="'+o.url+'">'+o.name+'</a>').join('')+'</div><p>명소와 이동 경로를 게임용으로 재구성했습니다.</p><details><summary>관광 자료</summary>'+D.sources.map((url,n)=>'<a href="'+encodeURI(url)+'" target="_blank" rel="noopener noreferrer">자료 '+(n+1)+'</a> ').join('')+'</details>',()=>menu())
}
function download(n){const a=document.createElement('a');a.href=pics[n].pic;a.download=D.slug+'-'+(n+1)+'.jpg';a.click()}
function album(){
 sheet(D.name+' 여행 여권','<p>'+(count()===3?'세 코스 완주!　★ '+Object.values(pics).reduce((a,t)=>a+t.stars,0)+' / 9':'세 곳에서 사진을 찍고 퀴즈를 풀어 보세요.')+'</p>'+D.places.map((p,n)=>'<div class="entry">'+(pics[n]?'<img src="'+pics[n].pic+'" alt="'+p.name+'">':'<i>'+(n+1)+'</i>')+'<div><b>'+p.name+'</b><small>'+(pics[n]?p.item+' '+score(pics[n].stars):times[n]+' 산책')+'</small></div>'+button('a'+n,pics[n]?'저장':'시작')+'</div>').join('')+button('explore','다른 지역 여행','gold')+'<p>'+(saved?'이 브라우저에 최고 기록을 보관합니다.':'저장 공간을 확인하세요. 사진은 지금 내려받을 수 있어요.')+'</p>',()=>menu())
 D.places.forEach((p,n)=>bind('a'+n,()=>{if(pics[n])download(n);else{menu(n);play()}}));bind('explore',directory)
}
let joystick=[0,0],pan=null,guide=false,stepCount=0
const activeButton=(id,v)=>{const b=$('#'+id);if(b)b.setAttribute?.('aria-pressed',String(v))}
function viewpoint(){
 firstView=!firstView;viewPitch=viewYaw=0;dirty=true
 $('#switch').textContent=firstView?'3인칭':'1인칭'
 activeButton('switch',firstView)
}
function release(){joystick=[0,0];keys={};pan=null;hold=0;if($('#stickDot'))$('#stickDot').style.transform='none'}
function play(){
 mode='walk';scene(i);cv.style.visibility='visible';ui.className='walk';taken=[false,false,false];release()
 go=false;x=0;z=56;miss=false;dirty=true;stepCount=0
 ui.innerHTML='<header><div class="progress"><small>'+D.name+' · '+times[i]+'</small><strong>'+site.name+'</strong><progress value="0" max="43"></progress><div id="metres"></div></div><div class="modeBar">'+button('switch',firstView?'3인칭':'1인칭')+button('home','홈')+'</div></header><aside id="cue" role="status">왼쪽 원으로 이동 · 화면을 끌어 둘러보기</aside><footer><div id="stick" role="group" aria-label="방향 조작"><div id="stickDot"></div></div><div class="actions">'+button('orient','정면')+button('pause','자동 걷기')+'</div></footer>'
 bind('switch',viewpoint);bind('home',()=>menu());bind('pause',pause)
 bind('orient',()=>{viewPitch=viewYaw=0;dirty=true})
 const pad=$('#stick')
 function updatePad(e){
  let r=pad.getBoundingClientRect(),u=e.clientX-r.left-r.width*.5,v=e.clientY-r.top-r.height*.5
  let len=Math.hypot(u,v),f=Math.max(1,len/(r.width*.33))
  if(len>6){joystick=[u/(r.width*.33*f),v/(r.height*.33*f)];if(go&&Math.abs(joystick[1])>.24)pause()}
  else joystick=[0,0]
  $('#stickDot').style.transform='translate('+u/f+'px,'+v/f+'px)';dirty=true
 }
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);updatePad(e)}
 pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))updatePad(e)}
 pad.onlostpointercapture=()=>{joystick=[0,0];$('#stickDot').style.transform='none';dirty=true}
}
function pause(){
 go=!go;$('#pause').textContent=go?'멈춤':'자동 걷기';activeButton('pause',go);dirty=true
 if(go){viewYaw=viewPitch=0}
}
ui.onpointerdown=e=>{
 if(!['walk','camera'].includes(mode)||e.target.closest('button,#stick,#pop'))return
 pan=[e.pointerId,e.clientX,e.clientY,viewYaw,viewPitch];ui.setPointerCapture(e.pointerId)
}
ui.onpointermove=e=>{
 if(!pan||pan[0]!==e.pointerId)return
 viewYaw=pan[3]+(e.clientX-pan[1])*.006
 viewPitch=clamp3(pan[4]+(e.clientY-pan[2])*.004,-.55,.64)
 if(mode==='camera')viewYaw=clamp3(viewYaw,-.6,.6)
 dirty=true
}
ui.onlostpointercapture=e=>{if(pan?.[0]===e.pointerId)pan=null}
function stepWalk(dt){
 const lr=joystick[0]+Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 const fb=joystick[1]+Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp))
 if(go&&Math.abs(fb)>.25)pause()
 if(keys.KeyQ||keys.KeyE){viewYaw+=dt*(keys.KeyQ?1.6:-1.6);dirty=true}
 let vx=lr,vz=go?-1:fb
 if(!go){
  const c=Math.cos(viewYaw),s=Math.sin(viewYaw)
  vx=lr*c+fb*s;vz=fb*c-lr*s
 }
 const speed=keys.ShiftLeft?3.6:go?2.21:1.78
 const f=dt*speed/Math.max(1,Math.hypot(vx,vz)),prevZ=z,prevX=curve(z)+x
 x=clamp3(x+vx*f,-2.94,2.94);z=clamp3(z+vz*f,13,59)
 let dx=curve(z)+x-prevX,dz=z-prevZ,d=Math.hypot(dx,dz)
 moving=d>.00001
 if(moving){
  travel+=d;walkPhase+=d*2*pi/1.54
  const angle=Math.atan2(-dx,-dz)
  headingNow+=Math.atan2(Math.sin(angle-headingNow),Math.cos(angle-headingNow))*Math.min(1,dt*14)
 }
 const old=stepRate
 stepRate=clamp3(stepRate+(moving?1:-1)*dt*8,0,1)
 if(old!==stepRate)dirty=true
 if(!moving&&!dirty)return
 $('progress').value=56-z
 coins.forEach((o,n)=>{if(!taken[n]&&Math.hypot(x-o.userData.lane,z-o.position.z)<1.23)taken[n]=true})
 const count=taken.filter(Boolean).length
 $('#metres').textContent=Math.ceil(z-13)+' m　·　보석 '+count+'/3'
 $('#cue').style.display=travel>2?'none':'block'
 if(z<=13)cameraMode()
}
function cameraMode(){
 mode='camera';release();viewYaw=viewPitch=0;go=false;hold=0;keys={};dirty=true;phase=-1.57
 $('footer').innerHTML='<div id="message">화면을 끌어 구도 조정 · 노란 칸에서 촬영</div><div class="meter"><b></b><i id="needle"></i></div>'+button('snap','사진 찍기','gold')
 bind('snap',snap)
}
function snap(){
 if(Math.abs(Math.sin(phase))>.38){$('#message').textContent='한 번 더! 노란 칸에서 눌러 보세요';return}
 mode='quiz';stars=1+Number(taken.some(Boolean))+Number(taken.every(Boolean))
 const p=D.places[i]
 render(clock,false,true,0,14,false)
 const c=document.createElement('canvas'),q=c.getContext('2d')
 c.width=720;c.height=540
 const w=Math.min(cv.width,cv.height*1.5),h=w/1.5
 const bg=q.createLinearGradient(0,0,0,480)
 grad.forEach((k,n)=>bg.addColorStop(n/2,k));q.fillStyle=bg;q.fillRect(0,0,720,540)
 if(skyLayer?._sky)q.drawImage(skyLayer._sky,0,0,720,480)
 q.drawImage(cv,(cv.width-w)/2,(cv.height-h)/2,w,h,0,0,720,480);q.fillStyle='#fff9ee';q.fillRect(0,480,720,60)
 q.fillStyle='#143b49';q.font='bold 24px sans-serif';q.fillText(p.name,20,518,420);q.textAlign='right';q.font='bold 16px sans-serif';q.fillText('PLOMUS 3D  /  '+D.en,700,518)
 const pic=c.toDataURL('image/jpeg',.85)
 sheet('여행 퀴즈','<p>'+p.fact+'</p><h3>'+p.question+'</h3>'+p.answers.map((s,n)=>button('q'+n,s,'answer')).join('')+'<p id="feedback" role="status"></p>',()=>menu())
 p.answers.forEach((a,n)=>bind('q'+n,()=>{
 if(n!==p.correct){$('#feedback').textContent='단서를 읽고 다시 골라 보세요.';return}
 if(!pics[i]||stars>=pics[i].stars)pics[i]={stars,pic}
 try{localStorage.setItem(key,JSON.stringify(pics));saved=true}catch{saved=false}
 mode='result'
 sheet(count()===3?'세 코스 완주!':'여권 도장 획득','<img class="photo" src="'+pic+'" alt="'+p.name+'"><h3>'+score(stars)+'　'+p.item+'</h3><p>보석 '+taken.filter(Boolean).length+'/3 · '+(saved?'여권에 최고 기록 저장':'현재 창에만 보관 중')+'</p>'+button('next',count()===3?'여행 여권 보기':'다음 여행지','gold')+button('savePic','방금 찍은 사진 저장','answer'),()=>menu())
 bind('savePic',()=>{const a=document.createElement('a');a.download=D.slug+'-'+(i+1)+'.jpg';a.href=pic;a.click()})
 bind('next',()=>{if(count()===3){menu();album()}else{let k=(i+1)%3;while(pics[k])k=(k+1)%3;menu(k)}})
 }))
}
function tick(dt,t){
 clock+=dt;moving=false
 if(mode==='walk')stepWalk(dt)
  if(mode==='camera'){phase+=dt*2;$('#needle').style.left=(50+Math.sin(phase)*49)+'%'}
 if(mode==='menu')return
 if(dirty||((mode==='walk'&&moving||spin.length&&mode==='camera')&&t-lastDraw>(gl?15:46))){
 render(clock,mode==='menu',mode!=='menu'&&mode!=='walk',x,z,moving);lastDraw=t;dirty=false
 }
}
function loop(t){let dt=Math.max(0,Math.min(.18,(t-prevT)/1000));prevT=t;if(!document.hidden)tick(dt,t);requestAnimationFrame(loop)}
window.onkeydown=e=>{
 if(e.code==='Escape'){if($('#close'))$('#close').click();else menu();return}
 if($('#pop'))return
 if(mode==='walk'&&e.code==='KeyV'&&!e.repeat)viewpoint()
 if(mode==='walk'&&e.code==='KeyR'){viewYaw=viewPitch=0;dirty=true}
 if(e.code.startsWith('Arrow'))e.preventDefault()
 keys[e.code]=true
 if(e.code==='Space'&&e.target?.tagName!=='BUTTON'){e.preventDefault();if(e.repeat)return;if(mode==='walk')pause();else if(mode==='camera')snap();else if(mode==='menu')play()}
 if(mode==='menu'&&['ArrowLeft','ArrowRight'].includes(e.code))menu((i+(e.code==='ArrowLeft'?2:1))%3)
}
window.onkeyup=e=>delete keys[e.code]
window.onblur=()=>{release();if(go&&mode==='walk')pause()}
window.addEventListener('resize',()=>dirty=true)
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})
menu(0);requestAnimationFrame(loop)
