import { extent,paths,type Terrain } from '../devmap/Terrain'
import { plots } from '../devmap/Biomes'
import { seeded } from '../devmap/Workshop'
import type { MapFeature } from '../devmap/Scenery'

// One sheet for the whole devmap. X runs east and Z south, just like Terrain.
export function paintAtlas(canvas:HTMLCanvasElement,terrain:Terrain,features:readonly MapFeature[]){
  const scale=5,size=extent*scale,half=extent/2
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d',{alpha:false})!
  const rng=seeded(612)
  const paper=ctx.createImageData(size,size)
  const colors=paper.data
  const height=terrain.heightAt
  for(let j=0,k=0;j<size;j++){
    const z=(j+.5)/scale-half
    for(let i=0;i<size;i++,k+=4){
      const x=(i+.5)/scale-half
      const shore=terrain.bankAt(x,z),h=height(x,z)
      const grain=12*(rng()-.5)
      if(shore<1){
        const rim=shore>.83?32:0
        colors[k]=29+shore*14+rim+grain
        colors[k+1]=112+shore*44+rim+grain
        colors[k+2]=142+shore*38+rim+grain
      }else{
        const slope=height(x+.35,z+.35)-height(x-.35,z-.35)
        const band=h*1.75
        const contour=band-Math.floor(band)<.1 && Math.abs(slope)>.05
        const sun=grain+Math.max(-28,Math.min(34,slope*68))+Math.floor(band)*5-(contour?20:0)
        const edge=shore<1.13?48:0
        colors[k]=92+sun+edge
        colors[k+1]=143+sun+edge
        colors[k+2]=96+sun*.7+edge
      }
      colors[k+3]=255
    }
  }
  ctx.putImageData(paper,0,0)
  ctx.setTransform(scale,0,0,scale,size/2,size/2)
  for(const {id,x,z} of plots){
    const tint={valle:'#e8cf6a',bosque:'#064937',pista:'#e2aa65',pantano:'#1c5364',sierra:'#5b4356',crater:'#d18744'}[id]
    const ink=ctx.createRadialGradient(x,z,6,x,z,31)
    ink.addColorStop(0,tint+(id==='valle'?'38':'a8'))
    ink.addColorStop(1,tint+'00')
    ctx.fillStyle=ink
    ctx.fillRect(x-31,z-31,62,62)
  }
  ctx.lineCap='round'
  ctx.beginPath()
  for(const {v1,v2,v3} of paths){
    ctx.moveTo(0,0)
    ctx.bezierCurveTo(v1.x,v1.y,v2.x,v2.y,v3.x,v3.y)
  }
  for(const [width,ink] of [[2.45,'#6f593880'],[1.85,'#dab578'],[.95,'#fff1b1']] as const){
    ctx.lineWidth=width
    ctx.strokeStyle=ink
    ctx.stroke()
  }
  // Keep roofs and planks visible above trees on the riverbank.
  const order={rock:0,tree:1,wall:2,deck:3,roof:4,tent:5,fire:6}
  for(const {kind,x,z,width,depth,yaw} of [...features].sort((a,b)=>order[a.kind]-order[b.kind])){
    ctx.save()
    ctx.translate(x,z)
    if(kind==='tree'||kind==='rock'){
      const tree=kind==='tree',r=width/2
      const spot=(u:number,v:number,radius:number,ink:string)=>{
        ctx.fillStyle=ink
        ctx.beginPath()
        ctx.arc(u*r,v*r,radius*r,0,Math.PI*2)
        ctx.fill()
      }
      spot(.16,.22,1.04,'#18362c85')
      spot(0,0,1,tree?'#1c5141':'#666962')
      spot(-.24,-.26,.68,tree?'#367355':'#a1a286')
      spot(.4,-.2,.48,tree?'#47815b':'#bdb493')
      spot(-.32,-.48,.38,tree?'#679459':'#dcd0a4')
    }else{
      ctx.rotate(-yaw)
      ctx.translate(-width/2,-depth/2)
      ctx.lineWidth=.46
      ctx.strokeStyle='#4d3b2e'
      ctx.fillStyle={roof:'#a25535',deck:'#d7a863',tent:'#df9856',wall:'#b9b696',fire:'#ffd179'}[kind]
      ctx.fillRect(0,0,width,depth)
      ctx.strokeRect(0,0,width,depth)
      if(kind==='roof'||kind==='tent'){
        ctx.fillStyle='#efb06e'
        ctx.fillRect(.1,0,width*.48,depth)
      }
    }
    ctx.restore()
  }
  ctx.strokeStyle='#f1d59090'
  ctx.lineWidth=.7
  ctx.strokeRect(-half+1,-half+1,extent-2,extent-2)
}
