import type { Scenery } from './Scenery'
import { seeded } from './Workshop'

export const plots = [
  {id:'valle', name:'01 · Valle Central', x:0, z:0, base:'#70af49'},
  {id:'bosque', name:'01 · Bosque', x:-31, z:0, base:'#569356'},
  {id:'pista', name:'02 · Pueblo y ruinas', x:31, z:0, base:'#bf995f'},
  {id:'pantano', name:'03 · Pantano', x:0, z:51, base:'#4d8d76'},
  {id:'sierra', name:'04 · Sierra volcánica', x:0, z:-54, base:'#665566'},
  {id:'crater', name:'04 · Llanura árida', x:46, z:-43, base:'#d99348'},
] as const
export type Plot=typeof plots[number]

export function sampleAt(x:number,z:number) {
  return plots.reduce((best,p)=>Math.hypot(p.x-x,p.z-z)<Math.hypot(best.x-x,best.z-z)?p:best)
}

function house(scene:Scenery,x:number,z:number,yaw:number){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function part(asset:Parameters<Scenery['place']>[0],dx:number,dz:number,w:number,h:number,d:number,y=0,turn=0){
    scene.place(asset,x+c*dx+s*dz,z+c*dz-s*dx,w,h,d,yaw+turn,asset==='roof',y)
  }
  for(const side of [-1,1]){
    for(const u of [-1,1]){
      const gate=side===1 && u===-1
      part(gate?'gate':'windows',u,side*3,2,3.12,.41,0,side>0?0:Math.PI)
      if(gate)part('door',u,3.12,1.12,2.32,.15)
      else part('sash',u,side*3.12,1.61,1.58,.68,.93,side>0?0:Math.PI)
    }
    for(const v of [-2,0,2]){
      part(v?'plaster':'windows',side*2,v,2,3.12,.41,0,side*Math.PI/2)
      if(!v)part('sash',side*2.12,0,1.61,1.58,.68,.93,side*Math.PI/2)
    }
    part('gable',0,side*3,4.4,3.07,1.13,2.85,side>0?0:Math.PI)
  }
  part('roof',0,0,5.51,4.23,7.57,2.54)
  part('chimney',1.27,-1.6,.95,3.18,1,3.85)
  scene.box(x,1.53,z,4.2,3.06,6.2,yaw,{climbable:true})
}

export function garden(plot:Plot,scene:Scenery,seed:number){
  const {x,z,id}=plot,rng=seeded(seed)
  const add=(asset:Parameters<Scenery['place']>[0],dx:number,dz:number,w:number,h:number,d:number,
    angle=0,solid=true,base=0)=>scene.place(asset,x+dx,z+dz,w,h,d,angle,solid,base)
  const rock=(u:number,v:number,w:number,h:number)=>{
    add(rng()<.5?'crag':'stone',u,v,w,h,w*.83,rng()*6.28,true,-.08*h)
  }
  if(id==='valle'||id==='bosque'){
    const forest=id==='bosque'
    if(forest){
      add('log',-3.1,-3.1,3.7,.96,.86,.39,true,-.26)
      add('log',-5.35,-2.35,2.1,.52,.61,-.5,true,-.14)
      rock(2.82,-3.45,3.1,2.42)
      rock(3.9,-1.8,1.8,1.15)
      rock(4.5,3.07,1.95,1.2)
      for(let i=0;i<9;i++)add('caps',-3.7+rng()*2,-1.78+rng()*.9,.47,.3+rng()*.3,.52,rng()*6,false)
    }else{
      add('fence',-4,-4.35,5.4,1.12,.22,.14)
      add('fence',-7.05,-2.3,4.9,1,.22,1.43)
      rock(4.35,3.16,2.6,1.85)
      rock(3.1,3.5,1.55,1.08)
      add('bush',3.8,2.4,1.52,1,1.7,.4,false,-.09)
      rock(4,-3,2.3,1.66)
      rock(2.84,-2.5,1.26,.76)
      rock(-3.8,2,1.83,1.08)
    }
    add('bush',-3.35,forest?-4.55:-3.23,2.1,1.24,1.92,.6,false,-.08)
    for(let i=0;i<(forest?52:34);i++){
      const u=(rng()-.5)*26,v=(rng()-.5)*26
      if(Math.abs(u)<1.65||Math.abs(v)<1.5)continue
      if(i%4===0 && Math.hypot(u,v)>6)rock(u,v,.76+rng()*1.76,.63+rng()*1.55)
      else if(forest)add(i%2?'fern':'bush',u,v,1.2,.47+rng()*.68,1.1,rng()*6,false)
      else if(Math.hypot(u-7.3,v-8.5)>3.8 && v<8 && Math.hypot(u-3.8,v-2.4)>1.4)
        add(i%5===0?'shrub':'bush',u,v,.72+rng()*.75,.6,1,rng()*6,false,-.06)
    }
    for(let i=0;i<23;i++){
      const u=(rng()-.5)*15,v=(rng()-.5)*14
      if(Math.abs(u)<1.15||Math.abs(v)<.95)continue
      for(let j=0;j<4;j++){
        const h=.22+rng()*.43
        add(i%3===0 && forest?'caps':i%2?'bells':'flowers',u+rng()*.83,v+rng()*.63,h*.86,h,h*.84,rng()*6,false)
      }
    }
  }else if(id==='pista'){
    house(scene,x-5.3,z-7.7,.06)
    house(scene,x+4,z-8.6,-.08)
    house(scene,x-10,z+3,Math.PI/2)
    add('well',-2.78,-.7,1.9,2.95,2.02,.3)
    add('stall',.15,-3.24,2.52,2.75,1.22,.03)
    add('cart',3.53,-2.08,3.14,2.64,1.1,-.43)
    add('wagon',4.2,2,1.81,1.4,3.57,1.23)
    for(const [u,v] of [[1.8,-1.56],[-1.6,-3],[-4.1,-2.8],[5.56,-1.85],[-3.55,2.8]]){
      add('barrel',u,v,.73,.99,.73)
      add('apples',u-.67,v+.31,.63,.84,.63)
    }
    for(const sign of [-1,1]){
      add('arch',sign*8,9,3.7,4.3,.66,0,false)
      for(const side of [-1,1]){
        scene.box(x+sign*8+side*1.54,2.08,z+9,.62,4.16,.64,0,{climbable:true})
        add('wall',sign*8+side*2.82,9,2,1.28+rng()*1.5,.72,0,true)
      }
      scene.box(x+sign*8,3.93,z+9,3.7,.74,.64,0,{climbable:true})
      add('ivy',sign*8+1.52,9.4,1.35,2.2,.45,0,false,1.98)
      add('chest',sign*8-1,10.5,1.06,.81,.8,.35)
    }
    for(const u of [-1,1])add('wall',-3.6+u,3.55-.09*u,2,3.12,.41,.09)
    add('ivy',-4,3.8,1.7,2.3,.4,0,false,.47)
  }else if(id==='pantano'){
    scene.box(x,.066,z,2.02,.12,14.02)
    for(let i=-3;i<=3;i++){
      add('deck',0,2*i,2.4,.12,2.02,0,false,.006)
      for(const sign of [-1,1])if(!(sign===1 && i===1))
        add('rail',sign*.96,2*i,2.02,.89,.16,Math.PI/2,true,.12)
    }
    for(let i=0;i<18;i++){
      const u=(i%2?-1:1)*(2.1+rng()*8), v=(rng()-.5)*10
      if(i%3===0)rock(u,v,1.3+rng()*1.34,.7+rng()*.6)
      for(let j=0;j<6;j++){
        add(j%3?'reeds':'rush',u+rng()-.5,v+rng()-.5,.56,.72+rng()*.9,.56,rng()*6,false)
        add('lily',u+rng()*1.9-1,v+rng()*1.4-.7,.54,.062,.52,rng()*6,false,.026)
      }
    }
    rock(-3.28,-1.1,2.42,1.83)
    add('log',4.5,1.28,3.95,.56,.62,.39)
  }else{
    const dark=id==='sierra'
    for(let i=0;i<(dark?24:15);i++){
      const a=i*2.399,r=6+rng()*7
      if(Math.cos(a)>.8)continue
      rock(Math.sin(a)*r,Math.cos(a)*r,2+rng()*4,1.65+rng()*6)
    }
    if(dark)add('bluff',-.6,-5.1,6,5,6.05,.4,true,-.3)
    rock(-4.4,1,2.83,2.71)
    add('dead',dark?-4:3,dark?-2.5:-3.8,3.24,5.6,3.12,.6)
    add('twisted',6,1.9,4.6,6.5,4.74,1.1,true)
    if(!dark){
      add('tent',-2.5,-3.2,2.75,2,3.85,.7)
      add('skull',-.8,-1.28,.55,.54,.72,.35,false)
      add('pack',-1.95,-1.3,.69,.92,.52,-.16)
      add('fire',-2.3,1.2,1.21,1.32,1.1)
      add('bluff',5.3,2.93,4.23,2.71,3.42,.24,true,-.3)
      for(let i=0;i<60;i++){
        const u=rng()*16-8,v=rng()*12-6
        if(Math.abs(u)+Math.abs(v)>3)add('crag',u,v,.1+rng()*.55,.2,.3,rng()*6,false,-.035)
      }
      add('chest',2.55,1.36,1.18,.92,1.12,.35)
      return
    }
    add('tent',3.63,-2.6,2.61,2.12,3.56,-.76)
    add('fire',1.81,.16,1.35,1.43,1.25,0)
    add('log',3.4,1.9,2.52,.58,.59,.33)
    add('pack',3.21,.17,.68,.92,.49,.61)
    add('skull',-2.6,.44,.42,.4,.53,.48,false)
    for(let i=0;i<36;i++){
      const u=(rng()-.5)*14,v=(rng()-.5)*10
      add('stone',u,v,.2+rng()*.35,.1+rng()*.18,.32,rng()*6,false)
    }
  }
}
