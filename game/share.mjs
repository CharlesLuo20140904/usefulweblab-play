import {el} from './ui.mjs'
import {time,title} from './puzzle.mjs'
import {track} from './metrics.mjs'
import {sprintLink,resultTime} from './sprint.mjs'

export function challenge(game){
  const url=new URL('./',location.href)
  url.search=new URLSearchParams({garden:game.seed,utm_source:'player',utm_medium:'share',utm_campaign:'sproutway'})
  return game.race?sprintLink(url,game.seed,game.won?game.ms:0):url.href
}
function summary(game) {
  return (game.race?resultTime(game.ms):time(game.ms))+' · '+game.moves+' moves · '+game.hints+' hints'
}
export async function share(game,native=false){
  const url=challenge(game)
  const score=game.won?'\n'+summary(game):''
  const text='🌼 Sproutway · '+(game.race?'60s sprint':title(game.seed))+score+'\nCan you water all 25 tiles?'
  try{
    if(native) await navigator.share({title:'Sproutway',text,url})
    else await navigator.clipboard.writeText(text+'\n'+url)
    el('message').textContent=native?'Share sheet closed.':'Challenge copied!'
    track('share',game)
  }catch(e){
    if(e.name==='AbortError') return
    const area=document.createElement('textarea')
    area.readOnly=true
    area.value=text+'\n'+url
    el('message').replaceChildren(area)
    area.select()
  }
}
export async function image(game){
  const c=document.createElement('canvas')
  c.width=1080
  c.height=760
  const ctx=c.getContext('2d')
  const scene=new Image()
  scene.src='./assets/meadow.svg'
  try {await scene.decode(); ctx.drawImage(scene,0,0,c.width,c.height)}
  catch {ctx.fillStyle='#abe4ee'; ctx.fillRect(0,0,c.width,c.height)}
  ctx.fillStyle='#fffce9'
  ctx.beginPath()
  ctx.roundRect(90,76,900,602,52)
  ctx.fill()
  ctx.drawImage(document.querySelector('h1 img'),465,108,150,150)
  ctx.textAlign='center'
  ctx.fillStyle='#154934'
  ctx.font='650 100px Fredoka'
  ctx.fillText('Sproutway',540,350)
  ctx.font='600 52px Fredoka'
  ctx.fillText((game.race?'60s sprint':title(game.seed))+' · 25/25 watered',540,444)
  ctx.font='800 42px Nunito'
  ctx.fillText(summary(game),540,515,820)
  ctx.font='800 30px Nunito'
  const url=new URL(challenge(game))
  for(const key of [...url.searchParams.keys()]) if(key.startsWith('utm_')) url.searchParams.delete(key)
  ctx.fillText(url.href.replace('https://',''),540,614,830)
  const a=document.createElement('a')
  a.href=c.toDataURL()
  a.download='sproutway-'+game.seed+'.png'
  a.click()
  track('download',game)
}
