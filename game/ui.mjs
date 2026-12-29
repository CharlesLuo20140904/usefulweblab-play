import {label,tile} from './art.mjs'
import {challengeName,introFor} from './journey/levels.mjs'
import {flow,hint,spring,time,title,day} from './puzzle.mjs'

export const el=id=>document.getElementById(id)
const icons={
  day:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M9 15l2 2 4-4',
  practice:'M12 12C9 8 8 6 6 6a6 6 0 0 0 0 12c5 0 7-12 12-12a6 6 0 0 1 0 12c-2 0-3-2-6-6',
  mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
  sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  chart:'M3 13h4v7H3zM10 4h4v16h-4zM17 9h4v11h-4z',
  help:'M5 9a7 7 0 1 1 10 6q-3 1-3 3M12 21v.2',
  time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v6l3 1',
  turn:'M3 12a9 9 0 1 0 2-6L3 8m0-6v6h6',
  undo:'M9 4 3 10l6 6M3 10h12a5 5 0 0 1 0 10h-2',
  reset:'M4 10a8 8 0 1 1 0 5M4 4v6h6',
  bulb:'M9 17c0-5-4-4-4-9a7 7 0 0 1 14 0c0 5-4 4-4 9zM10 21h4',
  close:'M5 5l14 14M5 19 19 5'
}
export function icon(name) {
  return '<svg viewBox="-1 -1 26 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'
}
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.icon))

let onTurn,side=5
export function mount(handler){onTurn=handler}
function grid(n,origin){
  side=n
  el('board').style.setProperty('--side',n)
  const cells = Array.from({length:n*n},(_,i)=>{
    const b=document.createElement('button')
    b.tabIndex=i===origin?0:-1
    b.onclick=()=>onTurn(i)
    b.onkeydown=event=>navigate(event,i)
    b.onfocus=()=>cells.forEach(c=>c.tabIndex=c===b?0:-1)
    return b
  })
  el('board').replaceChildren(...cells)
}

function navigate(event,i){
  const dir={ArrowUp:-side,ArrowDown:side,ArrowLeft:-1,ArrowRight:1}[event.key]
  if(!dir) return
  event.preventDefault()
  if(Math.abs(dir)===1 && Math.floor(i/side)!==Math.floor((i+dir)/side)) return
  el('board').children[i+dir]?.focus()
}

function renderCell(b,g,i,water,guide,changed){
  const m=g.board[i],wet=water.has(i),origin=spring(g.board),spin=changed===i
  const id=[m,wet,origin].join(':')
  const option=g.clip==='choice'&&!g.won?'ABC'[[1,9,16].indexOf(i)]:null
  b.className=[wet?'wet':'',spin?'flip':'',guide===i?'guide':''].join(' ')
  b.setAttribute('aria-disabled',g.won||i===origin||m===15)
  if(option)b.dataset.option=option
  else delete b.dataset.option
  b.setAttribute('aria-label',(option?option+'. ':'')+label(m,i,wet,side,origin))
  if(b.dataset.id===id)return
  const newlyWet=!b.dataset.id?.includes(':true:')&&wet&&changed>=0
  b.dataset.id=id
  b.innerHTML=tile(m,i,wet,origin)
  if(newlyWet){
    const rank=[...water].indexOf(i)
    b.style.setProperty('--delay',Math.min(420,rank*26)+'ms')
    b.classList.add('flowing')
  }
}

function coach(game){
  const {level,moves,won,board,answer}=game
  if(won||!level||level>2||(level===2&&moves>0))return -1
  return hint(board,answer)
}

function progress(game,water){
  const n=game.board.length
  const past=game.seed>=0&&game.seed!==day()
  el('progress').textContent=(past?'Past · ':'')+water.size+' / '+n+' watered'
  el('meter').style.setProperty('--fill',water.size/n*100+'%')
  el('meter').classList.toggle('complete',game.won)
  el('board').classList.toggle('celebrate',game.won)
  el('board').dataset.mode=game.clip||game.level||'classic'
}

export function paint(game,changed=-1) {
  const {board,moves,seed,ms,won,undo,level,clip,race}=game
  const water=flow(board),guide=coach(game)
  if(el('board').childElementCount!==board.length)grid(Math.sqrt(board.length),spring(board))
  Array.from(el('board').children).forEach((b,i)=>renderCell(b,game,i,water,guide,changed))
  el('timer').textContent=time(ms)
  el('moves').textContent=moves
  el('move-unit').textContent=moves===1?'move':'moves'
  el('number').textContent=challengeName(game)||title(seed)
  el('daily').setAttribute('aria-pressed',seed>=0)
  el('levels').setAttribute('aria-pressed',!!level)
  const practice=seed<0&&!level&&!race&&!clip
  el('practice').setAttribute('aria-pressed',practice)
  el('new').hidden=!practice
  el('undo').disabled=!undo.length
  el('reset').disabled=!moves
  el('reset').lastChild.textContent=clip?'Retry':'Reset'
  el('result').hidden=!won
  document.querySelector('.actions').hidden=won
  document.querySelector('.intro').textContent=introFor(game)
  progress(game,water)
}

let timeout
export function notice(message) {
  clearTimeout(timeout)
  el('toast').textContent=message
  el('toast').hidden=false
  timeout=setTimeout(()=>el('toast').hidden=true,2400)
}
export const dialog=document.querySelector('dialog')
el('close').onclick=()=>dialog.close()
export function show(heading,html){
  el('heading').textContent=heading
  el('content').innerHTML=html
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop=0
}
