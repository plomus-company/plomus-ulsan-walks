const focusX=[55, 48, 51]
// KW-W9. Bent, flared trunks with tapered forks anchored to each crown.
// All woody parts share a vertex-coloured mesh on both rendering paths.
function forks8(x,y,z,size){
 const {P,C,I}=sc.userData.limbs8??={P:[],C:[],I:[]}
 const phase=x*3.21+z*.84,dx=.038*Math.sin(phase),dz=.033*Math.cos(phase*1.7)
 const bark=new T.Color(0x594638).multiplyScalar(.81+.23*Math.sin(phase*.71))
 function point(X,Y,Z,light){
  const j=P.length/3
  P.push(x+size*X,y+size*Y,z+size*Z)
  C.push(bark.r*light,bark.g*light,bark.b*light)
  return j
 }
 function ring(X,Y,Z,r,n,light){
  const first=P.length/3
  for(let i=0;i<n;i++){
   const a=phase+i*6.2831853/n
   point(X+r*Math.cos(a),Y,Z+r*Math.sin(a),light*(1+.22*Math.cos(a*3.4)))
  }
  return first
 }
 function join(a,b,n){
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   I.push(a+i,b+i,a+j,a+j,b+i,b+j)
  }
 }
 const base=ring(0,-.042,0,.052,6,.43),root=ring(0,.08,0,.026,6,1.24)
 const bend=ring(dx,.29,dz,.021,6,1.1),top=ring(-dx*.3,.67,-dz*.3,.009,6,.54)
 join(base,root,6);join(root,bend,6);join(bend,top,6)
 const apex=point(-dx,.804,-dz,.56)
 for(let i=0;i<6;i++)I.push(top+i,apex,top+(i+1)%6)
 return (X,Y,Z)=>{
  const u=X/size,h=Y/size,v=Z/size,t=(h-.425)*1.57
  const ax=dx*(1-1.3*t),az=dz*(1-1.3*t)
  const a=ring(ax,.29+.38*t,az,.015,3,1.19)
  const j=ring(ax*.55+u*.58+.12*v,.78*h,az*.55+v*.58-.12*u,.009,3,.81)
  join(a,j,3)
  const tip=point(u,h,v,.61),spur=point(.59*u+.39*v,h+.019,.59*v-.39*u,.69)
  for(let i=0;i<3;i++)I.push(j+i,tip,j+(i+1)%3)
  I.push(j,j+1,spur)
 }
}
function finishForks8(){
 const f=sc.userData.limbs8
 if(!f)return
 const tree=facets(f.P,f.C,f.I),uv=new Float32Array(f.P.length*2/3)
 for(let i=0,j=0;i<f.P.length;i+=3){
  // Turn the resident wood grain up the trunk.
  uv[j++]=f.P[i+1]*.46
  uv[j++]=f.P[i]*1.37+f.P[i+2]*.96
 }
 tree.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
 stampMaterial(tree.material,7)
 tree.castShadow=true
 delete sc.userData.limbs8
}
// Continuous longitudinal and transverse coordinates used by terrain, props and feet.
let valley,waterway,coast,climb,bend,site,trailLength=46,focusDistance,walkPhase=0,viewYaw=0,viewPitch=0,travel=0
const clamp3=(a,b,c)=>Math.min(c,Math.max(b,a)),lerp3=(a,b,t)=>a+(b-a)*t
function curve(z){
 const s=clamp3((z-9)/trailLength,0,1.2)
 return bend*(Math.sin(s*pi*2.05)*.84+Math.sin(s*pi*3.14)*.25)
}
function heightAt(z){
 const s=clamp3((z-10)/trailLength,0,1)
 if(trail9&&valley&&!waterway)return .29+.68*trail9(s)+.32*climb*(1-Math.cos(s*pi))*.5
 return .29+climb*(1-Math.cos(s*pi))*.5+Math.min(1,Math.abs(climb))*.23*Math.sin(s*3*pi)**2
}
const location3=(x,z)=>[curve(z)+x,heightAt(z),z]
function reserved23(x,z,extra=0){
 return sc.userData.decks24?.some(b=>Math.abs(z-b.center)<2.45+extra&&(x-curve(z))*b.side>2.98&&(x-curve(z))*b.side<b.reach+.44+extra)
}
function rolling(x,z){
 if(reserved23(x,z,1.8))return heightAt(z)-.29
 const d=Math.max(0,Math.abs(x-curve(z))-3.1),p=clamp3(d*.15,0,1)
 const m=valley?1:.26
 return heightAt(z)-.14+p*(m*(.17*d+Math.sin(x*.42+z*.19)*1.1+Math.cos(z*.32-x*.17)*1.38+.21*Math.sin(z*1.15+x))+Math.sin(z*.41+x)*.12)
}
function facets(points,colors,indices,lit=false,pattern=0){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere()
 const material=lit?new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9,flatShading:pattern!==1})
 if(pattern){
  const k=pattern===1?3:pattern===2?1:pattern===3?4:pattern-10
  const scale=k===8?.52:k===1?.43:k===11?.16:k===4||k===5?.236:k===0?.36:.34
  planarUV(geo,k,scale);stampMaterial(material,k)
 }
 if(pattern&&pattern!==21&&!lit){
  const a=geo.attributes.color,pts=geo.attributes.position
  for(let i=0;i<a.count;i++){
   const x=pts.getX(i),y=pts.getY(i),z=pts.getZ(i)
   const strata=Math.sin(x*.39+z*.18+y*.93)*Math.sin(z*.62-x*.28+y*.41)
   const dry=Math.sin(x*.17+y*.43-z*.32)
   const crag=pattern===3||pattern===15
   const joint=crag?Math.max(0,1-12*Math.abs(Math.sin(y*4.8+x*.91-z*.46+.41*strata))):0
   const shade=(1+.11*strata+.044*dry)*(1-.23*joint)
   a.setXYZ(i,a.getX(i)*shade,a.getY(i)*(shade-.024*dry),a.getZ(i)*(shade-.058*dry))
  }
 }
 const o=new T.Mesh(geo,material);o.userData.surface=pattern;o.receiveShadow=true;o.castShadow=pattern===3;sc.add(o)
 return o
}

function grid3(nx,nz,sample,lit=false,pattern=0){
 const P=[],C=[],I=[],tint=new T.Color()
 for(let n=0;n<=nz;n++)for(let k=0;k<=nx;k++){
  const [x,y,z,col,f=1]=sample(k,n)
  P.push(x,y,z);tint.set(col).multiplyScalar(f);C.push(tint.r,tint.g,tint.b)
  const j=n*(nx+1)+k
  if(k&&n)I.push(j-nx-2,j-1,j,j-nx-2,j,j-nx-1)
 }
 return facets(P,C,I,lit,pattern)
}
function riverSurface(){
 const tone=night?0x143049:dusk?0x627781:0x297982
 const glow=night?0xffbd73:dusk?0xffbc72:0xd1eef0
 let lake=grid3(54,55,(x,z)=>{
  const u=(x-27)*2.7,v=z*2.24-43
  return [u,-.53+.058*Math.sin(u*.9+v*2)+.04*R(),v,tone,.69+R()*.53]
 },false,21)
 // Blend bright sky into grazing water, with broken warm reflection
 // bands parallel to the sun. This uses existing vertices, no reflection pass.
 const color=lake.geometry.attributes.color,points=lake.geometry.attributes.position
 const skyTint=new T.Color(night?0x475d87:dusk?0xf99d71:0x85cce2)
 const shine=new T.Color(night?0xf6bf81:dusk?0xffce81:0xfff4d0)
 const value=new T.Color()
 for(let k=0;k<points.count;k++){
  const x=points.getX(k),z=points.getZ(k)
  const ripple=.53+.32*Math.sin(x*1.13+z*2.6)+.15*Math.sin(z*.79-x*3.1)
  const edge=Math.min(1,Math.abs(x)*.014+Math.max(0,12-z)*.011)
  const stripe=Math.exp(-Math.pow((x+12-.14*z)/(3+edge*8),2))
  value.fromBufferAttribute(color,k).lerp(skyTint,(.045+.30*edge)*(.61+.55*ripple))
  value.lerp(shine,stripe*ripple*ripple*(dusk?.62:night?.22:.18))
  color.setXYZ(k,value.r,value.g,value.b)
 }
 waves24(lake)
 // KW-X5. Short, foreshortened highlights break up the reflections on the water.
 const P=[],C=[],I=[],tint=new T.Color()
 for(let j=0;j<(gl?134:47);j++){
  const z=8+(j*14.711)%53,x=curve(z)+(j%2?1:-1)*(4.61+7.2*Math.abs(Math.sin(j*15.32)))
  const b=P.length/3,d=.16+.6*Math.abs(Math.cos(j*14.4))
  P.push(x-d,-.39,z,x,-.392,z+.071,x+d,-.387,z-.15,x+.061,-.381,z-.025)
  tint.set(night?0x46617a:dusk?0xaf9788:0x71aaac)
  for(const f of [.58,1.32,.53,.89])C.push(tint.r*f,tint.g*f,tint.b*f)
  I.push(b,b+1,b+3,b+3,b+1,b+2)
 }
 // Foam and rippled reflections are flat. Batch two tapered triangles per
 // glint instead of instancing six-sided boxes, with no extra texture.
 const count=gl?960:340
 for(let i=0;i<count;i++){
  const z=R()*73-12,x=(R()-.5)*70,shine=Math.abs(x-9+.12*z)<1+R()*3||night&&site.model==='bridge'&&Math.abs(x+10)<2.2
  if(z>11&&Math.abs(x-curve(z))<3.45)continue
  const w=.06+R()*.725,h=.016+R()*.038,q=P.length/3
  // Consume the same random sequence on all qualities so the next
  // building, rock and tree positions do not move when quality changes.
  if(gl&&budget.tier===0&&!shine&&i%2)continue
  P.push(x-w,-.411,z,x,-.408,z-h,x+w,-.409,z+h*.31,x,-.412,z+h)
  tint.set(shine?glow:night?0x446b84:dusk?0xd5bca0:0x81bac2)
  for(const f of [.52,1.26,.6,.92])C.push(f*tint.r,f*tint.g,f*tint.b)
  I.push(q,q+1,q+2,q+2,q+3,q)
 }
 facets(P,C,I,true)
 sc.userData.glintsX5={strips:I.length/6,triangles:I.length/3}
}
// A lofted stone walkway or elevated waterside timber boardwalk.
function hikingPath(){
 const wood=waterway,tiles=wood?2:valley?5:6,course=wood?.34:.74,rows=Math.ceil((trailLength+18)/course)
 const P=[],C=[],I=[],shade=new T.Color()
 function strip(x1,x2,z0,z1,color,lum){
  const q=P.length/3
  for(const [x,z] of [[x1,z0],[x1,z1],[x2,z1],[x2,z0]]){
   P.push(curve(z)+x,heightAt(z),z)
   const falloff=Math.abs(x)/3.4,band=Math.sin(z*1.84-x)*.06+Math.sin(z*3+x*2)*.05
   shade.set(color).multiplyScalar(lum*(.95-.29*falloff**3+band*falloff))
   C.push(shade.r,shade.g,shade.b)
  }
  I.push(q,q+1,q+2,q,q+2,q+3)
 }
 for(let n=0;n<rows;n++){
  const z=10.5+n*course
  for(let k=0;k<tiles;k++){
   const a=6.8/tiles
   const tint=wood?pick([0xa27a58,0x976e52,0xb18a66,0xb0865e]):valley?pick([0xaa9881,0xb09b7f,0xb5a388]):pick([0xb7b1a6,0xbab4ad,0xb1aba0])
   const gap=valley&&!wood?0:wood?.009:.012
   strip(-3.4+k*a+gap,-3.4+(k+1)*a-gap,z,z+course-gap,tint,.88+R()*.08)
  }
 }
 sc.userData.pathLight25=facets(P,C,I,false,wood?2:valley?12:10)
 if(!wood&&site.model!=='market'){
  for(let i=0;i<195;i++){
   const z=14+R()*46,x=(i%2?1:-1)*(3.32-2.55*R()**3),l=.027+R()*.057
   box(pick([0xc28a48,0xd3aa60,0xb0884b,0x827042]),curve(z)+x,heightAt(z)+.012,z,l,.008,l*.46,null,false,0,R()*6)
  }
 }

 grid3(1,rows,(k,n)=>{const z=10.5+course*n;return [curve(z)+(k?3.42:-3.42),heightAt(z)-.026,z,wood?0x574636:0x77736d]})
 for(let k=0;k<=trailLength+16;k++){
  const z=k+10.5,h=heightAt(z),x=curve(z),dz=heightAt(z+1)-h,dx=curve(z+1)-x,yaw=Math.atan2(dx,1),span=Math.hypot(1,dx)
  for(let s of [-1,1]){
   if(sc.userData.decks24.some(b=>s===b.side&&Math.abs(z+.5-b.center)<2.48))continue
   const u=x+s*3.37,metal=0x343d40
   box(wood?0x583e2e:0x787977,u+dx/2,h+dz/2-.074,z+.5,.15,.25,span+.016,null,false,-dz,yaw)
   if(wood||valley&&s===-1){
    if(k%2===0)box(metal,u,h+.42,z,.088,1.28,.083)
    for(let y of [.34,.64,1.02])box(y===1.02?0x70503b:metal,u+dx/2,h+y+dz/2,z+.5,y===1.02?.122:.027,y===1.02?.08:.027,span+.02,null,false,-dz,yaw)
   }
   if(k%9===0&&!['market','bamboo'].includes(site.model)){
    cyl(metal,u,h+.86,z,.065,1.74,.68,8)
    cyl(metal,u,h+.26,z,.13,.54,.7,8)
    cyl(metal,u,h+1.83,z,.19,.08,1,8)
    cyl(night?0xffdaa0:dusk?0xffdb9b:0xe6dcb9,u,h+2.06,z,.132,.44,1,8,null,true)
    cyl(metal,u,h+2.35,z,.285,.19,.16,8)
    for(let a of [-1,1])box(metal,u+.136*a,h+2.06,z,.022,.47,.023)
    if(night||dusk)canopy(u,h+2.06,z,2.2,2.2,5)
   }
  }
 }
}

function sculptRock(x,y,z,w,h,d,c,sharp=false){
 const sides=sharp?10:h>3?19:9,phase=R(),levels=sharp?8:h>3?14:5
 const sizes=Array.from({length:sides},()=>.83+R()*.28)
 grid3(sides,levels,(k,n)=>{
  const a=2*pi*k/sides+phase,u=n/levels,r=n===levels?0:sharp?(1-u*.15):Math.sqrt(1-u*u)
  const rough=sizes[k%sides]*(sharp?.93+.09*R():.918+.111*R()+.069*Math.sin(a*9+u*4))
  return [x+w*(Math.sin(a)*r*rough+u*.14),y+h*(sharp&&n===levels-1?.965:u)+.045*R(),z+d*Math.cos(a)*r*rough,c,.44+.27*u+R()*.23+.11*Math.sin(k*3.5+u*2.2)]
 },false,coast||site.model==='falls'?15:3)
}
function fir(x,y,z,h,autumn=false){
 const branch=forks8(x,y,z,h)
 const spread=.94+.123*Math.sin(.87*x+.73*z)
 const conifer=!night&&!autumn&&(valley?Math.sin(x*2.57+z)<.54:Math.sin(x+.36*z)<-.46)
 const type=night?3:autumn?1:conifer?4:0
 for(let k=0;k<4;k++){
  const a=k*2.4+x,b=(.435+.121*k)*h
  const reach=conifer?.15-k*.035:.173*spread
  const dx=h*reach*Math.sin(a),dz=h*reach*Math.cos(a)
  branch(dx,b,dz)
  canopy(x+dx,y+b,z+dz,h*(conifer?.62-.107*k:.55-.026*k)*spread,h*(conifer?.52:.46),type,k%3)
 }
}
function skiff(x,z,s){
 const h=-.38
 box(0xefdfc6,x,h+.19*s,z,3.7*s,.45*s,1.35*s)
 box(0x284853,x,h+.386*s,z,3.82*s,.13*s,1.4*s)
 for(const d of [-1,1])box(0xd9d4ca,x+d*1.94*s,h+.319*s,z,.63*s,.33*s,1.24*s,null,false,0,0,d*.32)
 cyl(0x574938,x,h+2.54*s,z,.036*s,4.6*s,1,6)
 for(const d of [-1,1])grid3(4,5,(k,j)=>{
  const t=j/5,u=k/4
  return [x+d*s*(.1+u*(1-t)*1.77),h+s*(.74+t*(d>0?4:3.3)),z+.4*s*Math.sin(Math.PI*u)*(1-t),d>0?0xffecd6:0xb85e3e]
 })
}

function shelter(x,y,z,size){
 for(let s of [-1,1])for(let f of [-1,1])cyl(0x82402e,x+1.21*size*s,y+1.1*size,z+f*1.05*size,.11*size,2.2*size,1,8)
 box(0x846b4f,x,y+.14*size,z,3.4*size,.31*size,2.92*size)
 box(0x2b6359,x,y+2.16*size,z,3.5*size,.28*size,3*size)
 eaves(x,y+2.31*size,z,4.45*size,3.95*size,1.44*size)
}
function eaves(x,y,z,w,d,h){
 carveGate(x,y,z,w,d,h)
 if(gl)for(const a of [-1,1])for(const b of [-1,1]){
  box(0x5b6770,x+w*.492*a,y+h*.16,z+d*.49*b,.22,.12,.32,null,false,0,0,a*.13)
  box(0x3b4754,x+w*.492*a,y+h*.16+.084,z+d*.49*b,.14,.087,.23,null,false,0,0,a*.17)
 }
 const edge=[[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]]
 for(let s=0;s<4;s++){
  let seg=Math.ceil((s%2?w:d)*2.4)
  grid3(seg,4,(j,k)=>{
   const t=j/seg,q=k/4,dx=lerp3(edge[s][0],edge[s+1][0],t),dz=lerp3(edge[s][1],edge[s+1][1],t)
   const tip=Math.pow(Math.abs(dx*dz),4)*h*.168
   // KW-W7. Raise convex cover tiles and tuck the water channels
   // between them. Maintain the exact ridge and shared hip coordinates.
   const ridgeW7=j%2===0,innerW7=j>0&&j<seg
   const liftW7=innerW7?(ridgeW7?.060:-.010)*(1-q*q)*(s%2?1:1-q):0
   const patinaW7=.95+.052*Math.sin(j*2.71+x*.12+z*.61)+.035*Math.cos(2.1*k-j*.7)
   const bandW7=k===0?.79:k===3?.89:1
   return [x+dx*w*(.5-.305*q),y+tip*(1-q)+h*Math.pow(q,1.52)+liftW7,z+dz*d*.5*(1-q),
    ridgeW7?0x52616c:0x2c3944,patinaW7*bandW7]
  },false,18).castShadow=true
  for(let j=0;j<seg;j++){
   const t=j/seg,dx=lerp3(edge[s][0],edge[s+1][0],t),dz=lerp3(edge[s][1],edge[s+1][1],t)
   ball(0x6c7270,x+dx*w*.5,y+Math.pow(Math.abs(dx*dz),4)*h*.168,z+dz*d*.5,.115,.1,.112)
  }
 }
 box(0x696d6e,x,y+h,z,w*.44,.16,.26)
 for(let j=-5;j<=5;j++){
  const u=j*.087,v=y+h*.168*(2*u)**4
  box(0x235b52,x+w*u,v-.157,z+d*.475,.18,.16,.43)
  box(0xbb603e,x+w*u,v-.157,z+d*.475+.22,.128,.12,.042)
  box(0xefd49d,x+w*u,v-.157,z+d*.475+.249,.065,.063,.016,null,false,0,0,.785)
 }
}
function village(x,y,z,s=1,open=false){
 box(0x99978e,x,y+.24*s,z,10*s,.48*s,5.9*s)
 for(let j=0;j<3;j++)box(0xb4ab9a,x,y+(.09+j*.14)*s,z+(3.55-j*.24)*s,(3.72-j*.18)*s,.17*s,.57*s)
 for(let j=-4;j<=4;j++)for(let a of [-1,1]){
  box(0x375644,x+j*s,y+3.92*s,z+2.93*s*a,.36*s,.21*s,.87*s)
  box(0xc57843,x+j*s,y+3.905*s,z+3.38*s*a,.21*s,.12*s,.05*s)
 }
 if(!open)box(0xe4d5b4,x,y+2.02*s,z,8.3*s,3.33*s,4.7*s)
 for(let k=-2;k<=2;k++){
  const u=x+k*2*s
  for(let f of [-1,1]){
   cyl(0x92422b,u,y+2.23*s,z+2.41*s*f,.142*s,3.55*s,.86,10)
   box(0x335949,u,y+3.74*s,z+2.46*s*f,1.24*s,.21*s,.61*s)
   box(0xb34b30,u,y+3.56*s,z+2.51*s*f,.71*s,.18*s,.56*s)
  }
  // KW-X3. Stone footings and paired inset panels on the closest bays.
  const frontX3=s>=.8&&Math.abs(x)<15&&z>=-8
  if(frontX3)cyl(0xb3aa9d,u,y+.546*s,z+2.41*s,.233*s,.162*s,.91,10)
  if(k===2||open)continue
  if(frontX3)for(const side of [-1,1]){
   box(0x885339,u+(1+side*.39)*s,y+.842*s,z+2.48*s,.685*s,.49*s,.046*s)
   box(0xd3ae6c,u+(1+.09*side)*s,y+1.183*s,z+2.51*s,.073*s,.124*s,.051*s)
  }
  box(0x603623,u+s,y+1.97*s,z+2.4*s,1.77*s,2.93*s,.13*s)
  box(night?0xffcc7c:0xd6ccad,u+s,y+2.26*s,z+2.48*s,1.52*s,1.95*s,.045*s,null,night)
  for(let j=-3;j<=3;j++)box(0x68412c,u+(1+.217*j)*s,y+2.27*s,z+2.512*s,.047*s,2*s,.041*s)
  for(let j=-2;j<=2;j++)box(0x643922,u+s,y+(2.24+.35*j)*s,z+2.52*s,1.56*s,.042*s,.04*s)
 }
 for(let k=0;k<4;k++)box([0x743325,0x216258,0xc09857,0x303f48][k],x,y+(3.93+k*.13)*s,z,(9.85+k*.46)*s,.14*s,(5.8+k*.34)*s)
 eaves(x,y+4.39*s,z,12*s,7.52*s,2.33*s)
}
function highRises(z,hScale){
 for(let k=-9;k<10;k++){
  let x=k*5.9,y=(6+R()**2*25)*hScale,zz=z-R()*8
  const steel=pick([0x52606b,0x495361,0x455668,0x707777])
  box(steel,x,y/2-.4,zz,5.48,y+.88,5.46)
  box(0x525359,x,y+.49,zz,3.3,.96,2.8)
  for(let j=1;j<y-.5;j+=1.53){
   box(night?0x19304a:0x73929c,x,j,zz+2.75,5.22,.87,.08)
   if(night||dusk)for(let w=-2;w<=2;w++)if(R()<.42)box(pick([0xffce7b,0xf4efe4,0xf6af69,0xbfd3df]),x+w,j,zz+2.82,.8,.69,.06,null,true)
  }
  for(let q=-2;q<=2;q++)box(0x475465,x+q+.5,y/2,zz+2.83,.11,y,.08)
 }
}
function marketRow(){
 const china=D.slug==='incheon',fish=D.slug==='busan'
 for(let side of [-1,1])for(let n=0;n<13;n++){
  const z=4.95*n-1,x=side*5.05,c=china?0xb53126:pick([0xb33328,0xb55e28,0x237265,0x2b516b])
  const brick=pick([0x97897a,0x897665,0xa38873,0x816a57])
  box(brick,x+side*3.7,3.18,z,4.9,7.1,4.93)
  if(gl){
   box(0x454848,x+side*.855,3.53,z,.085,.118,4.94)
   box(0x9b9684,x+side*.82,3.61,z,.12,.045,4.94)
   box(0x6b6860,x+side*.93,2.89,z+2.35,.086,5.81,.084)
  }
  box(0x574538,x+side*1.26,3.38,z,.33,.19,4.96)
  box(0x664837,x+1.1*side,5.97,z,.54,.121,4.9)
  box(0x4b4e44,x+side,3.92,z,.38,.19,4.87)
  for(let k of [-1.35,0,1.35]){
   box(0x69584a,x+1.13*side,4.89,z+k,.17,.075,1.12)
   for(let edge of [-1,1])box(0x3b3029,x+1.14*side,4.89,z+k+edge*.55,.16,1.95,.076)
   box(night?0xf6b15e:0x3c5360,x+1.21*side,4.88,z+k,.12,1.84,1.06,null,night)
   box(0x564539,x+1.1*side,4.88,z+k,.14,1.84,.073)
  }
  if(sc.userData.decks24.some(b=>b.side===side&&Math.abs(z-b.center)<.1))continue
  box(0x4f392a,x,1,z,1.82,1.27,4.24)
  for(let k=-3;k<=3;k++)box(k%2&&!china?0xe1cfaa:c,x,3.19,z+k*.695,3.39,.139,.69,null,false,0,0,side*.181)
  for(let k of [-1,1]){
   cyl(0x584637,x-side*.95,1.67,z+k*2.17,.038,2.62,1,6)
   for(let a=0;a<5;a++)box(0xa27551,x-.919*side,.58+a*.2,z+k*1.06,.037,.154,2.04)
   const pos=x-side*.64
   for(let edge of [-1,1])box(0xd3a364,pos+edge*.376,1.746,z+k,.04,.13,1.88)
   box(0xd0a061,pos,1.73,z+k-.93,.78,.14,.043)
   box(0x916849,pos,1.635,z+k,.77,.16,1.88)
   for(let a=0;a<5;a++){
    const shade=fish?pick([0x9facb0,0x5a7279,0xe0d9c7]):pick([0xf5ad45,0xd54c32,0x708645])
    ball(shade,pos,1.8,z+k+a*.32-.66,fish?.29:.114,.099,.122)
   }
  }
  const lit=china||night
  ball(lit?0xf15228:0xf4c980,x-side*1.47,2.61,z,.225,.335,.225,null,true)
  for(let h of [2.32,2.9])cyl(0x463124,x-side*1.47,h,z,.13,.083,1,8)
 }
 for(let n=0;n<8;n++){
  const z=n*7+3
  box(0x25201c,0,4.4,z,14,.034,.033)
  for(let j=-3;j<=3;j++){
   const y=3.8+.047*j*j
   cyl(0x363333,j*1.09,(4.4+y)/2,z,.013,4.4-y,1,5)
   ball(china?0xff4936:0xffce82,j*1.09,y,z,.136,.186,.136,null,true);canopy(j*1.09,y,z,.96,.96,5)
  }
 }
 village(0,0,-6,1.35,true)
}
// KW-X4. Five tapered blades sharing one mesh per batch. Local rotation
// and blade length vary without advancing the route's seeded generator.
function rosetteX4(){
 const g=new T.BufferGeometry(),p=[],idx=[]
 for(let k=0;k<5;k++){
  const a=k*2.4,dx=Math.cos(a),dz=Math.sin(a),height=.69+.19*Math.cos(5*a)
  const base=p.length/3
  for(const [r,w,y] of [[.04,.104,-.14],[.04,-.104,-.14],[.43,.18,height*.69],[.43,-.18,height*.69],[.84+.025*k,0,height*.49]]){
   p.push(dx*r-dz*w,y,dz*r+dx*w)
  }
  idx.push(base,base+1,base+2,base+1,base+3,base+2,base+2,base+3,base+4)
 }
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.computeVertexNormals();g.userData.rosetteX4=true
 return g
}
function besidePath(){
 const place=site.model
 if(place==='market')return
 const town=['hanok','temple','gate','fort'].includes(place)
 if(town)for(let j of [19,33,49])for(let s of [-1,1]){
  const z=j+s*2,x=curve(z)+s*9.2,h=heightAt(z)-.29
  if(reserved23(x,z,4.6))continue
  if(s>0&&j===33)shelter(x,h,z,1.24)
  else village(x,h,z,.75)
  box(0xa29b8c,x,h-.45,z,9,1.02,6)
 }
 if(place==='museum'||place==='skyline'){
  for(let a of [-1,1])for(let k=0;k<5;k++){
   let x=(waterway?26:14)*a,z=7+k*13,y=10+R()*15
   box(0x6d8186,x,y/2-.65,z,8,y+1.67,10)
   for(let h=1;h<y;h+=1.33)box(0x364e5d,x-a*4.05,h,z,.1,.88,9.58)
   for(let j=-4;j<=4;j++)box(0xb1b4ac,x-a*4.15,y/2,z+j,.11,y,.105)
  }
 }
 if(waterway){
  if(coast&&site.model!=='bridge'&&!night){skiff(12,2,1.04);skiff(-15,9,.77);skiff(17,32,1.22)}
  if(coast&&site.model!=='bridge')for(let j=0;j<13;j++)sculptRock((j%2?1:-1)*(10+R()*13),-.85,R()*59,1+R()*2.7,.77+R()*2,2.3,0x595750)
  if(!coast&&place!=='ship'){
   for(let s of [-1,1]){
    const side=14+R()*4
    grid3(4,34,(k,j)=>[s*(side+k*4+2*Math.sin(j*.68)),k===0?-1.2:R()*1.7+Math.sin(j*.4),j*3-22,0x5b693a],false,1)
    for(let k=0;k<24;k++)fir(s*(side+5+R()*9),-.08,R()*81-14,3+R()*7,D.slug==='jeonbuk')
   }
  }
 }else{
  const plantsX4=rosetteX4()
  const fs=place==='flowers',garden=fs||place==='field',forest=place==='bamboo'
  for(let s of [-1,1]){
   for(let j=0;j<(forest?112:18);j++){
    const z=10+R()*57,x=curve(z)+s*(4.75+R()*(forest?8:13)),y=rolling(x,z)-.12
    if(reserved23(x,z,1.15))continue
    if(forest){
     let h=6+R()*8
     cyl(pick([0x365a33,0x536e31,0x405e36]),x,y+h/2,z,.09,h,.65,6)
     if(j%3===0)for(let k=0;k<9;k++)cyl(0x77874b,x,y+.81*k,z,.098,.047,1,6)
     ball(0x274837,x,y+h,z,1.7,1,1.6)
    }else if((!garden||Math.abs(x)>10)&&(!town||Math.abs(x)>14))fir(x,y,z,3.5+R()*5,D.slug==='jeonbuk')
   }
   for(let j=0;j<(gl?280:72);j++){
    const z=10.5+R()*56,x=curve(z)+s*(3.72+R()*3.08),y=rolling(x,z)
    if(reserved23(x,z,.77))continue
    const size=.17+R()*.45
    if(valley&&j%9===1)sculptRock(x,y-.07,z,size,size*1.3,size*1.34,0x918572)
    else mesh(plantsX4,pick([0x455734,0x516335,0x5f793f,0x3d593a]),x,y,z,size,size*(forest?1.55:valley?1.21:1.04),size,null,false,0,13.4*x+z)
    if(fs||town&&j%4===1)for(let f=0;f<3;f++)ball(pick([0xff9961,0xefd893,0xd86871,0xe4ccf8]),x+R()*.25,y+.2+size*.5,z+R()*.23,.095,.067,.095)
   }
  }
  if(fs){
   for(let k=0;k<=14;k++)for(let s of [-1,1]){
    const x=s*(5.6+Math.sin(k*.39)*1.52)
    for(let j=0;j<9;j++)ball(pick([0xd88599,0xeac276,0xe68b4c,0xd6acdd]),x+R()*2-1,.64+R()*.33,k*.73,.18,.178,.18)
   }
   if(D.slug==='sejong'){
    for(let f of [-1,0,1]){
     const x=f*11
     grid3(18,8,(k,j)=>[x+Math.cos(k*pi/18)*6,.15+Math.sin(k*pi/18)*(f===0?9:6),j*2-14,0x6a9ca3],false)
     for(let n=0;n<6;n++)for(let k=0;k<18;k++){
      const end=t=>[x+Math.cos(t*pi/18)*6.08,.15+Math.sin(t*pi/18)*(f===0?9.13:6.13),2.1-n*3]
      line(0xe3e1d5,end(k),end(k+1),.147)
     }
    }
   }else shelter(0,.2,0,1.6)
  }
 }
}
// Details use the existing static instance batches.
function regional22(){
 // Original red letterbox on a stepped granite lookout, no signage or user data.
 const x=4.75,z=6.26
 for(let j=0;j<3;j++)box(j%2?0x817f75:0x968e7d,x,-.66+j*.48,z,5.2-.66*j,.53,4.2-.48*j)
 cyl(0x691f1c,x,.65,z,.88,.28,.88,16)
 cyl(0xb02a1f,x,1.78,z,.67,2.14,1,16)
 for(const y of [.98,2.47,2.84])cyl(0xe14928,x,y,z,.72,.092,1,16)
 cyl(0x8d241b,x,2.98,z,.93,.18,1,16)
 cyl(0xc83723,x,3.32,z,.89,.53,.28,16)
 ball(0xe4a854,x,3.67,z,.131)
 box(0xf3d694,x,2.19,z+.66,1,.38,.13)
 box(0x302622,x,2.19,z+.741,.84,.18,.036)
 box(0xeec795,x,1.59,z+.681,.62,.35,.041)
}
function detail8(model){
 if(model==='fort'||model==='gate'){
  for(const sign of [-1,1]){
   for(let k=0;k<4;k++)for(let j=0;j<11;j++){
    const x=sign*(5.1+j*1.42+(k%2)*.52)
    box([0x908b7c,0xa49c8b,0x968e80][(k+j)%3],x,.3+k*.58,2.52,1.39,.546,.15)
   }
   for(let j=0;j<7;j++)box(0x675950,sign*(5.2+j*2.6),3.12,0,2.1,.14,5.15)
  }
  for(const u of [-3,0,3])for(let j=0;j<13;j++){
   const a=(j+.5)*pi/13
   box(j===6?0xdcd2bd:0xb8aa95,u+1.21*Math.cos(a),2.42+1.15*Math.sin(a),2.69,.29,.277,.23,null,false,0,0,a)
  }
 }
 if(model==='pagoda'){
  for(let j=0;j<(D.slug==='jeonbuk'?6:5);j++){
   const w=6-j*.77,y=j*2.13
   for(let k of [-1,1]){
    box(0x948776,k*(w/2-.13),y+.89,w/2,.255,1.75,.178)
    box(0xb0a28c,k*(w/2+.86),y+2.139,0,.46,.134,w+2.14,null,false,0,0,.15*k)
   }
   box(0x766b61,0,y+1.64,0,w+.73,.09,w+.7)
  }
 }
 if(model==='museum'){
  for(let j=1;j<=5;j++)box(0xcbd2ce,0,j*.91,4.411,18,.055,.073)
  for(let j=0;j<4;j++)box(j%2?0xbcb7ab:0xd1c9be,0,.075+j*.15,6.6-j*.44,11-j*.21,.15,.59)
  box(0x435d68,0,2.77,5.47,9.15,.14,2.27)
  for(let k=-2;k<=2;k++)box(0x8a9fa0,k*2.1,1.38,6.25,.093,2.76,.092)
 }
 if(model==='lighthouse'){
  cyl(0x403f3c,0,13.9,0,.055,1.47,1,8)
  ball(0xefd39d,0,14.61,0,.13,.13,.13)
  for(let j=0;j<16;j++){
   const a=j*pi/8
   box(0x635750,Math.cos(a)*1.73,10.014,Math.sin(a)*1.73,.094,.59,.101,null,false,0,-a,.36)
  }
  for(let j=0;j<4;j++)box(0x524d41,-5.36+.87*j,1.27,1.51,.58,.86,.083)
 }
 if(model==='lighthouse')regional22()
 if(model==='bridge'&&D.slug==='busan'){
  for(let k=-32;k<32;k++){
   line(0xffefd0,[k,2.24,1.57],[k+.5,3.42,1.57],.078,true)
   line(0xffefd0,[k+.5,3.42,1.57],[k+1,2.24,1.57],.078,true)
   if(k%2===0){
    box(0x6a787a,k,4.26,1.53,.043,1.6,.047)
    box(0xfed295,k,5.07,1.53,.183,.11,.075,null,true)
   }
  }
  for(let x of [-10,10]){
   for(let j of [0,1]){
    box(0xffefd5,x,7.31,1.89-j*3.64,.31,15.25,.38,null,true)
    box(0xa7afae,x,14.02-j*1.06,0,.4,.44,4.01)
   }
   box(0xfff1ca,x,.24,0,1.02,1.09,5.01,null,true)
   for(let j=0;j<57;j++)box(j%4?0xe9bf86:0xfff1ca,x+.86*Math.sin(j*17),-.393,1+.46*j,.54+.37*Math.cos(j),.013,.064,null,true)
  }
 }
 if(model==='lighthouse'){
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6
   box(0x333a42,Math.cos(a)*1.26,11.36,Math.sin(a)*1.26,.065,2,.078)
  }
  for(let j=2;j<=8;j+=2.6){
   box(0xeaddc6,0,j-.53,2.25-.075*j,.66,.108,.235)
   box(0xa79c86,0,j,2.329-.075*j,.03,1,.03)
  }
 }
}
function destination(p){
 const model=p.model
 detail8(model)
 if(['rock','cliffs','falls','crater'].includes(model)){
  if(model==='crater'){
   grid3(120,9,(k,j)=>{
    let a=pi*2*k/120,b=j<7?1-j*.047:1-(j-5)*.198
    return [Math.cos(a)*19*b,.1+Math.min(j,7)*1.64+Math.sin(a*4)*.9+R()*.75,Math.sin(a)*9*b,j>6?0x82934c:0x756651,.74+R()*.36]
   },false,15)
   for(let j=0;j<43;j++){const a=j*.146;ball(0x73853e,Math.cos(a)*12.8,11.62+Math.sin(a*4)*.94,Math.sin(a)*6,1.75,1.1,1.69)}
  }else{
   const peaks=D.slug==='chungbuk'?3:D.slug==='chungnam'?2:model==='falls'?21:D.slug==='gwangju'?25:16
   for(let j=0;j<peaks;j++){
    const x=(j-(peaks-1)/2)*(peaks<4?7:peaks>18?1.55:2.5)
    let h=peaks===3?(j===1?9:5):model==='falls'?12+R()*1.1:6+R()*6+Math.cos(x*.34)*2.1
    const width=peaks>18?1.54:2.2+R()
    sculptRock(x,-.97,0,width,h,3.05,pick(valley?[0xbab4a4,0xbeb8ac,0x918e84]:[0x645e58,0x655d53,0x756b5b]),D.slug==='gwangju'||model==='falls')
    if(peaks===3&&j===1)shelter(x,h-1,0,.54)
    if(peaks===2||model==='cliffs')fir(x,h-1.65,0,2.46)
   }
   if(model==='falls'){
    for(let j=0;j<38;j++){
     let x=(j-19)*.128,h=11.28+R()*.31
     box(pick([0xc2d7d9,0xf8ece3,0xd7e4df,0xadced4]),x,h/2-.37,3.4,.155,h,.15,null,true,-.086)
     ball(0xd2e4df,x,-.12,4.07,.8,.3+R()*.33,.8)
    }
   }
  }
 }else if(model==='market')marketRow()
 else if(model==='ship'){
  box(0x523e2c,0,1.21,0,14,2.18,4.9)
  for(let j=0;j<7;j++)box(0x865233,0,.46+.23*j,2.51,14,.17,.1)
  grid3(14,16,(k,n)=>[n-8,2.25+Math.sin(k*pi/14)*2.35,Math.cos(k*pi/14)*2.61,0x4b5352],false,3)
  for(let j=-5;j<=5;j++){cyl(0x504e45,j*1.21,4.8,0,.12,.6,.01,5);ball(0x1c2025,j*1.21,1.55,2.63,.23,.23,.13)}
  highRises(-22,.55)
 }else if(model==='windmill'&&D.slug==='gyeongnam'){
  grid3(18,16,(k,n)=>[(k-9)*2,1.83-.022*(k-9)**2-.059*(n-8)**2,n*1.46-12,0x6d8b42],false,1)
  cyl(0x794932,0,5,0,2.65,7.5,.68,14);cyl(0x48443c,0,10,0,2.6,3.3,.01,14)
  const blade=group();blade.position.set(0,8.45,2.96)
  for(let j=0;j<4;j++){const t=j*pi/2
   box(0x5a3925,-Math.sin(t)*3,Math.cos(t)*3,0,.21,6,.16,blade,false,0,0,t)
   for(let k=0;k<10;k++)box(0xa4774c,-Math.sin(t)*(k*.45+1.4),Math.cos(t)*(k*.45+1.4),0,1.28,.22,.11,blade,false,0,0,t)
  }
  spin.push(blade)
 }else if(model!=='flowers')landmark(p,regionText8[D.slug][0])
 if(model==='lighthouse'){
  for(let k=0;k<22;k++){let a=k*2*pi/22;cyl(0x414b51,Math.cos(a)*1.91,10.79,Math.sin(a)*1.91,.034,.85,1,6)}
  for(let i=0;i<16;i++){
   const a=2*pi*i/16
   box(0x334859,1.267*Math.cos(a),11.42,1.267*Math.sin(a),.074,1.94,.074)
  }
  cyl(0x414b51,0,12.275,0,1.45,.124,1,32)
  cyl(0xd1c6ad,0,.39,0,2.54,.78,.96,24)
  cyl(0xffe5ac,0,11.51,0,1.26,.89,1,24,null,true)
  for(let j=0;j<15;j++)sculptRock(R()*18-9,-1,R()*5-3,1.63,1.57,1.5,0x534d44)
 }
 if(model==='lake'||model==='pavilion'){
  grid3(12,8,(k,n)=>[k*1.5-9,.04-.035*(k-6)**2-.058*(n-4)**2,n*1.85-10,0x687647],false,1)
 }
 if(model==='observatory'){
  for(let j=0;j<25;j++)for(let k=0;k<9;k++){
   const a=(k+j%2*.5)*pi/9,r=1.63+2*(1-j/25)**2
   box(0x8c7661,r*Math.cos(a),j*.42,r*Math.sin(a),.041,.401,.041)
  }
 }
 if(['bridge','arch'].includes(model)){
  for(let k=-27;k<28;k++)box(0xd8e6e7,k,3.79,1.38,.034,.62,.043)
  box(0xabb7bf,0,4.09,1.38,54,.06,.043)
 }
}

let sunLight,skyLayer,stepRate=0,firstFrame=0,slowdown=0
function bakeHorizon(){
 if(typeof Image==='undefined')return
 if(!skyLayer)skyLayer=document.getElementById('vista')
 const H=320,W=1024
 const c=document.createElement('canvas');c.width=W;c.height=H
 const b=c.getContext('2d'),data=b.createImageData(W,H),out=data.data
 const N=new Float32Array(32768)
 for(let k=0;k<N.length;k++)N[k]=R()
 const noise=(x,y)=>{
  const u=Math.floor(x),v=Math.floor(y),s=x-u,t=y-v
  const l=(a,d)=>N[(a&255)+(d&127)*256]
  return lerp3(lerp3(l(u,v),l(u+1,v),s),lerp3(l(u,v+1),l(u+1,v+1),s),t)
 }
 const sun=dusk?[255,209,130]:[255,248,219],palette=grad.map(str=>[1,3,5].map(k=>parseInt(str.slice(k,k+2),16)))
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=j/H,h=Math.min(.999,u*1.46)*2,r=Math.hypot((i-W*.55)/H,u-(dusk?.59:.375))
  let C=0
  for(let f=5;f<130;f*=2)C+=noise(i*f/H,j*f*2.27/H)*(.272*Math.pow(5/f,.72))
  const cloud=clamp3((C-.338)*4,0,.8)*clamp3((.68-u)*8,0,1)
  const star=night&&u<.63&&R()<.0013
  for(let k=0;k<3;k++){
   let a=lerp3(palette[Math.floor(h)][k],palette[Math.ceil(h)][k],h%1)
   a=lerp3(a,night?[69,79,108][k]:dusk?[255,192,147][k]:[255,255,249][k],cloud)
   a=lerp3(a,sun[k],clamp3(( .031-r)*380,0,1)+Math.exp(-r*9)*.38)
   out[(j*W+i)*4+k]=star?239:a
  }
  out[(j*W+i)*4+3]=255
 }
 b.putImageData(data,0,0);skyLayer.style.cssText='display:block;position:fixed;inset:0;height:100%;mask-image:none;background-size:auto 118%;background-repeat:repeat-x'
 skyLayer.style.backgroundImage='url('+c.toDataURL('image/jpeg',.88)+')'
 skyLayer._sky=c
}
// Approximate skylight blocked by nearby structures. Bake only at scene creation,
// before indexing immutable instance colours. Each cell covers 0.5 m of the walk.
// Bake the light that reaches the path once at scene assembly. Canopies
// are cutout sprites, so their leaf clusters never enter the shadow pass.
function pathLight25(){
 const floor=sc.userData.pathLight25
 if(!floor)return
 delete sc.userData.pathLight25
 const {position:p,color:c}=floor.geometry.attributes
 const light=sc.children.find(o=>o.isDirectionalLight)
 const sun=light.position.clone().sub(light.target.position)
 const sx=sun.x/sun.y,sz=sun.z/sun.y
 const crowns=[],lanterns=[]
 for(const o of sc.children){
  if(!o.isSprite)continue
  const {x,y,z}=o.position
  if(o.userData.lightHalo)lanterns.push({x,y,z})
  else if(Math.abs(x)<21)crowns.push({x,y,z,inv:2.5/(o.scale.x*o.scale.x+.01)})
 }
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const cross=capital6?x/4.5:(x-curve(z))/3.4
  const edge=Math.min(1,Math.abs(cross))
  // Walked centres are cleaner and less cool than sheltered edges.
  const mottled=Math.sin(4.73*x+1.76*z)*Math.cos(3.81*z-2.68*x)
  const border=Math.min(1,edge*edge*(.87+.13*mottled))
  let cover=0,amber=0
  for(let k=0;k<crowns.length;k++){
   const b=crowns[k],rise=b.y-y
   if(rise<=0)continue
   const v=z-b.z+sz*rise
   if(v>5||v< -5)continue
   const u=x-b.x+sx*rise
   const f=1-(.73*u*u+v*v)*b.inv
   if(f>0)cover+=f*f
  }
  for(let k=0;k<lanterns.length;k++){
   const b=lanterns[k],h=b.y-y
   if(h<=0)continue
   const u=x-b.x,v=z-b.z,q=1-(u*u+v*v)/(3.25*h*h)
   if(q>0)amber+=q*q
  }
  const shade=cover/(.47+cover)*(.89+.11*mottled)*(night?.24:.66)
  const glow=Math.min(1,amber)*(night?.38:.19)
  const stone=capital6?.86:1
  const a=stone*(1-.18*border)
  c.setXYZ(i,c.getX(i)*a*(1-shade)+glow,c.getY(i)*a*(1-.81*shade)+.49*glow,c.getZ(i)*(a+.038*border)*(1-.52*shade)+.125*glow)
 }
 // The software rasterizer samples the first vertex of each pair of triangles.
 // Both path builders emit consecutive quads in ascending vertex order.
 if(!gl){
  const idx=floor.geometry.index.array,rgb=c.array
  for(let j=0;j<idx.length;j+=6){
   const u=3*idx[j],v=3*idx[j+1],w=3*idx[j+2],t=3*idx[j+5]
   for(let k=0;k<3;k++)rgb[u+k]=.25*(rgb[u+k]+rgb[v+k]+rgb[w+k]+rgb[t+k])
  }
 }
}
// Reuse the static occluder grid and existing water vertices. This is a
// near-bank lighting proxy, not a second camera or a dynamic reflection pass.
function bakeRiverW6(o,amount){
 const {position:p,color:c}=o.geometry.attributes
 const lamps=[]
 for(const b of sc.children)if(b.isSprite&&b.userData.lightHalo)lamps.push(b.position)
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
  // Low piers and towers occlude part of the local sky. Avoid turning
  // open water into a continuous flat band by following geometry height.
  const shade=Math.min(.5,amount(x,y,z)*1.29)
  let glow=0
  if(Math.abs(x)<25)for(const b of lamps){
   const dz=z-b.z
   if(dz< -4||dz>9||y>=b.y)continue
   const dx=x-b.x
   const w=1-.13*dx*dx-.023*(dz-2)*(dz-2)
   if(w>0)glow+=w*w
  }
  glow=Math.min(1,glow)*(night?.32:.059)
  c.setXYZ(j,c.getX(j)*(1.-shade)+glow,c.getY(j)*(1.-.86*shade)+.5*glow,c.getZ(j)*(1.-.68*shade)+.124*glow)
 }
}
function daylight221(groups){
 // KW-X5. Capture only the static objects before adding tokens and UI.
 bankX5(groups)
 const N=192,tops=new Float32Array(N*N).fill(-100),tint=new T.Color()
 for(const {lit,arr} of groups.values())if(!lit){
  for(const [tr] of arr){
   const a=tr.elements,rx=Math.abs(a[0])+Math.abs(a[4])+Math.abs(a[8]),
   ry=Math.abs(a[1])+Math.abs(a[5])+Math.abs(a[9]),rz=Math.abs(a[2])+Math.abs(a[6])+Math.abs(a[10])
   if(ry<.34||rx*rz<.09||rx>26||rz>26)continue
   const x=N/2+2*a[12],z=48+2*a[14],top=a[13]+.50*ry
   const x0=Math.max(0,Math.round(x-rx)),x1=Math.min(N-1,Math.round(x+rx))
   const z0=Math.max(0,Math.round(z-rz)),z1=Math.min(N-1,Math.round(z+rz))
   for(let v=z0;v<=z1;v++)for(let u=x0;u<=x1;u++){
    const j=v*N+u;if(top>tops[j])tops[j]=top
   }
  }
 }
 function amount(x,y,z){
  x=Math.round(x*2)+N/2;z=Math.round(z*2)+48
  if(x<5||z<5||x>=N-5||z>=N-5)return 0
  const i=z*N+x
  let sky=0
  for(let k=0;k<8;k++){
   const step=k===0?1:k===1?-1:k===2?N:k===3?-N:k===4?N+1:k===5?N-1:k===6?1-N:-1-N
   const rise=Math.max(0,tops[i+step*2]-y-.18,(tops[i+step*5]-y-.18)*.45)
   sky+=rise/(rise+1.35)
  }
  return .061*sky
 }
 for(const mesh of sc.children){
  if(mesh.userData.surface===21){bakeRiverW6(mesh,amount);continue}
  if(mesh.userData.surface===undefined||mesh.material.isMeshBasicMaterial||mesh.userData.terrain6!==undefined)continue
  const {position:p,color:c}=mesh.geometry.attributes
  if(!c)continue
  for(let j=0;j<p.count;j++){
   const shade=amount(p.getX(j),p.getY(j),p.getZ(j))
   c.setXYZ(j,c.getX(j)*(1-shade),c.getY(j)*(1-.90*shade),c.getZ(j)*(1-.71*shade))
  }
 }
 for(const {lit,arr} of groups.values())if(!lit){
  for(const item of arr){
   const a=item[0].elements,s=amount(a[12],a[13]+.48*Math.abs(a[5]),a[14])
   if(s>.006){
    tint.set(item[1]);tint.r*=1-s;tint.g*=1-.90*s;tint.b*=1-.71*s
    item[1]=tint.getHex()
   }
  }
 }
}
function assembleBatches(){
 finishForks8()
 daylight221(batches)
 pathLight25()
 for(const {geo,lit,sample=-1,arr} of batches.values()){
  const mat=lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.82,flatShading:false})
  if(geo.userData.rosetteX4){mat.side=T.DoubleSide;mat.flatShading=true}
  stampMaterial(mat,sample);const m=new T.InstancedMesh(geo,mat,arr.length)
  arr.forEach(([tr,c],j)=>{m.setMatrixAt(j,tr);m.setColorAt(j,new T.Color(c))})
  m.receiveShadow=!lit;m.castShadow=!lit&&!geo.userData.rosetteX4;indexBatch8(m);sc.add(m)
 }
 batches.clear()
}
function scene(idx){
 if(sc){
  const materials=new Set(),geometries=new Set()
  sc.traverse(o=>{if(o.isDirectionalLight)o.shadow.dispose();if(o.isInstancedMesh)o.dispose();if(o.material)materials.add(o.material);if(o.geometry)geometries.add(o.geometry)})
  for(const mat of materials){if(!mat.map?.userData.shared)mat.map?.dispose();mat.dispose()}
  for(const geo of geometries)geo.dispose()
  mats.clear()
 }
 site=D.places[idx]
 seed=Array.from(D.slug).reduce((n,ch)=>(n*73+ch.charCodeAt(0))%530003,1234+idx)
 spin=[];night=site.time==='night';dusk=site.time==='dusk'
 waterway=['island','beach','river'].includes(site.theme)||['lake','ship','reeds','pavilion'].includes(site.model)
 coast=['beach','island'].includes(site.theme)
 valley=site.theme==='mountain'||site.theme==='forest'
 climb=waterway?.16:site.model==='market'?0:valley?-(3.2+R()*2.4):-(.48+R()*.97)
 bend=site.model==='market'?0:(R()>.5?1:-1)*(valley?2.42:waterway?1.43:1.84)
 walkPhase=travel=stepRate=viewYaw=viewPitch=0
 batches=new Map;sc=new T.Scene()
 grad=night?['#06152e','#243c61','#906e78']:dusk?['#3e5277','#d9856b','#fcd79d']:['#327aad','#8bbdde','#f9e7c9']
 document.body.style.background='linear-gradient('+grad[0]+','+grad[1]+' 38%,'+grad[2]+' 65%)'
 bakeHorizon()
 sc.fog=new T.FogExp2(night?0x2a344d:dusk?0xe5ae87:0xd5decf,.008)
 sc.add(new T.HemisphereLight(night?0xaec6ff:0xe2f0fd,night?0x827679:0xe4d0b4,night?1.03:1.58))
 sunLight=new T.DirectionalLight(night?0xb5cbff:dusk?0xffc58e:0xfff0d6,night?1.31:dusk?2.62:2.43)
 sunLight.position.set(-31,dusk?24:43,18);sunLight.target.position.z=23;sc.add(sunLight,sunLight.target)
 if(gl){
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true
  sunLight.castShadow=true;Object.assign(sunLight.shadow.camera,{left:-40,right:40,top:42,bottom:-42,near:.1,far:120})
  sunLight.shadow.camera.updateProjectionMatrix()
  const size=budget.tier===0?512:mobileView()?768:1536
  sunLight.shadow.mapSize.set(size,size);sunLight.shadow.normalBias=.036;sunLight.shadow.bias=-.00017
 }
 lookout23(site.model==="market"?38.6:40.5,idx%2?-1:1,3.32,site.model==="market"?5.75:6.76)
 terrain6(idx,dusk)
 if(waterway)riverSurface()
 else grid3(58,63,(k,j)=>{
  const x=(k-29)*1.86,z=j*1.92-43
  const col=site.theme==='city'?0x85827c:site.model==='field'?0x708437:valley?0x657348:0x7f914f
  return [x,rolling(x,z),z,col,.79+.22*R()]
 },false,1)
 if(site.theme==='city'&&site.model!=='skyline')highRises(-29,.9)
 hikingPath();besidePath();destination(site);vergeDetail();buildLookout23();assembleBatches()
 coins=[-1.77,1.77,0].map((left,n)=>{
  const o=group(),z=[46,33,20][n],x=idx%2?-left:left
  o.userData.lane=x
  o.position.set(curve(z)+x,heightAt(z)+1.13,z)
  mesh(oct,gold,0,0,0,.36,.48,.34,o,true)
  mesh(oct,0xfffee6,0,.043,.126,.27,.34,.26,o,true)
  const ring=new T.Mesh(new T.TorusGeometry(.409,.019,4,24),new T.MeshBasicMaterial({color:0xffda78}))
  o.add(ring)
  return o
 })
}
// One original trail visitor. Rigid garment sections share one indexed buffer.
// The lane uses the same path coordinates as the player. No new frame loop.
function visitorW7(clock,allow,course){
 let guide=sc.userData.visitorW7
 if(!allow){
  if(guide){guide.root.visible=false;guide.last=clock}
  return
 }
 if(!guide)guide=sc.userData.visitorW7=makeVisitorW7(course)
 if(guide.last!=null&&clock<guide.last)guide.replay()
 guide.update(clock)
}
function makeVisitorW7(course){
 const root=new T.Group(),positions=[],rgb=[],faces=[],parts=[],tint=new T.Color()
 const start=capital6?end+span-8.8:47.25,finish=capital6?end+2.4:15.5
 const track=(course%2?-1:1)*(capital6?-3.15:2.69)
 const centre=z=>track+(capital6?0:curve(z))
 // Interpolate on the paving mesh rather than floating over convex grades.
 function floor(z){
  if(capital6)return .0165
  const step=waterway?.34:.74,a=10.5+step*Math.floor((z-10.5)/step)
  return heightAt(a)+(heightAt(a+step)-heightAt(a))*(z-a)/step
 }
 const {sin,cos,atan2,sqrt,max,min,PI}=Math
 const id=(course+(capital6?2:D.slug.charCodeAt(0)+D.slug.length))%4
 const jacket=[0xa85032,0x1f666a,0xb28446,0x47658a][id],cloth=0x363846
 const trim=0xf8dfae,shoe=0x362e2c,strap=0x272d33,hair=0x31291f
 const bag=[0x345654,0xc28242,0x415366,0x793736][id],skin=[0xb77952,0xcb9162,0xa67756,0xe0ab82][id]
 // Profiles use wrist/hip-local coordinates, ordered from bottom to top.
 function joint(){const j={begin:positions.length,end:positions.length};parts.push(j);return j}
 function sew(j,color,levels,ox=0,oz=0,n=8){
  tint.set(color)
  const off=positions.length/3
  for(let r=0;r<levels.length;r++){
   const [y,w,d,z=0,shade=1]=levels[r]
   for(let k=0;k<n;k++){
    const a=2*PI*k/n,x=cos(a),s=sin(a)
    positions.push(ox+x*w,y,oz+z+s*d)
    rgb.push(tint.r*shade,tint.g*shade,tint.b*shade)
    if(r){
     const i=off+r*n+k,b=off+r*n+(k+1)%n
     faces.push(i-n,i,b-n,b-n,i,b)
    }
   }
  }
  const top=off+n*(levels.length-1)
  for(let k=1;k<n-1;k++)faces.push(off,off+k,off+k+1,top,top+k+1,top+k)
  j.end=positions.length
 }
 const body=joint()
 sew(body,cloth,[[-.065,.146,.109],[.073,.155,.104]])
 sew(body,jacket,[[.002,.171,.133,0,.58],[.055,.182,.136],[.20,.15,.106],[.38,.18,.12,-.012],[.485,.205,.102,-.018],[.543,.097,.078,-.019]],0,0,10)
 sew(body,skin,[[.508,.065,.066],[.608,.064,.065]],0,-.03)
 sew(body,jacket,[[.4,.121,.091],[.485,.148,.118],[.548,.101,.09]],0,.055)
 sew(body,bag,[[.073,.097,.052,0,.59],[.105,.149,.087],[.36,.157,.095],[.428,.119,.075],[.444,.082,.051]],0,.172,10)
 sew(body,strap,[[.108,.125,.022],[.219,.126,.024]],0,.246)
 sew(body,bag,[[.119,.112,.024],[.209,.112,.024]],0,.249)
 sew(body,trim,[[.268,.048,.012],[.294,.048,.012]],0,.267,6)
 for(const side of [-1,1]){
  sew(body,strap,[[.106,.019,.03],[.365,.018,.035],[.454,.021,.089,-.123],[.519,.018,.08,-.199]],side*.104,.17,6)
  sew(body,trim,[[.314,.012,.019],[.344,.013,.019]],side*.104,.201,5)
 }
 sew(body,0x7ea3a7,[[.123,.035,.036],[.267,.034,.036],[.287,.021,.022]],.161,.149)
 sew(body,strap,[[.281,.022,.022],[.3,.022,.022]],.161,.149)
 const head=joint()
 sew(head,skin,[[-.105,.053,.055,-.03],[-.046,.078,.094],[.044,.084,.099],[.088,.064,.077]],0,0,10)
 sew(head,hair,[[-.07,.074,.054,.05],[.023,.089,.095,.012],[.09,.081,.084]],0,0,10)
 for(let s of [-1,1])sew(head,skin,[[-.042,.009,.011],[.003,.012,.016]],s*.082,.002,5)
 sew(head,trim,[[.019,.155,.162,-.012, .74],[.044,.107,.114],[.102,.095,.103],[.122,.065,.072]],0,0,12)
 sew(head,bag,[[.048,.112,.117],[.067,.107,.114]],0,0,12)
 const legs=[]
 for(let sign of [-1,1]){
  const thigh=joint()
  sew(thigh,cloth,[[-.451,.054,.059],[-.394,.069,.075],[-.134,.085,.092],[.018,.083,.096]],0,0,7)
  const calf=joint()
  sew(calf,cloth,[[-.422,.046,.054],[-.29,.052,.061],[-.146,.064,.078,.014],[-.024,.065,.064],[.028,.058,.058]],0,0,7)
  sew(calf,0x565967,[[-.409,.052,.06],[-.374,.053,.065]],0,0,7)
  const boot=joint()
  sew(boot,shoe,[[-.071,.061,.139,-.057],[-.04,.066,.14,-.057],[.005,.056,.118,-.038],[.038,.05,.066]],0,0,8)
  sew(boot,0xb18d67,[[-.073,.064,.141,-.057],[-.055,.067,.142,-.057]])
  const arm=joint()
  sew(arm,jacket,[[-.316,.047,.052],[-.243,.056,.054],[-.068,.07,.073],[.016,.055,.058],[.038,.037,.041]],0,0,7)
  const fore=joint()
  sew(fore,jacket,[[-.247,.042,.045],[-.133,.055,.058],[-.018,.054,.056],[.026,.049,.05]],0,0,7)
  sew(fore,strap,[[-.254,.044,.047],[-.231,.044,.045]],0,0,6)
  sew(fore,skin,[[-.365,.021,.036],[-.318,.034,.051],[-.245,.029,.039]],0,0,6)
  legs.push({sign,thigh,calf,boot,arm,fore})
 }
 const geo=new T.BufferGeometry(),rest=new Float32Array(positions)
 const pos=new T.BufferAttribute(rest.slice(),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(faces);geo.computeVertexNormals()
 const normal=geo.attributes.normal.setUsage(T.DynamicDrawUsage),unit=normal.array.slice()
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,.91,0),1.22)
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.89}))
 mesh.receiveShadow=true;root.add(mesh)
 // Contact occlusion is independent of the scene's cached sun shadow.
 if(gl){
  const p=[0,.013,0],c=[.012,.008,.006,.42],ix=[]
  for(let k=0;k<12;k++){
   const a=k*PI/6;p.push(.35*cos(a),.013,.53*sin(a));c.push(.012,.008,.006,0)
   ix.push(0,1+(k+1)%12,k+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,4));g.setIndex(ix)
  const shadow=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))
  root.add(shadow)
 }
 sc.add(root)
 function put(j,x,y,z,pitch,yaw=0){
  const a=cos(pitch),b=sin(pitch),c=cos(yaw),d=sin(yaw),p=pos.array,n=normal.array
  for(let k=j.begin;k<j.end;k+=3){
   const r=rest[k],s=rest[k+1],t=rest[k+2],q=s*b+t*a
   p[k]=x+r*c+q*d;p[k+1]=y+s*a-t*b;p[k+2]=z+q*c-r*d
   const u=unit[k],v=unit[k+1],w=unit[k+2],h=v*b+w*a
   n[k]=u*c+h*d;n[k+1]=v*a-w*b;n[k+2]=h*c-u*d
  }
 }
 let distance=0,previous=-1
 const steep=!capital6&&site.model==='crater'
 const limit=start-finish,stride=steep?.89:1.29
 const state={root,last:null,replay(){distance=0;previous=-1;state.last=null},update(t){
  const dt=state.last==null?0:min(.16,max(0,t-state.last))
  state.last=t
  distance=min(limit,distance+dt*(steep?.84:1.14+id*.045)*min(1,.08+1.5*(limit-distance)))
  const z=start-distance,x=centre(z),y=floor(z)
  root.visible=Math.hypot(cam.position.x-x,cam.position.z-z)>1.12&&Math.abs(cam.position.z-z)<23
  if(!root.visible||distance===previous)return
  previous=distance
  const yaw=atan2(centre(z+.15)-centre(z-.15),.3),ax=cos(yaw),az=sin(yaw)
  root.position.set(x,y,z);root.rotation.y=yaw
  if(root.children[1])root.children[1].rotation.x=-Math.atan((floor(z+.29)-floor(z-.29))*ax/.58)
  const phase=distance/stride,pace=min(1,(limit-distance)*1.8),sway=.023*sin(2*PI*phase)*pace
  let pelvis=.93-.035*pace*(.5+.5*cos(4*PI*phase))
  for(const leg of legs){
   // Lock the sole in world space through heel strike. Swing follows a
   // smooth stop-to-stop arc, with extra clearance through mid-swing.
   const f=(phase+(leg.sign<0?.5:0))%1,u=max(0,(f-.56)/.44)
   const reach=(.28-f+u*u*(3-2*u))*stride*pace
   const lift=(.093*sin(PI*u)**2+.031*sin(PI*u))*pace,footZ=z-reach,dx=centre(footZ)-x
   // Offset downhill and uphill feet independently, including the rotated sole.
   const anchorZ=footZ-leg.sign*.091*az
   const heel=floor(anchorZ+.084*ax),toe=floor(anchorZ-.198*ax)
   const bank=Math.atan((toe-heel)/.282)
   const ankle=max(floor(anchorZ),heel+(toe-heel)*(.084/.282))-y+.073/cos(bank)+lift
   leg.x=leg.sign*.091+dx*ax+reach*az;leg.z=dx*az-reach*ax;leg.y=ankle
   leg.tilt=bank-.145*sin(2*PI*u)*pace
   pelvis=min(pelvis,ankle+sqrt(max(.1,.862**2-leg.z**2)))
  }
  const twist=.105*cos(2*PI*(phase-.03))*pace
  put(body,sway,pelvis,0,-.071,twist)
  put(head,sway,pelvis+.664,-.075,-.018,.16*sin(distance*.91)-Math.sign(track)*.19)
  for(const l of legs){
   const s=l.sign,h=pelvis-l.y,angle=atan2(-l.z,h)+Math.acos(min(1,Math.hypot(l.z,h)/.87))
   const ky=pelvis-.435*cos(angle),kz=-.435*sin(angle)
   put(l.thigh,s*.091+sway,pelvis,0,angle)
   put(l.calf,l.x,ky,kz,atan2(kz-l.z,ky-l.y))
   put(l.boot,l.x,l.y,l.z,l.tilt,-s*.064)
   const armAngle=-s*.364*cos(2*PI*(phase-.026))*pace-.13
   const shoulder=s*.207+sway,top=pelvis+.465,back=-.048-s*.204*twist
   put(l.arm,shoulder,top,back,armAngle)
   put(l.fore,shoulder,top-.296*cos(armAngle),back-.296*sin(armAngle),armAngle+.36)
  }
  pos.needsUpdate=normal.needsUpdate=true
 }}
 return state
}
function render(t,menu,shoot,x,z,moving){
 seals8.display(mode==='walk'&&!lensOpen&&!shoot&&!running6,t)
 if(menu)return
 const f=innerWidth/innerHeight,wx=curve(z)+x,h=heightAt(z)
 spin.forEach(o=>o.rotation.z=t*.42)
 const wave=sc.userData.water8?.map
 if(wave)wave.offset.set(steady22?0:.043*t,steady22?0:.018*t)
 coins.forEach((o,j)=>{o.rotation.y=t*1.8+j;o.position.y=heightAt(o.position.z)+1.11+.08*Math.sin(t*3+j);o.visible=!lensOpen&&!shoot&&!taken[j]})
 // All views use the same point on the path. Reframe by rotating at the
 // eye, including the final souvenir shot. No detached camera or orbit.
 const eye=1.62
 const gait=shoot||lensOpen||steady22?0:stepRate
 const lateral25=(.009*Math.sin(walkPhase)+.0014*Math.sin(3*walkPhase))*gait
 const bendAngle=Math.atan2(curve(z+2)-curve(z-2),4)
 const yaw=viewYaw+(shoot?Math.atan2(wx,z):bendAngle*.78)
 const grade=(heightAt(z-1.6)-heightAt(z+1.6))*.215+(heightAt(z-3.1)-heightAt(z+3.1))*.0503
 const aim=['market','lake','reeds','flowers','pavilion','hanok','field'].includes(site.model)?3:5.25
 const pitch=shoot?Math.atan2(aim-h-eye,Math.hypot(wx,z)):-.055+.62*Math.atan(grade)*Math.cos(viewYaw)
 cam.fov=(shoot?67:60)+Math.max(0,Math.min(1,(1.2-f)/.73))*10
 // Shorten the lateral transfer on slopes. Soften the downhill heel strike.
 const support25=Math.min(1,Math.abs(grade)*4)
 const drift=lateral25*(1-.32*support25)
 const lift25=(.009*Math.cos(walkPhase*2)+.0018*Math.sin(walkPhase*4))*gait*(1-.21*support25)
 cam.position.set(wx+Math.cos(yaw)*drift,h+eye-lift25,z-Math.sin(yaw)*drift)
 cam.rotation.set(clamp3(pitch+viewPitch,-1.25,1.32),yaw,0,'YXZ')
 cam.zoom=lensZoom;cam.aspect=f;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 visitorW7(t,(mode==='walk'||mode==='profile')&&!lensOpen&&!steady22&&!shoot,D.places.indexOf(site))
 if(skyLayer){
  const orient=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ')
  skyLayer.style.backgroundPosition=(50+orient.y*22)+'% '+(50-orient.x*160)+'%'
 }
 drawWithBudget(sc,cam,()=>{if(gl)gl.render(sc,cam);else painter()})
}

// Tapered, wind-bent grass and seed heads in short strips. The blade roots
// sample the same terrain as the path, so they follow each grade change.
function vergeDetail(){
 if(waterway||site.model==='market'||site.theme==='city')return
 const P=[],C=[],I=[],tint=new T.Color()
 let r=49217;const noise=()=>((r=r*16807%2147483647)/2147483647)
 for(let side of [-1,1])for(let k=0;k<(gl?278:108);k++){
  const z=11+noise()*50,x=curve(z)+side*(3.57+noise()*1.99),size=.18+noise()*.38
  if(reserved23(x,z,.47))continue
  for(let j=0;j<6;j++){
   // A tuft fans from a shared root. Resample each blade on steep slopes.
   const a=j*2.4+z+.48*noise(),r=.14*noise(),dx=Math.sin(a),dz=Math.cos(a)
   const X=x+r*dx,Z=z+r*dz,h=rolling(X,Z)-.044
   const width=.017+.024*noise(),lean=size*(.17+.48*noise()),height=size*(.45+.58*noise())
   const V=P.length/3
   P.push(X-width*dz,h,Z+width*dx,X+width*dz,h,Z-width*dx,
    X+lean*dx+.044,h+height,Z+lean*dz)
   tint.set(noise()<.19?0x989057:0x66723f).multiplyScalar(.73+noise()*.52)
   for(let f of [.38,.61,1.46])C.push(tint.r*f,tint.g*f,tint.b*f)
   I.push(V,V+1,V+2)
  }
 }
 facets(P,C,I,false)
}
function carveGate(x,y,z,w,d,h){
 const V=[],F=[]
 // Fascia and ridge caps; the eave corners curl up on each side.
 for(let s of [-1,1]){
  for(let t of [-1,1]){
   let last
   for(let k=0;k<=6;k++){
    const u=k/6,X=x+s*w*(.195+.305*u),Y=y+h*(Math.pow(1-u,1.52)+Math.pow(u,4)*.168)+.072,Z=z+t*d*.5*u
    if(last){
     const [a,b,c]=last,dir=new T.Vector3(X-a,Y-b,Z-c)
     const bar=new T.CylinderGeometry(.091,.109,dir.length()+.028,8)
     bar.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
     bar.translate((a+X)/2,(b+Y)/2,(c+Z)/2)
     const off=V.length/3;V.push(...bar.attributes.position.array)
     for(let j of bar.index.array)F.push(j+off)
     bar.dispose()
    }
    last=[X,Y,Z]
   }
  }
 }
 function done(){
  const tint=new T.Color(0x526069),C=[]
  for(let j=0;j<V.length;j+=3)C.push(tint.r,tint.g,tint.b)
  facets(V,C,F)
 }
 done()
}
