import * as T from 'three'
// One compressed package. Decode once, then keep the colour tiles shared across routes.
// Index 0..15 = paving, deck, path, grass, granite, basalt, masonry, timber,
// tile, stucco, glazing, water, ripstop, canvas, leather and moss.
const surfaceTiles=[], textureCache=new Map()
const budget={mode:0,tier:1,last:0,cost:0,slow:0,fast:0,cool:0}
const mobileView=()=>Math.min(innerWidth,innerHeight)<780
const surfaceBudgetKey='plomus.quality.v1'
try{const n=Number(localStorage.getItem(surfaceBudgetKey));if(n===1||n===2){budget.mode=n;budget.tier=n===1?0:2}}catch{}
function resolutionRatio(gpu,w,h){
 const cap=(gpu?[425000,885000,1730000]:[131000,245000,465000])[budget.tier]
 return Math.min(gpu?Math.min(devicePixelRatio,[1,1.5,2][budget.tier]):1,Math.sqrt(cap/(w*h)))
}
// Resolution steps have separate downgrade and recovery windows to avoid oscillation.
function sampleBudget(now,ms){
 const dt=now-budget.last;budget.last=now
 if(budget.mode||dt>260||dt<=0||document.hidden)return
 if(budget.cool>0){budget.cool--;return}
 budget.cost=budget.cost*.84+ms*.16
 const high=budget.cost>(gl?22:32)||dt>(gl?46:80),low=budget.cost<(gl?12:15)&&dt<(gl?29:64)
 budget.slow=high?budget.slow+1:Math.max(0,budget.slow-1)
 budget.fast=low?budget.fast+1:0
 if((budget.slow>=7&&budget.tier>0)||(budget.fast>100&&budget.tier<2)){
  budget.tier+=budget.slow>=7?-1:1;budget.cool=55;budget.fast=budget.slow=0;budget.rescale=true
 }
}
function drawWithBudget(world,camera,drawScene){
 if(budget.rescale){budget.rescale=false;resize()}
 const start=typeof performance==='undefined'?0:performance.now()
 prepareSurfaces(world,camera)
 drawScene()
 if(start)sampleBudget(start,performance.now()-start)
}
function qualityControl(button,languageIndex=0){
 if(!button)return
 const words=[['화질','자동','절전','높음'],['Quality','Auto','Eco','High'],['画質','自動','省電力','高'],['画质','自动','节能','高']][languageIndex]
 const paint=()=>{button.textContent=words[0]+' · '+words[1+budget.mode];button.setAttribute?.('aria-label',button.textContent)}
 button.onclick=()=>{
  budget.mode=(budget.mode+1)%3;budget.tier=[1,0,2][budget.mode]
  budget.fast=budget.slow=budget.last=budget.cool=0
  try{localStorage.setItem(surfaceBudgetKey,String(budget.mode))}catch{}
  resize();dirty=true;paint()
 }
 paint()
}
function buildSurface(k,src){
 const values=new Uint8Array(65536),levels=[]
 let mean=0
 for(let i=0,p=0;i<65536;i++,p+=4){const v=(src[p]*3+src[p+1]*4+src[p+2])>>3;mean+=v;values[i]=v}
 mean/=65536
 const amp=[.96,.83,.84,.84,.99,.9,.97,.97,1,.84,.78,.87,1,.89,.86,.84][k]
 for(let i=0;i<65536;i++)values[i]=Math.max(46,Math.min(238,135+(values[i]-mean)*amp*147/Math.max(80,mean)))
 levels.push(values)
 for(let n=256;n>16;n/=2){
  const last=levels.at(-1),next=new Uint8Array(n*n/4)
  for(let i=0;i<next.length;i++){
   const j=(Math.floor(i/(n/2))*n+i%(n/2))*2
   next[i]=(last[j]+last[j+1]+last[j+n]+last[j+n+1])>>2
  }
  levels.push(next)
 }
 return {src,mean,levels}
}
function readSurfaces(){
 if(typeof Image==='undefined')return
 const image=new Image()
 image.onload=()=>{
  const c=document.createElement('canvas');c.width=c.height=256
  const q=c.getContext('2d',{willReadFrequently:true}),w=image.naturalWidth/4,h=image.naturalHeight/4
  for(let k=0;k<16;k++){
   q.drawImage(image,(k%4)*w+4,(k>>2)*h+4,w-8,h-8,0,0,256,256)
   surfaceTiles[k]=buildSurface(k,q.getImageData(0,0,256,256).data)
  }
  dirty=true
 }
 image.src='./surfaces.webp'
}
function stampMaterial(m,index){
 m.userData.sample=index
 if(index<0||!gl||!surfaceTiles[index]||m.userData.bound)return m
 let tex=textureCache.get(index)
 if(!tex){
  const {src,levels}=surfaceTiles[index],out=new Uint8Array(src.length)
  for(let k=0;k<65536;k++){
   const p=k*4,mean=(src[p]+src[p+1]+src[p+2])/3
   for(let j=0;j<3;j++)out[p+j]=Math.max(22,Math.min(255,182+(levels[0][k]-135)*1.11+(src[p+j]-mean)*(index>=12?.17:.46)))
   out[p+3]=255
  }
  tex=new T.DataTexture(out,256,256,T.RGBAFormat)
  tex.flipY=true;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace
  tex.userData.shared=true;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.anisotropy=Math.min(gl.capabilities.getMaxAnisotropy(),mobileView()?2:4);tex.needsUpdate=true;textureCache.set(index,tex)
 }
 m.map=tex;m.userData.bound=true;m.color.multiplyScalar(1.93)
 m.roughness=[.78,.66,.93,.93,.84,.83,.82,.65,.58,.94,.23,.21,.6,.82,.58,.95][index]
 if(m.isMeshStandardMaterial){
  m.metalness=index===10?.27:index===11?.16:0
  if(index!==10){m.bumpMap=tex;m.bumpScale=[.024,.014,.032,.018,.088,.095,.033,.012,.04,.013,0,.08,.004,.002,.003,.022][index]}
  if(index===10||index===11){m.emissive.set(index===10?0x192329:0x0d2831);m.emissiveIntensity=.45}
 }
 m.needsUpdate=true
 return m
}
function planarUV(geometry,kind,scale){
 const p=geometry.attributes.position,n=geometry.attributes.normal,uv=[]
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j),wall=kind===4||kind===5||kind===8
  if(wall)uv.push((x+z*.63)*scale,(y-z*.21)*scale)
  else uv.push((x+.08*y)*scale,z*scale*(kind===11?1.8:1))
 }
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
}
function surfaceKind(geo,c,x,y,z,w,h,d,lit){
 if(lit||!geo.attributes.uv)return -1
 const width=Math.max(Math.abs(w),Math.abs(d))
 if(geo.type==='CylinderGeometry')return w>.083&&h>.88?7:-1
 if(geo.type!=='BoxGeometry')return -1
 if(width>1.15&&h>.036&&h<.19&&width<12&&y<.18)return 0
 if(width>1.7&&h>2.8&&h>width*1.16&&h>6.6)return 10
 if(width>3&&h>1.9&&h<7&&c>0xbb946a)return 9
 if(width>2.4&&h>.28&&h<2.8&&c>0x787467)return 6
 if(width>.78&&h>.09&&c>0x543020&&c<0xb98557)return 7
 if(h>1&&width>.7)return 9
 return -1
}
// Draw foliage in one instanced batch per atlas tile, not one call per tuft.
function groupCrowns(world){
 const classes=new Map()
 for(let s of world.children)if(s.isSprite&&s.material.map?.isDataTexture){
  if(!classes.has(s.material))classes.set(s.material,[])
  classes.get(s.material).push(s)
 }
 const batches=[]
 for(const [m,items] of classes){
  if(items.length<3)continue
  const mat=new T.MeshBasicMaterial({map:m.map,transparent:m.transparent,alphaTest:m.alphaTest,depthWrite:m.depthWrite,blending:m.blending,side:T.DoubleSide})
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,items.length)
  for(const item of items)world.remove(item)
  world.add(mesh);batches.push({mesh,items});m.dispose()
 }
 world.userData.crownGroups=batches
}
const forestMatrix=new T.Matrix4(),forestView=new T.Matrix4(),forestFrustum=new T.Frustum(),forestSphere=new T.Sphere()
function prepareSurfaces(world,camera){
 if(!gl)return
 if(!world.userData.crownGroups)groupCrowns(world)
 if(surfaceTiles.length===16&&!world.userData.pbrReady){
  world.traverse(o=>{let m=o.material;if(m?.userData?.sample>=0)stampMaterial(m,m.userData.sample)})
  world.userData.pbrReady=true
 }
 if(world.userData.crownGroups.length){
  camera.updateMatrixWorld()
  forestFrustum.setFromProjectionMatrix(forestView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(let {items,mesh} of world.userData.crownGroups){
   let n=0
   for(let s of items){
    forestSphere.center.copy(s.position);forestSphere.radius=Math.max(s.scale.x,s.scale.y)*.74
    if(!forestFrustum.intersectsSphere(forestSphere))continue
    if(!budget.tier&&s.position.distanceToSquared(camera.position)>2600&&n%2===1&&s.id%2)continue
    mesh.setMatrixAt(n++,forestMatrix.compose(s.position,camera.quaternion,s.scale))
   }
   mesh.count=n;mesh.frustumCulled=false;mesh.instanceMatrix.needsUpdate=true
  }
 }
}
// Only fuse rigid trim attached to the same joint. Leave swappable fabrics
// and the articulated rig independent.
function mergeAccessories(node){
 const parts=node.children.filter(o=>o.isMesh&&o.material.userData.sample===-1&&!o.material.transparent)
 if(parts.length>1){
  const v=[],n=[],c=[],i=[]
  for(let o of parts){
   const g=o.geometry,p=g.attributes.position,nn=g.attributes.normal,offset=v.length/3,col=o.material.color
   o.updateMatrix()
   const a=new T.Vector3()
   for(let j=0;j<p.count;j++){
    a.fromBufferAttribute(p,j).applyMatrix4(o.matrix);v.push(a.x,a.y,a.z)
    a.fromBufferAttribute(nn,j).transformDirection(o.matrix);n.push(a.x,a.y,a.z)
    c.push(col.r,col.g,col.b)
   }
   for(let j=0;j<(g.index?.count||p.count);j++)i.push(offset+(g.index?g.index.getX(j):j))
   node.remove(o);g.dispose()
  }
  const geo=new T.BufferGeometry()
  for(let [key,arr] of [['position',v],['normal',n],['color',c]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,3))
  geo.setIndex(i)
  const trim=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.67}))
  trim.receiveShadow=true;node.add(trim)
 }
 for(let q of node.children)if(q.isGroup)mergeAccessories(q)
}


const cv=document.querySelector('canvas'),v=(...x)=>new T.Vector3(...x),cam=new T.PerspectiveCamera(51,1,.1,250)
let gl,ctx,sc,night,dusk,player,coins,legs,arms,clock=0,seed,spin=[],base,acc,grad
const pi=Math.PI,R=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(R()*a.length)]
try{if(cv.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true}))gl=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true})}catch{}
if(!gl)ctx=cv.getContext('2d')
function resize(){
 const w=innerWidth,h=innerHeight;cam.aspect=w/h
 let k=resolutionRatio(!!gl,w,h)
 cv.width=Math.round(w*k);cv.height=Math.round(h*k)
 if(gl)gl.setSize(cv.width,cv.height,false)
}
resize();window.addEventListener('resize',resize)
const boxGeo=new T.BoxGeometry(),round=new T.IcosahedronGeometry(1,gl?1:0),oct=new T.OctahedronGeometry(1),tubes=new Map(),mats=new Map()
const navy=0x17364a,red=0xdf573c,teal=0x157c77,cream=0xffe7b1,gold=0xffbd36,white=0xfaf2dc,stone=0xbcb3a7
function group(parent=sc){let g=new T.Group;parent.add(g);return g}
let batches
function mesh(geo,c,x,y,z,w,h,d,group,lit,rx=0,ry=0,rz=0){
 let o=new T.Object3D;o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix()
 if(!group){
 const sample=surfaceKind(geo,c,x,y,z,w,h,d,lit),key=geo.uuid+!!lit+sample
 if(!batches.has(key))batches.set(key,{geo,lit,sample,arr:[]})
 batches.get(key).arr.push([o.matrix,c]);return
 }
 let key=c+':'+!!lit
 if(!mats.has(key))mats.set(key,lit?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c,flatShading:true}))
 let q=new T.Mesh(geo,mats.get(key));q.applyMatrix4(o.matrix);group.add(q);return q
}
const box=(c,x,y,z,w,h,d,g,l,rx,ry,rz)=>mesh(boxGeo,c,x,y,z,w,h,d,g,l,rx,ry,rz),
ball=(c,x,y,z,r,h=r,d=r,g,l)=>mesh(round,c,x,y,z,r,h,d,g,l)
function cyl(c,x,y,z,r,h,k=1,n=12,g,l,rz=0){
 const id=k+':'+n
 if(!tubes.has(id))tubes.set(id,new T.CylinderGeometry(k,1,1,n))
 return mesh(tubes.get(id),c,x,y,z,r,h,r,g,l,0,0,rz)
}
function line(c,a,b,r,lit=false){const dx=b[0]-a[0],dy=b[1]-a[1];box(c,(a[0]+b[0])/2,(a[1]+b[1])/2,a[2],Math.hypot(dx,dy)+.04,r,r,null,lit,0,0,Math.atan2(dy,dx))}
function house(x,y,z,s=1,open=false){village(x,y,z,s,open)}
function tree(x,z,k,bloom=false){fir(x,0,z,k*4.4,bloom&&D.slug==='jeonbuk')}
function skyline(z,h){highRises(z,h)}
function landmark(p,name){
 let type=p.model
 if(type==='gate'||type==='fort'){
 for(let i=-8;i<=8;i++){let h=Math.abs(i)<2?4.7:2.4;box(stone,i*2.6,h/2,0,2.58,h,5);box(cream,i*2.6,h+.35,0,1.9,.7,5)}
 for(let j=-1;j<=1;j++){box(navy,j*3,1.2,2.57,2.07,2.5,.1);ball(navy,j*3,2.47,2.56,1.1,1,.09)}
 house(0,4.6,0,1.14,true);if(type==='gate')house(0,9.1,0,.82,true)
 }else if(type==='temple'||type==='pavilion'||type==='hanok'){
 house(0,.16,0,type==='hanok'?1:1.44,type==='pavilion',type==='pavilion'?0x336291:navy)
 for(let f of [-1,1]){tree(f*10,-3,1.9,true);if(type!=='pavilion')house(11.5*f,0,-1,.87);if(type==='hanok')house(f*7,0,7,.66)}
 }else if(type==='bridge'||type==='arch'){
 let arch=type==='arch',c=name==='전남'?0xff8250:0xffe38a
 skyline(-23,.74)
 box(0x495477,0,3,0,68,.86,3);box(c,0,3.46,1.5,68,.16,.1,null,true)
 for(let i=-4;i<=4;i++)box(0x8299ac,i*8,1,0,.9,4,1)
 for(let f of [-1,1])if(!arch){box(0xc4dfeb,f*10,7.4,0,.66,15,.85);box(c,f*10,7.5,.5,.18,15,.2,null,true)}
 for(let j=-30;j<30;j++){
 let y=t=>arch?3.6+Math.max(0,1-(t/14)**2)*7:Math.abs(t)>10?Math.max(3.6,14.6-(Math.abs(t)-10)*.67):5+.096*t*t
 line(arch?(name==='세종'?0xfbd171:0xf988ad):c,[j,y(j),.5],[j+1,y(j+1),.5],arch?.51:.15,true)
 if(y(j)>3.6)box(0xfcc785,j,(y(j)+3.5)/2,.5,.055,y(j)-3.5,.07,null,true)
 }
 }else if(type==='lighthouse'){
 for(let i=0;i<13;i++)ball(0x425261,(R()-.5)*16,-.53,(R()-.5)*6,1.9,1.52,1.89)
 cyl(white,0,5,0,2.18,10,.64);cyl(red,0,10.1,0,2.05,.65);cyl(0xffed82,0,11.35,0,1.22,2,1,12,null,true);cyl(red,0,13,0,2,1.52,0)
 for(let f of [-1,1])box(navy,1.12*f,11.41,.27,.19,2,.18)
 for(let y=2;y<=8;y+=2.6)box(navy,0,y,2.22-.075*y,.51,1,.18)
 box(white,-4,1,0,4,2.36,3);box(red,-4,2.4,0,4.7,.34,3.8)
 }else if(type==='observatory'||type==='pagoda'){
 if(type==='observatory'){for(let i=0;i<26;i++){let r=1.6+2*(1-i/25)**2;cyl(0xc7ac82,0,i*.42,0,r,.404,.99,14)}box(navy,0,5.3,2.1,1.16,1.38,.1);box(stone,0,11,0,4.51,.56,4.51)}
 else{let n=name==="전북"?6:5
 for(let i=0;i<n;i++){let w=6-i*.77,y=i*2.13;box(0xd1bda4,0,y+.89,0,w,1.78,w);box(0xb29a85,0,y+1.92,0,w+2.22,.42,w+2.22);box(stone,0,y+2.22,0,w+1,.34,w+1)}
 cyl(stone,0,2.13*n+.92,0,.6,1.61,.32)}
 for(let j of [-1,1])tree(j*9,-2,1.48,true)
 }else if(type==='museum'||type==='skyline'){
 skyline(-20,1)
 if(type==='museum'){box(0xbcd6d9,0,3.23,0,23,6.5,8);box(0x457291,0,2.96,4.22,18,4.74,.3);box(white,0,6.8,0,26,.7,12)
 for(let k=-6;k<=6;k++)box(cream,1.52*k,3,4.48,.22,6,.14)
 if(name==='대전')ball(0x8ac8c9,0,6.5,0,5.15,5.2,5.15)}
 else{for(let i=-1;i<=1;i++){let h=i===0?18:12;box(0x3b7e9c,i*6,h/2,0,4,h,5);for(let y=0;y<h;y++)box(0xeef3d5,i*6,y,2.54,4,.18,.12)}}
 }else if(type==='windmill'){
 for(let f of [-1,0,1]){
 let x=f*13;cyl(white,x,5,0,.55,10,.55);let g=group();g.position.set(x,10,.6)
 for(let j=0;j<3;j++){let a=j*2*pi/3;box(white,-Math.sin(a)*3,Math.cos(a)*3,0,.6,6,.22,g,false,0,0,a)}
 spin.push(g)}
 }else if(type==='field'){
 for(let j=0;j<12;j++)for(let k=-6;k<=6;k++)ball(j%2?0x80b53c:0x569244,k*3.8,1+j*.75-k*.25,6-j*2.6,3.4,1.4,1.46)
 }else if(type==='lake'||type==='reeds'||type==='bamboo'||type==='flowers'){
 if(type==='lake'){house(0,0,-5,1.14,true);for(let j of [-1,1])tree(j*9,-4,1.95)}
 if(type==='flowers')for(let j=-6;j<=6;j++)cyl(j%2?0xffd465:0xe7ffed,j*1.6,1.24,0,1.16,2.44,1,6)
 if(type==='reeds')for(let j=0;j<9;j++)ball(0xa5953f,(R()-.5)*40,.06,(R()-.5)*18,4,.52,2.1)
 if(type==='bamboo')house(0,0,-4,1.26,true)
 for(let j=0;j<175;j++){
 let s=j%2?1:-1,x=s*(4+R()*14),z=R()*42-5,h=type==='bamboo'?8+R()*7:type==='reeds'?1.3+R()*1.8:.85+R()
 if(type==='lake'){if(j<11)tree(x,z,1.13);continue}
 cyl(type==='reeds'?0xa9763d:0x568241,x,h/2,z,type==='bamboo'?.18:.048,h,1,5)
 if(type==='bamboo')for(let a of [-1,1])ball(0x60a456,x+a*.56,h-.8,z,1.2,.5,.6)
 else ball(type==='reeds'?0xffcb76:pick([0xff9381,0xffd42e,0xeb7fba,0xc482da]),x,h,z,type==='reeds'?.21:.49,type==='reeds'?.59:.46,.28)
 }
 }else if(type==='crater'){
 cyl(0x79593d,0,5,0,16,11,.76,21);cyl(0x84aa49,0,10.67,0,12.4,1.09,.89,21)
 for(let j=0;j<17;j++)ball(0x709a40,Math.cos(j*.37)*10.7,11,Math.sin(j*.37)*10.7,2.64,R()*3+1,2.5)
 }else if(type==='rock'||type==='falls'||type==='cliffs'){
 const n=type==='falls'?16:name==='충북'?3:name==='충남'?2:14
 for(let i=0;i<n;i++){
 let x=(i-(n-1)/2)*(n===2?7:n===3?5:2.1),h=type==='falls'?13:name==='충북'?i===1?9:5:5+R()*9
 cyl(pick([0x76685e,0xa7917b,0x847d75]),x,h*.47,0,1.6+R()*1.7,h*1.1,.4+R()*.55,6)
 if(name==='충북'&&i===1)house(x,h+1,0,.34,true)
 }
 if(type==='falls')for(let i=-5;i<=5;i++){box(i%2?0x90e1ef:0xe7fdff,i*.46,6.48,3.48,.48,13,.51,null,true);ball(white,i*.53,.55,3.91,1.36,.81,1.48)}
 }else if(type==='ship'){box(0xcc513b,0,1,0,15,2,5);box(cream,2,3,0,8,3,4);box(navy,1,7,0,.28,13,.25);for(let j=0;j<10;j++)box(cream,-j*.65,9-j*.65,0,.7,5,.12)}
 else throw Error(type)
}
