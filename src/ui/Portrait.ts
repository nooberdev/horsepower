import type { Emotion, Portrait } from '../dialogues/DialogueSchema'

// Layered, original vector busts. The expression is part of the drawing,
// independent of the finish of the dialogue frame.
const path=(fill:string,d:string)=>'<path fill="'+fill+'" d="'+d+'"/>'
const dot=(fill:string,x:number,y:number,r:number)=>'<circle fill="'+fill+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
const mirror=(left:string)=>left+'<g transform="translate(100 0) scale(-1 1)">'+left+'</g>'
const gold='#ffc565',ink='#342438',ivory='#fff5dc'

function knight(face:Emotion){
  return path('#791e3a','M0 100V82L30 65H70L100 82V100Z')+
    path('#242437','M12 43 18 13 49 4 82 13 88 43 82 81 50 97 18 81Z')+
    mirror(path('#687088','M15 40 20 14 48 8V45ZM15 53 47 58V91L21 78Z')+
      path('#bfc2ce','M15 40 20 14 48 8 24 18 21 35 46 43V45ZM16 54 46 57V62L22 58 21 75Z')+
      path('#191626','M26 62 30 64 31 76 27 74ZM36 64 40 66 41 82 37 79Z')+
      path('#ff9d43',face==='smug'?'M23 45 44 49Q32 56 23 45Z':'M23 46 44 48 31 51Z')+
      dot(gold,26,34,2))+
    path(gold,'M48 6H53L54 40 61 47 54 53 53 90 50 97 46 90V53L39 47 46 40Z')
}

function dwarf(tarek:boolean){
  const shade=tarek?'#798294':'#332132', hair=tarek?'#e9e7db':'#633728'
  return mirror(path(shade,'M50 101Q12 95 11 55L5 59 11 36 6 32 17 27 12 22Q22 13 33 15L50 65Z')+
    path(hair,'M16 31 22 19 9 24 19 33 11 43 19 42 13 59 22 52 17 69 24 65Q23 82 44 94L34 80 47 86 50 68 27 52Z')+
    path(tarek?'#aaafbb':'#894729','M28 61 22 71 28 77 24 83 33 87 36 78 32 71 36 68Z')+
    path(gold,'M24 81 35 78 36 84 26 87Z'))+
    path(shade,'M31 66Q49 54 69 68L59 90 50 99 39 90Z')+
    path(hair,'M36 70 50 68 64 70 56 85 54 81 49 94 44 85 40 87Z')+
    (tarek?
      path('#e9925b','M20 28Q22 6 47 7 72 4 80 29L64 34 48 31Z')+
      path('#ffbd80','M27 23Q28 9 53 10L66 16 49 15 35 22Z')+
      path('#bd5a43','M33 24Q50 18 66 24L49 22ZM40 28 49 26 62 28 50 29ZM67 17 58 53 64 36Z'):
      path(shade,'M14 28 18 13 31 13 28 5 50 9 64 4 80 15 88 32Z')+
      mirror(dot(gold,33,20,15)+dot('#372431',33,20,12)+dot('#296071',33,20,10)+path('#79d3d5','M26 22Q23 12 39 13Z')))
}

function hair(id:Portrait){
  if(id==='eelce')return path('#b5cbe0','M21 52 6 41 16 36 7 31 17 25 11 16 34 15 45 7 70 11 90 34 86 61 93 73 76 68 69 81 75 44 60 24 35 25 24 39 21 63Z')+
    path('#f5ffff','M15 41 6 30 23 26 14 17 38 15 34 5 58 10 70 6 68 14 89 20 81 25 91 49 80 42 78 61 69 28 54 39 56 24 38 36 43 24 24 42 23 63Z')
  if(id==='villager') return path('#713930','M14 56Q0 0 50 5 100 0 86 57L76 40 55 25 24 44Z')+
    path('#f1c973','M12 43 8 17 44 2 79 12 97 46 73 28 49 19 30 26Z')
  return path('#ffda79','M13 68Q3 1 50 6 95 0 87 67L82 56 87 79 75 67 72 40 55 26 23 44 16 78Z')+
    path('#fff1b9','M16 40Q15 9 51 10L35 16 26 27 48 18ZM59 13 77 19 85 41Z')+
    path(ivory,'M18 24 40 28 50 13 60 28 82 24 61 32 50 40 39 32Z')+
    path('#029779','M50 20 56 29 50 36 44 29Z')
}

function person(id:Portrait,face:Emotion){
  const old=id==='tarek',wide=old||id==='borin',royal=id==='seraphina'
  const cloth=royal?'#183d84':old?'#86352b':id==='villager'?'#316953':'#27304a'
  const eyes=royal?'#18b480':id==='eelce'?'#17bfe8':'#bd5628'
  const surprised=face==='surprised',angry=face==='angry',sleepy=face==='tired'
  const irisY=surprised?46:47
  const angle=angry?21:surprised?-15:sleepy?-8:7
  const eyebrow=path(old?ivory:id==='eelce'?'#657486':'#593025',wide?'M17 34 35 33 48 38 45 43 27 41Z':'M23 39Q33 34 44 39L43 41 32 39Z')
  const eye=face==='happy'?path(ink,'M25 49Q34 35 44 49Q34 42 25 49Z'):
    dot(ivory,35,irisY,8)+dot(ink,36,irisY,6.5)+dot(eyes,36,irisY+1,5.1)+dot(ink,36,irisY,3)+dot('white',38,irisY-2,1.8)+
    path(wide?'#de8150':'#f4bb90',sleepy?'M21 36H46V48H21Z':angry?'M22 33H45V48L24 42Z':'M21 33H46V42L23 41Z')+
    path(ink,sleepy?'M25 47H44L43 49H27Z':angry?'M22 40 45 46 44 48 27 44Z':'M24 40Q37 39 44 43L26 43Z')
  const mouth=angry?'M39 69Q48 52 61 69L53 67 46 68Z':surprised?'M46 63Q51 57 55 63 55 72 46 69Z':
    face==='smug'||face==='happy'?'M39 62Q49 66 62 59 53 73 39 62Z':'M43 65Q50 61 57 65Z'
  const brows=mirror('<g transform="rotate('+angle+' 34 38) translate(0 '+(surprised?-5:0)+')">'+eyebrow+'</g>')
  return (royal?path('#d18638','M14 90 17 30H82L95 91Z'):'')+
    path(cloth,'M0 100V92Q7 75 40 72V64H60V72Q93 75 100 92V100Z')+
    path(royal?gold:'#11182b','M12 77 48 83 88 71 68 90 50 96 26 93Z')+
    mirror(dot('#e0835a',wide?15:21,49,9)+dot('#a44b48',wide?15:21,49,5)+dot(gold,wide?15:21,58,3))+
    path(wide?'#d97244':'#e68f68','M18 35Q23 7 55 13L78 24 80 51Q76 72 50 80 24 72 20 54Z')+
    path(wide?'#ee985d':'#ffd0a1','M22 27 58 17 74 39 70 61 53 74 41 73 25 57Z')+
    (wide?dwarf(old):'')+mirror(eye)+brows+
    path(ink,mouth)+(angry?path(ivory,'M44 64Q49 59 56 64Z'):'')+
    (wide?mirror(path(old?ivory:'#442433','M51 53Q36 52 21 68L15 63Q13 85 43 63L51 60Z'))+
      path('#bd4e37','M45 44 54 45 62 54Q58 62 46 60L38 54Z')+path('#ffac75','M41 53 48 45 54 46 59 53 48 55Z'):
      path('#ce704a','M49 49 47 57 53 57 50 55Z')+hair(id))
}

export function portraitArt(id:Portrait,face:Emotion){
  const drawing=id==='sign'?
    path('#573229','M42 96V16H57V96Z')+path('#d2904a','M6 29 79 25 95 44 84 66 6 71 10 52Z')+
    path('#985332','M8 52 75 47 12 56Z')+path(ivory,'M49 29 55 42 69 46 55 51 48 64 42 50 29 48 42 43Z')+
    dot(ink,17,38,3)+dot(ink,18,61,3):id==='vane'?knight(face):person(id,face)
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+drawing+'</svg>'
}
