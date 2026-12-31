export function serve() {
  const server=Bun.serve({
    hostname:'127.0.0.1', port:Number(process.env.PORT ?? 5186),
    async fetch(req) {
      const path=new URL(req.url).pathname
      const asset=/^\/assets\/compiled\/[a-zA-Z0-9]+\/[a-zA-Z0-9]+\.(glb|png|jpg)$/.test(path)
      if (!asset && !/^\/(index\.html|studio\.html|(studio|game)\.(css|js))?$/.test(path))
        return new Response('Not found',{status:404})
      const file=Bun.file(asset && !import.meta.main ? 'public'+path : 'dist/web'+(path==='/'?'/index.html':path))
      return await file.exists() ? new Response(file) : new Response('Not found',{status:404})
    },
  })
  console.log('Horsepower en http://localhost:'+server.port+'/')
}
if (import.meta.main) serve()
