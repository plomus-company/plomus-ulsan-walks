// The far landscape is a static matte. Rails, ground, collectibles, foliage
// and walker are rendered independently in camera space.
const focusX=[55, 48, 51]
let panorama=true, foreground=[], distant=[], deckTex, laneTex, foregroundWater
const sceneArt=typeof Image==='function'?[0,1,2].map(n=>{
 const img=new Image()
 img.onload=()=>{dirty=true;if(gl)gl.shadowMap.needsUpdate=true}
 img.src='./scenery-'+n+'.webp'
 return img
}):[]
function photoReady(){return panorama&&sceneArt[i]?.naturalWidth>0}
function refreshBackground(shoot,x,z){
 const photo=photoReady()
 for(const m of distant)m.visible=!photo
 for(const m of foreground)m.visible=!(photo&&shoot)
 if(!sceneArt.length)return
 const layer=document.getElementById('vista')
 layer.style.display=photo?'block':'none'
 if(photo){
  layer.style.backgroundImage='url('+sceneArt[i].src+')'
  const edge=v(0,.115,11.48).project(cam)
  const height=Math.max(.46,Math.min(.91,.68-edge.y*.5))
  layer.style.height=shoot?'100%':(height*100)+'%'
  layer.style.backgroundPosition=(focusX[i]+x*.8)+'% 52%'
  layer.className=shoot?'finder':''
  layer.style.maskImage=shoot?'none':'linear-gradient(black 0 70%,transparent 100%)'
  document.body.style.background=night?'#091e33':dusk?'#57493b':foregroundWater?'#386c74':'#425039'
 }else document.body.style.background='linear-gradient('+grad[0]+','+grad[1]+' 36%,'+grad[2]+' 55%)'
}
function pathTexture(wood){
 if(!gl)return null
 const c=document.createElement('canvas');c.width=1024;c.height=128
 const q=c.getContext('2d')
 let k=147
 const rnd=()=>((k=k*16807%2147483647)/2147483647)
 q.fillStyle='#efede7';q.fillRect(0,0,1024,128)
 for(let j=0;j<15500;j++){
  q.fillStyle='rgba(39,32,25,'+rnd()*.23+')'
  q.fillRect(rnd()*1024,rnd()*128,wood?rnd()*48:rnd()*2.5,rnd()*2)
 }
 if(wood){
  for(let y=0;y<128;y+=32){
   q.fillStyle='#695e54';q.fillRect(0,y,1024,2)
   q.fillStyle='#fffdf9';q.fillRect(0,y+2,1024,1)
   for(let x of [27,230,492,759,997])for(let j of [8,25]){q.fillStyle='#53483e';q.beginPath();q.arc(x,y+j,1.6,0,pi*2);q.fill()}
  }
 }else{
  for(let j=0;j<2;j++)for(let x=-j*64;x<1024;x+=128){
   q.strokeStyle='#918980';q.lineWidth=2;q.strokeRect(x,j*64,128,64)
   q.fillStyle='rgba(40,40,39,'+rnd()*.12+')';q.fillRect(x,j*64,128,64)
  }
 }
 const shade=q.createLinearGradient(0,0,1024,0)
 shade.addColorStop(0,'#23191272');shade.addColorStop(.18,'#271d1800');shade.addColorStop(.82,'#271d1800');shade.addColorStop(1,'#23191272')
 q.fillStyle=shade;q.fillRect(0,0,1024,128)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,gl.capabilities.getMaxAnisotropy());return tex
}
function flush(into,texture=null){
 for(let {geo,lit,arr} of batches.values()){
 const material=lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({map:texture,flatShading:false,roughness:texture?.82:.91})
 const m=new T.InstancedMesh(geo,material,arr.length)
 arr.forEach(([tr,c],j)=>{m.setMatrixAt(j,tr);m.setColorAt(j,new T.Color(c))})
 m.castShadow=!lit&&!texture;m.receiveShadow=!lit
 sc.add(m);into.push(m)
 }
 batches.clear()
}
function trail(p,water){
 foregroundWater=water
 if(gl){if(water)deckTex??=pathTexture(true);else laneTex??=pathTexture(false)}
 for(let k=0;k<42;k++){
  const z=12+k*1.05
  box(water?pick([0xb68b69,0xad8163,0xa78060]):pick([0xc0b9ac,0xbcb5a7,0xc2bdb3]),0,.015,z,7.6,.2,1.047)
 }
 flush(foreground,water?deckTex:laneTex)
 for(let k=0;k<42;k++){
 const z=12+k*1.05
 for(const side of [-1,1]){
  const x=side*3.65
  box(0x413f38,x,.17,z,.24,.22,1.06)
  if(!gl){
   if(water)for(let j=0;j<3;j++)box(0x745439,side*1.85,.117,z+(j-1)*.2625,3.7,.004,.013)
   if(!water)for(let j=0;j<4;j++)box(0x948b80,side*(j+.5)*.95,.117,z,.014,.004,1.05)
   box(water?0x745439:0x948b80,side*1.85,.118,z-.52,3.7,.004,.016)
  }
  if(water){
   box(night?0x173653:dusk?0x587180:0x387c86,side*9,-.76,z,11.4,.23,1.06)
   for(let j=0;j<5;j++)box(pick(night?[0x456078,0xe9ad74]:[0x97b8ba,0x729da1]),side*(4+R()*7),-.632,z+R()-.5,.13+R()*1.2,.02,.024,null,true)
   box(0x77503a,x,1.04,z,.145,.098,1.06)
   for(const y of [.39,.59,.79])box(0x474746,x,y,z,.033,.034,1.06)
   if(k%2===0)box(0x383735,x,.6,z,.116,.96,.12)
  }
  if(k%6===0){
   box(0x2b302e,x,.64,z,.19,1.23,.2);box(0x303633,x,1.45,z,.32,.52,.32)
   box(night?0xffcf85:dusk?0xfce0ab:0xc8d0c9,x,1.47,z,.33,.32,.33,null,true)
   for(const a of [-.15,.15])for(const b of [-.15,.15])box(0x2b302e,x+a,1.46,z+b,.026,.44,.026)
   box(0x252b2b,x,1.75,z,.4,.08,.4);box(0x414242,x,.19,z,.35,.25,.35)
  }
  if(!water){
   box(0x52613b,side*8,-.2,z,8.4,.35,1.06)
   const blossom=p.model==='flowers'||p.theme==='garden'
   for(let j=0;j<3;j++){
    let h=.27+R()*.53
    ball(pick([0x3e5a31,0x40542d,0x516a39,0x64773e]),side*(4.4+R()*1.65),.25,z+R(),.69,h,.8)
    if(blossom)ball(pick([0xeff3d6,0xee9964,0xebbd76,0xc17787]),side*(4+R()*.8),h+.16,z+R(),.145,.1,.145)
   }
   if(p.model==='bamboo'){
    for(let j=0;j<3;j++){const a=side*(4.8+R()*4),h=8+R()*6
     cyl(0x486039,a,h/2,z,.1,h,.68,6)
     if(j===0)for(let y=1;y<h;y+=1.1)cyl(0x60764a,a,y,z,.111,.064,1,6)
    }
   }else if(k%5===0&&k>3&&p.model!=='market'){
    const a=side*(6+R()*2.1),h=3+R()*2
    cyl(0x534638,a,h/2,z,.23,h,.52,8)
    for(let j=0;j<12;j++){
     const dx=R()*3.9-1.95,dy=R()*1.8
     if(j%3===0)line(0x524032,[a,h*.53,z],[a+dx,h+dy,z],.14)
     ball(pick([0x365731,0x526c35,0x455f36,0x738247]),a+dx,h+dy,z+R()-.5,1.25,.88,1.12)
    }
   }
  }
 }
 }
 flush(foreground)
}

function scene(idx){
 if(sc)sc.traverse(o=>{if(o.isDirectionalLight)o.shadow.dispose();if(o.isInstancedMesh){o.dispose();o.material.dispose()}})
 const p=D.places[idx],theme=p.theme
 seed=(D.name.charCodeAt(0)*19+1402*idx)%190000+1;spin=[];night=p.time==='night';dusk=p.time==='dusk'
 batches=new Map;sc=new T.Scene;foreground=[];distant=[]
 grad=night?['#0b1838','#53448e','#ef9586']:dusk?['#626eb9','#fd8573','#ffe991']:['#399ada','#91def5','#fff0c7']
 document.body.style.background='linear-gradient('+grad[0]+','+grad[1]+' 36%,'+grad[2]+' 55%)'
 sc.fog=new T.FogExp2(night?0x38385d:dusk?0xf6bf9e:0xd5eff0,.009)
 sc.add(new T.HemisphereLight(night?0xb7d5ff:0xe6f3ff,night?0x957896:0xe7d3bf,night?1.54:1.78))
 let sun=new T.DirectionalLight(night?0xb9d8ff:dusk?0xffb778:0xffefd1,night?1.21:dusk?2.64:2.28)
 sun.position.set(-22,dusk?17:36,18);sun.target.position.z=24;sc.add(sun,sun.target)
 if(gl){
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-30,right:30,top:32,bottom:-32,near:.1,far:105})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.045;sun.shadow.bias=-.00024
 }
 ball(night?0xfffcd6:0xffeda0,16,21,-45,night?4:6,night?4:6,2,null,true)
 for(let i=0;i<(night?88:16);i++){
 let x=R()*134-67,y=12+R()*34
 if(night)ball(cream,x,y,-56,.16,.16,.16,null,true)
 else for(let j=-1;j<=1;j++)ball(dusk?0xffcabb:white,x+j*3,y,-52,4.9,2.6-Math.abs(j),2,null,true)
 }
 for(let i=-10;i<=10;i++)ball(pick([0x60959b,0x6e90a1,0x59968c]),i*9,-2,-39,13,4+R()*(theme==='mountain'?24:11),10)
 let water=['island','beach','river'].includes(theme)||['lake','ship','reeds','pavilion'].includes(p.model)
 let grass=theme==='city'||p.model==='market'?0x878291:theme==='mountain'?0x7aa064:0x8bbf6c
 if(water){
 box(night?0x21467e:dusk?0x648bb2:0x3aaaae,0,-.64,0,215,.5,190)
 for(let i=0;i<180;i++)box(pick(night?[0xe9c079,0x3173a6,0x9c97ea]:[0xd5fff1,0x78d2dc]),(R()-.5)*70,-.365,45*R()-16,1+R()*3,.026,.05,null,true)
 }else box(grass,0,-.42,0,200,.76,185)
 if(['city','market'].includes(theme)&&p.model!=='skyline')skyline(-26,.78)
 if(p.model==='pavilion'||p.model==='lake')cyl(0x547e55,0,-.18,-2,8,.56)
 if(p.model==="ship"){box(0x673e32,0,1.2,0,14,2,4.8);ball(0x3d5362,0,2,0,6.4,2.8,3.1);for(let k=-5;k<=5;k++)cyl(stone,k,4.64,0,.17,.6,.01,5)}
 else landmark(p,D.name)
 for(const node of sc.children)if(node.isGroup)distant.push(node)
 flush(distant)
 trail(p,water)
 player=group();legs=[];arms=[]
 box(0xee5429,0,1.22,0,.72,.89,.46,player)
 ball(0x393039,0,1.96,0,.45,.52,.44,player)
 cyl(gold,0,2.15,0,.6,.11,1,16,player);cyl(gold,0,2.33,0,.44,.37,.82,14,player);cyl(red,0,2.24,0,.46,.1,1,14,player)
 box(navy,0,1.19,.35,.63,.74,.34,player);box(teal,0,1.08,.54,.56,.34,.09,player);box(cream,0,1.41,.55,.22,.13,.08,player)
 for(let f of [-1,1]){
 let leg=group(player);leg.position.set(f*.21,.87,0);legs.push(leg)
 box(navy,0,-.35,0,.28,.68,.31,leg);box(white,0,-.73,-.08,.3,.19,.46,leg)
 let arm=group(player);arm.position.set(f*.47,1.55,0);arms.push(arm)
 box(0xf37835,0,-.3,0,.23,.61,.32,arm);ball(cream,0,-.67,0,.17,.17,.17,arm)
 }
 ball(0x46372f,0,.008,0,.62,.038,.48,player)
 for(const f of [-1,1]){
 box(0x463a31,f*.235,1.34,.552,.048,.49,.052,player)
 box(0xd6b974,f*.235,1.17,.59,.092,.071,.034,player)
 cyl(0xb98c43,0,2.39,0,.421,.035,.98,18,player)
 }
 
 coins=[-2.1,2.1,0].map((x,i)=>{let o=group();o.position.set(idx%2?-x:x,1.5,36-8.5*i);mesh(oct,gold,0,0,0,.62,.92,.62,o,true)
 mesh(oct,0xfffeaa,0,0,.26,.33,.51,.33,o,true);ball(0x9b6c3b,0,-1.36,0,.44,.05,.36,o)
 return o})
}
function render(t,menu,shoot,x,z,moving){
 let f=innerWidth/innerHeight
 player.visible=!menu&&!shoot;player.position.set(x,.14,z)
 legs.forEach((l,i)=>{l.rotation.x=moving?.61*Math.sin(t*10+i*pi):0;arms[i].rotation.x=-l.rotation.x})
 spin.forEach(o=>o.rotation.z=t*.46)
 coins.forEach((o,i)=>{o.rotation.y=t*2.3+i;o.visible=!menu&&!shoot&&!taken[i]})
 cam.fov=f<.8?67:53
 if(menu){cam.position.set(0,4.35,f<.8?31:25);cam.lookAt(f>.95?-6.8:0,4.4,0)}
 else if(shoot){cam.position.set(0,3.2,f<.8?26:21);cam.lookAt(0,5.6,0)}
 else{cam.position.set(x*.76,4.5,z+(f<.8?9.35:11.8));cam.lookAt(x*.6,f<.8?2.65:2.42,z-5)}
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 refreshBackground(shoot,x,z)
 if(gl)gl.render(sc,cam);else if(shoot&&photoReady())ctx.clearRect(0,0,cv.width,cv.height);else painter()
}
