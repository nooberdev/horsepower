export type Token =
  | { kind:'pause'; ms:number }
  | { kind:'speed'; factor:number }
  | { kind:'shake' }
  | { kind:'text'; value:string }

// This is the only tag grammar. Both validation and playback use it.
export function tokenize(line:string):Token[] {
  const tokens:Token[]=[]
  for(const part of line.match(/\{[^{}]*\}|[{}]|[^{}]+/gu) ?? []){
    if(part==='{shake}') tokens.push({kind:'shake'})
    else if(/^\{pause:\d+\}$/.test(part) && Number(part.slice(7,-1))<=10000)
      tokens.push({kind:'pause',ms:Number(part.slice(7,-1))})
    else if(/^\{speed:\d+(\.\d+)?\}$/.test(part) && Number(part.slice(7,-1))>=.25 && Number(part.slice(7,-1))<=4)
      tokens.push({kind:'speed',factor:Number(part.slice(7,-1))})
    else if(/[{}]/.test(part)) throw new Error('Etiqueta de diálogo inválida '+part)
    else tokens.push({kind:'text',value:part})
  }
  if(!tokens.some(t=>t.kind==='text' && t.value.trim())) throw new Error('Línea sin texto')
  return tokens
}
