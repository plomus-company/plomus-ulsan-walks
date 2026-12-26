function scene(idx){
 if(sc)sc.traverse(o=>{if(o.isInstancedMesh){o.dispose();o.material.dispose()}})
 const p=D.places[idx],theme=p.theme
 seed=(D.name.charCodeAt(0)*19+1402*idx)%190000+1;spin=[];night=p.time==='night';dusk=p.time==='dusk'
 batches=new Map;sc=new T.Scene
 grad=night?['#0b1838','#53448e','#ef9586']:dusk?['#626eb9','#fd8573','#ffe991']:['#399ada','#91def5','#fff0c7']
 document.body.style.background='linear-gradient('+grad[0]+','+grad[1]+' 36%,'+grad[2]+' 55%)'
 sc.fog=new T.FogExp2(night?0x38385d:dusk?0xf6bf9e:0xd5eff0,.009)
 sc.add(new T.HemisphereLight(night?0xb7b4ff:0xfffbf0,night?0x988abc:0xffd7ac,night?1.28:1.7))
 let sun=new T.DirectionalLight(dusk?0xffd6a1:0xfff3db,night?.91:2.3);sun.position.set(-20,32,28);sc.add(sun)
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
 for(let i=0;i<42;i++){
 let z=12+i*1.05
 box(water?(i%2?0xbe8453:0xd99c66):(i%2?0xe0c49c:0xebd5af),0,.015,z,7.6,.2,1.032)
 for(let s of [-1,1]){
 if(water)box(0x794e3b,s*3.65,.85,z,.14,.14,1.14)
 if(i%4===0){box(navy,s*3.63,.52,z,.22,1.59,.21);box(0xffdd81,s*3.63,1.5,z,.34,.52,.34,null,true);box(navy,s*3.63,1.8,z,.5,.1,.5)}
 if(!water&&i%3===0&&!['flowers','reeds','bamboo'].includes(p.model))tree(s*(5.6+R()*4),z,1.06+R()*.62,theme==='garden'||theme==='village')
 if(!water&&i%2===0)ball(pick([0x468355,0x65a141,0xa5c952]),s*(4.67+R()*1.26),.4,z,1.31,.9,1.2)
 }}
 for(let {geo,lit,arr} of batches.values()){
 let m=new T.InstancedMesh(geo,lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial({flatShading:true}),arr.length)
 arr.forEach(([tr,c],j)=>{m.setMatrixAt(j,tr);m.setColorAt(j,new T.Color(c))});sc.add(m)}
 batches.clear()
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
 ball(0x8f684b,0,.008,0,.62,.043,.48,player)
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
 cam.fov=f<.8?74:53
 if(menu){cam.position.set(0,4.35,f<.8?31:25);cam.lookAt(f>.95?-6.8:0,4.4,0)}
 else if(shoot){cam.position.set(0,3.2,f<.8?26:21);cam.lookAt(0,5.6,0)}
 else{cam.position.set(x*.76,4.5,z+5.85);cam.lookAt(x*.6,1.86,z-5)}
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 if(gl)gl.render(sc,cam);else painter()
}
