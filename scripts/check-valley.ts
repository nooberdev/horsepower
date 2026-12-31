// Run the renderer alone in a temporary, headless Chromium process.
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const browser=process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe'
const clip=process.argv.includes('--clip')
const bundle=await Bun.build({entrypoints:['./scripts/render-valley.ts'],target:'browser'})
if(!bundle.success)throw new AggregateError(bundle.logs)
const profile=await mkdtemp(join(tmpdir(),'hp-webgl-'))
const done=Promise.withResolvers<void>()
const server=Bun.serve({
  hostname:'127.0.0.1',port:0,idleTimeout:100,
  async fetch(req,server){
    const path=new URL(req.url).pathname
    if(path==='/')return new Response('<!doctype html><body><img hidden src="/wait"><script>window.onerror=m=>document.body.textContent=m</script><script type="module" src="/test.js"></script>',{
      headers:{'Content-Type':'text/html;charset=utf-8'}})
    if(path==='/wait'){server.timeout(req,0);await done.promise;return new Response(null,{status:204})}
    if(path==='/done'){done.resolve();return new Response('ok')}
    if(path==='/test.js')return new Response(bundle.outputs[0],{headers:{'Content-Type':'text/javascript'}})
    if(/^\/assets\/compiled\/[a-zA-Z0-9]+\/[a-zA-Z0-9]+\.(glb|png|jpg)$/.test(path)){
      return new Response(Bun.file('public'+path))
    }
    if(/^\/frame\/[1-7]$/.test(path) && req.method==='POST' && req.headers.get('origin')===new URL(req.url).origin){
      await Bun.write('dist/inspection/valley-'+path.at(-1)+'.jpg',await req.arrayBuffer())
      return new Response('ok')
    }
    if(clip && /^\/clip\/\d{1,3}$/.test(path) && req.method==='POST' && req.headers.get('origin')===new URL(req.url).origin){
      const frame=Number(path.slice(6))
      await Bun.write(join(profile,'shot-'+frame+'.jpg'),await req.arrayBuffer())
      if(frame%60===0)console.log('Fotograma',frame)
      return new Response('ok')
    }
    return new Response('not found',{status:404})
  },
})
try{
  const proc=Bun.spawn([browser,'--headless','--no-first-run','--disable-background-networking',
    '--user-data-dir='+profile,'--dump-dom',clip?'--timeout=480000':'--timeout=90000',server.url.href+(clip?'?clip':'')],
    {stdout:'pipe',stderr:'pipe',windowsHide:true})
  const [dom,logs,exit]=await Promise.all([new Response(proc.stdout).text(),new Response(proc.stderr).text(),proc.exited])
  console.log(dom.slice(-1600))
  if(exit || !dom.includes('<body>OK '))throw new Error(logs.slice(-1300)||'Render incompleto')
  if(clip){
    const movie=Bun.spawn(['ffmpeg','-loglevel','error','-y','-framerate','60','-i',join(profile,'shot-%d.jpg'),
      '-frames:v','360','-pix_fmt','yuv420p','-c:v','libx264','-crf','16','-movflags','+faststart',
      'dist/inspection/valley-1.5-roll-rm.mp4'],{windowsHide:true,stderr:'inherit'})
    if(await movie.exited)throw new Error('Falló la codificación del recorrido')
  }
}finally{
  server.stop(true)
  await rm(profile,{recursive:true,force:true,maxRetries:3})
}
