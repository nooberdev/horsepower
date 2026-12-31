import { seeded, texture } from './Workshop'
import { plots } from './Biomes'
import * as T from 'three'
import { extent,paths } from './Terrain'

// Macro colour and contact shading, shared with grass roots.
export function groundAtlas() {
  return texture(2048,ctx=>{
    const rand=seeded(551)
    ctx.translate(1024,1024)
    ctx.scale(2048/extent,2048/extent)
    ctx.fillStyle='#84ae56'
    ctx.fillRect(-80,-80,160,160)
    for(const {x,z,base} of plots){
      const radial=ctx.createRadialGradient(x,z,12,x,z,34)
      radial.addColorStop(0,base)
      radial.addColorStop(1,base+'00')
      ctx.fillStyle=radial
      ctx.fillRect(x-35,z-35,70,70)
    }
    ctx.save()
    for(const p of paths){
      ctx.beginPath()
      ctx.moveTo(0,0)
      ctx.bezierCurveTo(p.v1.x,p.v1.y,p.v2.x,p.v2.y,p.v3.x,p.v3.y)
      ctx.lineCap='round'
      for(const [width,alpha] of [[3.1,.14],[2.45,.2],[1.97,.28],[1.48,.4],[1.16,.25]]){
        ctx.globalAlpha=alpha
        ctx.lineWidth=width
        ctx.strokeStyle='#edbf80'
        ctx.stroke()
      }
    }
    ctx.restore()
    for(let i=0;i<125000;i++){
      const x=rand()*160-80,z=rand()*160-80
      ctx.fillStyle=i%3?'#423454':'#ffeb94'
      ctx.globalAlpha=.02+rand()*.07
      ctx.beginPath()
      const size=.04+rand()**4*.54
      ctx.ellipse(x,z,size,size*(.2+rand()*.47),rand()-.5,0,Math.PI*2)
      ctx.fill()
    }
    // Break the edges of the footpaths with two scales of soil variation.
    const img=ctx.getImageData(0,0,2048,2048),data=img.data,src=data.slice()
    for(let j=0;j<2048;j++)for(let i=0;i<2048;i++){
      const u=i+Math.round(2*Math.sin(j*.22+i*.13)+3*Math.sin(j*.065)+rand()*2)
      const v=j+Math.round(2*Math.sin(i*.17-j*.12)+3*Math.cos(i*.078)+rand()*2)
      const k=(j*2048+i)*4,m=((v&2047)*2048+(u&2047))*4
      const gain=.976+.034*rand()+.024*Math.sin(j*.06+i*.041)*Math.cos(i*.06)
      for(let c=0;c<3;c++)data[k+c]=src[m+c]*gain
    }
    ctx.putImageData(img,0,0)
  })
}

// Seamless detail tiles. R = turf fibres, G = dirt grains, B = gravel, A = damp patches.
export function soilDetail(){
  const rng=seeded(1138), n=512
  const pixels=new Uint8ClampedArray(n*n*4)
  const layer=(cols:number,rows:number)=>{
    const grid=Float32Array.from({length:cols*rows},()=>rng()-.5)
    return (x:number,z:number)=>{
      const u=x*cols/n,v=z*rows/n,i=Math.floor(u),j=Math.floor(v)
      const f=T.MathUtils.smoothstep(u-i,0,1),g=T.MathUtils.smoothstep(v-j,0,1)
      const a=j*cols,b=((j+1)%rows)*cols,k=(i+1)%cols
      return T.MathUtils.lerp(T.MathUtils.lerp(grid[a+i],grid[a+k],f),T.MathUtils.lerp(grid[b+i],grid[b+k],f),g)
    }
  }
  const patch=layer(9,9),tuft=layer(49,35),fibre=layer(212,44),gravel=layer(92,92)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x),p=patch(x,y),t=tuft(x,y),r=gravel(x,y),grain=(rng()-.5)*44
    pixels[i]=128+p*57+t*64+fibre(x+7*p+4*t,y)*115+grain
    pixels[i+1]=128+t*41+r*59+grain*1.4
    pixels[i+2]=115+T.MathUtils.smoothstep(r,.08,.29)*90+r*100+grain
    pixels[i+3]=128+p*168+t*51
  }
  const detail=new T.DataTexture(new Uint8Array(pixels.buffer),n,n)
  detail.wrapS=detail.wrapT=T.RepeatWrapping
  detail.magFilter=T.LinearFilter
  detail.minFilter=T.LinearMipmapLinearFilter
  detail.generateMipmaps=true
  detail.anisotropy=4
  detail.needsUpdate=true
  return detail
}

// Derive a view-space normal from relief in metres, even without tangents.
export const surfaceRelief=`
  vec3 hpDx=dFdx(-vViewPosition),hpDy=dFdy(-vViewPosition);
  vec3 hpR1=cross(hpDy,normal),hpR2=cross(normal,hpDx);
  float hpDet=dot(hpDx,hpR1);
  vec3 hpGrad=dFdx(hpRelief)*hpR1+dFdy(hpRelief)*hpR2;
  normal=normalize(normal-sign(hpDet)*hpGrad/max(abs(hpDet),1.e-7));
`

export function groundMaterial(map:T.Texture,detail:T.Texture,clock={value:0}){
  const mat=new T.MeshStandardMaterial({map})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.uSoil={value:detail}
    shader.uniforms.waterClock=clock
    shader.vertexShader='attribute vec3 surfaceDistances; varying vec4 vSoil; varying float bed,turf;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n vSoil=vec4(position.xz,surfaceDistances.xy); turf=surfaceDistances.z; bed=position.y;')
    shader.fragmentShader='uniform sampler2D uSoil; uniform float waterClock; varying vec4 vSoil; varying float bed,turf;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',`
        #include <map_fragment>
        vec4 tile=texture2D(uSoil,vSoil.xy/3.7);
        vec4 grain=texture2D(uSoil,mat2(.8,.6,-.6,.8)*vSoil.xy/1.46);
        float soilPath=1.-smoothstep(.52,1.34,vSoil.z+.46*(tile.a-.5));
        float damp=1.-smoothstep(.83,1.48,vSoil.w+.36*(tile.a-.5));
        float grit=max(soilPath*.43,damp);
        float detailGain=mix(tile.g,tile.r,turf)+.55*(mix(grain.g,grain.r,turf)-.5);
        detailGain=mix(detailGain,.63*tile.b+.37*grain.b,grit);
        vec4 broad=texture2D(uSoil,mat2(.6,-.8,.8,.6)*vSoil.xy/17.3);
        vec3 moss=mix(vec3(.76,.89,.82),vec3(1.05,1.02,.84),broad.a);
        vec3 bare=mix(vec3(.255,.152,.082),vec3(.58,.386,.189),soilPath);
        vec3 dry=mix(bare,diffuseColor.rgb,.36);
        diffuseColor.rgb=mix(dry,diffuseColor.rgb*moss*.81,turf)
          *mix(vec3(1.),vec3(.48,.48,.43),damp)
          *(1.+(detailGain-.5)*mix(.69,.92,max(damp,soilPath)));
        float hpRelief=(detailGain-.5)*mix(.016,.009,turf)+.011*(tile.a-.5);
        if(bed<.024 && vSoil.w<1.2){
          vec2 q=vSoil.xy*7.;
          q+=.86*sin(q.yx*1.3+waterClock*.87)+.4*cos(q.yx*2.-waterClock);
          q+=.6*sin(q.yx*.47+grain.a*3.+waterClock*.54);
          float lines=abs(sin(q.x+waterClock)+cos(q.y-.7*waterClock)+.48*sin(dot(q,vec2(.7,.9))+waterClock));
          lines+=.035*length(q-vSoil.xy*7.);
          diffuseColor.rgb+=vec3(.24,.38,.31)*(1.-smoothstep(.01,.24,lines))*smoothstep(0.,.09,.024-bed);
        }
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(mix(.78+.16*turf,.34,damp)+.32*(detailGain-.5),.26,1.);
      `).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+surfaceRelief)
  }
  return mat
}
