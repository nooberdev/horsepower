import { createHumanoid, tau, metal, rock, oxide, luminous, dark, type Part, type Outfit, type Point } from '../CharacterCore.ts'
import { band, fitWaist, piping, relief } from '../CharacterDetails.ts'
import { gunmetal, rust, brass, ring, place } from '../SalvageDetails.ts'
import { creatureMotion, digit, orbit } from './CreatureDetails.ts'

const slate=0x494655, stone=0x655a5c, iron=0x3d3841, cyan=0x27e6f9
function boulder(m:Part,[x,y,z]:Point,w:number,h:number,d:number,color=slate) {
  m.body([[y+h,w*0.59,d*0.61,z-4,x-4],[y+h*0.62,w*0.93,d*0.89,z,x],
    [y-h*0.29,w,d,z,x+2],[y-h*0.8,w*0.82,d*0.86,z-2,x],[y-h,w*0.57,d*0.54,z,x+4]],
    color,rock,9,0.68,(p,a,i)=>{
      const f=1+0.085*Math.cos(3*a+y+i)
      p.x=x+(p.x-x)*f;p.z=z+(p.z-z)*f;p.y+=h*0.09*Math.sin(4*a+i+x)
    })
}
function gear(m:Part,p:Point,size:number){
  place(m,p,size,0,0,0,()=>{
    ring(m,[0,0,0],27,6,rust,oxide)
    for(let i=0;i<12;i++){
      const a=tau*i/12
      place(m,[33*Math.sin(a),33*Math.cos(a),0],1,0,0,-a,()=>m.oval([0,0,0],[5,7,6],rust,oxide,10,0.36))
      if(i%2===0)piping(m,[[0,0,0],[27*Math.sin(a),27*Math.cos(a),0]],3,gunmetal,metal)
    }
    m.oval([0,0,0],[11,11,8],brass,oxide,8)
    m.oval([0,0,7],[6,6,3],dark,metal,6)
  })
}
function rune(m:Part,x:number,y:number,z:number,w:number){
  for(const s of [-1,1])piping(m,[[x,y+w,z],[x+s*w*0.59,y,z+1],[x,y-w,z]],1.9,cyan,luminous,1)
  piping(m,[[x,y+w*0.42,z+2],[x,y-w*0.42,z+2]],1.5,cyan,luminous)
}
function head(m:Part){
  boulder(m,[0,45,3],56,62,49,stone)
  boulder(m,[0,11,19],41,25,39)
  for(const s of [-1,1]){
    orbit(m,s,[s*20,45,52],13,5,cyan)
    m.sweep([[s*2,51,54,6,8],[s*24,58,52,10,9],[s*52,73,29,11,9],[s*63,89,14,0.5]],iron,rock,[0,0,1],9,2,0.6)
    for(let i=0;i<3;i++) piping(m,[[s*(6+i*8),25,60],[s*(5+i*8),9,61]],2,iron,metal)
  }
  rune(m,0,78,48,13)
}

export function createRustGolemModel(){
  const armor:Outfit={
    belt(m){
      boulder(m,[0,329,0],87,36,64)
      gear(m,[0,332,63],0.86)
      band(m,377,59,49,10,cyan,luminous)
    },
    shirt(m,c,h){
      m.body([[521,106,59],[470,121,64],[428,86,58],[408,58,44],[373,49,41],[352,39,36]],iron,oxide,16,0.73)
      for(let i=0;i<4;i++) band(m,419-i*16,74-i*5,54-i*3,10,i%2?rust:gunmetal,oxide)
      for(const s of [-1,1]){
        boulder(m,[s*85,479,-3],56,67,76,s===1?slate:stone)
        m.oval([s*63,509,38],[53,44,40],rust,oxide,16,0.36)
        for(let i=0;i<5;i++) m.oval([s*79,489+i*11,78],[31,3,8],gunmetal,oxide,12,0.34)
        m.oval([s*50,489,-78],[69,63,34],rust,oxide,16,0.4)
        for(let i=0;i<3;i++){
          const x=s*(23+i*33)
          m.body([[583+i*13,14,14,-87,x],[535,16,16,-87,x]],gunmetal,oxide,12)
          m.body([[587+i*13,17,17,-87,x],[570+i*13,17,17,-87,x]],rust,oxide,12)
          m.body([[588+i*13,12,12,-87,x],[585+i*13,12,12,-87,x]],dark,metal,12)
        }
        for(let i=0;i<3;i++){
          const path:Point[]=[[s*(26+i*4),465,94],[s*(65+i*7),433-i*11,83],
            [s*(102+i*7),448-i*8,61],[s*131,482+i*10,13]]
          piping(m,path,7.3,iron,oxide,5)
          piping(m,path.map(([x,y,z])=>[x,y,z+6.6]),2.25,cyan,luminous,5)
        }
      }
      m.oval([0,472,66],[61,64,27],iron,metal,16,0.8)
      for(const r of [56,46,38]) ring(m,[0,472,92],r,r===46?4:6,r===46?cyan:rust,r===46?luminous:oxide,12)
      m.oval([0,472,96],[33,35,29],0x0698bb,luminous,12)
      for(const s of [-1,1])piping(m,[[0,500,111],[s*21,472,121],[0,444,111]],3.3,0x80ffff,luminous,1)
      m.oval([0,472,124],[9,16,6],0xc9ffff,luminous,8,1.45)
      fitWaist(m,c,h)
    },
    torso(m){
      for(const s of [-1,1]){
        const start=m.count, shard=m.bone(s>0?'shard_L':'shard_R',[s*153,550,0])
        boulder(m,[s*153,551,0],63,48,62,s>0?stone:slate)
        rune(m,s*154,552,65,21)
        boulder(m,[s*211,577,-3],14,22,19)
        boulder(m,[s*125,612,-3],23,16,18,stone)
        m.bindFrom(start,shard)
      }
    },
    upper(m,s){
      boulder(m,[0,-44,0],47,49,45)
      band(m,-73,41,42,9,cyan,luminous)
      gear(m,[s*8,-37,45],0.85)
    },
    wrist(m,s){
      m.oval([0,0,0],[38,31,36],rust,oxide,12)
      boulder(m,[0,-52,0],53,52,57,stone)
      for(const y of [-15,-77])band(m,y,53,56,13,gunmetal,oxide)
      rune(m,0,-50,61,18)
      gear(m,[s*48,-46,16],0.58)
    },
    glove(m,s){
      boulder(m,[0,-20,0],43,30,28)
      for(let i=0;i<5;i++){
        const x=s*(i*17-49), y=i?-40:-13
        digit(m,s,i,[[x,y,0],[x*1.12,y-17,-1],[x*1.09,y-33,-8],[x*0.94,y-49,-18]],10.2,i%2?rust:gunmetal,oxide)
      }
    },
    thigh(m,s){
      boulder(m,[0,-67,0],47,61,53,stone)
      band(m,-106,47,52,11,rust,oxide)
      band(m,-132,28,29,11,cyan,luminous)
      rune(m,s*8,-65,56,22)
    },
    shin(m){
      boulder(m,[0,-72,0],50,74,53)
      gear(m,[0,-8,54],1)
      band(m,-104,51,53,19,rust,oxide)
    },
    shoe(m){
      boulder(m,[0,-7,21],55,37,76,stone)
      m.body([[-19,55,77,21],[-36,58,81,22],[-44,55,79,22]],iron,oxide,16,0.67)
      for(let i=-1;i<=1;i++) m.oval([i*30,-23,88],[15,18,26],rust,oxide,12,0.53)
    },
  }
  const actor=createHumanoid('Gólem de anomalía',armor,head,{height:2.4,armX:138,thighX:54,idleSpread:0.39,measureAll:true,
    neck(m){band(m,24,32,32,24,cyan,luminous)},layout(j){j.neck.position.z=24}})
  const shards=['shard_L','shard_R'].map(name=>actor.skeleton.getBoneByName(name)!)
  const y=shards[0].position.y
  return creatureMotion(actor,t=>{
    actor.pulse.value=1.08+0.36*Math.sin(t*4)+0.14*Math.sin(t*8)
    shards.forEach((b,i)=>{
      b.position.y=y+0.025*Math.sin(2.4*t+i*2)
      b.rotation.y=0.09*Math.cos(2*t+i)
    })
  })
}
