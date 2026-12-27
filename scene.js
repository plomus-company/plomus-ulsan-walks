// Ground projection follows the rig, including the lifted knee and swinging wrist.
// The shadow uses one dynamic strip instead of re-rendering the entire shadow map.
function travellingShadow(root,body,chest,head,legs){
 const positions=new Float32Array(12*12),indices=[]
 for(let i=0;i<12;i++){let b=i*4;indices.push(b,b+1,b+2,b+2,b+1,b+3)}
 const g=new T.BufferGeometry(),a=new T.BufferAttribute(positions,3)
 a.setUsage(T.DynamicDrawUsage);g.setAttribute('position',a);g.setIndex(indices)
 const normals=new Float32Array(positions.length)
 for(let j=1;j<normals.length;j+=3)normals[j]=1
 g.setAttribute('normal',new T.BufferAttribute(normals,3))
 const m=new T.MeshBasicMaterial({color:0x1c2530,side:T.DoubleSide,transparent:true,opacity:.37,depthWrite:false})
 m.userData.shadowRig=true;m.forceSinglePass=true
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=1;root.add(mesh)
 const p=new T.Vector3(),q=new T.Vector3(),inv=new T.Matrix4()
 return slope=>{
  root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert()
  const y=root.rotation.y,cs=Math.cos(y),sn=Math.sin(y),sx=night?.27:.73,sz=night?.19:.11
  let k=0
  function project(o,out,dy=0){
   out.set(0,dy,0).applyMatrix4(o.matrixWorld).applyMatrix4(inv)
   out.x+=(cs*sx-sn*sz)*out.y;out.z+=(sn*sx+cs*sz)*out.y
  }
  function strip(o,b,w,h,end=0){
   project(o,p);project(b,q,end)
   const dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz)||1
   function write(pt,d){
    const x=pt.x+dz*d/L,z=pt.z-dx*d/L
    positions[k++]=x;positions[k++]=.018-slope*z;positions[k++]=z
   }
   write(p,w);write(p,-w);write(q,h);write(q,-h)
  }
  strip(body,chest,.153,.24,.462);strip(chest,head,.16,.12,.08)
  for(const {thigh,shin,boot,arm,fore} of legs){
   strip(thigh,shin,.104,.074);strip(shin,boot,.076,.065)
   strip(boot,boot,.073,.064,-.103)
   strip(arm,fore,.078,.06);strip(fore,fore,.059,.035,-.369)
  }
  a.needsUpdate=true;g.boundingSphere=null
 }
}

const focusX=[55, 48, 51]
// Articulated walker, in metres. Local forward is -Z; joints are relative to the pelvis.
// Broken branch outlines remain visible through gaps in the crowns.
function forks8(x,y,z,size){
 const P=[],C=[],I=[]
 for(let j=0;j<7;j++){
  const a=x+2.399*j,dx=Math.sin(a)*size,dz=Math.cos(a)*size
  const base=y+size*(.27+.041*j),rad=size*.013
  for(let f of [-1,1]){
   const k=P.length/3
   P.push(x-rad,base,z,x+rad,base,z,x+.118*dx-rad*.48,base+.072*size,z+.118*dz,
    x+.118*dx+rad*.48,base+.072*size,z+.118*dz,
    x+.24*dx+.063*f*dz,base+size*(.186+.067*f),z+.24*dz-.063*f*dx)
   C.push(.033,.024,.016,.091,.063,.044,.054,.032,.022,.114,.082,.066,.107,.07,.05)
   I.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)
  }
 }
 const f=sc.userData.limbs8??={P:[],C:[],I:[]},n=f.P.length/3
 f.P.push(...P);f.C.push(...C);f.I.push(...I.map(k=>k+n))
}
function finishForks8(){
 const f=sc.userData.limbs8
 if(f){facets(f.P,f.C,f.I);delete sc.userData.limbs8}
}
function expeditionWalker(scene,swatch){
 const root=new T.Group(),body=new T.Group(),chest=new T.Group(),headNode=new T.Group()
 scene.add(root);root.add(body);body.add(chest);chest.add(headNode)
 headNode.position.set(0,.624,-.036)
 const fabric=new Map(),parts=[],rig=[]
 const surface=color=>{
  if(!fabric.has(color)){
   const kind=color===coat?12:[trousers,pack,hat].includes(color)?13:color===leather?14:-1
   fabric.set(color,stampMaterial(new T.MeshStandardMaterial({color,roughness:color===skin?.57:.8}),kind))
  }
  return fabric.get(color)
 }
 function piece(parent,shape,color,x,y,z){
  const obj=new T.Mesh(shape,surface(color))
  obj.position.set(x,y,z);obj.receiveShadow=true;parent.add(obj);return obj
 }
 function joint(parent,x,y,z){const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
 // Rings allow tapered sleeves, a sculpted torso, shoes and cloth seams.
 function form(parent,col,x,y,z,profile,n=gl?16:9){
  const sewn=[coat,pack,trousers,leather,hat].includes(col)
  const cloth=sewn&&col!==leather
  if(cloth&&gl)n=Math.max(n,21)
  if(cloth&&profile.length>=5){
   const rings=[]
   profile.forEach((r,i)=>{
    if(i&&r[0]-profile[i-1][0]>.074){
     const p=profile[i-1]
     for(let k=1;k<=3;k++){
      const t=k/4
      rings.push([0,1,2,3].map(j=>((p[j]||0)*(1-t)+(r[j]||0)*t)))
     }
    }
    rings.push(r)
   })
   profile=rings
  }
  let points=[],idx=[],uv=[]
  const stride=n+1,low=profile[0][0],span=Math.max(.01,profile.at(-1)[0]-low)
  profile.forEach(([h,w,d,b=0],j)=>{
   for(let k=0;k<=n;k++){
    const a=k*2*Math.PI/n
    const wrinkle=cloth?1+.03*Math.sin(a*5+h*14)+.028*Math.cos(a*3-h*57)+.017*Math.sin(19*a+h*9):1
    const brim=col===hat&&w>.16?.012*Math.cos(a*2)+.004*Math.cos(a*5):0
    points.push(w*Math.sin(a)*wrinkle,h+brim,d*Math.cos(a)*wrinkle+b)
    uv.push(k/n*2,(h-low)/span)
    if(j&&k<n){const p=(j-1)*stride+k,q=p+1
     idx.push(p,q,p+stride,q,q+stride,p+stride)}
   }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(idx);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
  const normals=geo.attributes.normal
  for(let i=0;i<profile.length;i++){
   const k=i*stride,m=k+n,dir=new T.Vector3().fromBufferAttribute(normals,k).add(new T.Vector3().fromBufferAttribute(normals,m)).normalize()
   normals.setXYZ(k,dir.x,dir.y,dir.z);normals.setXYZ(m,dir.x,dir.y,dir.z)
  }
  return piece(parent,geo,col,x,y,z)
 }
 const oval=(par,c,x,y,z,w,h,d)=>form(par,c,x,y,z,[[-h,0,0],[-.65*h,.8*w,.8*d],[0,w,d],[.7*h,.76*w,.76*d],[h,0,0]])
 const bar=(par,c,x,y,z,w,h,d)=>piece(par,new T.BoxGeometry(w,h,d),c,x,y,z)
 const zip=0x362f29,sole=0x292832,leather=0x854832,skin=0xcf8c61,trousers=0x28313a,hat=0xd5a45a,coat=0xbc4b2d,pack=0x354e51,webbing=0x232b2b
 // Separate named fabric slots for the Seoul wardrobe.
 const tint=(m,k)=>{parts.push([m.material,k]);return m}
 form(body,trousers,0,0,0,[[-.068,.166,.091],[.044,.179,.136],[.132,.145,.1]])
 tint(form(chest,coat,0,0,0,[[-.012,.164,.105],[.01,.201,.149],[.052,.206,.153],[.084,.192,.137],[.104,.196,.147],[.19,.163,.13],[.31,.18,.147],[.412,.202,.146],[.465,.226,.113],[.5,.199,.096],[.548,.081,.08],[.56,0,0]]),0)
 form(chest,zip,0,.006,0,[[0,.204,.151],[.018,.206,.154]])
 bar(chest,zip,0,.286,-.143,.012,.48,.01)
 oval(chest,skin,0,.55,-.03,.067,.115,.065)
 tint(form(chest,coat,0,.452,.032,[[0,.163,.112],[.044,.178,.162],[.107,.15,.158],[.14,.096,.108]]),0)
 // Head, ears, hair, shaded visor and trail hat.
 form(headNode,skin,0,0,0,[[-.1,.018,.027,-.06],[-.083,.043,.057,-.041],[-.057,.068,.081,-.019],[-.015,.079,.099,-.005],[.011,.084,.105],[.03,.086,.099],[.051,.09,.106],[.081,.092,.101],[.14,.069,.076],[.16,0,0]],gl?20:10)
 oval(headNode,0x30251f,0,.06,.039,.097,.119,.085)
 form(headNode,skin,0,0,-.099,[[-.023,.012,.008,0],[-.013,.017,.021,-.003],[.004,.011,.017],[.036,.009,.005]])
 form(headNode,0x33271d,0,.058,.012,[[0,.093,.087,.024],[.025,.098,.11],[.077,.09,.093],[.102,.064,.078]])
 bar(headNode,0x764036,0,-.034,-.099,.038,.005,.005)
 tint(form(headNode,hat,0,.09,0,[[-.001,.097,.096],[-.008,.185,.202,-.014],[.006,.186,.202,-.014],[.028,.113,.126],[.091,.105,.116],[.115,.089,.094],[.122,0,0]],gl?28:14),1)
 form(headNode,leather,0,.09,0,[[.022,.119,.132],[.048,.114,.126]])
 // Pack with a storm flap, top loop, roll, lash straps and side flask.
 tint(form(chest,pack,0,.074,.164,[[0,0,0],[.018,.136,.092],[.054,.157,.106],[.35,.157,.116],[.415,.144,.11],[.449,0,0]],12),2)
 tint(form(chest,pack,0,.343,.179,[[0,.154,.118],[.035,.168,.123],[.121,.156,.112],[.151,.086,.066],[.156,0,0]]),2)
 bar(chest,webbing,0,.502,.177,.112,.024,.025)
 bar(chest,leather,0,.404,.301,.061,.049,.012)
 bar(chest,0xf7ca7b,0,.402,.309,.026,.012,.005)
 oval(chest,0x526465,0,.178,.252,.132,.083,.041)
 for(const s of [-1,1]){
  oval(headNode,skin,s*.087,.013,.004,.018,.034,.019)
  oval(headNode,0xf4dfc9,s*.033,.023,-.094,.015,.005,.005)
  oval(headNode,0x36241c,s*.033,.023,-.098,.006,.0052,.003)
  bar(headNode,0x432f24,s*.034,.038,-.096,.033,.005,.005).rotation.z=-s*.11
  oval(headNode,0x31261e,s*.082,.035,.003,.012,.046,.04)
  bar(chest,webbing,s*.18,.29,.073,.018,.036,.237).rotation.x=.17
  bar(chest,0xb1aa93,s*.186,.28,.153,.018,.049,.046)
  bar(chest,webbing,s*.193,.28,.153,.014,.026,.027)
  bar(chest,0x8a9180,s*.111,.426,.288,.074,.014,.023).rotation.y=s*.5
  bar(chest,webbing,s*.145,.36,-.095,.043,.318,.03).rotation.z=s*.11
  bar(chest,webbing,s*.093,.257,.291,.025,.207,.012)
  bar(chest,0xc0a176,s*.093,.292,.301,.035,.04,.012)
  bar(chest,webbing,s*.093,.293,.308,.017,.015,.007)
  if(s===1){
   form(chest,0x92acb2,.162,.124,.166,[[0,.042,.042],[.174,.043,.043],[.19,.029,.029]])
   form(chest,zip,.162,.314,.166,[[0,.031,.031],[.031,.031,.031],[.032,0,0]])
  }
  const thigh=joint(body,s*.097,0,0),shin=joint(thigh,0,-.429,0),boot=joint(shin,0,-.409,0)
  form(thigh,trousers,0,0,0,[[-.455,.064,.069],[-.398,.072,.078],[-.35,.084,.087],[-.19,.09,.105],[-.053,.097,.119],[.04,.078,.092]])
  oval(shin,0x303a41,0,0,-.017,.069,.07,.07)
  form(shin,trousers,0,0,0,[[-.404,.06,.069],[-.35,.061,.072],[-.324,.056,.063],[-.164,.074,.09,.018],[-.079,.066,.075],[-.01,.069,.074]])
  form(boot,leather,0,0,0,[[-.068,.071,.145,-.061],[-.025,.071,.147,-.065],[-.003,.062,.111,-.03],[.049,.058,.073],[.085,.064,.08],[.091,.043,.05]])
  form(boot,sole,0,0,0,[[-.101,0,0,-.058],[-.1,.073,.143,-.06],[-.065,.076,.151,-.06],[-.056,.066,.124,-.06]])
  bar(boot,0xc5ae88,0,-.057,.085,.086,.014,.012)
  const arm=joint(chest,s*.215,.441,0),fore=joint(arm,0,-.293,0)
  arm.rotation.z=s*.107
  tint(form(arm,coat,0,0,0,[[-.314,.063,.067],[-.27,.074,.079],[-.25,.069,.079],[-.105,.081,.09],[0,.082,.089],[.048,.051,.062],[.062,0,0]]),0)
  tint(form(fore,coat,0,0,0,[[-.257,.045,.049],[-.234,.054,.057],[-.21,.052,.059],[-.117,.07,.078],[0,.066,.074],[.037,.04,.055]]),0)
  form(fore,webbing,0,-.256,0,[[-.019,.046,.048],[.01,.047,.049]])
  oval(fore,skin,0,-.304,0,.027,.049,.043)
  for(let f=0;f<4;f++){
   const tip=-.362+Math.abs(f-1.15)*.006
   oval(fore,skin,-s*.008,tip,(f-1.5)*.018,.013,.038,.011)
  }
  for(let k=0;k<4;k++){
   bar(boot,0xcab599,0,.039-k*.015,-.091-k*.022,.11,.011,.014).rotation.z=(k%2?1:-1)*.16
   bar(boot,sole,0,-.098,-.162+k*.062,.145,.016,.034)
  }
  form(shin,0x243038,0,-.34,.001,[[0,.063,.073],[.014,.065,.074],[.023,.062,.073]])
  form(arm,0x344147,0,-.168,0,[[0,.084,.093],[.017,.083,.092]])
  oval(fore,skin,-s*.022,-.311,-.036,.015,.042,.015)
  rig.push({s,thigh,shin,boot,arm,fore})
 }
 // Compression straps, rolled weather cover and stitched patch.
 for(let side of [-1,1]){
  bar(chest,webbing,side*.11,.125,.294,.014,.15,.014)
  bar(chest,0xb8a77d,side*.11,.126,.304,.026,.032,.009)
  bar(chest,webbing,side*.11,.126,.311,.014,.018,.008)
 }
 const roll=piece(chest,new T.CylinderGeometry(.049,.049,.341,12),0x79755b,0,.019,.209)
 roll.rotation.z=Math.PI/2
 for(let i of [-1,1])piece(chest,new T.CylinderGeometry(.052,.052,.03,12),webbing,.099*i,.019,.209).rotation.z=Math.PI/2
 bar(chest,0xefe0ae,0,.263,.31,.075,.041,.006)
 bar(chest,0x374a44,-.009,.261,.316,.033,.021,.005).rotation.z=.55
 bar(chest,0x374a44,.008,.261,.316,.033,.021,.005).rotation.z=-.55
 // Topographic seams follow the curve of the backpack.
 for(let side of [-1,1]){
  for(let j=0;j<3;j++)bar(chest,0x2b312d,side*.154,.165+j*.058,.21,.018,.016,.147).rotation.z=side*.11
  bar(chest,0x313c3a,side*.096,.09,.28,.018,.12,.018)
 }
 // Reinforced pockets, storm flap edge, shoulder tabs and a mesh bottle
 // holder. Fine hardware is batched into the existing rigid trim.
 if(gl){
  for(const s of [-1,1]){
   bar(chest,0x4d5e56,.13*s,.339,.28,.014,.087,.017).rotation.z=.19*s
   bar(chest,0xd9c58f,.124*s,.378,.294,.043,.019,.014).rotation.y=s*.35
   bar(chest,0x36403c,.052*s,.317,.284,.107,.013,.016).rotation.z=.066*s
   bar(chest,0x856643,.011*s,.302,.299,.007,.043,.008).rotation.z=s*.28
   bar(chest,0x33271d,.098*s,.51,.092,.043,.03,.132).rotation.x=-.25
   bar(headNode,0x4e4135,.086*s,-.011,-.011,.004,.147,.006).rotation.z=-s*.36
   for(let k=0;k<4;k++){
    bar(chest,0xd9c197,s*(.033+k*.017),.314+.002*k,.295,.01,.003,.006)
   }
   if(s>0)for(let j=0;j<3;j++)bar(chest,0x273533,.162,.142+.042*j,.207,.088,.014,.009)
  }
  for(let f=-1;f<=1;f++)bar(chest,0x344444,.162+f*.028,.184,.211,.008,.103,.011)
 }
 const castFootprint=travellingShadow(root,body,chest,headNode,rig)
 root.userData.colorize=colors=>parts.forEach(([m,k])=>m.color.set(colors[k]).multiplyScalar(m.userData.bound?1.93:1))
 root.userData.stride=(phase,motion,slope=0)=>{
  const sn=Math.sin(phase),cs=Math.cos(phase)
  // The load transfers over the supporting foot. Project both heel and
  // toe against the grade, and shorten the step when climbing.
  const grade=Math.atan(slope),step=motion*Math.max(.21,.343-.42*Math.abs(grade))
  const stride=step*sn
  const roll=-.031*cs*motion
  const rest=.922-.044*sn*sn*motion
  const back=Math.sqrt(.835**2-stride**2)+.102-Math.abs(slope*stride)
  body.position.set(-.034*cs*motion,Math.min(rest,back),0)
  body.rotation.y=.115*sn*motion;body.rotation.z=roll
  chest.rotation.y=-.219*sn*motion
  chest.rotation.z=.061*cs*motion;chest.rotation.x=-.054-(.051+.29*grade)*motion
  headNode.rotation.y=.083*sn*motion;headNode.rotation.x=.057+(.028+.21*grade)*motion
  headNode.rotation.z=-.021*cs*motion
  for(const {s,thigh,shin,boot,arm,fore} of rig){
   const turn=s*sn*motion,sw=Math.max(0,cs*s)*motion
   const pitch=.24*turn**3-.26*sw,start=pitch<0?.203:.083
   const clearance=.102*Math.cos(pitch)+start*Math.abs(Math.sin(pitch))
   const reach=stride*s,high=body.position.y+s*.097*roll-clearance-sw*sw*.116-reach*slope
   const bend=Math.acos(Math.max(-1,Math.min(1,(high*high+reach*reach-.429**2-.409**2)/(2*.429*.409))))
   thigh.rotation.x=Math.atan2(reach,high)+Math.atan2(.409*Math.sin(bend),.429+.409*Math.cos(bend))
   shin.rotation.x=-bend;boot.rotation.x=-thigh.rotation.x+bend+grade+pitch
   arm.rotation.x=-.355*turn-.085+.04*cs*s*motion
   fore.rotation.x=.245+motion*(.215+.17*grade)-.13*turn
   fore.rotation.y=-s*(.17+.08*sw)
  }
  if(root.visible)castFootprint(slope)
 }
 if(gl)mergeAccessories(root);root.userData.stride(0,0)
 if(swatch)root.userData.colorize(swatch)
 return root
}

// Continuous longitudinal and transverse coordinates used by terrain, props and feet.
let valley,waterway,coast,climb,bend,site,trailLength=46,focusDistance,walkPhase=0,headingNow=0,viewYaw=0,viewPitch=0,firstView=false,travel=0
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
function rolling(x,z){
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
 if(gl){lake.material.roughness=.29;lake.material.metalness=.13;sc.userData.water8=lake.material}
 // Short, foreshortened highlights break up the reflections on the water.
 const P=[],C=[],I=[],tint=new T.Color()
 for(let j=0;j<(gl?134:47);j++){
  const z=8+(j*14.711)%53,x=curve(z)+(j%2?1:-1)*(4.61+7.2*Math.abs(Math.sin(j*15.32)))
  const b=P.length/3,d=.16+.6*Math.abs(Math.cos(j*14.4))
  P.push(x-d,-.39,z,x,-.392,z+.071,x+d,-.387,z-.15,x+.061,-.381,z-.025)
  tint.set(night?0x46617a:dusk?0xaf9788:0x71aaac)
  for(const f of [.58,1.32,.53,.89])C.push(tint.r*f,tint.g*f,tint.b*f)
  I.push(b,b+1,b+3,b+3,b+1,b+2)
 }
 facets(P,C,I,true)
 for(let i=0;i<(gl?960:340);i++){
  const z=R()*73-12,x=(R()-.5)*70,shine=Math.abs(x-9+.12*z)<1+R()*3||night&&site.model==='bridge'&&Math.abs(x+10)<2.2
  if(z>11&&Math.abs(x-curve(z))<3.45)continue
  box(shine?glow:night?0x365179:dusk?0xb19581:0x6caaad,x,-.42,z,.12+R()*1.45,.012,.025+R()*.07,null,true)
 }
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
   const lamp=Math.exp(-.42*((z-6+45)%9-4.5)**2-2*(3.32-Math.abs(x))**2)
   shade.set(color).multiplyScalar(lum*(.99-.48*falloff**3+band*falloff))
   if(dusk||night)shade.lerp(new T.Color(0xffbb58),lamp*(wood?.16:.46))
   else if(!waterway){
    const leaves=Math.sin(z*1.24+x*1.94)*Math.cos(x*.72-z*.33)+.48*Math.cos(x*4-z*2.6)
    shade.multiplyScalar(.795+Math.sin(z*.76+x*.5)*.112+.155*leaves)
   }
   C.push(shade.r,shade.g,shade.b)
  }
  I.push(q,q+1,q+2,q,q+2,q+3)
 }
 for(let n=0;n<rows;n++){
  const z=10.5+n*course
  for(let k=0;k<tiles;k++){
   const a=6.8/tiles
   const tint=wood?pick([0xa27a58,0x976e52,0xb18a66,0xb0865e]):valley?pick([0xaa9881,0xb09b7f,0xb5a388]):pick([0xb7b1a6,0xbab4ad,0xb1aba0])
   const gap=valley&&!wood?0:.004
   strip(-3.4+k*a+gap,-3.4+(k+1)*a-gap,z,z+course-gap,tint,.88+R()*.08)
  }
 }
 facets(P,C,I,false,wood?2:valley?12:10)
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
 if(gl&&h>3)forks8(x,y,z,h)
 const type=night?3:autumn?1:Math.abs(Math.round(x+z))%2?0:4
 cyl(0x574537,x,y+h*.29,z,h*.026,h*.58,.42,7)
 for(let k=0;k<4;k++){
  const a=k*2.4+x,b=(.435+.121*k)*h
  const dx=h*.173*Math.sin(a),dz=h*.173*Math.cos(a)
  box(0x423725,x+dx*.45,y+b-.1*h,z+dz*.45,.028*h,.29*h,.027*h,null,false,0,a,-.71)
  canopy(x+dx,y+b,z+dz,h*(.55-.026*k),h*.46,type,k%3)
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
 const edge=[[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]]
 for(let s=0;s<4;s++){
  let seg=Math.ceil((s%2?w:d)*2.4)
  grid3(seg,4,(j,k)=>{
   const t=j/seg,q=k/4,dx=lerp3(edge[s][0],edge[s+1][0],t),dz=lerp3(edge[s][1],edge[s+1][1],t)
   const tip=Math.pow(Math.abs(dx*dz),4)*h*.168
   return [x+dx*w*(.5-.305*q),y+tip*(1-q)+h*Math.pow(q,1.52),z+dz*d*.5*(1-q),j%2?0x35404a:0x475462]
  },false,18).castShadow=true
  for(let j=0;j<seg;j++){
   const t=j/seg,dx=lerp3(edge[s][0],edge[s+1][0],t),dz=lerp3(edge[s][1],edge[s+1][1],t)
   ball(0x6c7270,x+dx*w*.5,y+Math.pow(Math.abs(dx*dz),4)*h*.168,z+dz*d*.5,.115,.1,.112)
  }
 }
 box(0x696d6e,x,y+h,z,w*.44,.16,.26)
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
  if(k===2||open)continue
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
  box(0x574538,x+side*1.26,3.38,z,.33,.19,4.96)
  box(0x664837,x+1.1*side,5.97,z,.54,.121,4.9)
  box(0x4b4e44,x+side,3.92,z,.38,.19,4.87)
  for(let k of [-1.35,0,1.35]){
   box(0x69584a,x+1.13*side,4.89,z,.17,.075,1.12)
   for(let edge of [-1,1])box(0x3b3029,x+1.14*side,4.89,z+edge*.55,.16,1.95,.076)
   box(night?0xf6b15e:0x3c5360,x+1.21*side,4.88,z+k,.12,1.84,1.06,null,night)
   box(0x564539,x+1.1*side,4.88,z+k,.14,1.84,.073)
  }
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
function besidePath(){
 const place=site.model
 if(place==='market')return
 const town=['hanok','temple','gate','fort'].includes(place)
 if(town)for(let j of [19,33,49])for(let s of [-1,1]){
  const z=j+s*2,x=curve(z)+s*9.2,h=heightAt(z)-.29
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
  const fs=place==='flowers',garden=fs||place==='field',forest=place==='bamboo'
  for(let s of [-1,1]){
   for(let j=0;j<(forest?112:18);j++){
    const z=10+R()*57,x=curve(z)+s*(4.75+R()*(forest?8:13)),y=rolling(x,z)-.12
    if(forest){
     let h=6+R()*8
     cyl(pick([0x365a33,0x536e31,0x405e36]),x,y+h/2,z,.09,h,.65,6)
     if(j%3===0)for(let k=0;k<9;k++)cyl(0x77874b,x,y+.81*k,z,.098,.047,1,6)
     ball(0x274837,x,y+h,z,1.7,1,1.6)
    }else if((!garden||Math.abs(x)>10)&&(!town||Math.abs(x)>14))fir(x,y,z,3.5+R()*5,D.slug==='jeonbuk')
   }
   for(let j=0;j<(gl?280:72);j++){
    const z=10.5+R()*56,x=curve(z)+s*(3.72+R()*3.08),y=rolling(x,z)
    const size=.17+R()*.45
    if(valley&&j%9===1)sculptRock(x,y-.07,z,size,size*1.3,size*1.34,0x918572)
    else ball(pick([0x455734,0x516335,0x5f793f,0x3d593a]),x,y+.09,z,size,.48*size,size)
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
function detail8(model){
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
  cyl(0x414b51,0,11.21,0,2,.084,1,32)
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
function assembleBatches(){
 finishForks8()
 for(const {geo,lit,sample=-1,arr} of batches.values()){
  const mat=lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.82,flatShading:false})
  stampMaterial(mat,sample);const m=new T.InstancedMesh(geo,mat,arr.length)
  arr.forEach(([tr,c],j)=>{m.setMatrixAt(j,tr);m.setColorAt(j,new T.Color(c))})
  m.castShadow=m.receiveShadow=!lit;indexBatch8(m);sc.add(m)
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
 walkPhase=travel=stepRate=viewYaw=viewPitch=headingNow=0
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
  const size=mobileView()?768:1536
  sunLight.shadow.mapSize.set(size,size);sunLight.shadow.normalBias=.036;sunLight.shadow.bias=-.00017
 }
 terrain6(idx,dusk)
 if(waterway)riverSurface()
 else grid3(58,63,(k,j)=>{
  const x=(k-29)*1.86,z=j*1.92-43
  const col=site.theme==='city'?0x85827c:site.model==='field'?0x708437:valley?0x657348:0x7f914f
  return [x,rolling(x,z),z,col,.79+.22*R()]
 },false,1)
 if(site.theme==='city'&&site.model!=='skyline')highRises(-29,.9)
 hikingPath();besidePath();destination(site);vergeDetail();assembleBatches()
 player=expeditionWalker(sc,[[0xca522c,0xe5b860,0x254955],[0x166461,0xe2c098,0x734a35],[0xe1a343,0xa53324,0x25394c]][idx])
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
function render(t,menu,shoot,x,z,moving){
 seals8.display(mode==='walk'&&!lensOpen&&!shoot&&!running6,t)
 if(menu)return
 const f=innerWidth/innerHeight,wx=curve(z)+x,h=heightAt(z),stride=Math.sin(walkPhase),bob=Math.cos(2*walkPhase)*stepRate
 const slope=(heightAt(z-1)-heightAt(z+1))*.5
 visitor8(sc,z,t,15,52,!shoot&&!lensOpen)
 player.visible=!shoot&&!firstView;player.position.set(wx,h+.013,z);player.rotation.y=headingNow
 player.userData.stride(walkPhase,stepRate,slope*Math.cos(headingNow))
 spin.forEach(o=>o.rotation.z=t*.42)
 const wave=sc.userData.water8?.map
 if(wave)wave.offset.set(.043*t,.018*t)
 coins.forEach((o,j)=>{o.rotation.y=t*1.8+j;o.position.y=heightAt(o.position.z)+1.11+.08*Math.sin(t*3+j);o.visible=!lensOpen&&!shoot&&!taken[j]})
 cam.fov=f<.8?69:58
 if(shoot){
  const wide=['bridge','arch','rock','crater','cliffs','falls','museum','skyline'].includes(site.model)
  const distance=Math.max(wide?24:17,(wide?19:10)/Math.max(.39,f))
  const target=['market','lake','reeds','flowers','pavilion','hanok','field'].includes(site.model)?3.7:6.2
  cam.position.set(Math.sin(viewYaw)*distance,Math.max(3,target*.85)+4,Math.cos(viewYaw)*distance)
  cam.lookAt(0,target+viewPitch*12,0)
 }else{
  let d=firstView?0:f<.75?4.92:5.32,angle=viewYaw+Math.atan2(curve(z+1.5)-curve(z-1.5),3)*.66
  let tx=wx+d*Math.sin(angle),tz=z+d*Math.cos(angle)
  if(!firstView){
   const across=Math.abs(tx-curve(tz))
   if(across>3.34){const ratio=Math.max(.2,(3.4-Math.abs(x))/Math.max(.1,across-Math.abs(x)));tx=lerp3(wx,tx,ratio);tz=lerp3(z,tz,ratio)}
  }
  const eye=firstView?1.6-bob*.018:Math.max(2.17-bob*.014,2.17+heightAt(tz)-h)
  if(!firstView&&Math.hypot(tx-wx,tz-z)<1.36)player.visible=false
  cam.position.set(tx+(firstView?.024*stride*stepRate:0),h+eye,tz)
  const pitch=firstView?-.043:-.118
  cam.rotation.set(pitch+.7*Math.atan(slope)+viewPitch,angle,0,'YXZ')
 }
 cam.zoom=lensZoom;cam.aspect=f;cam.updateProjectionMatrix();cam.updateMatrixWorld()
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
  const z=11+noise()*50,x=curve(z)+side*(3.57+noise()*1.99),h=rolling(x,z),size=.18+noise()*.38
  for(let j=0;j<6;j++){
   const X=x+.35*noise(),Z=z+.27*noise(),u=.024+noise()*.038,height=size*(.53+.53*noise()),a=X+noise()*.31-.14,b=Z+noise()*.22
   const V=P.length/3
   P.push(X-u,h-.028,Z,X+u,h-.028,Z,a,h+height,b)
   tint.set(j%3===0?0x7b8648:0x697845).multiplyScalar(.85+noise()*.39)
   for(let f of [.42,.57,1.74])C.push(tint.r*f,tint.g*f,tint.b*f)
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
