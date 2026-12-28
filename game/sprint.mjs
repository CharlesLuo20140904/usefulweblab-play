import {time} from './puzzle.mjs'

export const limit=60000
export function sprintParams(url,seed){
  const q=new URL(url).searchParams
  if(q.get('race')!=='60' || seed>=0) return null
  const score=Number(q.get('beat'))
  return {target:Number.isInteger(score)&&score>0&&score<limit?score:0}
}

export function sprintLink(url,seed,target=0){
  const next=new URL(url)
  next.searchParams.set('garden',seed)
  next.searchParams.set('race','60')
  next.searchParams.delete('beat')
  if(target>0 && target<limit) next.searchParams.set('beat',Math.round(target))
  return next.href
}

export function clock(game){
  if(!game.race || game.won) return time(game.ms)
  const left=limit-game.ms
  return left>0 ? time(Math.ceil(left/1000)*1000) : '+'+time(-left)
}

export const resultTime=ms=>(Math.round(ms)/1000).toFixed(3)+'s'
export function outcome(game){
  if(!game.race) return ''
  if(game.ms>=limit) return 'Overtime · Garden complete'
  if(!game.target) return 'You beat the clock!'
  const diff=game.ms-game.target
  if(diff===0) return 'A perfect tie!'
  return resultTime(Math.abs(diff))+(diff<0?' faster than your friend':' behind your friend')
}

export function pulse(game){
  if(!game.race || game.won) return
  if(!game.started) game.started=Date.now()
  game.ms=Math.max(game.ms,Date.now()-game.started)
}
