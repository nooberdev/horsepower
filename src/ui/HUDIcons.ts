const paths={
  car:'M3 12l2-6a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 6M3 12h18l1 2v4H2v-4zM4 18v2m16-2v2M5 15h2m10 0h2M2 10h2m16 0h2',
  speech:'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10l-6 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 10v2m4-4v6m4-4v2',
  lab:'M8 3h8m-6 0v6l-6 10q-1 2 1 2h14q2 0 1-2L14 9V3M8 14h8m-6 3h.1m3 1h.1',
  tuning:'M2 6h5m5 0h10M2 18h11m5 0h4M7 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0m6 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  sound:'M2 9h4l6-5v16l-6-5H2zm14-1q4 4 0 8m3-11q7 7 0 14',
  mute:'M2 9h4l6-5v16l-6-5H2zm14 1 6 6m0-6-6 6',
  close:'M5 5l14 14M19 5 5 19',
  next:'M5 12h14m-6-6 6 6-6 6',
  replay:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  play:'M6 4l13 8-13 8z',
  hide:'M2 12Q12-3 22 12 12 27 2 12zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 21 21 3',
  ear:'M4 11a8 8 0 0 1 16 0c0 5-5 4-6 8s-7 4-7-1M8 10c0-5 8-5 8 0 0 3-5 3-5 6',
  gas:'M3 21V5q0-2 2-2h7q2 0 2 2v16M2 21h13M6 6h5v5H6zm8 7c5 0 1 6 5 6q2 0 2-2V8l-4-4m2 2v3l2 1',
  chatarra:'M10 2h4l.7 3 2.1 1.1L20 5l2 3.5-2.5 2.1v2.8l2.5 2.1-2 3.5-3.2-1.1-2.1 1.1-.7 3h-4l-.7-3-2.1-1.1L4 19l-2-3.5 2.5-2.1v-2.8L2 8.5 4 5l3.2 1.1L9.3 5zM8.5 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0',
  cables:'M2 6h5v5H2zm1-3v3m3-3v3M4.5 11v4c0 7 9 7 9 1v-6c0-6 6-6 6-1v4M17 13h5v5h-5zm1 5v3m3-3v3',
  polvora:'M9 8h6l1 3c7 4 6 10 0 10H8c-6 0-7-6 0-10zM8 5l2 3m6-3-2 3m-2 0V3M7 12l9-1m-8 6h.1m7-2h.1m-2 3h.1',
  plastico:'M9 3h6v3H9zm0 3v2l-3 4v8q0 1 2 1h8q2 0 2-1v-8l-3-4V6M6 13h12M6 17h12',
  box:'M3 7l9-5 9 5v10l-9 5-9-5zm0 0 9 5 9-5m-9 5v10M7 5l10 5v4',
  mark:'M12 1c0 6 5 11 11 11-6 0-11 5-11 11 0-6-5-11-11-11C7 12 12 7 12 1Z',
}
export type Icon=keyof typeof paths
export function icon(key:Icon){
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'
}

// Each division of the bracelet represents one invocation.
export function boxEmblem(cost:number){
  const ticks=Array.from({length:100/cost},(_,i)=>
    `<path d="M36 2v8" transform="rotate(${i*3.6*cost} 36 36)"/>`).join('')
  return `<svg viewBox="0 0 72 72" aria-hidden="true" fill="none" stroke-linejoin="round">
    <circle cx="36" cy="36" r="30" stroke="#0b2525" stroke-width="9" fill="#0b22225c"/>
    <circle cx="36" cy="36" r="30" stroke="#68807b" stroke-width="5"/>
    <circle class="box-energy" cx="36" cy="36" r="30" pathLength="100" transform="rotate(-90 36 36)" stroke="currentColor" stroke-width="5"/>
    <g stroke="#0b2525" stroke-width="3">${ticks}</g>
    <path d="M36 15 55 25v22L36 57 17 47V25Z" fill="#0b1921" stroke="#fff0c2" stroke-width="2"/>
    <path d="m18 25 18-9 18 9-18 10Z" fill="#476169"/>
    <path d="m18 26 17 10v19L18 46Z" fill="#24383c"/>
    <path d="m17 25 19 10 19-10M36 35v21" stroke="#e4cd95" stroke-width="1.7"/>
    <path d="m26 25 10-5 10 5-10 5Z" fill="#081b1e" stroke="currentColor" stroke-width="1.5"/>
    <path d="m31 25 5-2.5 5 2.5-5 2.5Z" fill="currentColor"/>
    <path d="m21 35 9 5v6m21-11-9 5v6" stroke="currentColor" stroke-width="2.7"/>
  </svg>`
}

const resources={
  chatarra:'<path fill="#ffdb8b" fill-rule="evenodd" d="'+paths.chatarra+'"/>',
  cables:'<path fill="none" stroke="#f7b478" stroke-width="3.4" d="M4 7v8a5 5 0 0 0 10 0V9a3 3 0 0 1 6 0v7"/><path fill="#fff2c8" d="M1 5h6v5H1zM17 14h6v5h-6z"/><path stroke="#fff2c8" d="M2.5 2v3m3-3v3m13 14v3m3-3v3"/>',
  polvora:'<path fill="#f5dfba" d="M8 3h8l-2 6q7 4 7 9 0 4-9 4t-9-4q0-5 7-9Z"/><path stroke="#b64b30" stroke-width="2.5" d="M8 9h8"/><path fill="#45352d" d="m12 12 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>',
  plastico:'<path fill="#a6e6f4" d="M9 6h6v2l3 4v9H6v-9l3-4Z"/><path fill="#eaffff" d="M9 2h6v3H9zM6 13h12v4H6z"/>',
}
export function materialArt(key:keyof typeof resources){
  return '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="#193031" stroke-width="1.15" stroke-linejoin="round">'+resources[key]+'</svg>'
}

const shapes:Record<string,string>={
  glock_9mm:'<path fill-rule="evenodd" d="M6 6h66v9H40l-7 5-1 7H21l-3 11H5l5-21H6zm17 13-1 5h7l1-5zm-8-11h-2v5h2zm4 0h-2v5h2zm4 0h-2v5h2z"/><path d="M11 4h5v3h-5zm52 0h5v3h-5zm-5 10h10v4H58z"/>',
  recortada:'<path d="M1 29l13-8 11-3 8-6 40-6 1 6-33 6-2 4-14 2-3 3-8 2-6 7zM35 21l24-4 1 5-22 4z"/><path fill="none" stroke="currentColor" stroke-width="2" d="M24 23q4 10 11-1"/>',
  hoja_alba:'<path d="M2 31l14-5 1-8 3-3 3 7L62 6l13-1-9 8-41 14 3 7-4 1-6-5-14 6z"/>',
}
export function weaponArt(id:string){
  return '<svg aria-hidden="true" viewBox="0 0 76 42" fill="currentColor">'+shapes[id]+'</svg>'
}

const heart=[
  'M16 29C14 27 2 19 2 10 2 2 12 0 16 7 21 0 30 2 30 10 30 18 19 27 16 29Z',
  'M16 29 2 15V8l5-5h5l4 4 4-4h5l5 5v7Z',
  'M16 30C14 23 1 21 2 10L8 3l8 4 8-4 6 7C31 21 18 23 16 30Z',
  'M16 28Q-3 18 3 8 8 0 16 7 25 0 29 8 35 18 16 28Z',
  'M16 28 4 16C-4 5 10-2 16 8 23-2 36 5 28 16Z',
]
export function heartArt(theme:number){
  const detail=[
    'M7 11Q7 7 11 7',
    'M5 13h6l2-4 4 9 2-5h8',
    'M16 23 9 12l7 3 7-3z',
    'M7 11q1-4 4-3M22 16l2-2',
    '',
  ][theme-1]
  const facet=theme===1?'<path class="facet" fill="#ba254a" d="M5 15q12 11 23-2-2 5-12 14Z"/>':''
  return '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="heart" d="'+heart[theme-1]+'"/>'+facet+'<path class="gleam" d="'+detail+'"/></svg>'
}
