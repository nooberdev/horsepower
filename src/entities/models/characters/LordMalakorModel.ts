import { Color } from 'three'
import {
  createHumanoid, face, V, mix, ease, cloth, leather, metal, luminous, plain,
  type Part, type Point, type Outfit, type HumanoidJoints,
} from '../CharacterCore.ts'
import { band, fitWaist, piping, plateLimbs, relief, shoulderPlate } from '../CharacterDetails.ts'

const obsidian = 0x242130, edge = 0x686579, recess = 0x100d19, blood = 0x971833
const ruby = 0xd32948, shadow = 0x4b0c26, violet = 0x8b28fb, flame = 0xc670ff
const armX = 90

function helm(m: Part) {
  face(m, {
    cut: 'angular',
    ears: 'covered', mask: 0x080311, glow: true,
    iris: { base: 0xf7c9ff, shadow: 0xe58aff, light: 0xffeaff, rim: 0xaa3be8 },
  })
  // The visor rises outwards. Keep the bridge and cheeks separate so the
  // lit eye surfaces, pupils and animated lids remain visible in the gap.
  m.body([[124,4,7,-9],[116,25,30,-7],[98,41,43,-4],[78,49,49,-2],[60,51,54],
    [51,51,56]],obsidian,metal,12,1,(p,a,i)=>{if(i===5) p.y += Math.abs(p.x)*0.2 - 4})
  m.body([[42,50,57],[36,51,59],[12,46,54],[-5,34,48],[-13,20,38,4]],
    obsidian,metal,12,1,(p,a,i)=>{p.y += i===0 ? Math.abs(p.x)*0.17-3 : -i*2*Math.max(0,Math.sin(a))})
  m.body([[61,49,39,-10],[25,49,38,-10]],recess,metal,16)
  const z = (x:number,y:number) => 58-0.27*Math.abs(x)-0.44*Math.max(y-60,0)-0.32*Math.max(21-y,0)-1.15*Math.max(0,y-102)
  for (const s of [-1,1]) {
    const plate = (pts:[number,number][], depth:number, color:number, size=1) =>
      relief(m,pts.map(([x,y])=>[x*s,y]),z,depth,color,size)
    plate([[3,50],[14,74],[42,87],[50,92],[44,57],[32,55]],4,edge)
    plate([[7,52],[19,70],[46,85],[42,62],[30,57]],6,obsidian)
    plate([[5,39],[27,43],[46,52],[42,18],[21,-5],[9,-18]],4,edge,1.1)
    plate([[7,36],[30,40],[47,52],[41,21],[18,0],[8,-14]],6,obsidian)
    plate([[41,56],[51,71],[48,34],[37,15]],7,blood)
    for (let i=0;i<3;i++) {
      const x=13+6*i
      const cut = (x:number,y:number):Point=>[s*x,y,z(x,y)+6.8]
      piping(m,[cut(x,30+i*2),cut(x-2,19+i*2),cut(x-6,5+i*3)],1.8,recess,plain,1)
    }
    m.oval([s*39,49,31],[10,13,12],recess,metal,10)
    // Recessed violet lining continues out to the temple.
    piping(m,[[s*26,47,30],[s*34,49,37],[s*40,52,43]],1.4,violet,luminous)
    m.oval([s*46,72,-5],[16,25,22],edge,metal,10,0.75)
    m.oval([s*52,75,-5],[17,22,24],blood,metal,10,0.77)
    // Ridged swept horns, thick at their sockets with a backwards hook.
    m.sweep([[s*47,73,-4,19],[s*65,86,-5,18],[s*81,106,-7,14],[s*89,132,-14,10],
      [s*85,153,-20,5.3],[s*74,171,-21,0.18]],obsidian,metal,[0,0,1],10,5,0.84)
    m.sweep([[s*51,76,-4,21],[s*58,82,-4,21],[s*61,85,-4,19]],edge,metal,[0,0,1],12,3)
    for (const [x,y,d,r,dx] of [[68,90,-6,18,0.9],[76,101,-7,16,0.65],[84,115,-9,14,0.44],
      [88,129,-13,11.8,0.16],[88,141,-17,9,-0.18],[85,151,-20,6.8,-0.34]]) {
      m.sweep([[s*(x-1.8*dx),y-1.8,d,r-1],[s*x,y,d,r],[s*(x+1.8*dx),y+1.8,d,r-1.5]],
        y<104?blood:0x413c50,metal,[0,0,1],10)
    }
    piping(m,[[s*20,68,49],[s*29,89,36],[s*22,107,27],[s*7,121,9]],2,blood)
  }
  relief(m,[[0,126],[14,82],[6,54],[4,41],[9,20],[0,-23],[-9,20],[-4,41],[-6,54],[-14,82]],z,7,edge,1.4)
  relief(m,[[0,115],[9,81],[0,51],[-9,81]],z,9,blood,0.85)
  relief(m,[[0,97],[4,80],[0,68],[-4,80]],(x,y)=>z(x,y)+10,1,violet,0.25,luminous)
}

const strips = 5
const capeSprings = Array.from({length:strips},(_,i)=> {
  const outside = Math.abs(i-2)/2
  return [
    ['cape_'+i, 10+i*0.7, 0.105+outside*0.035] as const,
    ['cape_hem_'+i, 7.4+i*0.63, 0.16+outside*0.12] as const,
  ]
}).flat()

function mantle(m: Part) {
  const roots:number[] = [], tips:number[] = []
  for (let i=0;i<strips;i++) {
    const x = i/2-1
    roots.push(m.bone('cape_'+i,[x*84,511,-52]))
    tips.push(m.bone('cape_hem_'+i,[x*128,274,-97],roots[i]))
  }
  function bind(i:number,u:number,t:number) {
    const x = u*(strips-1), k = Math.min(strips-2,Math.floor(x)), f = x-k
    const free = ease(t,0.03,0.23), lower = ease(t,0.42,0.87)
    const j = i*4
    m.bindings[j] = roots[k]
    m.bindings[j+1] = roots[k+1]
    m.weights[j] = free*(1-lower)*(1-f)
    m.weights[j+1] = free*(1-lower)*f
    if (lower>0) {
      m.bindings[j+2] = tips[k]
      m.bindings[j+3] = tips[k+1]
      m.weights[j+2] = lower*(1-f)
      m.weights[j+3] = lower*f
    } else m.weights[j+2] = 1-free
  }
  const tears = [[0.05,49],[0.13,90],[0.23,34],[0.32,58],[0.36,17],[0.59,37],[0.68,78],
    [0.75,29],[0.81,48],[0.91,97],[0.96,40]]
  function point(u:number,t:number):Point {
    const a=2*u-1
    let hem = 32+16*Math.abs(a)+6*Math.sin(43*a)+9*Math.sin(88*a)
    for(const [at,h] of tears) hem += h*Math.max(0,1-Math.abs(u-at)*45)
    const slit = ease(t,0.7,1)*(hem-35)
    const folds = 9*Math.cos(18*a+1.6*t)+4*Math.sin(33*a-3*t)
    const x = a*(89 + 67*t + 24*Math.sin(t*2.7)+6*Math.sin(15*t+a*9))
    const y = mix(541-20*Math.abs(a),35,t)+slit
    const z = -50-37*ease(t,0,0.066)-49*t*t+folds*(0.46+0.86*t)+11*Math.abs(a)
    return [x,y,z]
  }
  for (const inner of [true,false]) {
    const color = new Color()
    m.grid(120,37,(u,t)=>{
      const p = new V(...point(u,t)), a=2*u-1
      if(inner) p.z+=1.6
      const stripe = Math.abs(a)>0.91 || (Math.abs(a)>0.83 && Math.abs(a)<0.86)
      color.setHex(inner?shadow:stripe?0x691329:blood)
      color.multiplyScalar(0.83-0.18*Math.cos(18*a+1.6*t)-0.41*ease(t,0.78,1))
      m.vertex(p,color,1,u,t,cloth)
      bind(m.count-1,u,t)
    },inner)
  }
  // Embroidery is sampled in the same coordinates and uses the same four
  // weights as the backing, including across the central pleat.
  const thread = (path: [number,number][], width: number, tint: number) => {
    const c = new Color(tint)
    for(let i=1;i<path.length;i++) {
      const [a,b]=path[i-1], [x,y]=path[i]
      const steps=Math.max(8,Math.ceil(120*Math.hypot(x-a,y-b)))
      m.grid(2,steps,(u,v)=>{
        const f=mix(a,x,v)+(u-0.5)*width,t=mix(b,y,v),p=new V(...point(f,t))
        p.z-=width<0.009?3.1:1.9
        m.vertex(p,c,1,u,t,cloth)
        bind(m.count-1,f,t)
      })
    }
  }
  for (const s of [-1,1]) {
    const u=0.5+s*0.48
    thread([[u,0.04],[u,1]],0.009,0xc14c40)
    const line = (path:[number,number][],width:number,color:number) =>
      thread(path.map(([x,y])=>[0.5+x*s,y]),width,color)
    line([[0,0.107],[0.105,0.2],[0,0.395]],0.037,shadow)
    line([[0,0.107],[0.105,0.2],[0,0.395]],0.008,0xc15553)
    line([[0.33,0.12],[0.2,0.165],[0.205,0.261],[0.085,0.33]],0.032,shadow)
    line([[0.135,0.188],[0.30,0.244],[0.095,0.41],[0,0.53]],0.018,shadow)
  }
  thread([[0.5,0.168],[0.5,0.314]],0.025,shadow)
}

function pauldrons(m: Part,joints: HumanoidJoints) {
  for (const s of [-1,1]) shoulderPlate(m,joints,s,armX,()=>{
    for (let i=0;i<3;i++) {
      const y=527-22*i, x=s*(108+i*8), w=54-i*4, d=57-i*3
      m.body([[y,w-11,d-7,0,x],[y-10,w,d,0,x],[y-32,w+3,d+3,0,x],[y-38,w,d,0,x]],
        obsidian,metal,10,0.8,(p,a)=>{p.y-=9*Math.abs(Math.sin(a))})
      m.body([[y-29,w+4,d+4,0,x],[y-34,w+4,d+4,0,x],[y-38,w+1,d+1,0,x]],
        i===1?blood:edge,metal,10,0.8,(p,a)=>{p.y-=9*Math.abs(Math.sin(a))})
    }
    const x=s*111
    m.body([[565,18,24,0,x],[555,47,50,0,x],[539,59,64,0,x],[517,59,67,0,x],[509,53,61,0,x]],
      obsidian,metal,12,0.86,(p,a)=>{p.y+=s*(p.x-x)*0.24})
    const wing = (pts:[number,number][], d:number,c:number) =>
      relief(m,pts.map(([x,y])=>[x*s,y]),(x)=>66-0.31*Math.abs(Math.abs(x)-110),d,c,1.8)
    wing([[58,532],[91,565],[124,557],[166,577],[154,544],[177,535],[133,523],[98,485],[86,518]],5,edge)
    wing([[64,532],[92,560],[124,551],[162,569],[145,540],[164,535],[126,526],[99,493],[91,521]],8,obsidian)
    wing([[78,535],[100,550],[119,544],[154,558],[124,535],[103,509],[99,532]],11,blood)
    for (const [x,y,size] of [[92,551,34],[122,556,48],[149,546,53]]) {
      m.sweep([[s*x,y-17,0,19],[s*(x+5),y+3,-3,16],[s*(x+size*0.43),y+size*0.6,-11,9],
        [s*(x+size*0.66),y+size,-24,0.23]], obsidian,metal,[0,0,1],6,2,0.74)
      m.sweep([[s*x,y-7,-1,21],[s*(x+4),y+3,-3,17.8],[s*(x+6),y+7,-4,16]],blood,metal,[0,0,1],8)
    }
  })
}

function breastplate(m: Part) {
  const z = (x:number,y:number)=>78-0.25*Math.abs(x)-0.17*Math.abs(y-482)
  const crest:[number,number][] = [[0,510],[57,537],[89,517],[73,474],[47,450],[0,415],
    [-47,450],[-73,474],[-89,517],[-57,537]]
  relief(m,crest,z,3,edge,2.3)
  relief(m,crest.map(([x,y])=>[x*0.94,478+(y-478)*0.9]),z,6,obsidian,1.5)
  const enamel=new Color(obsidian)
  m.grid(16,12,(u,v)=>{
    const x=(u*2-1)*72
    const y=mix(421+Math.abs(x)*0.81,504+Math.abs(x)*0.22,v)
    m.vertex(new V(x,y,z(x,y)+6.8),enamel,1,u,v,metal)
  })
  // A dark, broad channel under each rune keeps the engraving readable in
  // oblique light. Only the narrow central inlay emits.
  const rune = (path:[number,number][], width=1.8) => {
    const line=(offset:number):Point[]=>path.map(([x,y])=>[x,y,z(x,y)+offset])
    piping(m,line(7.5),width+2,recess,plain,1)
    piping(m,line(11.3),width*1.26,violet,luminous,1)
    piping(m,line(11.5+width),width*0.38,flame,luminous,1)
  }
  rune([[0,501],[16,477],[0,443],[-16,477],[0,501]],2.2)
  rune([[0,486],[0,455]],2.4)
  for (const s of [-1,1]) {
    rune([[s*15,477],[s*37,491],[s*37,468],[s*24,458]])
    rune([[s*25,491],[s*37,504],[s*53,498],[s*64,509]])
    rune([[s*49,486],[s*57,478],[s*64,493]],1.4)
    const path:Point[] = [[s*5,514,71],[s*38,527,63],[s*68,544,45]]
    piping(m,path,4.4,blood)
  }
}

const warlord: Outfit = {
  ...plateLimbs(obsidian,edge,blood,true),
  belt(m) {
    m.body([[390,70,53],[358,79,57],[335,80,57],[314,73,50]],recess,leather,16)
    for (let i=0;i<3;i++) {
      const y=372-24*i, w=82+i*4
      m.body([[y,w-6,58],[y-6,w,61],[y-25,w+5,63],[y-30,w+3,60]],obsidian,metal,12,0.84,
        (p,a)=>{p.y-=12*Math.abs(Math.sin(a))})
      m.body([[y-22,w+6,65],[y-27,w+6,65]],edge,metal,12,0.84,(p,a)=>{p.y-=12*Math.abs(Math.sin(a))})
    }
    band(m,392,81,62,28,shadow,leather)
    for (const y of [392,368]) band(m,y,82,63,4,edge)
    m.oval([0,365,61],[28,21,12],obsidian,metal,12,0.55)
    relief(m,[[0,395],[34,372],[16,305],[0,249],[-16,305],[-34,372]],69,4,edge,1.2)
    relief(m,[[0,386],[27,372],[12,304],[0,263],[-12,304],[-27,372]],74,2,blood)
    relief(m,[[0,388],[19,367],[0,321],[-19,367]],77,3,obsidian)
    relief(m,[[0,378],[9,365],[0,344],[-9,365]],81,2,violet,0.5,luminous)
  },
  shirt(m,chest,hips) {
    m.body([[547,32,33],[533,76,46],[506,99,59],[477,96,63],[450,83,55],[418,75,50],
      [387,71,47],[353,74,50]],obsidian,metal,12,0.85)
    for(let i=0;i<3;i++) {
      const y=465-23*i,w=83-i*5
      m.body([[y,w-5,55],[y-7,w+2,60],[y-28,w+1,60],[y-32,w-2,56]],obsidian,metal,12,0.81,
        (p,a)=>{p.y-=20*Math.abs(Math.sin(a))**3})
      m.body([[y-24,w+2,61],[y-28,w+2,61],[y-31,w,59]],i===2?blood:edge,metal,12,0.81,
        (p,a)=>{p.y-=20*Math.abs(Math.sin(a))**3})
    }
    breastplate(m)
    fitWaist(m,chest,hips)
  },
  torso(m,joints) {
    mantle(m)
    m.body([[559,40,38],[550,55,52],[532,70,58],[520,75,61]],blood,cloth,28,1,
      (p,a)=>{p.y+=11*Math.cos(a)**2})
    for (const s of [-1,1]) {
      m.sweep([[s*44,563,-43,17,13],[s*68,540,-9,18,13],[s*63,536,40,17,13],
        [s*52,522,59,12,9]],blood,cloth,[0,1,0],12,4)
      m.oval([s*55,524,63],[14,15,6],edge,metal,8,1.31)
      m.oval([s*55,524,67],[9,10,5],ruby,metal,8,1.42)
    }
    pauldrons(m,joints)
  },
}

export function createLordMalakorModel() {
  const { equip, ...actor } = createHumanoid('Lord Malakor', warlord, helm, {
    height: 2.1, armX, thighX: 42, neckColor: recess, idleSpread: 0.29, springs: capeSprings,
  })
  return actor
}
