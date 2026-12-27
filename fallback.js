// Software path for devices without WebGL2. Reject off-screen instances,
// interpolate inverse depth and clip triangles crossing the near plane.
let frame,depth,pixels
// Exact 8-bit Eco shading table shared across materials and courses.
const ecoShade25=new Uint8Array(65536)
for(let ch=0;ch<256;ch++)for(let i=0;i<256;i++){
 ecoShade25[(ch<<8)+i]=Math.min(255,ch*((i*3+118)>>2)>>7)
}
// KW-X5. Use the same projected silhouette in the software renderer.
// Recover world X/Z from the unwrapped 0.16 / 0.288 water UV lattice.
function reflectX5(pixel,bank,wx,wz,luma){
 if(wz<.18||cam.position.z-wz<.46)return pixel
 const ratio=wz/(cam.position.z-wz),chop=(luma-128)*.0055
 const x=(wx+(wx-cam.position.x)*ratio+chop)*4+128
 const y=((cam.position.y-bank.level)*ratio+chop*.58)*4
 if(x<0||x>=256||y<0||y>=96)return pixel
 const off=4*((x|0)+256*(y|0)),b=bank.data
 if(!b[off+3])return pixel
 const weight=b[off+3]*(.0017+.000006*luma)*Math.min(1,wz*.5,(96-y)*.15,x*.16,(256-x)*.16)
 const i=1-weight
 const red=(pixel&255)*i+bank.srgb[b[off]]*weight
 const green=((pixel>>8)&255)*i+bank.srgb[b[off+1]]*weight
 const blue=((pixel>>16)&255)*i+bank.srgb[b[off+2]]*weight
 return 0xff000000|red|((green|0)<<8)|((blue|0)<<16)
}
function raster(a,b,c,color,w,h,texture){
 const bank=texture&&texture===surfaceTiles[11]?sc.userData.bankX5:null
 const ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1]
 const dy1=by-cy,dy2=cy-ay,dx1=cx-bx,dx2=ax-cx,area=dy1*dx2+dx1*(ay-cy)
 if(Math.abs(area)<.07)return
 const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
 const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
 if(x0>x1||y0>y1)return
 let du=dy1/area,dv=dy2/area,C=1/c[2],A=1/a[2]-C,B=1/b[2]-C
 let buf,mask,sz,uc,ua,ub,vc,va,vb,dxX5=0,dzX5=0
 if(texture){
  const level=Math.min(4,Math.max(0,Math.floor(Math.log2(Math.max(1,(a[2]+b[2]+c[2])*.133)))+(budget.tier===0?1:0)))
  buf=texture.levels[level];sz=256>>level;mask=sz-1
  uc=c[3]*sz*C;ua=a[3]*sz/a[2]-uc;ub=b[3]*sz/b[2]-uc
  vc=-c[4]*sz*C;va=-a[4]*sz/a[2]-vc;vb=-b[4]*sz/b[2]-vc
  if(texture===surfaceTiles[11]){
   const dt=sc.userData.motion24?.time.value||0
   const u=sz*((dt*.043)%1),v=sz*((dt*.018)%1)
   dxX5=u;dzX5=v
   uc+=u*C;ua+=u*A;ub+=u*B;vc-=v*C;va-=v*A;vb-=v*B
  }
 }
 const red=color&255,green=(color>>8)&255,blue=(color>>16)&255
 // Restrict expensive texture sampling to each scanline's intersection with
 // the triangle. Narrow triangles retain the simple, division-free loop.
 const spans=(x1-x0>=11),iy=dx1/area,jy=dx2/area
 const edge=-du-dv,eps=.000001
 const invU=du?1/du:0,invQ=dv?1/dv:0,invE=edge?1/edge:0
 for(let y=y0;y<=y1;y++){
  let u=du*(x0-cx)+iy*(y-cy),q=dv*(x0-cx)+jy*(y-cy)
  let from=0,to=x1-x0
  if(spans){
   if(du>0)from=Math.max(from,(-eps-u)*invU)
   else if(du<0)to=Math.min(to,(-eps-u)*invU)
   else if(u< -eps)continue
   if(dv>0)from=Math.max(from,(-eps-q)*invQ)
   else if(dv<0)to=Math.min(to,(-eps-q)*invQ)
   else if(q< -eps)continue
   if(edge>0)from=Math.max(from,(u+q-1-eps)*invE)
   else if(edge<0)to=Math.min(to,(u+q-1-eps)*invE)
   else if(u+q>1+eps)continue
   from=Math.ceil(from);to=Math.floor(to)
   if(from>to)continue
   u+=from*du;q+=from*dv
  }
  // For long Eco spans clipping already removed pixels outside the triangle.
  // Keep the original order of interpolation and the same inverse-depth test.
  if(spans&&texture&&!budget.tier){
   let k=y*w+x0+from
   const stop=y*w+x0+to
   for(;k<=stop;k++,u+=du,q+=dv){
    const d=u*A+q*B+C
    if(d<=depth[k])continue
    depth[k]=d
    const iz=1/d
    const ix=((u*ua+q*ub+uc)*iz+8388608)&mask,iy0=((u*va+q*vb+vc)*iz+8388608)&mask
    const l=buf[iy0*sz+ix]
    pixels[k]=0xff000000|ecoShade25[(red<<8)+l]|(ecoShade25[(green<<8)+l]<<8)|(ecoShade25[(blue<<8)+l]<<16)
    if(bank)pixels[k]=reflectX5(pixels[k],bank,((u*ua+q*ub+uc)*iz-dxX5)/(sz*.16),-((u*va+q*vb+vc)*iz+dzX5)/(sz*.288),l)
   }
   continue
  }
  for(let x=from,k=y*w+x0+from;x<=to;x++,k++,u+=du,q+=dv){
   if(!spans&&(u< -eps||q< -eps||u+q>1+eps))continue
   let d=u*A+q*B+C
   if(d<=depth[k])continue
   depth[k]=d
   if(!texture){
    pixels[k]=color
    continue
   }
   const zTex=1/d,u0=((u*ua+q*ub+uc)*zTex+8388608)&mask,v0=((u*va+q*vb+vc)*zTex+8388608)&mask
   let luma=buf[v0*sz+u0]
   // Bilinear filtering for the closest surfaces. Leave Eco on a single fetch.
   if(budget.tier&&d>.105){
    const U=(u*ua+q*ub+uc)*zTex,V=(u*va+q*vb+vc)*zTex
    const fx=U-Math.floor(U),fy=V-Math.floor(V),u1=(u0+1)&mask,v1=(v0+1)&mask
    const low=buf[v1*sz+u0]
    luma=(luma+(buf[v0*sz+u1]-luma)*fx)*(1-fy)+(low+(buf[v1*sz+u1]-low)*fx)*fy
   }
   const f=(luma*3+118)>>2
   pixels[k]=0xff000000|Math.min(255,red*f>>7)|(Math.min(255,green*f>>7)<<8)|(Math.min(255,blue*f>>7)<<16)
    if(bank)pixels[k]=reflectX5(pixels[k],bank,((u*ua+q*ub+uc)*zTex-dxX5)/(sz*.16),-((u*va+q*vb+vc)*zTex+dzX5)/(sz*.288),luma)
  }
 }
}
// Tabulate the sRGB transfer once. Avoid three power functions per triangle.
const transfer7=Uint8Array.from({length:16385},(_,k)=>{
 // Soft shoulder before 8-bit conversion leaves headroom for the
 // software renderer's existing detail and grain modulation.
 const x=k/8192,c=x<.57?x+.0028*(1-x/.57):.57+(x-.57)*.43/x
 return Math.round(255*(c<.0031308?c*12.92:1.055*Math.pow(c,.41666)-.055))
})
const channel7=c=>transfer7[Math.min(16384,Math.max(0,Math.round(8192*c)))]
function painter(){
 const w=cv.width,h=cv.height,pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),world=new T.Matrix4(),m=new T.Matrix4(),col=new T.Color(),normal=v(0,0,0),sun=v(-.6,.76,-.23),fog=sc.fog.color
 if(!frame||frame.width!==w||frame.height!==h){frame=ctx.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h)}
 const key=sc.userData.air8?.sun
 if(key)sun.subVectors(key.position,key.target.position).normalize()
 const density=sc.fog.density||.008
 const keyW9=sc.userData.air8?.keyW9||[.34,.37,.42,.86,.79,.73],gainW9=night?.61:1
 pixels.fill(0);depth.fill(0);sc.updateMatrixWorld()
 const frustum=new T.Frustum().setFromProjectionMatrix(pv),bound=new T.Sphere(),tint=new T.Color()
 const norm25=new T.Matrix3()
 // Reuse the two near-plane crossings for each clipped triangle.
 const poly25=new Array(4),edge25=[[0,0,0,0,0],[0,0,0,0,0]]
 let used25=0,out25=0
 function push25(p,q){
  if(p[2]>=.09)poly25[out25++]=p
  if((p[2]>=.09)===(q[2]>=.09))return
  const s=(.09-p[2])/(q[2]-p[2]),v=edge25[used25++]
  v[0]=(p[0]*p[2]*(1-s)+q[0]*q[2]*s)/.09
  v[1]=(p[1]*p[2]*(1-s)+q[1]*q[2]*s)/.09
  v[2]=.09;v[3]=p[3]+s*(q[3]-p[3]);v[4]=p[4]+s*(q[4]-p[4])
  poly25[out25++]=v
 }
 sc.traverseVisible(obj=>{
 if(!obj.isMesh)return
 const g=obj.geometry,arr=g.attributes.position,n=g.attributes.normal,rgb=g.attributes.color,indices=g.index?.array,len=indices?.length||arr.count
 if(!g.boundingSphere)g.computeBoundingSphere()
 const pts=g.userData.points??=Array.from({length:arr.count},()=>[0,0,0,0,0])
 const codes25=g.userData.codes25??=new Uint8Array(arr.count)
 const pos25=arr.array,plain25=!arr.isInterleavedBuffer&&!arr.normalized&&arr.itemSize===3&&!arr.isFloat16BufferAttribute
 const unit25=obj.isInstancedMesh&&g.type==='BoxGeometry'&&arr.count===24&&indices?.length===36&&obj.material.side===T.FrontSide&&g.parameters.width===1&&g.parameters.height===1&&g.parameters.depth===1
 const uv=g.attributes.uv,tx=uv&&surfaceTiles[obj.material.userData.sample]
 const range=budget.tier===0?28:54
 for(let k=0;k<(obj.isInstancedMesh?obj.count:1);k++){
 const cached25=obj.userData.cpu25?.[k]
 if(!cached25){
  if(obj.isInstancedMesh)obj.getMatrixAt(k,world);else world.copy(obj.matrixWorld)
  bound.copy(g.boundingSphere).applyMatrix4(world)
 }else bound.copy(cached25)
 if(!frustum.intersectsSphere(bound))continue
 const delta=bound.center.distanceToSquared(cam.position)
 if(!budget.tier&&obj.isInstancedMesh&&delta>1100&&bound.radius<.78)continue
 if(obj.isInstancedMesh&&bound.radius*bound.radius*h*h<delta*(budget.tier===0?12:2.15))continue
 if(cached25)obj.getMatrixAt(k,world)
 if(obj.isInstancedMesh)obj.getColorAt(k,col);else col.copy(obj.material.color)
 const activeTexture=tx&&(delta<range*range||bound.radius>6)?tx:null
 const M=world.elements
 const sx=obj.isInstancedMesh&&activeTexture?Math.max(1,Math.round(Math.max(Math.abs(M[0]),Math.abs(M[8]))*.4)):1
 const sy=obj.isInstancedMesh&&activeTexture?Math.max(1,Math.round(Math.abs(M[5])*.4)):1
 norm25.getNormalMatrix(world);m.multiplyMatrices(pv,world)
 const E=m.elements
 // Only cull complete faces of orthogonal unit boxes beyond the near plane.
 // Let the original clipper handle close crossings and reflected transforms.
 let skip25=0
 if(unit25&&E[15]>.091+.5*(Math.abs(E[3])+Math.abs(E[7])+Math.abs(E[11]))&&world.determinant()>0){
  const dx=cam.position.x-M[12],dy=cam.position.y-M[13],dz=cam.position.z-M[14]
  for(let face=0;face<3;face++){
   const i=face*3,N=norm25.elements
   const facing=dx*N[i]+dy*N[i+1]+dz*N[i+2]
   if(facing<.49999)skip25|=1<<(face*2)
   if(facing>-.49999)skip25|=2<<(face*2)
  }
 }
 
 for(let j=0;j<arr.count;j++){
  if(skip25&&(skip25&(1<<(j>>2)))){j+=3;continue}
  const x=plain25?pos25[3*j]:arr.getX(j),y=plain25?pos25[3*j+1]:arr.getY(j),z25=plain25?pos25[3*j+2]:arr.getZ(j)
  const d=E[3]*x+E[7]*y+E[11]*z25+E[15]||.0001
  const t=pts[j],px25=w*(.5+.5*(E[0]*x+E[4]*y+E[8]*z25+E[12])/d),py25=h*(.5-.5*(E[1]*x+E[5]*y+E[9]*z25+E[13])/d)
  t[0]=px25;t[1]=py25;t[2]=d
  // Behind the eye the projected half-space test changes sign.
  codes25[j]=d>=.09?(px25<0?1:px25>w?2:0)|(py25<0?4:py25>h?8:0):
   16|((px25*d<-.0001)?1:(px25-w)*d>.0001?2:0)|((py25*d<-.0001)?4:(py25-h)*d>.0001?8:0)
  if(activeTexture){t[3]=uv.getX(j)*sx;t[4]=uv.getY(j)*sy}
 }
 for(let j=0;j<len;j+=3){
 if(skip25&&(skip25&(1<<((j/6)|0)))){j+=3;continue}
 const id=indices?indices[j]:j,ib=indices?indices[j+1]:j+1,ic=indices?indices[j+2]:j+2
 if(codes25[id]&codes25[ib]&codes25[ic])continue
 const cut=(codes25[id]|codes25[ib]|codes25[ic])&16
 const a=pts[id],b=pts[ib],c=pts[ic]
 if(!cut&&(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])>=0&&obj.material.side!==T.DoubleSide)continue
 const z=(a[2]+b[2]+c[2])/3
 if(rgb)tint.fromBufferAttribute(rgb,id);else tint.copy(col)
 if(!obj.material.isMeshBasicMaterial){
  normal.fromBufferAttribute(n,id).applyNormalMatrix(norm25)
  // A two-sided surface receives the key on the visible face. An
  // absolute dot product would also light its sheltered side.
  if(obj.material.side===T.DoubleSide&&(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])>=0)normal.negate()
  const nSunW9=Math.max(0,normal.dot(sun))
  const nSkyW9=.93+.21*normal.y
  tint.r*=gainW9*(keyW9[0]*nSkyW9+keyW9[3]*nSunW9)
  tint.g*=gainW9*(keyW9[1]*nSkyW9+keyW9[4]*nSunW9)
  tint.b*=gainW9*(keyW9[2]*nSkyW9+keyW9[5]*nSunW9)
 }
 const mist=z*z*density*density
 tint.lerp(fog,Math.min(.94,mist/(1+.65*mist)))
 const color=0xff000000|(channel7(tint.b)<<16)|(channel7(tint.g)<<8)|channel7(tint.r)
 if(!cut)raster(a,b,c,color,w,h,activeTexture)
 else{
  used25=out25=0
  push25(a,b);push25(b,c);push25(c,a)
  raster(poly25[0],poly25[1],poly25[2],color,w,h,activeTexture)
  if(out25===4)raster(poly25[0],poly25[2],poly25[3],color,w,h,activeTexture)
 }
 }} })
 foliagePixels(pv,w,h);if(budget.tier>0)finishPixels(w,h)
 flakes23(w,h,pv)
 ctx.putImageData(frame,0,0)
}

// Seeded foliage cutouts, layered around each crown in world space. The CPU
// path samples the same RGBA atlas and tests every fragment against depth.
function canopy(x,y,z,w,h,theme,variant=0){
 const bank=sc.userData.canopies??=new Map(),key=theme*3+variant
 if(!bank.has(key)){
  let n=theme===5?96:192,buf=new Uint8Array(n*n*4),seed=3789+variant*419
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const palettes=[
   [0x1b2b1d,0x334327,0x536735,0x788d45,0xb2bd65],
   [0x47251b,0x87381c,0xb55221,0xd9842f,0xffbb43],
   [0x594245,0x96696c,0xd29ca4,0xf8d5d4,0xfff6ee],
   [0x091a23,0x112f36,0x103636,0x26504f,0x56705a],
   [0x152624,0x253a2d,0x39573c,0x5d7941,0x96a957],
   [0xffb458]
  ][theme]
  function paint(u,v,r,c,lum){
   for(let yy=Math.floor(v-r);yy<=v+r;yy++)for(let xx=Math.floor(u-r*1.32);xx<=u+r*1.32;xx++){
    if(xx<0||xx>=n||yy<0||yy>=n||((xx-u)*.77)**2+(yy-v)**2>r*r)continue
    const p=4*(yy*n+xx)
    buf[p]=Math.min(255,(c>>16)*lum);buf[p+1]=Math.min(255,((c>>8)&255)*lum);buf[p+2]=Math.min(255,(c&255)*lum);buf[p+3]=255
   }
  }
  if(theme===5){
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    let a=4*(j*n+i),r=Math.min(1,Math.hypot(i-48,j-48)/48)
    buf[a]=255;buf[a+1]=180;buf[a+2]=76;buf[a+3]=Math.round(136*(1-r)**3)
   }
  }else{
   // KW-W9. Each shoot carries its own leaf groups and shadow.
   // The open spaces between neighbouring shoots survive mip filtering.
   const buds=[],spruce=theme===4,flower=theme===2
   const tilt=(variant-1)*.12
   for(let j=0;j<(spruce?11:12);j++){
    const d=.68+.24*rnd(),a=(j+variant*.23)*2.4
    const side=j%2?1:-1,level=Math.floor(j/2)
    const dx=spruce?side*(67-8.3*level)*d:Math.sin(a)*d*(flower?65:60)
    const y=spruce?60+level*19+rnd()*9:103+Math.cos(a)*d*57
    for(let k=0;k<4;k++){
     const t=.26+.23*k,u=96+dx*t+tilt*(y-92),v=(spruce?y+16:92)+(spruce?-16:y-92)*t
     const r=(15+rnd()*9)*(1-.105*k)*(spruce?1-.055*level:1)
     const cx=u+rnd()*13-6,cy=v+rnd()*15-7
     buds.push({cx,cy,r,depth:rnd()*.22+.47*t+.001*cy})
     if(k>0)continue
     for(let i=0;i<=52;i++){
      const p=i/52
      paint(96+dx*p+tilt*(y-92)*p,84+(y-84)*p+Math.sin(p*3.14)*(spruce?6:3),
       1.18-.71*p,0x413728,theme===3?.5:1)
     }
    }
   }
   buds.sort((a,b)=>a.depth-b.depth)
   // Bake individual leaf facets once per shared texture. The front and
   // back halves catch different light, with a thin vein along the midrib.
   const stamps=[],needle=theme===4||theme===3
   for(let k=0;k<24;k++){
    const a=k*Math.PI/8,cs=Math.cos(a),sn=Math.sin(a)
    const length=(2.15+(k>>3)*.94)*(needle?1.16:1)
    const width=length*(needle?.39:theme===2?.72:.58)
    const stamp=[]
    for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){
     const along=(x*cs+y*sn)/length,across=(y*cs-x*sn)/width
     if(along*along+Math.abs(across)**1.58>1)continue
     const vein=Math.abs(across)<.11
     const lit=vein?1.11:across>0?1.01+.13*cs:.91-.1*cs
     stamp.push(x,y,lit-.052*Math.abs(along))
    }
    stamps.push(stamp)
   }
   for(let {cx,cy,r,depth} of buds){
    const side=cx<96?-1:1
    for(let l=0;l<12;l++){
     const angle=l*2.4+variant,rho=Math.sqrt(rnd())*.88
     const u=Math.sin(angle)*rho,v=Math.cos(angle)*rho
     const X=cx+r*u*1.16,Y=cy+r*(spruce?.52*v-.36*u*side:v)
     const light=.46+(cy-96)*.0034-.087*u+.17*v+.20*(rnd()-.5)+.13*(depth-.5)
     for(let k=0;k<10;k++){
      const jitter=rnd()*6.283,d=Math.sqrt(rnd())
      const x=Math.round(X+Math.cos(jitter)*d*r*.36)
      const y=Math.round(Y+Math.sin(jitter)*d*r*(spruce?.22:.34))
      const f=light+.23*(rnd()-.5)+.12*Math.sin(jitter)*d
      const c=palettes[Math.max(0,Math.min(4,Math.floor(f*5)))]
      const size=Math.floor(rnd()*3)
      const turn=Math.floor(8*((spruce?-.14*side:.27*u+.14*v)+.49*rnd()-.23))&7
      const stamp=stamps[size*8+turn],sun=.85+rnd()*.27-.063*d*d
      for(let j=0;j<stamp.length;j+=3){
       const xx=x+stamp[j],yy=y+stamp[j+1]
       if(xx<0||xx>=n||yy<0||yy>=n)continue
       const p=(yy*n+xx)*4,g=sun*stamp[j+2]
       buf[p]=Math.min(255,(c>>16)*g);buf[p+1]=Math.min(255,((c>>8)&255)*g)
       buf[p+2]=Math.min(255,(c&255)*g);buf[p+3]=255
      }
     }
    }
   }
  }
  const tex=new T.DataTexture(buf,n,n,T.RGBAFormat)
  // First and last occupied texel in each row. Seasonal changes only
  // touch RGB, so this small index is valid through every weather switch.
  if(!gl){
   const bounds=tex.userData.rowsX4=new Uint8Array(n*2)
   for(let j=0;j<n;j++){
    let l=0,r=n
    const base=4*j*n+3
    while(l<n&&!buf[base+4*l])l++
    while(r>l&&!buf[base+4*(r-1)])r--
    bounds[2*j]=l;bounds[2*j+1]=r
   }
  }
  tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
  const mat=new T.SpriteMaterial({map:tex,transparent:theme===5,alphaTest:theme===5?0:.42,depthWrite:theme!==5,blending:theme===5?T.AdditiveBlending:T.NormalBlending})
  bank.set(key,mat)
 }
 const s=new T.Sprite(bank.get(key));s.position.set(x,y,z);s.scale.set(w,h,1);s.userData.lightHalo=theme===5
 sc.add(s)
}
function foliagePixels(pv,w,h){
 const q=new T.Vector4(),scale=.5*h*cam.projectionMatrix.elements[5]
 for(const obj of sc.children){
  if(!obj.isSprite||!obj.visible)continue
  const p=obj.position,motion=sc.userData.motion24
  const sway=motion&&!obj.userData.lightHalo?motion.wind.value*obj.scale.x*.57*Math.sin(p.x*.32+p.z*.17+motion.time.value*1.46):0
  q.set(p.x+sway,p.y,p.z,1).applyMatrix4(pv)
  if(q.w<.25)continue
  const d=1/q.w,W=scale*obj.scale.x*d,H=scale*obj.scale.y*d,l=(1+q.x*d)*w/2-W/2,t=(1-q.y*d)*h/2-H/2
  const x1=Math.max(0,Math.ceil(l)),x2=Math.min(w,Math.ceil(l+W)),y1=Math.max(0,Math.ceil(t)),y2=Math.min(h,Math.ceil(t+H))
  if(x1>=x2||y1>=y2)continue
  const {width:n,data:b}=obj.material.map.image,glow=obj.userData.lightHalo,f=Math.min(.68,q.w*q.w*.000066)
  const rows=obj.material.map.userData.rowsX4
  for(let y=y1;y<y2;y++){
   const line=n-1-Math.floor((y-t)*n/H),row=line*n
   // Expand one pixel to cover rounding at the edge of the projected cutout.
   const start=rows?Math.max(x1,Math.floor(l+rows[2*line]*W/n)):x1
   const end=rows?Math.min(x2,1+Math.ceil(l+rows[2*line+1]*W/n)):x2
   for(let x=start,k=y*w+start;x<end;x++,k++){
    if(d<=depth[k])continue
    const u=(row+Math.floor((x-l)*n/W))*4,alpha=b[u+3]
    if(!alpha)continue
    let col=pixels[k],r,g,bl
    if(glow){
     if(!col)continue
     r=Math.min(255,(col&255)+alpha);g=Math.min(255,((col>>8)&255)+alpha*.68);bl=Math.min(255,((col>>16)&255)+alpha*.25)
    }else{
     depth[k]=d;r=b[u]*(1-f)+f*(night?42:179);g=b[u+1]*(1-f)+f*(night?56:201);bl=b[u+2]*(1-f)+f*(night?77:215)
    }
    pixels[k]=0xff000000|(bl<<16)|(g<<8)|(r|0)
   }
  }
 }
}
// Soft edge occlusion for software rendering.
function finishPixels(w,h){
 const sh=3*w
 for(let y=3;y<h-3;y++)for(let k=y*w+3,last=(y+1)*w-3;k<last;k++){
  const d=depth[k];if(d<.014)continue
  const edge=Math.max(depth[k-3],depth[k+3],depth[k-sh],depth[k+sh])-d
  // Texture tiles already supply grain. Apply occlusion only to depth breaks.
  if(edge<=d*.042||edge>=d*.58)continue
  const n=Math.min(20,Math.floor(edge*150/d)),c=pixels[k]
  pixels[k]=0xff000000|Math.max(0,(c&255)-n)|Math.max(0,((c>>>8)&255)-n)<<8|Math.max(0,((c>>>16)&255)-n)<<16
 }
}
