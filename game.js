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
 mode='menu';i=idx;go=false;hold=0;keys={};taken=[false,false,false];scene(i);dirty=true;ui.className='menu';if(sceneArt.length)cv.style.visibility='hidden'
 ui.innerHTML='<div class="panorama" style="background-position:'+focusX[i]+'% center;background-image:url(./scenery-'+i+'.webp)" aria-hidden="true"></div><header><div class="brand"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="18" stroke="currentColor" stroke-width="1.6"/><path d="M6 26 16 11l6 9 4-6 9 13H6Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="9" r="2" fill="currentColor"/></svg> PLOMUS</div><nav>'+button('regions','전국 여행')+button('album','여권 '+count()+'/3')+'</nav></header><article><small>KOREA WALKS　·　'+D.en+'</small><h1>'+D.name+' 한 바퀴</h1><p>'+D.tag+'</p></article><footer data-label="코스 선택　 /　 AI로 재구성한 풍경"><div class="rail">'+D.places.map((p,n)=>button('course'+n,'<small>'+(pics[n]?'✓ ':'')+times[n]+'</small>'+p.name,n===i?'selected':'')).join('')+'</div>'+button('play','탐험 시작','gold')+'</footer>'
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
function play(){
 mode='walk';cv.style.visibility='visible';ui.className='walk';taken=[false,false,false];go=true;hold=0;x=0;z=44;miss=false;dirty=true
 ui.innerHTML='<header><div class="progress"><small>'+D.name+' · '+times[i]+'</small><strong>'+D.places[i].name+'</strong><progress value="0" max="30"></progress></div>'+'<div class="modeBar">'+button('switch',panorama?'3D 모형':'풍경')+button('home','홈')+'</div>'+'</header><footer><div id="message">좌우로 움직여 보석을 모으세요</div><div class="ctrl">'+button('left','왼쪽')+button('pause','멈춤')+button('right','오른쪽')+'</div></footer>'
 bind('switch',()=>{panorama=!panorama;$('#switch').textContent=panorama?'3D 모형':'풍경';dirty=true;if(gl)gl.shadowMap.needsUpdate=true})
 bind('pause',pause);bind('home',()=>menu())
 for(const [k,f] of [['left',-1],['right',1]]){
 const b=$('#'+k)
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);hold=f}
 b.onlostpointercapture=()=>{hold=0}
 b.onclick=e=>{if(e.detail===0){x=Math.max(-3,Math.min(3,x+1.05*f));dirty=true}}
 }
}
function pause(){go=!go;$('#pause').textContent=go?'멈춤':'걷기';$('#message').textContent=go?'좌우로 움직여 보석을 모으세요':'걷기 또는 Space를 눌러 계속하세요'}
function cameraMode(){
 mode='camera';go=false;hold=0;keys={};dirty=true;phase=-1.57
 $('footer').innerHTML='<div id="message">흰 선이 노란 칸에 오면 촬영하세요</div><div class="meter"><b></b><i id="needle"></i></div>'+button('snap','사진 찍기','gold')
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
 if(photoReady()){
 const photo=sceneArt[i],scale=Math.max(720/photo.width,480/photo.height)
 q.drawImage(photo,(720-photo.width*scale)*focusX[i]/100,(480-photo.height*scale)/2,photo.width*scale,photo.height*scale)
 }else q.drawImage(cv,(cv.width-w)/2,(cv.height-h)/2,w,h,0,0,720,480);q.fillStyle='#fff9ee';q.fillRect(0,480,720,60)
 q.fillStyle='#143b49';q.font='bold 24px sans-serif';q.fillText(p.name,20,518,420);q.textAlign='right';q.font='bold 16px sans-serif';q.fillText((photoReady()?'AI SCENE   /   ':'PLOMUS   /   ')+D.en,700,518)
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
 if(mode==='walk'){
 let dx=hold+Number(!!(keys.ArrowRight||keys.KeyD))-Number(!!(keys.ArrowLeft||keys.KeyA))
 x=Math.max(-3,Math.min(3,x+dt*5.3*dx));moving=go||!!dx
 if(go)z=Math.max(14,z-dt*3.45)
 $('progress').value=44-z
 coins.forEach((o,n)=>{if(!taken[n]&&Math.hypot(x-o.position.x,z-o.position.z)<1.16){taken[n]=true;$('#message').textContent='보석 '+taken.filter(Boolean).length+' / 3　✦'}})
 if(z<=14)cameraMode()
 }
 if(mode==='camera'){phase+=dt*2;$('#needle').style.left=(50+Math.sin(phase)*49)+'%'}
 if(mode==='menu'&&sceneArt.length)return
 if(dirty||((mode==='walk'&&moving||spin.length&&mode==='menu')&&t-lastDraw>(gl?27:72))){
 render(clock,mode==='menu',mode!=='menu'&&mode!=='walk',x,z,moving);lastDraw=t;dirty=false
 }
}
function loop(t){let dt=Math.max(0,Math.min(.18,(t-prevT)/1000));prevT=t;if(!document.hidden)tick(dt,t);requestAnimationFrame(loop)}
window.onkeydown=e=>{
 if(e.code==='Escape'){if($('#close'))$('#close').click();else menu();return}
 if($('#pop'))return
 keys[e.code]=true
 if(e.code==='Space'){e.preventDefault();if(e.repeat)return;if(mode==='walk')pause();else if(mode==='camera')snap();else if(mode==='menu')play()}
 if(mode==='menu'&&['ArrowLeft','ArrowRight'].includes(e.code))menu((i+(e.code==='ArrowLeft'?2:1))%3)
}
window.onkeyup=e=>delete keys[e.code]
window.onblur=()=>{keys={};hold=0;if(go&&mode==='walk')pause()}
window.addEventListener('resize',()=>dirty=true)
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})
menu(0);requestAnimationFrame(loop)
