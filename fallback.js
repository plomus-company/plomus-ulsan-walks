// Software path for devices without WebGL2. Reject off-screen instances,
// interpolate inverse depth and clip triangles crossing the near plane.
let frame,depth,pixels
function raster(a,b,c,color,w,h){
 const ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1]
 const dy1=by-cy,dy2=cy-ay,dx1=cx-bx,dx2=ax-cx,area=dy1*dx2+dx1*(ay-cy)
 if(Math.abs(area)<.07)return
 const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
 const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
 if(x0>x1||y0>y1)return
 let du=dy1/area,dv=dy2/area,C=1/c[2],A=1/a[2]-C,B=1/b[2]-C
 for(let y=y0;y<=y1;y++){
  let u=du*(x0-cx)+dx1/area*(y-cy),q=dv*(x0-cx)+dx2/area*(y-cy),k=y*w+x0
  for(let x=x0;x<=x1;x++,k++,u+=du,q+=dv){
   if(u<-.000001||q<-.000001||u+q>1.000001)continue
   let d=u*A+q*B+C
   if(d>depth[k]){depth[k]=d;pixels[k]=color}
  }
 }
}
function painter(){
 const w=cv.width,h=cv.height,pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),world=new T.Matrix4(),m=new T.Matrix4(),col=new T.Color(),pt=new T.Vector4(),normal=v(0,0,0),sun=v(-.6,.76,-.23),fog=sc.fog.color
 if(!frame||frame.width!==w||frame.height!==h){frame=ctx.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h)}
 pixels.fill(0);depth.fill(0);sc.updateMatrixWorld()
 const frustum=new T.Frustum().setFromProjectionMatrix(pv),bound=new T.Sphere(),tint=new T.Color()
 const clip=(p,q)=>{
  const s=(.09-p[2])/(q[2]-p[2])
  return [(p[0]*p[2]*(1-s)+q[0]*q[2]*s)/.09,(p[1]*p[2]*(1-s)+q[1]*q[2]*s)/.09,.09]
 }
 sc.traverseVisible(obj=>{
 if(!obj.isMesh)return
 const g=obj.geometry,arr=g.attributes.position,n=g.attributes.normal,rgb=g.attributes.color,indices=g.index?.array,len=indices?.length||arr.count
 if(!g.boundingSphere)g.computeBoundingSphere()
 const pts=g.userData.points??=Array.from({length:arr.count},()=>[0,0,0])
 for(let k=0;k<(obj.isInstancedMesh?obj.count:1);k++){
 if(obj.isInstancedMesh){obj.getMatrixAt(k,world);obj.getColorAt(k,col)}else{world.copy(obj.matrixWorld);col.copy(obj.material.color)}
 if(!frustum.intersectsSphere(bound.copy(g.boundingSphere).applyMatrix4(world)))continue
 m.multiplyMatrices(pv,world)
 for(let j=0;j<arr.count;j++){
  pt.set(arr.getX(j),arr.getY(j),arr.getZ(j),1).applyMatrix4(m)
  const t=pts[j],d=pt.w||.0001
  t[0]=w*(.5+.5*pt.x/d);t[1]=h*(.5-.5*pt.y/d);t[2]=d
 }
 for(let j=0;j<len;j+=3){
 const id=indices?indices[j]:j,a=pts[id],b=pts[indices?indices[j+1]:j+1],c=pts[indices?indices[j+2]:j+2]
 if(Math.max(a[2],b[2],c[2])<.09)continue
 const cut=Math.min(a[2],b[2],c[2])<.09
 if(!cut&&(Math.max(a[0],b[0],c[0])<0||Math.min(a[0],b[0],c[0])>w||Math.max(a[1],b[1],c[1])<0||Math.min(a[1],b[1],c[1])>h))continue
 if(!cut&&(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])>=0&&obj.material.side!==T.DoubleSide)continue
 const z=(a[2]+b[2]+c[2])/3
 const dot=normal.fromBufferAttribute(n,id).transformDirection(world).dot(sun)
 const light=obj.material.isMeshBasicMaterial?1:(.48+.73*Math.max(0,obj.material.side===T.DoubleSide?Math.abs(dot):dot))*(night?.54:1)
 if(rgb)tint.fromBufferAttribute(rgb,id);else tint.copy(col)
 const hex=tint.multiplyScalar(light).lerp(fog,Math.min(.83,z*z*.000056)).getHex()
 const color=0xff000000|((hex&255)<<16)|(hex&65280)|(hex>>16)
 if(!cut)raster(a,b,c,color,w,h)
 else{
  const poly=[]
  for(const [p,q] of [[a,b],[b,c],[c,a]]){
   if(p[2]>=.09)poly.push(p)
   if((p[2]>=.09)!==(q[2]>=.09))poly.push(clip(p,q))
  }
  for(let t=2;t<poly.length;t++)raster(poly[0],poly[t-1],poly[t],color,w,h)
 }
 }} })
 ctx.putImageData(frame,0,0)
}
