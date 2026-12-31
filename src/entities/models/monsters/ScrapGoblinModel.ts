import {
  createHumanoid, face, hand, sculptFace, cloth, leather, oxide, plain, metal, rock, silk, skin, dark, bone, hide,
  stud, bump, ease, type Part, type Outfit,
} from '../CharacterCore.ts'
import { band, boot, breeches, fitWaist, piping, sleeve } from '../CharacterDetails.ts'
import { battery, brass, gunmetal, place, ring, rope, rust } from '../SalvageDetails.ts'

export type GoblinShell = 'POT' | 'BATTERY'
const olive=0x83946e, moss=0x556451, mustard=0xe2a134, tunic=0x662e29
function goblin(m:Part){
  face(m,{cut:'broad',ears:'covered',brow:0x26352f,browWidth:1.75,glow:0xffc91e,
    iris:{base:0xffb11e,shadow:0xde8915,light:0xffec6b,rim:0x64411b}})
  sculptFace(m,p=>{
    const x=p.x, y=p.y, front=ease(p.z,-2,18)
    p.x*=1.45+0.3*bump(y-18,11)
    p.y=1.2*y-5+front*0.24*(Math.abs(x)-16)*bump(y-47,9)
    p.z=1.31*p.z+front*(15*bump(x,8)*bump(y-29,7)+7*bump(y-17,10))
  })
  for(let i=0;i<m.faceData.end;i++) if(m.surface[i]===7){
    m.surface[i]=rock
    const k=i*3
    m.rgb[k]*=0.26;m.rgb[k+1]*=0.54;m.rgb[k+2]*=0.5
  }
  for(const s of [-1,1]){
    const start=m.count,id=m.bone('ear_'+(s>0?'L':'R'),[s*52,53,0])
    m.sweep([[s*44,50,6,10,6],[s*65,56,4,23,11],[s*95,45,-2,21,9],[s*123,25,-13,12,6],
      [s*146,-3,-20,0.4]],olive,rock,[0,0,1],20,6)
    m.sweep([[s*54,54,11,3],[s*69,55,13,14,3],[s*95,44,6,12,3],[s*126,20,-8,4,1],[s*141,3,-16,0.2]],
      0x956650,leather,[0,0,1],12,5)
    piping(m,[[s*52,43,12],[s*64,58,16],[s*83,56,12],[s*112,39,2],[s*140,6,-12]],2.3,0xacb581,rock)
    ring(m,[s*108,18,0],11,2,brass)
    m.bindFrom(start,id)
    m.sweep([[s*17,9,55,5],[s*18,15,62,4.2],[s*21,26,64,0.3]],bone,plain,[0,0,1],12,5)
    for(let j=0;j<5;j++){
      const x=s*(32+3*j)
      m.oval([x,36+4*Math.cos(j*3),44-j*2],[2.4,1.8,1.6],moss,rock,10)
    }
    m.oval([s*8,27,68],[4,2,2],dark,plain)
  }
  for(let i=-3;i<=3;i++){
    const x=i*10
    m.sweep([[x,107,24,7],[x,121,14,11],[x+8,138-i*i,-7,8],[x+17,151-i*i*2,-31,0.4]],0x2b3834,silk,[0,0,1],14,5)
  }
}
export function createScrapGoblinModel(shell:GoblinShell='POT'){
  const outfit:Outfit={
    belt(m){
      m.body([[380,56,39],[342,71,49],[305,68,44],[281,34,34]],0x473d34,cloth,28)
      rope(m,364,76,54,8)
      rope(m,356,76,54,-5)
    },
    shirt(m,c,h){
      m.body([[552,30,23],[535,60,39],[516,74,47],[490,71,45],[440,55,42],[401,65,52],[375,73,51],[341,70,49]],
        olive,rock,36,1,(p,t)=>{p.z+=Math.cos(9*t+p.y*0.07)*1.2})
      m.body([[481,72,47],[450,63,48],[416,69,53],[381,75,56]],tunic,cloth,28,1,(p,t)=>{p.y+=5*Math.cos(8*t)})
      for(const s of [-1,1]) m.sweep([[s*58,404,-32,8,5],[s*41,412,43,9,4],[s*27,458,49,9,4],
        [s*39,511,46,10,4],[s*47,545,8,10,4],[s*52,530,-56,10,4],[s*46,485,-96,9,5]],
        hide,leather,[0,0,1],12,5,0.52)
      ring(m,[0,461,51],19,4,brass,metal,8)
      fitWaist(m,c,h)
    },
    torso(m){
      if(shell==='BATTERY') place(m,[0,470,-83],1.25,0,Math.PI,0,()=>battery(m))
      else {
        m.body([[553,80,64,-87],[546,85,69,-87],[520,84,68,-87],[434,78,64,-88],
          [415,70,58,-88],[407,50,46,-88]],gunmetal,oxide,40,0.85)
        band(m,556,89,73,12,0xc2afa1,metal,-87)
        band(m,557,78,62,3,dark,plain,-87)
        for(const s of [-1,1]){
          ring(m,[s*85,516,-87],20,5,rust,oxide)
          stud(m,s*58,513,-137,5)
        }
        for(let i=0;i<4;i++)piping(m,[[-40+i*9,523,-152],[-25+i*8,500,-157]],1.2,rust,oxide)
      }
      for(const s of [-1,1]) piping(m,[[s*53,540,-39],[s*53,548,-132],[s*54,472,-149],
        [s*50,410,-132],[s*52,398,-50],[s*60,416,-20]],5,0xd0aa73,leather,5)
    },
    upper(m,s,e,h){ sleeve(m,s,e,h,23,olive,rock); band(m,-32,24,25,16,tunic,cloth) },
    wrist(m){
      m.body([[11,18,20],[-23,20,21],[-69,15,17],[-95,15,16]],olive,rock,24)
      m.body([[-40,27,29],[-54,25,26],[-86,23,24],[-99,24,25]],mustard,plain,24)
      for(const y of [-39,-47,-85])band(m,y,28,29,5,0xffc056,plain)
    },
    glove(m,s){
      hand(m,s,'reinforced',{color:mustard,tile:plain})
      m.body([[7,14,15],[-8,17,14],[-21,18,10],[-26,15,8]],mustard,plain,28,0.8)
      for(let i=0;i<m.pos.length;i++)m.pos[i]*=1.67
      for(const b of m.bones)b.center.multiplyScalar(1.67)
    },
    thigh(m,s,k,h){ breeches(m,k,h,33,0x473d34);band(m,-101,29,30,18,hide,leather) },
    shin(m){
      m.body([[12,23,25],[-38,26,29],[-82,18,19],[-112,16,17]],olive,rock,24)
      for(let i=0;i<4;i++)band(m,-54-11*i,24-i,25-i,12,i%2?hide:0xb9875e,cloth)
    },
    shoe(m){ boot(m,1.13,hide,rust) },
  }
  const {equip,...actor}=createHumanoid('Trasgo chatarrero',outfit,goblin,{height:1.15,armX:70,thighX:34,
    idleSpread:0.3,neckColor:moss,springs:[['ear_L',15,0.23],['ear_R',14,0.23]],layout(j){
      j.spine.rotation.x=0.27
      j.neck.rotation.x=-0.23
      j.neck.position.z=26
      for(const s of ['L','R'] as const){
        j[`shin_${s}`].position.y=-122
        j[`foot_${s}`].position.y=-100
      }
    }})
  actor.setExpression('NERVOUS')
  let t=0
  return {...actor,shell,update(dt:number){
    actor.update(dt)
    if(!(dt>0 && Number.isFinite(dt)))return
    t+=dt
    if(actor.getPose()==='IDLE'){
      actor.joints.head.rotation.y+=0.13*Math.sin(t*5.1)*Math.cos(t*1.7)
      actor.joints.head.rotation.z=0.063*Math.sin(t*7.1)
      actor.joints.head.updateWorldMatrix(true,true)
    }
  }}
}
