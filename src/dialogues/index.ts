import island from './act0_island.toml'
import yard from './tarek.toml'
import valley from './rumors.toml'
import { DialogueFileSchema } from './DialogueSchema'

// Native Bun imports also bundle as plain data in the browser and WebView2.
const all=[island,yard,valley].flatMap(file=>DialogueFileSchema.parse(file).dialogues)
export const dialogues=new Map(all.map(d=>[d.id,d]))
if(dialogues.size!==all.length) throw new Error('ID de diálogo duplicado entre archivos')
export function dialogue(id:string){
  const entry=dialogues.get(id)
  if(!entry) throw new Error('Falta el diálogo '+id)
  return entry
}
if(import.meta.main) console.log('Diálogos válidos',dialogues.size)
