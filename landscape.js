import * as T from 'three'
const cv=document.querySelector('canvas'),v=(...x)=>new T.Vector3(...x),cam=new T.PerspectiveCamera(51,1,.1,250)
let gl,ctx,sc,night,dusk,player,coins,legs,arms,clock=0,seed,spin=[],base,acc,grad
const pi=Math.PI,R=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(R()*a.length)]
try{if(cv.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true}))gl=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true})}catch{}
if(!gl)ctx=cv.getContext('2d')
function resize(){
 const w=innerWidth,h=innerHeight;cam.aspect=w/h
 let k=gl?Math.min(devicePixelRatio,1.65,Math.sqrt(2100000/(w*h))):Math.min(1,Math.sqrt(360000/(w*h)))
 cv.width=Math.round(w*k);cv.height=Math.round(h*k)
 if(gl)gl.setSize(cv.width,cv.height,false)
}
resize();window.addEventListener('resize',resize)
const boxGeo=new T.BoxGeometry(),round=new T.DodecahedronGeometry(1),oct=new T.OctahedronGeometry(1),tubes=new Map(),mats=new Map()
const navy=0x17364a,red=0xdf573c,teal=0x157c77,cream=0xffe7b1,gold=0xffbd36,white=0xfaf2dc,stone=0xbcb3a7
function group(parent=sc){let g=new T.Group;parent.add(g);return g}
let batches
function mesh(geo,c,x,y,z,w,h,d,group,lit,rx=0,ry=0,rz=0){
 let o=new T.Object3D;o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix()
 if(!group){
 const key=geo.uuid+!!lit
 if(!batches.has(key))batches.set(key,{geo,lit,arr:[]})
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
function house(x,y,z,s=1,open=false,roof=navy){
 let B=(c,u,t,a,w,h,d,l)=>box(c,x+u*s,y+t*s,z+a*s,w*s,h*s,d*s,null,l)
 B(stone,0,.26,0,10,.52,6)
 if(!open)B(0xefd4a6,0,2,0,8,3.2,4.6)
 for(let j=-2;j<=2;j++){
  B(0xac432e,j*2,2.25,2.46,.31,3.9,.32)
  if(!open&&j<2){B(0x9e533b,j*2+1,1.9,2.35,1.55,2.65,.18);B(0xffca74,j*2+1,2.35,2.49,1.29,1.4,.07,true)
   for(let k=-1;k<=1;k++)B(0x875238,j*2+1+k*.34,2.34,2.54,.065,1.42,.05)
  }
 }
 B(teal,0,3.9,0,10,.56,6);B(cream,0,4.23,0,11,.12,6.6)
 for(let k=0;k<7;k++)B(roof,0,4.38+k*.22,0,11.8-k*.72,.28,7.45-k*1.02)
 B(stone,0,5.91,0,8,.15,.36)
 for(let f of [-1,1]){B(roof,5.6*f,4.62,0,1,.45,7.2);B(roof,5.95*f,4.94,0,.52,.38,7.2);B(red,4.8*f,3.22,2.44,.53,.9,.52,true)}
}
function tree(x,z,k,blossom=false){
 let y=1.65*k
 cyl(0x775141,x,y,z,.19*k,y*2,.69,6)
 let tint=blossom?pick([0xf88981,0xffbbba,0xffdcbb]):pick([0x51a66f,0x359274,0x87b951,0x347a62])
 for(let j=-1;j<=1;j++)ball(tint,x+j*k,(3.45-.63*Math.abs(j))*k,z+(R()-.5)*1.5,1.45*k,1.59*k,1.52*k)
}
function skyline(z,high){
 for(let j=-10;j<=10;j++){
 let h=(4+R()*14)*high,x=j*4.5,c=pick([0x486681,0x586a83,0x708da0,0x3f6479])
 box(c,x,h/2,z,4.12,h,4)
 for(let i=1;i<h;i+=1.6)if(R()<.81)box(night?pick([0xfece72,0xff968a,0x82c7fd]):0x98cfdd,x,i,z+2.1,3.18,.44,.08,null,true)
 }
}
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
 }else if(type==='market'){
 for(let side of [-1,1])for(let i=0;i<6;i++){
 let z=9-4.7*i,x=side*5.9,c=pick([0xe94345,0xff802e,0x188b88,0x275ea0])
 box(0x97553c,x,1,z,3.3,2,4.6);box(0xffdc87,x,2,z,3.7,.18,4.65,null,true)
 box(0x4e4666,x+3.1*side,4.55,z,4.2,9,4.73)
 for(let k=-3;k<=3;k++)box(k%2?c:cream,x,4.3,z+k*.66,4.65,.23,.67,null,false,0,0,.16*side)
 for(let j=0;j<7;j++)ball(pick([red,gold,teal,white]),x-side,2.32,z+j*.54-1.7,.46,.34,.32)
 box(navy,0,6,z,13,.07,.07)
 for(let j=-3;j<=3;j++){cyl(j%2?0xff4f34:0xffbf46,j*1.5,5.44,z,.32,.76,1,8,null,true);cyl(navy,j*1.5,5.94,z,.04,.3)}
 }
 house(0,0,-19,1.9,true)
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
