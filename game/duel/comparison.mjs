import {day} from '../puzzle.mjs'
import {count,duration} from './target.mjs'

function row(name,score,race){
  return '<tr><th scope="row">'+name+'</th><td>'+duration(score.ms,race)+
    '</td><td>'+score.moves+'</td><td>'+score.hints+'</td></tr>'
}

export function comparison(game){
  const {rival,race}=game
  if(!rival) return ''
  const table='<table class="duel"><thead><tr><th>Player</th><th>Time</th><th>Moves</th><th>Hints</th></tr></thead>'+
    '<tbody>'+row('You',game,race)+row('Friend',rival,race)+'</tbody></table>'
  const delta=game.moves-rival.moves
  const assisted=game.hints||rival.hints
  const label=assisted?'Hints used · friendly play':delta===0?'Same number of moves':count(Math.abs(delta),'move')+(delta<0?' fewer':' more')
  return table+'<strong class="delta">'+label+'</strong>'
}

export function untilTomorrow(now=Date.now()){
  const left=86400-Math.floor((now%86400000)/1000)
  const parts=[Math.floor(left/3600),Math.floor(left/60)%60,left%60]
  return parts.map(n=>String(n).padStart(2,'0')).join(':')
}

export function dailyNote(streak){
  return 'Streak '+streak+' · Next garden in <time id="rollover" data-day="'+day()+'">'+untilTomorrow()+'</time>'
}
export function updateClock(){
  const el=document.getElementById('rollover')
  if(!el || !el.closest('dialog[open]')) return
  const text=Number(el.dataset.day)===day()?untilTomorrow():'00:00:00'
  if(el.textContent!==text) el.textContent=text
}
