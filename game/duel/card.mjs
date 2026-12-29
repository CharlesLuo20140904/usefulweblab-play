import {challengeName} from '../journey/levels.mjs'
import {title} from '../puzzle.mjs'
import {count,duration} from './target.mjs'

async function backdrop(ctx){
  const scene=new Image()
  scene.src='./assets/meadow.svg'
  ctx.fillStyle='#aee5f6'
  ctx.fillRect(0,0,1080,760)
  try {await scene.decode();ctx.drawImage(scene,0,0,1080,760)} catch {}
  ctx.fillStyle='#fffceb'
  ctx.strokeStyle='#326047'
  ctx.lineWidth=6
  ctx.beginPath()
  ctx.roundRect(85,81,910,600,56)
  ctx.fill()
  ctx.stroke()
  const icon=document.querySelector('h1 img')
  if(icon.naturalWidth) ctx.drawImage(icon,466,16,148,148)
}

function stats(ctx,g){
  const data=[['Moves',g.moves],['Time',duration(g.ms,g.race)],['Hints',g.hints]]
  for(const [i,[name,value]] of data.entries()){
    const x=270+i*270
    ctx.fillStyle='#e0f4c4'
    ctx.beginPath()
    ctx.roundRect(x-125,335,250,147,28)
    ctx.fill()
    ctx.fillStyle='#164732'
    ctx.font='600 58px Fredoka, sans-serif'
    ctx.fillText(value,x,408,222)
    ctx.font='800 30px Nunito, sans-serif'
    ctx.fillText(name,x,451)
  }
}

export async function scorecard(game,href){
  const c=document.createElement('canvas')
  c.width=1080
  c.height=760
  const ctx=c.getContext('2d')
  await Promise.all([backdrop(ctx),document.fonts.ready])
  ctx.textAlign='center'
  ctx.fillStyle='#154934'
  ctx.font='650 84px Fredoka, sans-serif'
  ctx.fillText('Sproutway',540,232)
  ctx.font='800 37px Nunito, sans-serif'
  ctx.fillText((game.race?'60s sprint':challengeName(game)||title(game.seed))+' · All tiles watered',540,293,840)
  stats(ctx,game)
  ctx.font='600 46px Fredoka, sans-serif'
  ctx.fillText(game.hints?'Can you solve it without hints?':'Can you beat '+count(game.moves,'move')+'?',540,562,830)
  ctx.font='800 30px Nunito, sans-serif'
  const url=new URL(href)
  const key=game.level?'level':game.clip?'clip':'garden'
  ctx.fillText(url.host+'/?'+key+'='+url.searchParams.get(key)+(game.race?'&race=60':''),540,625,830)
  return c.toDataURL()
}
