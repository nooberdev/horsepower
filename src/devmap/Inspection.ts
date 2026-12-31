// With #inspeccion in the address the clock stops and window.horsepower
// advances the real game step by step. Used by scripts/capture.py.
export function exposeInspection(parts:Record<string,unknown>&{engine:{advance(seconds:number):void}}){
  if(!location.hash.includes('inspeccion'))return
  const interfaceTime=(seconds:number)=>{
    for(const a of document.getAnimations()){
      a.pause()
      a.currentTime=Number(a.currentTime??0)+seconds*1000
      const end=a.effect?.getComputedTiming().endTime
      if(typeof end==='number' && Number(a.currentTime)>=end)a.finish()
    }
  }
  Object.assign(window,{horsepower:{...parts,
    // Physics without drawing, then a single picture.
    skip(seconds:number){
      const loop=(parts.engine as unknown as {loop:{render:unknown}}).loop,render=loop.render
      loop.render=()=>{}
      for(let i=0;i<Math.round(seconds*60);i++)parts.engine.advance(1/60)
      loop.render=render
    },
    frame(seconds:number){
      parts.engine.advance(seconds)
      interfaceTime(seconds)
    },
    key(code:string,down=true){
      window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}))
    },
    // u and v from 0 to 1 across the canvas.
    pointer(type:'pointerdown'|'pointermove'|'pointerup',u:number,v:number,button=0){
      const canvas=document.querySelector('canvas')!,r=canvas.getBoundingClientRect()
      canvas.setPointerCapture=()=>{}
      canvas.dispatchEvent(new PointerEvent(type,{clientX:r.x+u*r.width,clientY:r.y+v*r.height,button,pointerId:1,bubbles:true}))
      if(type==='pointerup' && button===2)canvas.dispatchEvent(new PointerEvent('lostpointercapture',{pointerId:1}))
    },
  }})
}
