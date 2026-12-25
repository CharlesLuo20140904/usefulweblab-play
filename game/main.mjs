import {day,turns,hint,flow,root,time} from './puzzle.mjs'
import {restore,save,read,write,linkSeed,fresh} from './storage.mjs'
import {mount,paint,notice,dialog,show,el,icon} from './ui.mjs'
import {track,privacy} from './metrics.mjs'
import {history as showStats,confirmAction,results,invite} from './panels.mjs'

const initial=linkSeed(location.href)
let game=restore(initial)
let practice=initial<0?initial:read('practice',{})?.seed || fresh()
let today=day()
let last=performance.now()
let sound=read('sound',false)
let audio
let pauses=false
let lastSave=0

function beep(win=false) {
  if(!sound || !window.AudioContext) return
  audio ||= new AudioContext()
  const osc=audio.createOscillator()
  const level=audio.createGain()
  const t=audio.currentTime
  osc.frequency.setValueAtTime(win?540:350,t)
  osc.frequency.exponentialRampToValueAtTime(win?1060:480,t+.08)
  level.gain.setValueAtTime(.065,t)
  level.gain.exponentialRampToValueAtTime(.001,t+(win ? .48 : .11))
  osc.connect(level).connect(audio.destination)
  osc.start(t)
  osc.stop(t+.5)
}
function soundIcon(){
  el('sound').setAttribute('aria-pressed',!!sound)
  el('sound').innerHTML=icon(sound?'sound':'mute')
}

function tick(){
  const now=performance.now()
  if(game.moves && !game.won && !pauses) game.ms+=now-last
  last=now
  pauses=document.hidden || dialog.open
  el('timer').textContent=time(game.ms)
  if(game.moves && !game.won && now-lastSave>1500) {
    save(game)
    lastSave=now
  }
  if(today!==day()){
    today=day()
    paint(game)
    if(game.seed>=0) notice('A new garden is ready. Select Daily to play.')
  }
}
function openGarden(seed) {
  save(game)
  game=restore(seed)
  last=performance.now()
  pauses=document.hidden
  if(seed<0) practice=seed
  window.history.replaceState(null,'',location.pathname)
  paint(game)
}

function finish(){
  track('complete',game,{moves:game.moves,hints:game.hints,seconds:Math.floor(game.ms/1000)})
  const completed=game
  setTimeout(()=>{if(completed===game && !dialog.open) result()},440)
}
function update(i){
  game.moves++
  game.won=flow(game.board).size===25
  save(game)
  paint(game,i)
  beep(game.won)
  if(game.moves===1) track('start',game)
  if(game.won) finish()
}
function turn(i,help=false){
  if(game.won) return result()
  if(i===root) return notice('The spring stays put. Turn a path beside it.')
  if(game.board[i]===15) return notice('This crossing is already open on all sides.')
  tick()
  game.undo.push([i,game.board[i]])
  if(game.undo.length>200) game.undo.shift()
  if(help){
    game.hints++
    game.board[i]=game.answer[i]
    track('hint',game)
  }else game.board[i]=turns(game.board[i])
  update(i)
}
function result(){
  results(game,toDaily=>openGarden(toDaily?day():game.seed<0?fresh():practice))
}

el('daily').onclick=()=>{if(game.seed!==day()) openGarden(day())}
el('practice').onclick=()=>{if(game.seed>=0) openGarden(practice)}
el('new').onclick=()=>{
  const next=()=>openGarden(fresh())
  if(game.moves && !game.won) confirmAction('Replace practice?',next)
  else next()
}
el('hint').onclick=()=>turn(hint(game.board,game.answer),true)
el('undo').onclick=()=>{
  if(!game.undo.length||game.won) return
  tick()
  const [i,m]=game.undo.pop()
  game.board[i]=m
  update()
}
el('reset').onclick=()=>confirmAction('Reset paths?',()=>{
  game.board=game.initial.slice()
  game.undo=[]
  save(game)
  paint(game)
})
el('sound').onclick=()=>{
  sound=!sound
  write('sound',sound)
  soundIcon()
  beep()
}
el('result').onclick=result
el('help').onclick=()=>show('How to play',el('rules').innerHTML)
el('invite').onclick=()=>invite(game)
el('stats').onclick=showStats
el('privacy').onclick=privacy
document.addEventListener('visibilitychange',()=>{ tick(); save(game) })
window.addEventListener('pagehide',()=>save(game))
window.addEventListener('pageshow',()=>{last=performance.now()})
dialog.onclose=tick
mount(turn)
paint(game)
soundIcon()
setInterval(tick,200)
