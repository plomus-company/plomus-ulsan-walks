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
const glyphs={
 regions:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16 M15 5v16',
 album:'M6 3h13v18H6a2 2 0 010-4h13 M4 19V5a2 2 0 012-2 M9 10h6 M12 7a3 3 0 110 6 3 3 0 010-6',
 home:'M3 11l9-8 9 8v10h-7v-7h-4v7H3z',
 orient:'M12 3a9 9 0 110 18 9 9 0 010-18 M16 8l-2.5 5.5L8 16l2.5-5.5z',
 lens:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 11-8 0 4 4 0 018 0',
 closeLens:'M6 6l12 12M6 18L18 6',
 play:'M4 12h16m-6-6 6 6-6 6',
 pin:'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0114 0 M14.4 10a2.4 2.4 0 11-4.8 0 2.4 2.4 0 014.8 0',
 sun:'M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M19 5l-1.5 1.5M5 19l1.5-1.5M19 19l-1.5-1.5',
 dusk:'M3 16h18M6 19h12M7 13a5 5 0 0110 0M12 2v3M4 6l2 2M20 6l-2 2',
 moon:'M20.5 14.5A9 9 0 119.5 3.4a8.5 8.5 0 0011 11.1zM16 4v5M13.5 6.5h5'
}
function symbol4(id){return '<svg aria-hidden="true" class="sym" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none"><path d="'+glyphs[id]+'"/></svg>'}
let lensZoom=1,lensOpen=false,beforeEye=false
function toggleLens(){
 if(mode!=='walk')return
 if(go)pause()
 release();moving=false;stepRate=0
 lensOpen=!lensOpen
 if(lensOpen){beforeEye=firstView;firstView=true}
 else firstView=beforeEye
 ui.className=lensOpen?'walk scenic':'walk';coins.forEach((o,n)=>o.visible=!lensOpen&&!taken[n])
 lensZoom=1;$('#glass').textContent='1×';dirty=true
}
function postcard(){
 if(!lensOpen||mode!=='walk')return
 render(clock,false,false,x,z,false)
 const c=document.createElement('canvas'),q=c.getContext('2d'),w=c.width=cv.width,h=c.height=cv.height
 const b=q.createLinearGradient(0,0,0,h)
 grad.forEach((k,i)=>b.addColorStop(i*.33,k));q.fillStyle=b;q.fillRect(0,0,w,h)
 if(skyLayer?._sky){
  const img=skyLayer._sky,H=h*1.18,W=H*img.width/img.height,angle=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ')
  const u=(w-W)*(.5+angle.y*.22),v=(h-H)*(.5-angle.x*1.6)
  for(let x=u%W-W;x<w;x+=W)for(let y=v%H-H;y<h;y+=H)q.drawImage(img,x,y,W,H)
 }
 q.drawImage(cv,0,0)
 const a=document.createElement('a');a.download=D.name+'-'+site.name+'-'+Date.now()+'.jpg';a.href=c.toDataURL('image/jpeg',.94)
 const src=a.href
 sheet('풍경 사진','<img class="preview4" src="'+src+'" alt="'+site.name+' 풍경"><p>휴대폰에서는 사진을 길게 눌러 저장할 수 있어요.</p><a class="download4" href="'+src+'" download="'+a.download+'">JPEG 내려받기</a>'+button('again4','다시 촬영','answer'),()=>$('#pop')?.remove())
 bind('again4',()=>$('#pop')?.remove())
 $('#shutter4').animate?.([{opacity:.16},{opacity:1}],{duration:300})
}

function menu(idx=i){
 lensOpen=false;lensZoom=1
 mode='menu';i=idx;go=false;hold=0;keys={};taken=[false,false,false];dirty=true;ui.className='menu';cv.style.visibility='hidden';if(skyLayer)skyLayer.style.display='none'
 ui.innerHTML='<div class="panorama" style="background-position:'+(photos6[i]?50:focusX[i])+'% center;background-image:url(./'+cover6(i)+')" aria-hidden="true"></div><header><div class="brand"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="18" stroke="currentColor" stroke-width="1.6"/><path d="M6 26 16 11l6 9 4-6 9 13H6Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="9" r="2" fill="currentColor"/></svg> PLOMUS</div><nav>'+button('regions',symbol4('regions')+'전국 여행')+button('album',symbol4('album')+'여권 '+count()+'/3')+'</nav></header><article><small>KOREA WALKS　·　'+D.en+'</small><h1>'+D.name+' 한 바퀴</h1><p>'+D.tag+'</p><div class="caption4">'+symbol4('pin')+D.places[i].name+'<i></i>'+D.places[i].en+'</div></article><footer ><button id="field6">'+(photos6[i]?"현장 사진 · 지형":"AI 표지 · 지형")+'</button><button id="quality5"></button><div class="rail">'+D.places.map((p,n)=>button('course'+n,'<small>'+symbol4(['sun','dusk','moon'][n])+(pics[n]?'✓ ':'')+times[n]+'</small>'+p.name,n===i?'selected':'')).join('')+'</div>'+button('play','3D로 걷기'+symbol4('play'),'gold')+'</footer>'
 D.places.forEach((p,n)=>{const b=$('#course'+n);b.style.setProperty?.('--photo','url(./'+cover6(n)+')');b.setAttribute?.('aria-pressed',String(i===n));bind('course'+n,()=>menu(n))});bind('play',play);bind('album',album);bind('regions',directory);bind('field6',()=>fieldPanel6(i));qualityControl($('#quality5'))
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
 lensOpen=false;lensZoom=1
 mode='walk';scene(i);cv.style.visibility='visible';ui.className='walk';taken=[false,false,false];release()
 go=false;x=0;z=56;miss=false;dirty=true;stepCount=0
 ui.innerHTML='<header><div class="progress"><small>'+D.name+' · '+times[i]+'</small><strong>'+site.name+'</strong><progress value="0" max="43"></progress><div id="metres"></div></div><div class="modeBar">'+button('switch',firstView?'3인칭':'1인칭')+'<button id="lens" aria-label="풍경 촬영" title="풍경 촬영">'+symbol4('lens')+'</button><button id="home" aria-label="홈" title="홈">'+symbol4('home')+'</button>'+'</div></header><button class="peek6" id="peek6">현장 자료</button><aside id="cue" role="status">왼쪽 원으로 이동 · 화면을 끌어 둘러보기</aside><footer><div id="stick" role="group" aria-label="방향 조작"><div id="stickDot"></div></div><div class="actions">'+button('orient',symbol4('orient')+'정면')+button('pause','자동 걷기')+'</div></footer><div class="lens4"><button id="closeLens" aria-label="촬영 끝내기">'+symbol4('closeLens')+'</button><span>'+site.name+'</span><div>'+button('glass','1×')+'<button id="shutter4" aria-label="풍경 사진 저장"></button><b>사진 저장</b></div></div>'
 bind('peek6',()=>{if(go)pause();release();fieldPanel6(i,true)});bind('lens',toggleLens);bind('closeLens',toggleLens);bind('shutter4',postcard)
 bind('glass',()=>{lensZoom=lensZoom===1?1.5:lensZoom===1.5?2:1;$('#glass').textContent=lensZoom+'×';dirty=true})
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
 if(lensOpen){if(keys.KeyQ||keys.KeyE){viewYaw+=dt*(keys.KeyQ?1.6:-1.6);dirty=true}return}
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
 const progress=$('progress'),fraction=Math.round((56-z)*10)/10
 if(progress.value!==fraction)progress.value=fraction
 coins.forEach((o,n)=>{if(!taken[n]&&Math.hypot(x-o.userData.lane,z-o.position.z)<1.23)taken[n]=true})
 const count=taken.filter(Boolean).length
 const metres=$('#metres'),distance=Math.ceil(z-13),key7=distance*4+count
 if(metres.last7!==key7){metres.last7=key7;metres.innerHTML='<span>'+Math.ceil(z-13)+' m</span><span class="gems">보석 '+count+'/3</span>'}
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
function tick(dt,t){if(inspecting6||running6)return;
 clock+=dt;moving=false
 if(mode==='walk')stepWalk(dt)
  if(mode==='camera'){phase+=dt*2;$('#needle').style.left=(50+Math.sin(phase)*49)+'%'}
 if(mode==='menu')return
 if(dirty||((mode==='walk'&&moving||spin.length&&mode==='camera')&&t-lastDraw>(gl?15:budget.tier===0?40:32))){
 render(clock,mode==='menu',mode!=='menu'&&mode!=='walk',x,z,moving);lastDraw=t;dirty=false
 }
}
function loop(t){let dt=Math.max(0,Math.min(.18,(t-prevT)/1000));prevT=t;if(!document.hidden)tick(dt,t);requestAnimationFrame(loop)}
window.onkeydown=e=>{if(inspecting6||running6)return;
 if(lensOpen&&$('#pop')){if(e.code==='Escape')$('#pop').remove();return}
 if(lensOpen){if(e.code==='Escape')toggleLens();else if(e.code==='Space'&&e.target?.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)postcard()}else keys[e.code]=true;return}
 if(e.code==='Escape'){if($('#close'))$('#close').click();else menu();return}
 if($('#pop'))return
 if(mode==='walk'&&e.code==='KeyP'&&!e.repeat)toggleLens()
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
readSurfaces();menu(0);requestAnimationFrame(loop)
