import {queryFor} from '../journey/levels.mjs'
import {time} from '../puzzle.mjs'
import {limit,resultTime} from '../sprint.mjs'

export const count=(n,word)=>n+' '+word+(n===1?'':'s')
export const duration=(ms,race)=>race?resultTime(ms):time(ms)
const valid=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max

function fields(game) {
  const {moves,hints,race}=game
  const ms=Math.round(game.ms)
  if(!valid(ms,0,86400000)||!valid(moves,1,99999)||!valid(hints,0,moves)) return null
  if(race && (ms>=limit || ms===0 || hints)) return null
  return {ms,moves,hints}
}

export function withScore(href,game){
  const url=new URL(href)
  const score=game.won && fields(game)
  for(const key of ['moves','ms','hints']) url.searchParams.delete(key)
  if(score){
    url.searchParams.set('moves',score.moves)
    if(!game.race) url.searchParams.set('ms',score.ms)
    url.searchParams.set('hints',score.hints)
  }
  return url.href
}

export function readTarget(url,game){
  const q=new URL(url).searchParams
  const key=game.race?'beat':'ms'
  const [[field,val]]=Object.entries(queryFor(game))
  if(q.get(field)!==String(val)||q.has('race')!==game.race)return null
  if(![key,'moves','hints'].every(k=>q.getAll(k).length===1 && /^\d{1,8}$/.test(q.get(k)))) return null
  return fields({race:game.race,ms:+q.get(key),moves:+q.get('moves'),hints:+q.get('hints')})
}

export function goalLine(game){
  const rival=game.rival
  if(!rival) return ''
  return 'Friend · '+count(rival.moves,'move')+' · '+duration(rival.ms,game.race)+' · '+count(rival.hints,'hint')
}
