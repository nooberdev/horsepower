import { unzipSync } from 'fflate'
import { basename } from 'node:path'

async function download(url: string) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(url)
      if (r.ok) return await r.bytes()
    } catch { /* retry transient network errors */ }
    await Bun.sleep(1000 * (attempt + 1))
  }
  throw new Error('Descarga fallida en ' + new URL(url).hostname)
}

const archives = {
  ual1: 'universal-animation-library/download/44/',
  FantasyPropsMegakit: 'fantasy-props-megakit/download/141/',
  MedievalVillageMegakit: 'medieval-village-megakit/download/142/',
  StylizedNatureMegakit: 'stylized-nature-megakit/download/31/',
}
const mirrors = {
  MedievalWeapons: 'medieval_weapons_pack', UltimateRPG: 'rpg_items_pack', Survival: 'survival_pack',
}
const revision = 'e47a86cdc6a7c57ea8c8e515602953da2e24c50e'
const repo = 'trebeljahr/quaternius-showcase'
const wanted = (key: string) => !process.argv[2] || process.argv.slice(2).includes(key)

async function unpack(key: string, url: string) {
  const entries = unzipSync(await download(url), {
    filter: f => /\.(glb|gltf|bin|png|jpe?g|txt|obj|mtl)$/i.test(f.name) && !f.name.includes('__MACOSX'),
  })
  const paths = Object.keys(entries)
  console.log(key, paths.length, paths.slice(0, 3), paths.filter(p => /\.glb$/i.test(p)).slice(-3))
  if (!paths.length) throw new Error('Archivo vacío ' + key)
  for (const [name, data] of Object.entries(entries)) {
    if (name.includes('..') || /[:\\]/.test(name) || name.startsWith('/')) throw new Error('Ruta ZIP inválida')
    await Bun.write('assets_raw/' + key + '/' + name, data)
  }
}

async function models() {
  if (!Object.keys(mirrors).some(wanted)) return
  const response = await fetch('https://api.github.com/repos/' + repo + '/git/trees/' + revision + '?recursive=1')
  if (!response.ok) throw new Error('GitHub ' + response.status)
  const { tree } = await response.json() as { tree: {path: string; size: number}[] }
  for (const [key, folder] of Object.entries(mirrors)) {
    if (!wanted(key)) continue
    const files = tree.filter(f => f.path.startsWith('public/glb/' + folder + '/') && f.path.endsWith('.glb'))
    if (!files.length) throw new Error('Faltan modelos de ' + key)
    console.log(key, files.length)
    for (let i = 0; i < files.length; i += 6) await Promise.all(files.slice(i, i + 6).map(async f => {
      const data = await download('https://raw.githubusercontent.com/' + repo + '/' + revision + '/' + encodeURI(f.path))
      if (data.length !== f.size || new DataView(data.buffer, data.byteOffset).getUint32(0, true) !== 0x46546c67) throw new Error(f.path)
      await Bun.write('assets_raw/' + key + '/' + basename(f.path), data)
    }))
  }
}

async function standard(slug: string) {
  const url = 'https://quaternius.itch.io/' + slug
  const purchase = await fetch(url + '/purchase')
  const cookie = purchase.headers.getSetCookie().map(c => c.split(';')[0]).join('; ')
  const token = (await purchase.text()).match(/name="csrf_token" (?:value|content)="([^"]+)"/)?.[1]
  if (!token) throw new Error('No se encontró la página gratuita ' + slug)
  async function button(href: string, referer: string) {
    const r = await fetch(href, { method: 'POST', headers: { cookie, referer, 'x-requested-with': 'XMLHttpRequest' },
      body: new URLSearchParams({ csrf_token: token! }) })
    const result = await r.json() as { url?: string }
    if (!result.url) throw new Error('Descarga gratuita no disponible ' + slug)
    return result.url
  }
  const link = await button(url + '/download_url', url + '/purchase')
  const page = await (await fetch(link, { headers: { cookie } })).text()
  const id = page.match(/data-upload_id="(\d+)"/)?.[1]
  if (!id) throw new Error('Sin archivo gratuito para ' + slug)
  return button(url + '/file/' + id + '?source=game_download', link)
}

if (wanted('ual2')) await unpack('ual2', await standard('universal-animation-library-2'))
if (wanted('FarmBuildings')) await unpack('FarmBuildings', await standard('lowpoly-farm-buildings'))
await Promise.all([models(), (async () => {
  for (const [key, path] of Object.entries(archives)) {
    if (wanted(key)) await unpack(key, 'https://store.godotengine.org/asset/quaternius/' + path)
  }
})()])
