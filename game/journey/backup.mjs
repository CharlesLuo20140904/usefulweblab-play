import {read,applyProgress,baseGame,storedState,validScore,normalSeed,awards} from '../storage.mjs'
import {day} from '../puzzle.mjs'
import {levelSeed,total,films,clipSeed} from './levels.mjs'
import {el} from '../ui.mjs'

const format='sproutway-save-1'
const slots=()=>[
  ...Array.from({length:total},(_,i)=>'level'+(i+1)),
  ...films.map(f=>'clip-'+f.clip),'day'+day(),'practice','sprint'
]
function download(){
  const games=slots().map(k=>[k,read(k,null)]).filter(([,g])=>g)
  const data={format,stars:awards(),history:read('history',{}),games}
  const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url
  a.download='sproutway-save.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function check(ok){
  if(!ok)throw Error('Invalid save')
}
function validateGame([k,d]){
  const seed=d?.seed
  const known=normalSeed(seed)||Array.from({length:total},(_,i)=>levelSeed(i+1)).includes(seed)||
    films.some((_,i)=>seed===clipSeed(i))
  check(known&&(!['practice','sprint'].includes(k)||normalSeed(seed)&&seed<0))
  const g=baseGame(seed,k==='sprint'?{}:null)
  const safe=storedState(g,d)
  check(g.key===k&&safe)
  return [k,safe]
}
export function mergePlan(data){
  check(data?.format===format&&Array.isArray(data.games)&&data.games.length<=36)
  check(data.stars&&data.history&&typeof data.stars==='object'&&typeof data.history==='object')
  check(new Set(data.games.map(([k])=>k)).size===data.games.length)
  const stars={...awards()},history={...read('history',{})}
  for(const [key,v] of Object.entries(data.stars)){
    check(/^([1-9]|[12][0-9]|30)$/.test(key)&&[1,2,3].includes(v))
    stars[key]=Math.max(stars[key]||0,v)
  }
  for(const [key,v] of Object.entries(data.history)){
    check(String(+key)===key&&normalSeed(+key)&&+key>0&&validScore(v))
    if(!history[key])history[key]={ms:v.ms,moves:v.moves,hints:v.hints}
  }
  const games=data.games.map(validateGame).filter(([k])=>!read(k,null)?.moves)
  return [['history',history],['stars',stars],...games]
}
async function preview(file){
  if(!file)return
  const output=el('backup-note')
  output.replaceChildren()
  try{
    check(file.size<=2e6)
    const plan=mergePlan(JSON.parse(await file.text()))
    if(!output.isConnected)return
    output.textContent='Keep current games and merge best stars, daily records and missing saves?'
    const btn=document.createElement('button')
    btn.textContent='Merge and reload'
    btn.onclick=()=>{
      if(!applyProgress(plan))output.textContent='Storage unavailable. Keep the backup file.'
    }
    output.append(btn)
  }catch{output.textContent='Choose a valid Sproutway save under 2 MB.'}
}
export function backupControls(){
  el('export').onclick=download
  el('import').onclick=()=>el('save-file').click()
  el('save-file').onchange=e=>preview(e.target.files[0])
}
