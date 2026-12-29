import {day, puzzle, flow, turns, epoch, spring} from './puzzle.mjs'

import {special,total,stars} from './journey/levels.mjs'

let reloading=false
const memory=new Map()
export function read(key,fallback) {
  if(memory.has(key)) return memory.get(key)
  try {return JSON.parse(localStorage.getItem('sprout1:'+key)) ?? fallback}
  catch {return fallback}
}
export function write(key,data) {
  try { localStorage.setItem('sprout1:'+key,JSON.stringify(data)) }
  catch {
    memory.set(key,JSON.parse(JSON.stringify(data)))
    document.querySelector('#warning').hidden=false
  }
}
export function applyProgress(plan){
  for(const [k,v] of plan)write(k,v)
  if(!document.getElementById('warning').hidden)return false
  reloading=true
  location.reload()
  return true
}
export const fresh = () => -1 - Math.floor(Math.random()*2000000000)
export function linkSeed(url) {
  const n = Number(new URL(url).searchParams.get('garden'))
  return normalSeed(n)?n:day()
}

function sameShape(a,b) {
  for(let n=0;n<4;n++,a=turns(a)) if(a===b)return true
  return false
}
export const normalSeed=n=>Number.isSafeInteger(n)&&((n>=epoch&&n<=day())||(n>=-2000000000&&n<0))
export function baseGame(seed,race){
  const set=special(seed)
  const {answer,board}=set||puzzle(seed)
  const key=set?.level?'level'+set.level:set?.clip?'clip-'+set.clip:race?'sprint':seed<0?'practice':'day'+seed
  return {...set,seed,key,answer,initial:board.slice(),board,moves:0,ms:0,hints:0,undo:[],won:false,
    race:!!race,target:race?.target||0}
}
export function validScore(d){
  return [d?.moves,d?.hints].every(n=>Number.isSafeInteger(n)&&n>=0)&&
    Number.isFinite(d.ms)&&d.ms>=0&&d.ms<=Number.MAX_SAFE_INTEGER&&d.hints<=d.moves
}
export function storedState(base,d){
  if(!validScore(d)||d.seed!==base.seed||!Array.isArray(d.board)||!Array.isArray(d.undo))return null
  const {board,undo,moves,hints,ms,seed}=d,src=base.initial
  if(board.length!==src.length||board[spring(src)]!==src[spring(src)])return null
  if(!src.every((m,i)=>sameShape(m,board[i])))return null
  if(undo.length>Math.min(200,moves)||!undo.every(p=>Array.isArray(p)&&Number.isInteger(p[0])&&p[0]>=0&&
    p[0]<src.length&&p[0]!==spring(src)&&sameShape(src[p[0]],p[1])))return null
  if(!moves&&!board.every((v,i)=>v===src[i]))return null
  const won=flow(board).size===board.length
  const info={seed,board,moves,hints,ms,undo:undo.map(([i,m])=>[i,m]),won}
  if(base.race&&moves)info.started=Number.isSafeInteger(d.started)&&d.started>0&&d.started<=Date.now()?d.started:Date.now()-ms
  return info
}
export function restore(seed,race=null,retry=false){
  const base=baseGame(seed,race)
  const saved=!retry&&storedState(base,read(base.key,null))
  if(saved?.won&&base.level&&!awards()[base.level])return base
  return saved?{...base,...saved}:base
}
export const awards=()=>read('stars',{})
export function unlocked(book=awards()){
  let n=1
  while(n<total&&book[n])n++
  return n
}
export function resumeLevel(){
  const id=read('levelFocus',null)
  if(Number.isInteger(id)&&id>=1&&id<=unlocked()&&!read('level'+id,{})?.won)return id
  return unlocked()
}
export function save({key,seed,board,moves,ms,hints,undo,won,started,level,par}){
  if(reloading)return
  if(!won&&seed>=0&&read(key,{})?.won)return
  write(key,{seed,board,moves,ms,hints,undo,won,started})
  if(!won)return
  if(level){
    const book=awards()
    if(level<=unlocked(book)){
      book[level]=Math.max(book[level]||0,stars({moves,hints,par}))
      write('stars',book)
    }
  }
  if(seed!==day())return
  const history=read('history',{})
  if(!history[seed]) write('history',{...history,[seed]:{moves,ms,hints}})
}

export function stats(today=day()) {
  const history=read('history',{})
  const days=Object.keys(history).map(Number).sort((a,b)=>b-a)
  let longest=0, run=0, streak=0
  const last=history[today]?today:today-1
  while(history[last-streak]) streak++
  days.forEach((d,i)=>{
    run=days[i-1]===d+1?run+1:1
    longest=Math.max(run,longest)
  })
  return {history,days,longest,streak}
}
