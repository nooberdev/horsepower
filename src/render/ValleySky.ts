import * as T from 'three'

// Linear HDR panorama. Three prefilters it once for diffuse and specular IBL.
// Rotate the bright lobe with the sun without rebuilding a PMREM every tick.
export function valleySky(){
  const width=256,height=128,data=new Uint16Array(width*height*4)
  const colour=new T.Color(),sun=new T.Vector3(0,.84,1).normalize()
  const dir=new T.Vector3()
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const az=((x+.5)/width-.5)*2*Math.PI,el=((y+.5)/height-.5)*Math.PI
    dir.set(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az))
    const k=(y*width+x)*4
    const h=T.MathUtils.smoothstep(dir.y,-.14,.1)
    const haze=1-Math.abs(dir.y), highlight=12*Math.max(0,dir.dot(sun))**180
    const ridge=.5+.32*Math.sin(az*7)+.18*Math.sin(az*19)
    const sky=h*(.72+.28*T.MathUtils.smoothstep(dir.y,0,.27*ridge))
    colour.setRGB(.18+.39*sky+.39*haze**4+highlight,.22+.58*sky+.25*haze**4+.82*highlight,
      .12+.99*sky+.18*haze**4+.56*highlight)
    for(const [i,v] of [colour.r,colour.g,colour.b,1].entries())data[k+i]=T.DataUtils.toHalfFloat(v)
  }
  const panorama=new T.DataTexture(data,width,height,T.RGBAFormat,T.HalfFloatType)
  panorama.mapping=T.EquirectangularReflectionMapping
  panorama.minFilter=panorama.magFilter=T.LinearFilter
  panorama.needsUpdate=true
  return panorama
}
