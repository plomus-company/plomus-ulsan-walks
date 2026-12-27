// Software fallback. Interpolate inverse depth per pixel to resolve overlapping surfaces.
let frame,depth,pixels
function raster(a,b,c,color,w,h){
 const ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1]
 const dy1=by-cy,dy2=cy-ay,dx1=cx-bx,dx2=ax-cx,area=dy1*dx2+dx1*(ay-cy)
 if(Math.abs(area)<.05)return
 let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
 let y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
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
 const w=cv.width,h=cv.height,pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),world=new T.Matrix4(),m=new T.Matrix4(),col=new T.Color(),pt=new T.Vector4(),normal=v(0,0,0),sun=v(-.55,.78,.41),fog=sc.fog.color
 if(!frame||frame.width!==w||frame.height!==h){frame=ctx.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h)}
 pixels.fill(0);depth.fill(0);sc.updateMatrixWorld()
 sc.traverseVisible(obj=>{
 if(!obj.isMesh)return
 let g=obj.geometry,arr=g.attributes.position,n=g.attributes.normal,indices=g.index?.array,len=indices?.length||arr.count
 for(let k=0;k<(obj.isInstancedMesh?obj.count:1);k++){
 if(obj.isInstancedMesh){obj.getMatrixAt(k,world);obj.getColorAt(k,col)}else{world.copy(obj.matrixWorld);col.copy(obj.material.color)}
 // Cull instances outside the view before transforming individual vertices.
 if(obj.isInstancedMesh){
  const e=world.elements,rad=Math.hypot(e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10])
  pt.set(e[12],e[13],e[14],1).applyMatrix4(pv)
  if(pt.w < -rad || Math.abs(pt.x)>pt.w+rad*(1+cam.projectionMatrix.elements[0]) || Math.abs(pt.y)>pt.w+rad*(1+cam.projectionMatrix.elements[5]))continue
 }
 m.multiplyMatrices(pv,world)
 const pts=[]
 for(let j=0;j<arr.count;j++){pt.set(arr.getX(j),arr.getY(j),arr.getZ(j),1).applyMatrix4(m);pts.push([w*(.5+.5*pt.x/pt.w),h*(.5-.5*pt.y/pt.w),pt.w])}
 for(let j=0;j<len;j+=3){
 let id=indices?indices[j]:j,a=pts[id],b=pts[indices?indices[j+1]:j+1],c=pts[indices?indices[j+2]:j+2]
 if(Math.min(a[2],b[2],c[2])<.04||Math.max(a[0],b[0],c[0])<0||Math.min(a[0],b[0],c[0])>w||Math.max(a[1],b[1],c[1])<0||Math.min(a[1],b[1],c[1])>h)continue
 if((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])>=0&&obj.material.side!==T.DoubleSide)continue
 let z=(a[2]+b[2]+c[2])/3
 let light=obj.material.isMeshBasicMaterial?1:(.61+.65*Math.max(0,normal.fromBufferAttribute(n,id).transformDirection(world).dot(sun)))*(night?.55:1)
 let rgb=col.clone().multiplyScalar(light).lerp(fog,Math.min(.75,z*z*.0001)).getHex()
 let color=0xff000000|((rgb&255)<<16)|(rgb&65280)|(rgb>>16)
 raster(a,b,c,color,w,h)
 }} })
 ctx.putImageData(frame,0,0)
}
