import {day, puzzle, flow, turns, epoch} from './puzzle.mjs'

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
export const fresh = () => -1 - Math.floor(Math.random()*2000000000)
export function linkSeed(url) {
  const n = Number(new URL(url).searchParams.get('garden'))
  return Number.isInteger(n) && ((n>=epoch && n<=day()) || (n<0 && n>=-2000000000)) ? n : day()
}

function sameShape(a,b) {
  for(let n=0;n<4;n++,a=turns(a)) if(a===b) return true
  return false
}

export function restore(seed,race=null,retry=false) {
  const {answer,board} = puzzle(seed)
  const key = race?'sprint':seed<0 ? 'practice' : 'day'+seed
  const prev = retry?null:read(key,null)
  const base = {seed,key,answer,initial:board.slice(),board,moves:0,ms:0,hints:0,undo:[],won:false,race:!!race,target:race?.target||0}
  if (prev?.seed!==seed || prev.board?.length!==25 || !Array.isArray(prev.undo)) return base
  if(!board.every((m,i)=>sameShape(m,prev.board[i]))) return base
  if(![prev.moves,prev.ms,prev.hints].every(n=>Number.isFinite(n)&&n>=0)) return base
  return {...base,...prev,target:base.target,won:flow(prev.board).size===25}
}

export function save({key,seed,board,moves,ms,hints,undo,won,started}) {
  if (!won && seed>=0 && read(key,{})?.won) return
  write(key,{seed,board,moves,ms,hints,undo,won,started})
  if (!won || seed!==day()) return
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
