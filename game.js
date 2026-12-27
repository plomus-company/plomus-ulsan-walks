const regionText8={"seoul":["서울","Seoul","ソウル","首尔"],"busan":["부산","Busan","釜山","釜山"],"incheon":["인천","Incheon","仁川","仁川"],"daegu":["대구","Daegu","大邱","大邱"],"gwangju":["광주","Gwangju","光州","光州"],"daejeon":["대전","Daejeon","大田","大田"],"ulsan":["울산","Ulsan","蔚山","蔚山"],"sejong":["세종","Sejong","世宗","世宗"],"gyeonggi":["경기","Gyeonggi","京畿","京畿"],"gangwon":["강원","Gangwon","江原","江原"],"chungbuk":["충북","Chungbuk","忠北","忠北"],"chungnam":["충남","Chungnam","忠南","忠南"],"jeonbuk":["전북","Jeonbuk","全北","全北"],"jeonnam":["전남","Jeonnam","全南","全南"],"gyeongbuk":["경북","Gyeongbuk","慶北","庆北"],"gyeongnam":["경남","Gyeongnam","慶南","庆南"],"jeju":["제주","Jeju","済州","济州"]},routeText8={"tag":["등대에 뜬 해와 대숲에 내린 별","Sunrise at the cape, stars in the bamboo","岬の朝日と竹林の星","海岬朝阳与竹林星光"],"walks":[[["간절곶","Ganjeolgot Cape","艮絶串","艮绝岬"],["해맞이 엽서","Sunrise postcard","日の出の絵葉書","日出明信片"],["간절곶 등대 근처에는 엽서에 소망을 적어 부칠 수 있는 커다란 소망우체통이 있어요.","A giant wish box collects postcards near the lighthouse.","灯台の近くに願いを届ける大きなポストがあります。","灯塔旁有一个巨大的心愿邮筒。"],["간절곶에서 소망을 담은 엽서를 어디에 넣을까요?","Where do you post your wish?","願いの葉書を入れるのは？","把愿望寄到哪里？"],["소망우체통","Wish box","願いのポスト","心愿邮筒"],["등대 창문","Lighthouse window","灯台の窓","灯塔窗户"],["조개 바구니","Shell basket","貝のかご","贝壳篮"]],[["대왕암공원","Daewangam Park","大王岩公園","大王岩公园"],["파도 자석","Wave magnet","波の磁石","波浪磁贴"],["대왕암공원의 울퉁불퉁한 바위 해안 옆으로 일산해수욕장의 부드러운 모래밭이 이어져요.","Ilsan Beach borders the rugged coast.","岩場の隣は日山海水浴場です。","崎岖的海岸旁是日山海水浴场。"],["대왕암공원과 이웃한 모래 해변은 어디일까요?","Which beach is next door?","隣の海岸は？","邻近哪片海滩？"],["진하해수욕장","Jinha","鎮下","镇下"],["일산해수욕장","Ilsan","日山","日山"],["해운대해수욕장","Haeundae","海雲台","海云台"]],[["태화강 십리대숲","Simni Bamboo Grove","十里竹林","十里竹林"],["댓잎 책갈피","Bamboo bookmark","笹のしおり","竹叶书签"],["태화강 십리대숲의 은하수길에서는 대나무 줄기 사이로 작은 불빛들이 별처럼 반짝여요.","Tiny lights shine on the Milky Way Trail.","天の川の道で小さな光が輝きます。","银河路上点点灯光闪烁。"],["십리대숲에서 별빛을 닮은 조명을 만나는 길은 무엇일까요?","Which trail has starlike lights?","星のように輝く道は？","哪条小道灯如繁星？"],["해맞이길","Sunrise","日の出の道","日出路"],["솔바람길","Pine Breeze","松風の道","松风路"],["은하수길","Milky Way","天の川の道","银河路"]]]}
const langChoice8=['ko','en','ja','zh-Hans'],localeKey8='plomus:walks:locale'
let li=0
function selectLocale8(k,save){
 if(!langChoice8.includes(k))k='ko'
 li=langChoice8.indexOf(k)
 if(save)updateLanguage30(k)
 if(save)try{localStorage.setItem(localeKey8,k)}catch{}
 if(document.documentElement)document.documentElement.lang=k
 D.name=regionText8[D.slug][li]
 D.tag=routeText8.tag[li]
 D.places.forEach((p,n)=>{
  const [name,item,fact,question,...answers]=routeText8.walks[n].map(row=>row[li])
  Object.assign(p,{name,item,fact,question,answers})
 })
 document.title=D.name+L6(' 한 바퀴',' Walks','散歩','漫游')+' · PLOMUS'
 if(typeof destinations!=='undefined')destinations.forEach(d=>d.name=regionText8[d.slug][li])
 if(save){menu(i);$('#lang8')?.focus?.({preventScroll:true})}
}
function languageMenu8(){
 return '<label class="local8"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="10" cy="10" r="8.5"/><ellipse cx="10" cy="10" rx="3.8" ry="8.5"/><path d="M1.5 10h17"/></svg><select id="lang8" aria-label="언어 · Language · 言語 · 语言">'+langChoice8.map((code,n)=>'<option lang="'+code+'" value="'+code+'" '+(li===n?'selected':'')+'>'+['한국어','English','日本語','简体中文'][n]+'</option>').join('')+'</select></label>'
}
let preferred8
try{preferred8=localStorage.getItem(localeKey8)}catch{}
const browser8=(navigator.language||'ko').split('-')[0]
selectLocale8(entry30.lang||(langChoice8.includes(preferred8)?preferred8:browser8==='zh'?'zh-Hans':langChoice8.includes(browser8)?browser8:'en'),false)
const $=s=>document.querySelector(s),ui=$('#ui'),key='walk:'+D.slug+':1'
let i=0,mode='menu',taken=[],x=0,z=44,go=false,keys={},hold=0,phase=0,pics={},saved=true,stars=0,moving=false,dirty=true,prevT=0,lastDraw=0,miss=false
try{
 const old=JSON.parse(localStorage.getItem(key)||'{}')
 for(let n=0;n<3;n++)if(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(old[n]?.pic)&&[1,2,3].includes(old[n].stars))pics[n]=old[n]
}catch{saved=false}
const times=()=>[L6("아침","Dawn","朝","晨"),L6("노을","Dusk","夕暮れ","黄昏"),L6("밤","Night","夜","夜")],count=()=>Object.keys(pics).length,score=k=>'★'.repeat(k)+'☆'.repeat(3-k),bind=(id,f)=>document.getElementById(id).onclick=f
function button(id,label,cl=''){return '<button id="'+id+'" class="'+cl+'">'+label+'</button>'}
// KW-W6. Cross-tab album commits, preserving the existing key and score format.
// DOM status nodes belong to one shot. Never update the next result from an old request.
let pendingAlbumW6=0
function saveAlbumW6(active=-1,repair=false){
 const local=pics
 const commit=()=>{
  try{
   const raw=localStorage.getItem(key)
   if(repair&&!raw)return false
   const row=JSON.parse(raw||'{}')
   let changed=false
   for(let n=0;n<3;n++){
    const p=row?.[n],prior=local[n]
    const ok=p&&[1,2,3].includes(p.stars)&&(typeof p.pic==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.pic))
    if(ok&&(!prior||p.stars>prior.stars||(n!==active&&p.stars===prior.stars))){
     local[n]={stars:p.stars,pic:p.pic}
    }else if(prior&&(!ok||p.stars!==prior.stars||prior.pic!==p.pic))changed=true
   }
   if(changed)localStorage.setItem(key,JSON.stringify(local))
   if(local===pics)saved=true
   return true
  }catch{
   if(local===pics)saved=false
   return false
  }
 }
 try{
  const locks=typeof navigator!=='undefined'&&navigator.locks
  if(locks&&typeof locks.request==='function'){
   const queued=locks.request('plomus-album:'+key,commit)
   pendingAlbumW6++
   return queued.catch(commit).finally(()=>{pendingAlbumW6--})
  }
 }catch{}
 commit()
 return null
}
function albumStatusW6(task){
 if(!task)return
 const node=$('#albumWriteW6')
 task.then(ok=>{
  if(node?.isConnected)node.textContent=ok?
   L6('여권에 최고 기록 저장','Best score saved','最高記録を保存','已保存最高记录'):
   L6('현재 창에만 보관 중','Saved for this tab only','このタブでのみ保存','仅限当前标签页')
 })
}
// The storage-event path also repairs writes by older tabs without Web Locks.
// Equal scores follow the stored photo, so repairs do not bounce between tabs.
if(typeof window!=='undefined')window.addEventListener?.('storage',e=>{
 if(e?.key===key&&e.newValue&&!pendingAlbumW6)saveAlbumW6(-1,true)
})
function sheet(title,html,back){
 go=false;hold=0;keys={}
 $('#pop')?.remove()
 ui.insertAdjacentHTML('beforeend','<div id="pop"><section><div class="head"><h2>'+title+'</h2>'+(back?button('close',L6("닫기","Close","閉じる","关闭")):'')+'</div>'+html+'</section></div>')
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
let lensZoom=1,lensOpen=false
function toggleLens(){
 if(mode!=='walk')return
 if(go)pause()
 release();moving=false;stepRate=0
 lensOpen=!lensOpen
 ui.className=lensOpen?'walk scenic':'walk';coins.forEach((o,n)=>o.visible=!lensOpen&&!taken[n])
 lensZoom=1;$('#glass').textContent='1×';dirty=true
}
function postcard(){
 if(!lensOpen||mode!=='walk')return
 render(clock,false,false,x,z,false)
 const c=document.createElement('canvas'),q=c.getContext('2d'),w=c.width=cv.width,h=c.height=cv.height
 const b=q.createLinearGradient(0,0,0,h)
 q.filter=skyLayer?.style.filter||"none"
 grad.forEach((k,i)=>b.addColorStop(i*.33,k));q.fillStyle=b;q.fillRect(0,0,w,h)
 if(skyLayer?._sky){
  const img=skyLayer._sky,H=h*1.18,W=H*img.width/img.height,angle=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ')
  const u=(w-W)*(.5+angle.y*.22),v=(h-H)*(.5-angle.x*1.6)
  for(let x=u%W-W;x<w;x+=W)for(let y=v%H-H;y<h;y+=H)q.drawImage(img,x,y,W,H)
 }
 q.filter=cv.style.filter||"none";q.drawImage(cv,0,0)
 const a=document.createElement('a');a.download=D.name+'-'+site.name+'-'+Date.now()+'.jpg';a.href=c.toDataURL('image/jpeg',.94)
 const src=a.href
 sheet(L6("풍경 사진","Scenic photo","風景写真","风景照"),collect24(i,x,z)+'<img class="preview4" src="'+src+'" alt="'+site.name+L6(" 풍경\"><p>휴대폰에서는 사진을 길게 눌러 저장할 수 있어요.</p><a class=\"download4\" href=\""," view\"><p>On mobile, press and hold the photo to save it.</p><a class=\"download4\" href=\"","の風景\"><p>スマホでは写真を長押しして保存できます。</p><a class=\"download4\" href=\"","风景\"><p>手机上长按照片即可保存。</p><a class=\"download4\" href=\"")+src+'" download="'+a.download+L6("\">JPEG 내려받기</a>","\">Download JPEG</a>","\">JPEGを保存</a>","\">下载 JPEG</a>")+button('again4',L6("다시 촬영","Retake","撮り直す","重拍"),'answer'),()=>$('#pop')?.remove())
 bind('again4',()=>$('#pop')?.remove())
 $('#shutter4').animate?.([{opacity:.16},{opacity:1}],{duration:300})
}

function menu(idx=i){
 lensOpen=false;lensZoom=1
 mode='menu';i=idx;go=false;hold=0;keys={};taken=[false,false,false];dirty=true;ui.className='menu';cv.style.visibility='hidden';if(skyLayer)skyLayer.style.display='none'
 ui.innerHTML='<div class="panorama" style="background-position:'+(photos6[i]?50:focusX[i])+'% center;background-image:url(./'+cover6(i)+')" aria-hidden="true"></div><header><div class="brand"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="18" stroke="currentColor" stroke-width="1.6"/><path d="M6 26 16 11l6 9 4-6 9 13H6Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="9" r="2" fill="currentColor"/></svg> PLOMUS</div><nav>'+languageMenu8()+''+button('regions',symbol4('regions')+L6("전국 여행","Korea","全国","全国"))+button('album',symbol4('album')+L6("여권 ","Pass ","旅券 ","护照 ")+count()+'/3')+'</nav></header><article><small>KOREA WALKS　·　'+D.en+'</small><h1>'+D.name+L6(" 한 바퀴</h1><p>"," Walks</h1><p>","散歩</h1><p>","漫游</h1><p>")+D.tag+'</p><div class="caption4">'+symbol4('pin')+D.places[i].name+'<i></i><span class="sub8">'+D.places[i].en+'</span></div></article><footer ><button id="field6">'+(photos6[i]?L6("현장 사진 · 지형","Photo & terrain","写真と地形","实景与地形"):L6("AI 표지 · 지형","Art & terrain","表紙と地形","封面与地形"))+'</button><button id="quality5"></button><div class="rail">'+D.places.map((p,n)=>button('course'+n,'<small>'+symbol4(['sun','dusk','moon'][n])+(pics[n]?'✓ ':'')+times()[n]+'</small>'+p.name,n===i?'selected':'')).join('')+'</div>'+button('play',L6("1인칭으로 걷기","First-person walk","一人称で歩く","第一人称漫步")+symbol4('play'),'gold')+'</footer>'
 D.places.forEach((p,n)=>{const b=$('#course'+n);b.style.setProperty?.('--photo','url(./'+cover6(n)+')');b.setAttribute?.('aria-pressed',String(i===n));bind('course'+n,()=>menu(n))});bind('play',play);bind('album',album);bind('regions',directory);bind('field6',()=>fieldPanel6(i));qualityControl($('#quality5'),li);$('#lang8').onchange=e=>selectLocale8(e.target.value,true)
}
function directory(){
 sheet(L6("전국 여행","Korea","全国","全国"),seals8.link()+L6("<p>지역마다 다른 코스가 열려요. 여권은 각 사이트의 이 브라우저에 저장됩니다.</p><div class=\"links\">","<p>Explore local trails. Each site keeps its own passport in this browser.</p><div class=\"links\">","<p>地域ごとのコースを巡ろう。旅券はこのブラウザの各サイトに保存されます。</p><div class=\"links\">","<p>探索各地路线。各站点的护照保存在此浏览器中。</p><div class=\"links\">")+destinations.map(o=>o.slug===D.slug?'<b>'+o.name+'</b>':'<a href="'+onward30(o.url)+'">'+o.name+'</a>').join('')+L6("</div><p>명소와 이동 경로를 게임용으로 재구성했습니다.</p><details><summary>관광 자료</summary>","</div><p>Landmarks and paths are adapted for play.</p><details><summary>Travel sources</summary>","</div><p>名所や道順はゲーム用に再構成しています。</p><details><summary>観光資料</summary>","</div><p>景点与路线已为游戏重新设计。</p><details><summary>旅游资料</summary>")+D.sources.map((url,n)=>'<a href="'+encodeURI(url)+L6("\" target=\"_blank\" rel=\"noopener noreferrer\">자료 ","\" target=\"_blank\" rel=\"noopener noreferrer\">Source ","\" target=\"_blank\" rel=\"noopener noreferrer\">資料 ","\" target=\"_blank\" rel=\"noopener noreferrer\">来源 ")+(n+1)+'</a> ').join('')+'</details>',()=>menu())
 bind('seals8',seals8.open)
}
function download(n){const a=document.createElement('a');a.href=pics[n].pic;a.download=D.slug+'-'+(n+1)+'.jpg';a.click()}
function album(){
 sheet(D.name+L6(" 여행 여권"," Passport","の旅券","旅行护照"),journal24()+seals8.link()+'<p>'+(count()===3?L6("세 코스 완주!　★ ","All three walks complete!　★ ","全コース踏破！　★ ","三条路线全部完成！　★ ")+Object.values(pics).reduce((a,t)=>a+t.stars,0)+' / 9':L6("세 곳에서 사진을 찍고 퀴즈를 풀어 보세요.","Take a photo and answer a quiz at each stop.","3か所で撮影し、クイズに挑戦しましょう。","在三处景点拍照并回答问题。"))+'</p>'+D.places.map((p,n)=>'<div class="entry">'+(pics[n]?'<img src="'+pics[n].pic+'" alt="'+p.name+'">':'<i>'+(n+1)+'</i>')+'<div><b>'+p.name+'</b><small>'+(pics[n]?p.item+' '+score(pics[n].stars):times()[n]+L6(" 산책"," walk","の散歩","漫步"))+'</small></div>'+button('a'+n,pics[n]?L6("저장","Save","保存","保存"):L6("시작","Start","開始","开始"))+'</div>').join('')+button('explore',L6("다른 지역 여행","Explore Korea","ほかの地域へ","探索其他地区"),'gold')+'<p>'+(saved?L6("이 브라우저에 최고 기록을 보관합니다.","Your best scores stay in this browser.","最高記録はこのブラウザに保存されます。","最高记录保存在此浏览器中。"):L6("저장 공간을 확인하세요. 사진은 지금 내려받을 수 있어요.","Check your storage. You can download your photo now.","空き容量を確認してください。写真は今保存できます。","请检查存储空间。现在可以下载照片。"))+'</p>',()=>menu())
 bind('seals8',seals8.open)
 D.places.forEach((p,n)=>bind('a'+n,()=>{if(pics[n])download(n);else{menu(n);play()}}));bind('explore',directory)
}
let joystick=[0,0],pan=null,guide=false,stepCount=0
const activeButton=(id,v)=>{const b=$('#'+id);if(b)b.setAttribute?.('aria-pressed',String(v))}
// Reduce motion applies to walking, rides and the performance test.
const steadyKey22='plomus.walks.steady'
let steady22=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
try{const v=localStorage.getItem(steadyKey22);if(v==='1'||v==='0')steady22=v==='1'}catch{}
function motionLabel22(){return steady22?L6('고정','Still','固定','稳定'):L6('걸음','Step','歩行','步行')}
function describe22(){
 const b=$('#switch')
 b.textContent=motionLabel22()
 b.title=L6('시선 흔들림 줄이기 · V','Reduce camera motion · V','揺れを抑える · V','减少晃动 · V')
 b.setAttribute?.('aria-label',b.title)
 activeButton('switch',steady22)
}
function viewpoint(){
 steady22=!steady22;dirty=true
 try{localStorage.setItem(steadyKey22,steady22?'1':'0')}catch{}
 describe22()
}
// Relative bearing to the next uncollected gem. During free look it stays
// aligned with the camera, including when looking back at the starting point.
function bearing22(){
 const cue=$('#cue')
 if(travel<1.7||!cue)return
 const note=deckCue23(x,z,viewYaw)
 if(note){cue.textContent=note;cue.style.display='block';return}
 const next=coins.find((o,k)=>!taken[k]&&o.position.z<=z+.55)
 if(!next){cue.style.display='none';return}
 const a=next.position.x-curve(z)-x,b=z-next.position.z
 const yaw=viewYaw+Math.atan2(curve(z+2)-curve(z-2),4)*.78
 const angle=Math.atan2(a,b)+yaw
 const label='◇  '+['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/pi)%8+8)%8]+'  '+Math.ceil(Math.hypot(a,b))+' m'
 if(cue.textContent!==label){cue.textContent=label;cue.style.display='block';cue.style.pointerEvents='none'}
}
let stickOwnerW5=null
function release(){stickOwnerW5=null;joystick=[0,0];keys={};pan=null;hold=0;if($('#stickDot'))$('#stickDot').style.transform='none'}
function play(){
 beginWalk21(i)
 lensOpen=false;lensZoom=1
 mode='walk';resumeWalkW6();scene(i);seals8.seal(i);cv.style.visibility='visible';ui.className='walk';taken=[false,false,false];release()
 go=false;x=0;z=56;miss=false;dirty=true;stepCount=0
 ui.innerHTML='<header><div class="progress"><small>'+D.name+' · '+times()[i]+'</small><strong>'+site.name+'</strong><progress value="0" max="43"></progress><div id="metres"></div></div><div class="modeBar">'+button('switch',motionLabel22())+L6("<button id=\"lens\" aria-label=\"풍경 촬영\" title=\"풍경 촬영\">","<button id=\"lens\" aria-label=\"Photo mode\" title=\"Photo mode\">","<button id=\"lens\" aria-label=\"撮影モード\" title=\"撮影モード\">","<button id=\"lens\" aria-label=\"拍照模式\" title=\"拍照模式\">")+symbol4('lens')+L6("</button><button id=\"home\" aria-label=\"홈\" title=\"홈\">","</button><button id=\"home\" aria-label=\"Home\" title=\"Home\">","</button><button id=\"home\" aria-label=\"ホーム\" title=\"ホーム\">","</button><button id=\"home\" aria-label=\"首页\" title=\"首页\">")+symbol4('home')+'</button>'+L6("</div></header><button class=\"peek6\" id=\"peek6\">현장 자료</button><aside id=\"cue\" role=\"status\">왼쪽 원으로 이동 · 화면을 끌어 둘러보기</aside><footer><div id=\"stick\" role=\"group\" aria-label=\"방향 조작\"><div id=\"stickDot\"></div></div><div class=\"actions\">","</div></header><button class=\"peek6\" id=\"peek6\">Field notes</button><aside id=\"cue\" role=\"status\">Move with the stick · Drag to look</aside><footer><div id=\"stick\" role=\"group\" aria-label=\"Move\"><div id=\"stickDot\"></div></div><div class=\"actions\">","</div></header><button class=\"peek6\" id=\"peek6\">現地資料</button><aside id=\"cue\" role=\"status\">左の円で移動 · ドラッグで視点変更</aside><footer><div id=\"stick\" role=\"group\" aria-label=\"移動\"><div id=\"stickDot\"></div></div><div class=\"actions\">","</div></header><button class=\"peek6\" id=\"peek6\">实景资料</button><aside id=\"cue\" role=\"status\">左侧摇杆移动 · 拖动环视</aside><footer><div id=\"stick\" role=\"group\" aria-label=\"移动\"><div id=\"stickDot\"></div></div><div class=\"actions\">")+button('orient',symbol4('orient')+L6("정면","Center","正面","正面"))+button('pause',L6("자동 걷기","Auto walk","自動歩行","自动行走"))+L6("</div></footer><div class=\"lens4\"><button id=\"closeLens\" aria-label=\"촬영 끝내기\">","</div></footer><div class=\"lens4\"><button id=\"closeLens\" aria-label=\"Exit camera\">","</div></footer><div class=\"lens4\"><button id=\"closeLens\" aria-label=\"撮影終了\">","</div></footer><div class=\"lens4\"><button id=\"closeLens\" aria-label=\"退出拍照\">")+symbol4('closeLens')+'</button><span>'+site.name+'</span><div>'+button('glass','1×')+L6("<button id=\"shutter4\" aria-label=\"풍경 사진 저장\"></button><b>사진 저장</b></div></div>","<button id=\"shutter4\" aria-label=\"Save view\"></button><b>Save</b></div></div>","<button id=\"shutter4\" aria-label=\"風景を保存\"></button><b>保存</b></div></div>","<button id=\"shutter4\" aria-label=\"保存风景照\"></button><b>保存</b></div></div>")
 bind('peek6',()=>{if(go)pause();release();fieldPanel6(i,true)});bind('lens',toggleLens);bind('closeLens',toggleLens);bind('shutter4',postcard)
 bind('glass',()=>{lensZoom=lensZoom===1?1.5:lensZoom===1.5?2:1;$('#glass').textContent=lensZoom+'×';dirty=true})
 describe22();bind('switch',viewpoint);bind('home',()=>menu());bind('pause',pause)
 bind('orient',()=>{viewPitch=viewYaw=0;dirty=true})
 const pad=$('#stick')
 function updatePad(e){
  let r=pad.getBoundingClientRect(),u=e.clientX-r.left-r.width*.5,v=e.clientY-r.top-r.height*.5
  let len=Math.hypot(u,v),f=Math.max(1,len/(r.width*.33))
  if(len>6){joystick=[u/(r.width*.33*f),v/(r.height*.33*f)];if(go&&Math.abs(joystick[1])>.24)pause()}
  else joystick=[0,0]
  $('#stickDot').style.transform='translate('+u/f+'px,'+v/f+'px)';dirty=true
 }
 pad.onpointerdown=e=>{if(stickOwnerW5!=null)return;pad.setPointerCapture(e.pointerId);stickOwnerW5=e.pointerId;updatePad(e)}
 pad.onpointermove=e=>{if(stickOwnerW5===e.pointerId&&pad.hasPointerCapture(e.pointerId))updatePad(e)}
 pad.onpointercancel=pad.onpointerup=pad.onlostpointercapture=e=>{
  if(stickOwnerW5!==e?.pointerId)return
  stickOwnerW5=null;joystick=[0,0];const dot=$('#stickDot');if(dot)dot.style.transform='none';dirty=true
 }
}
function pause(){
 go=!go;$('#pause').textContent=go?L6("멈춤","Stop","停止","停止"):L6("자동 걷기","Auto walk","自動歩行","自动行走");activeButton('pause',go);dirty=true
 if(go){viewPitch=0}
}
ui.onpointerdown=e=>{
 if(!['walk','camera'].includes(mode)||e.target.closest('button,#stick,#pop'))return
 pan=[e.pointerId,e.clientX,e.clientY,viewYaw,viewPitch];ui.setPointerCapture(e.pointerId)
}
ui.onpointermove=e=>{
 if(!pan||pan[0]!==e.pointerId)return
 viewYaw=pan[3]+(e.clientX-pan[1])*(Math.min(.008,2.65/innerWidth)/lensZoom)
 viewPitch=clamp3(pan[4]+(e.clientY-pan[2])*Math.min(.006,2.15/innerHeight)/lensZoom,-1.08,1.08)
 if(mode==='camera')viewYaw=clamp3(viewYaw,-1.45,1.45)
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
 if(go&&Math.abs(x)>2.94){vz=0;vx=-Math.sign(x)}
 if(!go){
  const c=Math.cos(viewYaw),s=Math.sin(viewYaw)
  vx=lr*c+fb*s;vz=fb*c-lr*s
 }
 const speed=keys.ShiftLeft?3.6:go?2.21:1.78
 const grade9=clamp3((heightAt(z-.5)-heightAt(z+.5))*-vz,-.25,.25)
 const f=dt*speed/(1+Math.max(grade9,0)*.88+Math.max(-grade9,0)*.21)/Math.max(1,Math.hypot(vx,vz)),prevZ=z,prevX=curve(z)+x
 ;[x,z]=deckMove23(x,z,vx*f,vz*f,13,59)
 let dx=curve(z)+x-prevX,dz=z-prevZ,d=Math.hypot(dx,dz)
 moving=d>.00001
 if(moving){
  travel+=d;walkPhase+=d*2*pi*(1+.5*Math.abs(grade9))/1.54
 }
 const old=stepRate
 stepRate=clamp3(stepRate+(moving?1:-1)*dt*8,0,1)
 if(old!==stepRate)dirty=true
 if(!moving&&!dirty)return
 seals8.update(x,z,i)
 const progress=$('progress'),fraction=Math.round((56-z)*10)/10
 if(progress.value!==fraction)progress.value=fraction
 coins.forEach((o,n)=>{if(!taken[n]&&Math.hypot(x-o.userData.lane,z-o.position.z)<1.23)taken[n]=true})
 const count=taken.filter(Boolean).length
 const metres=$('#metres'),distance=Math.ceil(z-13),key7=distance*4+count
 if(metres.last7!==key7){metres.last7=key7;metres.innerHTML='<span>'+Math.ceil(z-13)+L6(" m</span><span class=\"gems\">보석 "," m</span><span class=\"gems\">Gems "," m</span><span class=\"gems\">宝石 "," m</span><span class=\"gems\">宝石 ")+count+'/3</span>'}
 bearing22()
 if(z<=13&&!recordWalkW6?.active)cameraMode()
}
function cameraMode(){
 mode='camera';release();viewYaw=viewPitch=stepRate=0;go=false;hold=0;keys={};dirty=true;phase=-1.57
 $('footer').innerHTML=L6("<div id=\"message\">화면을 끌어 구도 조정 · 노란 칸에서 촬영</div><div class=\"meter\"><b></b><i id=\"needle\"></i></div>","<div id=\"message\">Drag to frame · Shoot in the yellow zone</div><div class=\"meter\"><b></b><i id=\"needle\"></i></div>","<div id=\"message\">ドラッグで構図調整 · 黄色の枠で撮影</div><div class=\"meter\"><b></b><i id=\"needle\"></i></div>","<div id=\"message\">拖动构图 · 在黄色区域拍照</div><div class=\"meter\"><b></b><i id=\"needle\"></i></div>")+button('snap',L6("사진 찍기","Take photo","撮影","拍照"),'gold')
 bind('snap',snap)
}
function snap(){
 if(Math.abs(Math.sin(phase))>.38){$('#message').textContent=L6("한 번 더! 노란 칸에서 눌러 보세요","Try again in the yellow zone","黄色の枠でもう一度！","请在黄色区域再试一次");return}
 mode='quiz';stars=1+Number(taken.some(Boolean))+Number(taken.every(Boolean))
 const p=D.places[i]
 render(clock,false,true,x,z,false)
 const c=document.createElement('canvas'),q=c.getContext('2d')
 // P3 framing. Preserve the viewfinder aspect ratio, including portrait shots.
 // The complete souvenir still fits the old 720 × 540 pixel budget.
 const aspect=cv.width/cv.height
 const w=Math.max(1,Math.floor(Math.min(960,Math.sqrt(720*480*aspect))))
 const h=Math.max(1,Math.floor(w/aspect))
 const band=Math.min(44,Math.max(32,Math.round(w*.089)))
 c.width=w;c.height=h+band
 const bg=q.createLinearGradient(0,0,0,h)
 q.filter=skyLayer?.style.filter||"none"
 grad.forEach((k,n)=>bg.addColorStop(n*.33,k));q.fillStyle=bg;q.fillRect(0,0,w,h)
 if(skyLayer?._sky){
  const img=skyLayer._sky,H=h*1.18,W=H*img.width/img.height
  const angle=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ')
  const u=(w-W)*(.5+angle.y*.22),v=(h-H)*(.5-angle.x*1.6)
  for(let xx=u%W-W;xx<w;xx+=W)for(let yy=v%H-H;yy<h;yy+=H)q.drawImage(img,xx,yy,W,H)
 }
 q.filter=cv.style.filter||"none";q.drawImage(cv,0,0,w,h)
 q.filter="none";q.fillStyle='#fff9ee';q.fillRect(0,h,w,band)
 q.fillStyle='#143b49';q.textBaseline='middle';q.font='bold '+Math.round(band*.5)+'px sans-serif'
 q.fillText(p.name,12,h+band*.5,w*.56)
 q.textAlign='right';q.font='bold '+Math.round(band*.35)+'px sans-serif'
 q.fillText('PLOMUS 3D  /  '+D.en,w-12,h+band*.5,w*.34)
 const pic=c.toDataURL('image/jpeg',.85)
 sheet(L6("여행 퀴즈","Travel quiz","旅のクイズ","旅行问答"),'<p>'+p.fact+'</p><h3>'+p.question+'</h3>'+p.answers.map((s,n)=>button('q'+n,s,'answer')).join('')+'<p id="feedback" role="status"></p>',()=>menu())
 p.answers.forEach((a,n)=>bind('q'+n,()=>{
 if(n!==p.correct){$('#feedback').textContent=L6("단서를 읽고 다시 골라 보세요.","Read the clue and try again.","ヒントを読んでもう一度。","请阅读提示，再选一次。");return}
 if(!pics[i]||stars>=pics[i].stars)pics[i]={stars,pic}
 const albumTaskW6=saveAlbumW6(i)
 mode='result'
 sheet(count()===3?L6("세 코스 완주!","All three walks complete!","全コース踏破！","三条路线全部完成！"):L6("여권 도장 획득","Passport stamped","スタンプ獲得","已获护照印章"),'<img class="photo" src="'+pic+'" alt="'+p.name+'"><h3>'+score(stars)+'　'+p.item+L6("</h3><p>보석 ","</h3><p>Gems ","</h3><p>宝石 ","</h3><p>宝石 ")+taken.filter(Boolean).length+'/3 · '+'<span role="status" id="albumWriteW6">'+(albumTaskW6?L6('저장 중…','Saving…','保存中…','正在保存…'):saved?L6("여권에 최고 기록 저장","Best score saved","最高記録を保存","已保存最高记录"):L6("현재 창에만 보관 중","Saved for this tab only","このタブでのみ保存","仅限当前标签页"))+'</span></p>'+button('next',count()===3?L6("여행 여권 보기","View passport","旅券を見る","查看护照"):L6("다음 여행지","Next stop","次の名所へ","下一站"),'gold')+button('savePic',L6("방금 찍은 사진 저장","Save this photo","この写真を保存","保存刚拍的照片"),'answer'),()=>menu())
 albumStatusW6(albumTaskW6)
 bind('savePic',()=>{const a=document.createElement('a');a.download=D.slug+'-'+(i+1)+'.jpg';a.href=pic;a.click()})
 bind('next',()=>{if(count()===3){menu();album()}else{let k=(i+1)%3;while(pics[k])k=(k+1)%3;menu(k)}})
 }))
}
function tick(dt,t){if(lost8||inspecting6||running6)return;
 clock+=dt;moving=false
 if(mode==='walk')stepWalk(dt)
 if(mode==='camera'&&(keys.KeyQ||keys.KeyE||keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown)){
  viewYaw=clamp3(viewYaw+dt*((keys.KeyQ||keys.ArrowLeft?1:0)-(keys.KeyE||keys.ArrowRight?1:0)),-1.45,1.45)
  viewPitch=clamp3(viewPitch+dt*((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0)),-1.08,1.08);dirty=true
 }
  if(mode==='camera'){phase+=dt*2;$('#needle').style.left=(50+Math.sin(phase)*49)+'%'}
 if(mode==='menu')return
 // Preserve the full input rate while coalescing expensive touch redraws.
 if(mode==='walk'&&!lensOpen&&dirty&&lastDraw>0&&t-lastDraw<(gl?14:30)&&timing21.requested==null)return
 if(dirty||(!gl&&!steady22&&climate8[1]>=2&&mode==='walk'&&t-lastDraw>85&&!document.getElementById('pop'))||(gl&&mode==="walk" &&!lensOpen&&t-lastDraw>55&&!document.getElementById("pop"))||((mode==='walk'&&moving||spin.length&&mode==='camera')&&t-lastDraw>(gl?15:budget.tier===0&&!(budget.frameMarginW7>=24&&budget.mode===0)?40:32))){
 render(clock,mode==='menu',mode!=='menu'&&mode!=='walk',x,z,moving);lastDraw=t;dirty=false
 }
}
// Only one normal play callback is outstanding, including the initial one.
// Rides and performance tests keep their own clocks and animation callbacks.
let queuedW6=true,parkedW6=false
function activeW6(){
 return !parkedW6&&!document.hidden&&!lost8&&!inspecting6&&!running6&&mode!=='menu'
}
function resumeWalkW6(){
 if(!activeW6())return
 prevT=typeof performance==='undefined'?0:performance.now()
 lastDraw=-1;budget.last=0;dirty=true
 if(!queuedW6){queuedW6=true;requestAnimationFrame(loop)}
}
window.addEventListener('pagehide',()=>{parkedW6=true})
window.addEventListener('pageshow',()=>{parkedW6=false;resumeWalkW6()})
document.addEventListener?.('visibilitychange',()=>{if(!document.hidden)resumeWalkW6()})
function loop(t){
 if(!activeW6()){queuedW6=false;return}
 let dt=Math.max(0,Math.min(.18,(t-prevT)/1000));prevT=t;if(!document.hidden)tick(dt,t);requestAnimationFrame(loop)}
window.onkeydown=e=>{if(lost8||inspecting6||running6)return;
 // Leave navigation, text input and native controls to the browser.
 if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey||e.target?.isContentEditable||['SELECT','INPUT','TEXTAREA','OPTION'].includes(e.target?.tagName))return
 if(e.target?.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter'))return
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
function suspendW5(){release();if(go&&mode==='walk')pause()}
window.onblur=suspendW5
window.addEventListener('pagehide',suspendW5)
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)suspendW5()})
window.addEventListener('resize',()=>dirty=true)
// Let the first page finish its asset requests before starting offline storage.
function offlineL1(){
 if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})
}
if(document.readyState==='complete')offlineL1()
else window.addEventListener('load',offlineL1,{once:true})
// Nationwide Walks passport. The optional handoff is a fixed-length bit set.
// Each of the 60 walks has one bit for its photo and one for its hidden seal.
// No photos, names, timestamps, scores or device IDs leave this origin.
const seals8=(()=>{
 const here=6, regions=[["서울", "Seoul", "ソウル", "首尔", "https://plomus-seoul-walks.just-chord-2350.chatgpt.site"], ["부산", "Busan", "釜山", "釜山", "https://plomus-busan-walks.just-chord-2350.chatgpt.site"], ["인천", "Incheon", "仁川", "仁川", "https://plomus-incheon-walks.just-chord-2350.chatgpt.site"], ["대구", "Daegu", "大邱", "大邱", "https://plomus-daegu-walks.just-chord-2350.chatgpt.site"], ["광주", "Gwangju", "光州", "光州", "https://plomus-gwangju-walks.just-chord-2350.chatgpt.site"], ["대전", "Daejeon", "大田", "大田", "https://plomus-daejeon-walks.just-chord-2350.chatgpt.site"], ["울산", "Ulsan", "蔚山", "蔚山", "https://plomus-ulsan-walks.just-chord-2350.chatgpt.site"], ["세종", "Sejong", "世宗", "世宗", "https://plomus-sejong-walks.just-chord-2350.chatgpt.site"], ["경기", "Gyeonggi", "京畿", "京畿", "https://plomus-gyeonggi-walks.just-chord-2350.chatgpt.site"], ["강원", "Gangwon", "江原", "江原", "https://plomus-gangwon-walks.just-chord-2350.chatgpt.site"], ["충북", "Chungbuk", "忠北", "忠北", "https://plomus-chungbuk-walks.just-chord-2350.chatgpt.site"], ["충남", "Chungnam", "忠南", "忠南", "https://plomus-chungnam-walks.just-chord-2350.chatgpt.site"], ["전북", "Jeonbuk", "全北", "全北", "https://plomus-jeonbuk-walks.just-chord-2350.chatgpt.site"], ["전남", "Jeonnam", "全南", "全南", "https://plomus-jeonnam-walks.just-chord-2350.chatgpt.site"], ["경북", "Gyeongbuk", "慶北", "庆北", "https://plomus-gyeongbuk-walks.just-chord-2350.chatgpt.site"], ["경남", "Gyeongnam", "慶南", "庆南", "https://plomus-gyeongnam-walks.just-chord-2350.chatgpt.site"], ["제주", "Jeju", "済州", "济州", "https://plomus-jeju-walks.just-chord-2350.chatgpt.site"]]
 const offset=r=>r===0?0:9+3*r, width=r=>r===0?12:3
 const key='plomus.walks.seals.v1', valid=s=>typeof s==='string'&&s.length===30&&/^[a-f0-9]+$/.test(s)
 let data=Array(60).fill(0), durable=true, mark=null, markBit=-1, lane=0, depth8=0, clueOn=false
 const text=()=>L6('전국 여행 여권','Korea passport','全国旅行パスポート','全国旅行护照')
 const photo=()=>L6('코스 사진','Walk photos','コース写真','路线照片')
 const stamp=()=>L6('숨은 도장','Hidden seals','隠し印','隐藏印章')
 const title=r=>L6(...regions[r])
 function join(s){
  if(!valid(s))return
  for(let n=0;n<60;n++)data[n]|=(parseInt(s[n>>1],16)>>(n%2*2))&3
 }
 function encode(){
  let s=''
  for(let n=0;n<60;n+=2)s+=(data[n]+4*data[n+1]).toString(16)
  return s
 }
 function sync(){
  let previous,readable=true
  try{previous=localStorage.getItem(key);join(previous)}catch{durable=false;readable=false}
  if(mark&&(data[markBit]&2)){mark.visible=false;mark=null}
  for(let k=0;k<width(here);k++)if(pics[k])data[offset(here)+k]|=1
  if(!readable)return
  try{const merged=encode();if(previous!==merged)localStorage.setItem(key,merged);durable=true}catch{durable=false}
 }
 if(typeof window!=='undefined')window.addEventListener?.('storage',e=>{
  if(e?.key===key&&valid(e.newValue)){
   join(e.newValue)
   try{if(localStorage.getItem(key)!=null)sync()}catch{durable=false}
  }
 })
 const subtotal=(r,m)=>data.slice(offset(r),offset(r)+width(r)).filter(v=>v&m).length
 const total=m=>data.filter(v=>v&m).length
 const count=()=>total(2)+' / 60'
 function link(){
  sync()
  return '<button id="seals8" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 14px;margin:12px 0;width:100%;border-radius:14px;white-space:normal;background:#143e3b;color:#fff;font:700 15px system-ui;text-align:left">'+text()+'<span style="color:#ffdead;white-space:nowrap">✿ '+count()+'</span></button>'
 }
 function seal(n){
  mark=null;clueOn=false
  markBit=offset(here)+n
  if(data[markBit]&2)return
  lane=(n%2?1:-1)*2.12
  depth8=26.5
  mark=new T.Group()
  mark.position.set(curve(depth8)+lane,heightAt(depth8)+1.23,depth8)
  mark.visible=false;sc.add(mark)
  function piece(g,c,x,y,z){
   const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c}))
   m.position.set(x,y,z);mark.add(m);return m
  }
  piece(new T.CylinderGeometry(.348,.348,.081,18),0xc03422,0,0,0).rotation.x=Math.PI/2
  piece(new T.TorusGeometry(.333,.023,4,24),0xffcf76,0,0,.042)
  const flower=new T.SphereGeometry(1,6,4),petals=4+(here+n)%3
  for(let j=0;j<petals;j++){
   const a=j*Math.PI*2/petals,m=piece(flower,0xfff4da,-.159*Math.sin(a),.159*Math.cos(a),.054)
   m.scale.set(.061,.1,.021);m.rotation.z=a
  }
  piece(flower,0xffc75c,0,0,.069).scale.setScalar(.055)
 }
 function update(x,z,n){
  if(!mark)return
  const dz=z-depth8
  if(Math.hypot(x-lane,dz)<1.19){
   data[offset(here)+n]|=2;sync();dirty=true
   note('✿ '+L6('숨은 도장 발견','Seal found','隠し印を発見','发现隐藏印章')+'　'+count())
   const old=$('#sealNote8')
   if(old&&typeof setTimeout==='function')setTimeout(()=>old.remove(),2300)
  }else if((dz<9&&dz>-2)!==clueOn){
   clueOn=!clueOn
   if(clueOn)note('✿ '+(lane<0?L6('왼쪽의 붉은 도장','Red seal on the left','左の赤い印','左侧红印'):L6('오른쪽의 붉은 도장','Red seal on the right','右の赤い印','右侧红印')))
   else $('#sealNote8')?.remove()
  }
 }
 function note(msg){
  if(!document.documentElement)return
  $('#sealNote8')?.remove()
  ui.insertAdjacentHTML('beforeend','<div id="sealNote8" role="status" style="pointer-events:none;position:absolute;top:max(32%,120px);left:50%;transform:translateX(-50%);border-radius:32px;color:white;background:#95331ef2;font:700 14px/1.4 system-ui;padding:8px 15px;white-space:nowrap;box-shadow:0 3px 12px #0002">'+msg+'</div>')
 }
 function display(on,t){
  if(mark){mark.visible=on;mark.rotation.y=.28*Math.sin(t*2)}
  if(clueOn)$('#sealNote8')?.style?.setProperty?.('display',on?'':'none')
 }
 function panel(content){
  sheet(text(),content,()=>menu())
 }
 // W7. Derive every medal from existing bits. Never add a second progress store.
 const themesW7=[["궁궐과 성곽","Palaces & walls","宮殿と城壁","宫殿与城墙",[0,1,6,35,44]],["한옥 골목","Hanok lanes","韓屋の路地","韩屋小巷",[3,4,5,47,52]],["물 위의 다리","Bridge lights","水辺の橋","水上桥梁",[11,17,26,32,50]],["사찰과 옛터","Temple trails","寺院と史跡","寺庙与遗址",[18,40,42,46,53]],["바람과 등대","Wind & beacons","風と灯台","海风与灯塔",[13,27,51,54,59]],["숲과 정원","Forest gardens","森と庭園","森林与花园",[24,29,30,34,48]],["바위와 능선","Rock & ridge","岩と尾根","岩石与山脊",[21,28,36,37,57]],["시장과 항구","Markets & ports","市場と港","市场与港口",[12,16,20,55,56]],["수변 산책","Waterside walks","水辺の散歩","水岸漫步",[9,15,19,31,38]],["도시의 불빛","City lights","街の灯り","城市灯火",[8,10,22,23,25]],["물가의 정자","Lakeside retreats","水辺の憩い","水畔小憩",[2,7,39,41,45]],["강에서 바다로","Rivers to the sea","川から海へ","从河流到大海",[33,49,43,14,58]]],namesW7=[["광화문","Gwanghwamun","光化門","光化门"],["근정전","Geunjeongjeon Hall","勤政殿","勤政殿"],["경회루","Gyeonghoeru Pavilion","慶会楼","庆会楼"],["북촌문화센터","Bukchon Cultural Center","北村文化センター","北村文化中心"],["석정보름우물터","Seokjeong Well Site","石井の井戸跡","石井古井遗址"],["가회동 한옥길","Gahoe-dong Hanok Lane","嘉会洞の韓屋通り","嘉会洞韩屋巷"],["한양도성","Seoul City Wall","漢陽都城","汉阳都城"],["남산 팔각정","Namsan Octagonal Pavilion","南山八角亭","南山八角亭"],["N서울타워","N Seoul Tower","Nソウルタワー","N首尔塔"],["서래섬","Seoraeseom Island","ソレ島","西来岛"],["세빛섬","Some Sevit","セビッ島","三光岛"],["달빛무지개분수","Moonlight Rainbow Fountain","月光レインボー噴水","月光彩虹喷泉"],["자갈치시장","Jagalchi Market","チャガルチ市場","札嘎其市场"],["태종대","Taejongdae","太宗台","太宗台"],["광안리해수욕장","Gwangalli Beach","広安里海水浴場","广安里海水浴场"],["송도 센트럴파크","Songdo Central Park","松島セントラルパーク","松岛中央公园"],["인천 차이나타운","Incheon Chinatown","仁川中華街","仁川唐人街"],["인천대교","Incheon Bridge","仁川大橋","仁川大桥"],["동화사","Donghwasa Temple","桐華寺","桐华寺"],["수성못","Suseong Lake","寿城池","寿城池"],["서문시장","Seomun Market","西門市場","西门市场"],["무등산 주상절리대","Mudeungsan Columns","無等山柱状節理帯","无等山柱状节理带"],["양림동 한희원미술관","Han Hee Won Museum of Art","韓熙元美術館","韩熙元美术馆"],["국립아시아문화전당","Asia Culture Center","国立アジア文化殿堂","国立亚洲文化殿堂"],["한밭수목원","Hanbat Arboretum","ハンバッ樹木園","韩巴树木园"],["국립중앙과학관","National Science Museum","国立中央科学館","国立中央科学馆"],["엑스포다리","Expo Bridge","エキスポ橋","世博桥"],["간절곶","Ganjeolgot Cape","艮絶串","艮绝岬"],["대왕암공원","Daewangam Park","大王岩公園","大王岩公园"],["태화강 십리대숲","Simni Bamboo Grove","十里竹林","十里竹林"],["국립세종수목원","Sejong National Arboretum","国立世宗樹木園","国立世宗树木园"],["세종호수공원","Sejong Lake Park","世宗湖公園","世宗湖公园"],["금강보행교","Geumgang Pedestrian Bridge","錦江歩行橋","锦江步行桥"],["양평 두물머리","Dumulmeori","トゥムルモリ","两水头"],["가평 아침고요수목원","Garden of Morning Calm","アチムゴヨ樹木園","晨静树木园"],["수원 화성 장안문","Janganmun Gate","長安門","长安门"],["설악산 울산바위","Ulsanbawi Rock","蔚山岩","蔚山岩"],["대관령 삼양라운드힐","Samyang Roundhill","三養ラウンドヒル","三养牧场"],["경포호","Gyeongpo Lake","鏡浦湖","镜浦湖"],["도담삼봉","Dodamsambong Peaks","島潭三峰","岛潭三峰"],["법주사","Beopjusa Temple","法住寺","法住寺"],["청남대","Cheongnamdae","青南台","青南台"],["부여 정림사지","Jeongnimsa Temple Site","定林寺址","定林寺址"],["태안 꽃지해수욕장","Kkotji Beach","コッチ海岸","花地海滩"],["공주 공산성","Gongsanseong Fortress","公山城","公山城"],["내장산 우화정","Uhwajeong Pavilion","羽化亭","羽化亭"],["익산 미륵사지","Mireuksa Temple Site","弥勒寺址","弥勒寺址"],["전주한옥마을","Jeonju Hanok Village","全州韓屋村","全州韩屋村"],["보성 녹차밭","Boseong Tea Fields","宝城茶畑","宝城茶园"],["순천만습지","Suncheon Bay Wetland","順天湾湿地","顺天湾湿地"],["여수 돌산대교","Dolsan Bridge","突山大橋","突山大桥"],["포항 호미곶등대","Homigot Lighthouse","虎尾串灯台","虎尾岬灯塔"],["안동 하회마을","Hahoe Village","河回村","河回村"],["경주 첨성대","Cheomseongdae","瞻星台","瞻星台"],["거제 바람의 언덕","Windy Hill","風の丘","风之丘"],["통영 강구안","Gangguan Harbor","江口岸","江口岸"],["진주성","Jinjuseong Fortress","晋州城","晋州城"],["성산일출봉","Seongsan Ilchulbong","城山日出峰","城山日出峰"],["정방폭포","Jeongbang Falls","正房瀑布","正房瀑布"],["우도등대","Udo Lighthouse","牛島灯台","牛岛灯塔"]]
 const areaW7=i=>i<12?0:Math.floor((i-9)/3)
 const startLocalW7=n=>{menu(n);play()}
 const nextW7=ids=>ids.find(i=>data[i]!==3)??ids[0]
 function questViewW7(){
  const earned=themesW7.filter(row=>row[4].every(i=>data[i]===3)).length
  const list=themesW7.map((row,k)=>{
   const ids=row[4],done=ids.filter(i=>data[i]===3).length,i=nextW7(ids)
   const r=areaW7(i),local=r===here
   const todo=done===5?L6('다시 걷기','Walk again','もう一度歩く','再次漫步'):data[i]===1?stamp():data[i]===2?photo():L6('사진과 도장','Photo & seal','写真と印','照片和印章')
   const label='<span>'+title(r)+' · '+L6(...namesW7[i])+'</span><small>'+todo+'</small>'
   const line='display:flex;align-items:center;justify-content:space-between;gap:8px;background:white;border-radius:12px;padding:12px;color:#123f3d;line-height:1.45;min-height:44px;text-decoration:none;overflow-wrap:anywhere'
   return '<details style="margin:8px 0"><summary>'+L6(...row)+'　'+(done===5?'✿ ': '')+done+'/5</summary><div style="margin:6px 0 10px">'+ids.map(n=>'<div style="display:flex;gap:9px;justify-content:space-between;padding:5px 0"><span>'+L6(...namesW7[n])+'</span><span aria-label="'+photo()+' '+(data[n]&1?'✓':'–')+' '+stamp()+' '+(data[n]&2?'✓':'–')+'">'+(data[n]&1?'✓':'·')+' '+(data[n]&2?'✿':'·')+'</span></div>').join('')+'</div>'+(local?'<button id="travelW7-'+k+'" style="'+line+'">'+label+'</button>':'<a rel="noreferrer" id="travelW7-'+k+'" href="'+journeyW7(i,false)+'" style="'+line+'">'+label+'</a>')+'</details>'
  })
  const first=themesW7.findIndex(row=>row[4].some(i=>areaW7(i)===here&&data[i]!==3))
  if(first>0)list.unshift(list.splice(first,1)[0])
  return '<details id="themesW7" style="background:#f7edda;color:#25453d"><summary>'+L6('테마 여권','Themed journeys','テーマ旅券','主题护照')+'　'+earned+'/12</summary><p>'+L6('사진 ✓ 와 꽃 도장 ✿ 을 다섯 곳에서 모두 모아 여정을 완성하세요. 기록을 옮기려면 아래의 가져가기를 먼저 선택하세요.','Collect a photo ✓ and a seal ✿ at all five stops. To take your marks with you, first select the carry option below.','5か所で写真 ✓ と花の印 ✿ を集めよう。記録を持っていく場合は下の項目を選んでください。','在五站集齐照片 ✓ 和花印章 ✿。如需携带记录，请先勾选下方选项。')+'</p>'+list.join('')+'</details>'
 }
 function journeyW7(i,carry){
  const r=areaW7(i)
  return onward30(regions[r][4])+'&walk='+(i-offset(r)+1)+'&theme=1'+(carry?'#walks8='+encode():'')
 }
 function routeLinksW7(carry){
  themesW7.forEach((row,k)=>{
   const i=nextW7(row[4]),el=$('#travelW7-'+k)
   if(el&&areaW7(i)!==here)el.href=journeyW7(i,carry)
  })
 }
 function wireQuestsW7(){
  themesW7.forEach((row,k)=>{
   const i=nextW7(row[4])
   if(areaW7(i)===here)bind('travelW7-'+k,()=>startLocalW7(i-offset(here)))
  })
  try{if(new URLSearchParams(window.location.search).get('journal')==='1')$('#themesW7').open=true}catch{}
 }

 function pantry8(){
  const dishes=[["서울 궁중 떡", "Royal rice cake", "宮中餅", "宫廷年糕"], ["부산 어묵", "Busan fish cake", "釜山おでん", "釜山鱼饼"], ["인천 짜장면", "Jajangmyeon", "ジャージャー麺", "炸酱面"], ["대구 납작만두", "Flat dumplings", "ぺたんこ餃子", "扁饺子"], ["광주 떡갈비", "Tteokgalbi", "トッカルビ", "烤肉饼"], ["대전 빵", "Daejeon bread", "大田のパン", "大田面包"], ["울산 배", "Ulsan pear", "蔚山の梨", "蔚山梨"], ["세종 복숭아", "Sejong peach", "世宗の桃", "世宗桃"], ["경기 쌀", "Gyeonggi rice", "京畿米", "京畿大米"], ["강원 감자", "Gangwon potato", "江原のじゃがいも", "江原土豆"], ["충북 사과", "Chungbuk apple", "忠北のリンゴ", "忠北苹果"], ["충남 밤", "Chungnam chestnut", "忠南の栗", "忠南板栗"], ["전북 비빔밥", "Bibimbap", "ビビンバ", "拌饭"], ["전남 녹차", "Green tea", "緑茶", "绿茶"], ["경북 대게", "Snow crab", "ズワイガニ", "雪蟹"], ["경남 유자", "Citron", "柚子", "香橙"], ["제주 감귤", "Jeju mandarin", "済州みかん", "济州柑橘"]]
  const earned=dishes.filter((_,r)=>subtotal(r,2)>0).length
  return '<details><summary>'+L6('지역 먹거리 도감','Regional food collection','ご当地グルメ図鑑','地方美食图鉴')+' · '+earned+'/17</summary><p>'+L6('지역마다 꽃 도장 하나를 찾으면 열립니다.','Find one flower seal per region.','各地域で花の印を1つ探そう。','每个地区找到一枚花印章即可解锁。')+'</p>'+dishes.map((d,r)=>'<div style="display:flex;justify-content:space-between;gap:10px;padding:6px 0"><b>'+title(r)+'</b><span>'+(subtotal(r,2)?L6(...d):'—')+'</span></div>').join('')+'</details>'
 }
 function open(){
  sync()
  let x='<div class="folio8"><div class="numbers8"><span>'+photo()+'<b>'+total(1)+' / 60</b></span><span>'+stamp()+'<b>✿ '+count()+'</b></span></div>'
  if(!durable)x+='<p role="alert">'+L6('저장 공간이 부족해 이 창에만 남습니다.','Storage unavailable. This tab only.','この画面でのみ保持します。','仅保留在当前窗口。')+'</p>'
  x+=questViewW7()
  x+='<p>'+L6('코스를 걸으며 길가의 붉은 꽃 도장을 찾아 가까이 가세요. 사진을 찍기 전에도 모을 수 있어요.','Walk up to a red flower seal along each trail. You can collect it before the photo stop.','コース途中で赤い花の印に近づこう。撮影前でも集められます。','靠近路边的红花印章即可收集，无需先拍照。')+'</p>'
  x+='<details><summary>'+title(here)+'　✿ '+subtotal(here,2)+' / '+width(here)+'</summary>'
  for(let n=0;n<width(here);n++){
   let row=data[offset(here)+n]
   x+='<button id="leg8-'+n+'"><span>'+escape6(D.places[n].name)+'</span><small>'+(row&1?'✓ ':'')+(row&2?'✿':L6('찾기','Find','探す','寻找'))+'</small></button>'
  }
  x+='</details><label><input id="carry8" type="checkbox">'+L6('다음 지역으로 기록 가져가기','Carry progress to the next region','次の地域に記録を持っていく','携带记录前往下一地区')+'</label><p>'+L6('선택하면 아래 링크에 코스별 촬영·도장 여부만 담깁니다. 사진과 점수는 이 기기에 남아요. 각 지역에서 불러오기를 눌러 합치세요.','Adds photo and seal checkmarks to the links below. Photos and scores stay here. Import at each stop to merge.','下のリンクに各コースの撮影と印の有無だけを追加します。写真と点数は送信しません。移動後に読み込んでください。','下方链接仅附带各路线的拍照和印章标记，不含照片和分数。请在下一地区导入合并。')+'</p><div class="other8">'
  regions.forEach((r,j)=>{
   if(j!==here)x+='<a id="next8-'+j+'" rel="noreferrer" href="'+onward30(r[4])+'">'+title(j)+'<small>✓ '+subtotal(j,1)+'　✿ '+subtotal(j,2)+' / '+width(j)+'</small></a>'
  })
  panel(x+'</div>'+pantry8()+'</div>')
  for(let n=0;n<width(here);n++)bind('leg8-'+n,()=>{menu(n);play()})
  wireQuestsW7()
  $('#carry8').onchange=e=>{
   routeLinksW7(e.target.checked)
   regions.forEach((r,j)=>{
   if(j!==here)$('#next8-'+j).href=onward30(r[4])+(e.target.checked?'#walks8='+encode():'')
   })
  }
 }
 function receive(){
  sync()
  const hash=window.location?.hash||''
  if(!hash.startsWith('#walks8='))return
  const value=hash.slice(8)
  try{window.history.replaceState(null,'',window.location.pathname+window.location.search)}catch{}
  if(!valid(value))return
  panel('<div class="folio8"><p>'+L6('링크로 받은 코스 사진·도장 표시를 여권에 합칠까요? 기존 기록은 그대로 남습니다.','Merge the link’s photo and seal marks into this passport? Existing progress stays intact.','リンクの撮影と印の記録を統合しますか？以前の記録は残ります。','是否合并链接中的拍照和印章标记？原有记录会保留。')+'</p><button id="accept8">'+L6('불러오기','Import','読み込む','导入')+'</button></div>')
  const startW7=()=>{let n
   try{const q=new URLSearchParams(window.location.search);if(q.getAll('walk').length!==1||q.get('theme')!=='1')return false;n=q.get('walk')}catch{return false}
   if(!/^[1-9][0-9]?$/.test(n)||Number(n)>width(here))return false
   startLocalW7(+n-1);return true
  }
  bind('accept8',()=>{join(value);sync();if(!startW7())open()})
 }
 return {link,open,seal,update,display,receive}
})()

readSurfaces();menu(0);menuReady21();requestAnimationFrame(loop)

const incomingW7=typeof location!=='undefined'&&!!location.hash
seals8.receive()
openWalk30()
try{if(entry30.walk<0&&new URLSearchParams(location.search).get('journal')==='1'&&!incomingW7&&!location.search.includes('walk='))seals8.open()}catch{}
