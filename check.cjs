const fs=require('fs'),vm=require('vm'),T=require('three'),assert=require('assert')
const code=['landscape','fallback','scene','game'].map(k=>fs.readFileSync(k+'.js','utf8')).join('\n').replace("import * as T from 'three'","")
for(const site of [JSON.parse(fs.readFileSync('region.json'))]){
 const D=site
 const elems={},ls={},make=()=>({style:{},className:'',innerHTML:'',click(){this.onclick?.()},focus(){},insertAdjacentHTML(p,html){elems.pop=make();this.innerHTML+=html},remove(){delete elems.pop},getContext(k){return k==='webgl2'?null:{createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)}},putImageData(o){assert(o.data.some(Boolean),'empty pixels')},createLinearGradient(){return{addColorStop(){}}},fillRect(){},drawImage(){},fillText(){}}},toDataURL(){return 'data:image/jpeg;base64,/9j/abc'}})
 const $=q=>q==='pop'?elems.pop:elems[q]??=make()
 const dom={querySelector(s){return $(s.replace('#',''))},getElementById:$,body:make(),createElement:make}
 const setup={D,T,Math,Array,assert,console,document:dom,window:{addEventListener(){}},navigator:{},localStorage:{getItem(k){return ls[k]},setItem(k,x){ls[k]=x}},innerWidth:320,innerHeight:568,requestAnimationFrame(){}}
 vm.runInNewContext(code+`
 for(let n=0;n<3;n++){
 const p=D.places[n];menu(n);tick(.1,0)
 const area0=cv.width*cv.height
 $('#quality5').click();assert.equal(budget.mode,1);assert(cv.width*cv.height<=area0)
 $('#quality5').click();assert.equal(budget.mode,2);assert(cv.width*cv.height>=area0)
 $('#quality5').click();assert.equal(budget.mode,0)
 for(let k=1;k<21;k++)sampleBudget(k*90,70)
 assert.equal(budget.tier,0)
 for(let k=21;k<250;k++)sampleBudget(1800+(k-20)*32,9)
 assert(budget.tier>=1)
 budget.tier=1;budget.last=0;budget.rescale=false
 play()
 const initialView=steady22
 $('#lens').click();assert(lensOpen);assert(coins.every(o=>!o.visible))
 const here=z;keys.KeyW=true;stepWalk(.13);assert.equal(here,z)
 $('#glass').click();assert.equal(lensZoom,1.5);postcard();assert($('#pop'));$('#again4').click()
 $('#closeLens').click();assert(!lensOpen&&steady22===initialView&&lensZoom===1)

 assert(!sc.userData.guest)
 assert(sc.children.some(a=>a.userData.surface===(waterway?21:1)))
 assert(sc.children.some(a=>a.userData.surface===(waterway?2:valley?12:10)))
 assert(sc.children.some(a=>a.material?.userData.sample>=0&&a.geometry.attributes.uv))
 sc.traverse(o=>assert(!o.userData.stride&&!o.material?.userData?.shadowRig))
 sc.traverse(a=>{if(a.isMesh){a.geometry.computeBoundingSphere();assert(Number.isFinite(a.geometry.boundingSphere.radius))}})
 
 $('#switch').click();assert.notEqual(steady22,initialView);tick(.1,1)
 $('#switch').click();assert.equal(steady22,initialView)
 keys.KeyW=true;stepWalk(.12);keys.KeyW=false;assert(z<56)
 const previous=z;keys.KeyS=true;stepWalk(.1);keys.KeyS=false;assert(z>previous)
 $('#pause').click()
 for(let j=0;j<240&&mode==='walk';j++){
  const dest=coins.find((c,m)=>!taken[m]&&c.position.z<z)
  joystick[0]=dest&&Math.abs(x-dest.userData.lane)>.16?Math.sign(dest.userData.lane-x):0
  stepWalk(.11)
  if(j===90){render(10,false,false,x,z,true);assert(Math.abs(cam.position.y-heightAt(z)-1.62)<.013)}
 }
  assert.equal(mode,'camera')
 render(11,false,true,x,z,false)
 const origin=cam.position.clone()
 viewYaw=.64;viewPitch=.3
 render(12,false,true,x,z,false)
 assert(cam.position.distanceTo(origin)<1e-6)
 assert(Math.abs(origin.z-z)<1e-6 && Math.abs(origin.y-heightAt(z)-1.62)<1e-6)
 viewYaw=viewPitch=0
 assert.equal(taken.filter(Boolean).length,3)
 phase=1.57;snap();assert.equal(mode,'camera')
 phase=0;snap();assert.equal(mode,'quiz')
 $('#q'+((p.correct+1)%3)).click();assert($('#feedback').textContent)
 $('#q'+p.correct).click();assert.equal(mode,'result')
 assert.equal(pics[n].stars,3);$('#next').click()
 }
 assert.equal(count(),3);assert.equal(JSON.parse(localStorage.getItem(key))[2].stars,3)
 `,setup)
 console.log(site.slug,'3 stages OK')
}
