import {el} from './ui.mjs'
import {limit,clock,resultTime,outcome} from './sprint.mjs'

export function countdown(game) {
  const current=clock(game)
  if(el('timer').textContent!==current) el('timer').textContent=current
  el('timer').classList.toggle('late',!!game.race && !game.won && game.ms>50000)
  if(!game.race) return
  const running=game.ms<limit
  el('hint').disabled=running
  const target=game.target?'Beat '+resultTime(game.target):'No hints'
  const text=running?target+(game.moves?' · Keep going!':' · First turn starts the clock'):'Overtime · Finish at your pace'
  const message=game.won?outcome(game):text
  if(el('pace').textContent!==message) el('pace').textContent=message
}

export function raceView(game) {
  el('pace').hidden=!game.race
  el('sprint').textContent=game.race?(game.moves?'Retry sprint':'New sprint'):'60s sprint'
  el('hint').disabled=false
  if(game.race){
    el('number').textContent='Sprint'
    el('new').hidden=true
    el('practice').setAttribute('aria-pressed','false')
  }
  countdown(game)
}
