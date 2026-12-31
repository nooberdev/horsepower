import { cp } from 'node:fs/promises'

export async function buildBrowser(minify = true) {
  const validation = Bun.spawn([process.execPath, 'run', 'src/data/catalog.ts'], {stdout:'inherit',stderr:'inherit'})
  if (await validation.exited) throw new Error('Catálogo inválido')
  const conversations=Bun.spawn([process.execPath,'run','src/dialogues/index.ts'],{stdout:'inherit',stderr:'inherit'})
  if(await conversations.exited) throw new Error('Diálogos inválidos')
  const outdir = 'dist/web'
  const result = await Bun.build({
    entrypoints: ['./src/game.ts','./src/studio.ts'], outdir, target:'browser',format:'esm', minify,
  })
  if (!result.success) throw new AggregateError(result.logs,'Bun.build')
  for (const [page,entry] of [['index','game'],['studio','studio']]) {
    const html = (await Bun.file(page+'.html').text()).replace('/src/'+entry+'.css','/'+entry+'.css')
      .replace('/src/'+entry+'.ts','/'+entry+'.js')
    await Bun.write(outdir+'/'+page+'.html',html)
    const css=await Bun.file('src/'+entry+'.css').text()
    const hud=entry==='game'?(await Promise.all(['HUDShowcase','OrganicHUD'].map(name=>
      Bun.file('src/ui/'+name+'.css').text()))).join('\n'):''
    await Bun.write(outdir+'/'+entry+'.css',css+'\n'+hud)
  }
  if (minify) await cp('public/assets',outdir+'/assets',{recursive:true})
}

if (import.meta.main) await buildBrowser()
