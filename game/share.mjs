import {queryFor,challengeName} from './journey/levels.mjs'
import {el} from './ui.mjs'
import {title} from './puzzle.mjs'
import {track} from './metrics.mjs'
import {sprintLink} from './sprint.mjs'
import {count,duration,withScore} from './duel/target.mjs'
import {scorecard} from './duel/card.mjs'

export function challenge(game){
  const url=new URL('./',location.href)
  url.search=new URLSearchParams({...queryFor(game),utm_source:'player',utm_medium:'share',utm_campaign:'sproutway'})
  return withScore(game.race?sprintLink(url,game.seed,game.won?game.ms:0):url.href,game)
}
function summary(game) {
  return duration(game.ms,game.race)+' · '+count(game.moves,'move')+' · '+count(game.hints,'hint')
}
function manualCopy(text){
  const area=document.createElement('textarea')
  area.readOnly=true
  area.value=text
  area.setAttribute('aria-label','Challenge to copy')
  el('message').replaceChildren('Select and copy this challenge:',area)
  area.focus()
  area.select()
  area.scrollIntoView({block:'nearest'})
}
export async function share(game,native=false){
  const url=challenge(game)
  const score=game.won?'\n'+summary(game):''
  const prompt=game.hints?'Can you solve it without hints?':game.won?'Can you beat my score?':'Can you water every tile?'
  const text='🌼 Sproutway · '+(game.race?'60s sprint':challengeName(game)||title(game.seed))+score+'\n'+prompt
  const payload=text+'\n'+url
  try{
    if(native) await navigator.share({title:'Sproutway',text,url})
    else await navigator.clipboard.writeText(payload)
    el('message').textContent=native?'Share sheet closed.':'Challenge copied!'
    track('share',game,{method:native?'native':'clipboard'})
  }catch(e){
    if(e.name!=='AbortError') manualCopy(payload)
  }
}
export async function image(game){
  const a=document.createElement('a')
  a.href=await scorecard(game,challenge(game))
  a.download='sproutway-'+game.seed+'.png'
  a.click()
  track('download',game)
}
