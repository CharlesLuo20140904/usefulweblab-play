import {el,show,dialog} from '../ui.mjs'
import {awards,unlocked,read,write,resumeLevel} from '../storage.mjs'
import {levelSeed,total,stars} from './levels.mjs'
import {backupControls} from './backup.mjs'

const flowers=[
  [1,'Daisy','#fffef4',10],[3,'Tulip','#ff9886',3],[5,'Sunflower','#ffc538',13],
  [10,'Rose','#fb7192',6],[20,'Lavender','#b398fa',8],[30,'Moon lily','#9ae1ff',5]
]
function bloom([at,name,color,n],grown){
  const petals=Array.from({length:n},(_,i)=>'<ellipse cx="32" cy="14" rx="'+
    Math.min(13,70/n)+'" ry="13" transform="rotate('+i*360/n+' 32 29)"/>').join('')
  const shape=n===3?'<path d="M12 13L26 21 32 8 40 21 52 13Q56 47 32 47T12 13"/>':
    petals+'<circle cx="32" cy="29" r="10" fill="#ffcc50"/>'
  return '<div class="specimen '+(grown?'grown':'sleeping')+'"><svg aria-hidden="true" viewBox="0 0 64 75">'+
    '<path stroke="#266446" stroke-width="3" fill="#87bd50" d="M32 71V40M32 70Q16 72 11 56Q27 55 32 70Q38 55 53 56Q48 72 32 70"/>'+
    '<g fill="'+color+'" stroke="#604633" stroke-width="2.4" stroke-linejoin="round">'+shape+'</g></svg>'+
    (grown?name:'Level '+at)+'</div>'
}
export function updateGarden(){
  const book=awards()
  el('collection').textContent='My garden · '+flowers.filter(([n])=>book[n]).length+'/6'
  document.body.classList.toggle('dusk',!!book[30]&&read('dusk',false)===true)
}
export function starLine(g){
  const score=stars(g)
  const reward=flowers.find(([n])=>n===g.level&&awards()[n])
  const msg=g.hints?'Solved with hints':score===3?'Perfect route':'Solved without hints'
  const note=reward?' · '+reward[1]:''
  return '<div class="earned" aria-label="'+score+' stars">'+'★'.repeat(score)+'☆'.repeat(3-score)+
    '</div><strong>'+msg+note+'</strong>'
}
function stageButton(n,max,book,here){
  const locked=n>max
  const button=document.createElement('button')
  button.disabled=locked
  button.setAttribute('aria-label','Level '+n+(locked?', locked':', '+(book[n]||0)+' stars'))
  if(n===here)button.setAttribute('aria-current','step')
  button.innerHTML=n+'<span>'+(locked?'–':book[n]?'★'.repeat(book[n]):'Play')+'</span>'
  return button
}
function levels(g,play){
  const book=awards(),max=unlocked(book)
  for(let n=1;n<=total;n++){
    const button=stageButton(n,max,book,g.level)
    button.onclick=()=>{dialog.close();play(levelSeed(n),null,!!read('level'+n,{})?.won)}
    el('trail').append(button)
  }
}
export function garden(g,play){
  const book=awards(),focus=resumeLevel(),last=read('level'+focus,{})
  const text=last.won?'Replay':last.moves?'Continue':'Play'
  const view=flowers.map(f=>bloom(f,!!book[f[0]])).join('')
  show('My garden','<div class="collection">'+view+'</div>'+
    '<button id="continue" class="primary">'+text+' level '+focus+'</button>'+
    '<p class="garden-note">★ Finish · ★★ No hints · ★★★ Match par unaided</p>'+
    '<div id="trail"></div><button id="theme" hidden></button>'+
    '<details><summary>Move progress to another device</summary>'+
    '<p>Save your levels, stars, daily records and current boards to a file. Keep it somewhere safe.</p>'+
    '<button id="export">Export save</button><button id="import">Import save</button>'+
    '<input type="file" accept=".json" id="save-file" hidden><p id="backup-note" role="status"></p></details>')
  levels(g,play)
  el('continue').onclick=()=>{dialog.close();play(levelSeed(focus),null,!!last.won)}
  if(book[30]){
    const b=el('theme')
    b.hidden=false
    b.textContent=read('dusk',false)?'Use daylight':'Use moonlight'
    b.onclick=()=>{write('dusk',!read('dusk',false));updateGarden();dialog.close()}
  }
  backupControls()
}
