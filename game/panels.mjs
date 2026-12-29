import {date,day,title,time} from './puzzle.mjs'
import {stats,read,unlocked} from './storage.mjs'
import {show,el,dialog} from './ui.mjs'
import {share,image,challenge} from './share.mjs'
import {privacy,track} from './metrics.mjs'
import {outcome,resultTime} from './sprint.mjs'
import {challengeName,total} from './journey/levels.mjs'
import {starLine} from './journey/garden.mjs'
import {comparison,dailyNote} from './duel/comparison.mjs'

function scores(metrics) {
  return '<div class="metrics">'+Object.entries(metrics).map(([name,n])=>
    '<span><b>'+n+'</b>'+name+'</span>').join('')+'</div>'
}

export function history(){
  const {days,longest,history,streak}=stats()
  const recent=days.slice(0,14).map(d=>{
    const {ms,moves,hints}=history[d]
    return '<tr><td>'+date(d)+'</td><td>'+time(ms)+'</td><td>'+moves+'</td><td>'+hints+'</td></tr>'
  })
  show('Daily stats',scores({Solved:days.length,Streak:streak,Best:longest})+
    (recent.length?'<table><thead><tr><th>Date (UTC)</th><th>Time</th><th>Moves</th><th>Hints</th></tr></thead><tbody>'+
    recent.join('')+'</tbody></table>':'<p>Finish today’s garden to start your streak.</p>')+
    '<small>'+dailyNote(streak)+'</small><small>Recent daily gardens on this browser. Practice is separate.</small>')
}

export function confirmAction(text,action,detail='This changes the current garden.'){
  show(text,'<p class="center">'+detail+'</p><button id="yes" class="primary">Continue</button><button id="no">Cancel</button>')
  el('yes').onclick=()=>{ dialog.close(); action() }
  el('no').onclick=()=>dialog.close()
}

function watchCopies(game){
  const url=challenge(game)
  for(const node of el('content').querySelectorAll('textarea, #message')){
    node.oncopy=event=>{
      const field=event.target
      if(!event.isTrusted || !(field instanceof HTMLTextAreaElement)) return
      const selected=field.value.slice(field.selectionStart,field.selectionEnd)
      if(selected.includes(url)) track('share',game,{method:'manual_copy'})
    }
  }
}

export function invite(game){
  const info=game.won && (!game.race||game.ms<60000)?'Your score travels with this link. No solution is included.':'Send the same puzzle without revealing the answer.'
  show('Challenge a friend','<p>'+info+'</p>'+
    '<textarea readonly aria-label="Garden link"></textarea>'+
    (navigator.share?'<button id="send" class="primary">Share</button>':'')+
    '<button id="copy">Copy challenge</button><p id="message" role="status"></p>')
  const field=el('content').querySelector('textarea')
  field.value=challenge(game)
  field.onclick=()=>field.select()
  watchCopies(game)
  if(el('send')) el('send').onclick=()=>share(game,true)
  el('copy').onclick=()=>share(game)
}

function nextLabel(game){
  if(game.clip)return 'Try the full 60s sprint'
  if(game.level===total)return 'See my garden'
  if(game.level&&game.level>unlocked())return 'Play level '+unlocked()
  if(game.level)return 'Next level'
  if(game.race)return 'New sprint'
  return game.seed>=0&&game.seed!==day()?'Play today’s garden':'Play more · Practice'
}
function summary(game){
  const {seed,ms,moves,hints}=game
  const note=game.race?outcome(game):seed===day()?dailyNote(stats().streak):''
  const caption=game.race?'60s sprint':challengeName(game)||title(seed)
  const medal=game.level?starLine(game):''
  const score=scores({Time:game.race?resultTime(ms):time(ms),Moves:moves,Hints:hints})
  return '<img src="./assets/mark.svg" alt="">'+caption+medal+(comparison(game)||score)+
    (note?'<small>'+note+'</small>':'')
}
export function results(game,next,replay){
  const invite=read('analytics',null)===null&&!navigator.globalPrivacyControl
  show('In full bloom!',summary(game)+
    '<button id="next" class="primary">'+nextLabel(game)+'</button>'+
    (game.par?'<button id="replay">Play again</button>':'')+
    (navigator.share?'<button id="native">Share challenge</button>':'')+
    '<button id="share">Copy challenge link</button>'+
    '<button id="download">Save score card</button><p id="message" role="status"></p>'+
    (invite?'<div class="consent"><button id="opt">Optional analytics settings</button></div>':''))
  watchCopies(game)
  if(invite)el('opt').onclick=privacy
  if(el('native'))el('native').onclick=()=>share(game,true)
  el('share').onclick=()=>share(game)
  el('download').onclick=()=>image(game).catch(()=>el('message').textContent='Try Share challenge instead.')
  el('next').onclick=()=>{dialog.close();next()}
  if(el('replay'))el('replay').onclick=()=>{dialog.close();replay()}
}
