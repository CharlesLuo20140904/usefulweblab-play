import {day,turns,hint,flow,spring} from './puzzle.mjs'
import {pulse} from './sprint.mjs'
import {raceView,countdown} from './race-view.mjs'
import {restore,save,read,write,normalSeed,fresh,resumeLevel,unlocked} from './storage.mjs'
import {mount,paint,notice,dialog,show,el,icon} from './ui.mjs'
import {track,privacy,activity} from './metrics.mjs'
import {history as showStats,confirmAction,results,invite} from './panels.mjs'
import {goalLine} from './duel/target.mjs'
import {updateClock} from './duel/comparison.mjs'

import {initialGame,syncLink,remember} from './journey/routes.mjs'
import {levelSeed,total} from './journey/levels.mjs'
import {garden,updateGarden} from './journey/garden.mjs'

let game=initialGame()
const isPractice=g=>g.seed<0&&!g.level&&!g.clip&&!g.race
const stored=read('practice',{})?.seed
let practice=isPractice(game)?game.seed:normalSeed(stored)&&stored<0?stored:fresh()
let today=day()
let last=performance.now()
let sound=read('sound',false)
let audio
let pauses=false
let lastSave=0

function beep(win=false) {
  if(!sound || !window.AudioContext) return
  try{audio ||= new AudioContext()}catch{return}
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
  if(game.moves && game.race) pulse(game)
  else if(game.moves && !game.won && !pauses) game.ms+=now-last
  last=now
  pauses=document.hidden || dialog.open
  countdown(game)
  updateClock()
  if(game.moves && !game.won && now-lastSave>1500) {
    save(game)
    lastSave=now
  }
  if(today!==day()){
    today=day()
    draw()
    if(game.seed>=0) notice('A new garden is ready. Select Daily to play.')
  }
}
function draw(index){
  paint(game,index)
  if(game.rival)document.querySelector('.intro').textContent=goalLine(game)
  raceView(game)
  updateGarden()
}
function openGarden(seed,race=null,retry=false) {
  const rival=game.seed===seed&&!!race===game.race?game.rival:null
  save(game)
  game=restore(seed,race,retry||!!race)
  game.rival=rival
  if(isPractice(game))practice=seed
  last=performance.now()
  pauses=document.hidden
  if(game.seed<0)save(game)
  syncLink(game)
  draw()
}
function finish(){
  track('complete',game,{moves:game.moves,hints:game.hints,seconds:Math.floor(game.ms/1000)})
  const completed=game
  setTimeout(()=>{if(completed===game&&!dialog.open&&!shown.has(game))result()},
    matchMedia('(prefers-reduced-motion: reduce)').matches?200:1100)
}
function update(i,help=false){
  pulse(game)
  game.moves++
  game.won=flow(game.board).size===game.board.length
  remember(game)
  save(game)
  draw(i)
  beep(game.won)
  activity(game,help)
  if(game.won)finish()
}
function turn(i,help=false){
  if(game.won) return result()
  if(i===spring(game.board)) return notice('The spring stays put. Turn a path beside it.')
  if(game.board[i]===15) return notice('This crossing is already open on all sides.')
  tick()
  game.undo.push([i,game.board[i]])
  if(game.undo.length>200) game.undo.shift()
  if(help){
    game.hints++
    game.board[i]=game.answer[i]
  }else game.board[i]=turns(game.board[i])
  update(i,help)
}
function next(){
  if(game.clip)return openGarden(game.film.full,{target:0})
  if(game.level){
    if(game.level===total)return garden(game,openGarden)
    const n=Math.min(game.level+1,unlocked())
    return openGarden(levelSeed(n),null,!!read('level'+n,{})?.won)
  }
  if(game.race)return openGarden(fresh(),{target:0})
  if(game.seed>=0&&game.seed!==day())return openGarden(day())
  const prev=read('practice',{})
  openGarden(game.seed<0||prev?.won?fresh():practice)
}
const shown=new WeakSet()
function result(){
  shown.add(game)
  results(game,next,()=>openGarden(game.seed,null,true))
}
el('levels').onclick=()=>{
  if(game.level)return garden(game,openGarden)
  const n=resumeLevel()
  if(read('level'+n,{})?.won)return garden(game,openGarden)
  openGarden(levelSeed(n))
}
el('collection').onclick=()=>garden(game,openGarden)
el('daily').onclick=()=>{if(game.seed!==day())openGarden(day())}
el('practice').onclick=()=>{
  if(!isPractice(game))openGarden(read('practice',{})?.won?fresh():practice)
}
el('sprint').onclick=()=>{
  if(game.clip)return openGarden(game.film.full,{target:0})
  const retry=game.race&&game.moves>0
  const race=()=>openGarden(retry?game.seed:fresh(),{target:retry?game.target:0})
  if(retry&&!game.won)confirmAction('Restart sprint?',race,'Restart this board with 60 seconds and zero moves.')
  else race()
}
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
el('reset').onclick=()=>game.clip?openGarden(game.seed,null,true):confirmAction('Reset paths?',()=>{
  game.board=game.initial.slice()
  game.undo=[]
  save(game)
  draw()
},'Only the paths reset. Time, moves and hints stay.'+(game.race?' Use Retry sprint for a fresh clock.':''))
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
if(game.race&&game.moves)pulse(game)
draw()
soundIcon()
setInterval(tick,200)
