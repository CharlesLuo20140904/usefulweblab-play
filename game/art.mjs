import {isBud,root} from './puzzle.mjs'

const colors=['#ff8b86','#ffc640','#bb99ff','#ff96bf','#fffef6']
const smile='<path d="M43 48v2m14-2v2m-11 6q4 4 8 0" stroke="#224838" stroke-width="3.5" stroke-linecap="round" fill="none"/>'
const drop='<path fill="#2098ea" stroke="#145e9e" stroke-width="4" d="M50 12Q45 18 30 39C4 78 80 96 76 52Q76 42 50 12Z"/><path d="M37 43l6-9" stroke="#bef9ff" stroke-width="6" stroke-linecap="round"/>'+smile
const leaf='<path d="M50 66Q26 68 26 48Q44 45 50 66Q58 44 74 51Q71 70 50 66" fill="#6db944" stroke="#367442" stroke-width="3"/>'

function flower(i,wet) {
  const petals=wet?
    'M39 30C39 9 61 9 61 30C80 19 91 41 71 50C91 59 79 82 61 70C61 91 39 91 39 70C21 82 9 59 29 50C9 41 20 19 39 30Z':
    'M29 28L42 35L50 23L59 35L71 28Q76 62 50 62Q24 62 29 28Z'
  const face=wet?'<circle cx="50" cy="50" r="16" fill="#ffd349" stroke="#724833" stroke-width="3"/>'+smile:
    '<path d="M40 46q3 4 6 0m8 0q3 4 6 0" fill="none" stroke="#593b33" stroke-linecap="round" stroke-width="3"/>'
  return '<g class="bud">'+(wet?'':leaf)+'<path d="'+petals+'" fill="'+colors[(i*7+Math.floor(i/5))%5]+'" stroke="#724833" stroke-width="3.4" stroke-linejoin="round"/>'+face+'</g>'
}

function path(mask){
  const bends={3:'M50 0Q50 50 100 50',6:'M100 50Q50 50 50 100',
    12:'M50 100Q50 50 0 50',9:'M0 50Q50 50 50 0'}
  return bends[mask] || ['V0','H100','V100','H0'].map((l,d)=>mask&1<<d?'M50 50'+l:'').join('')
}

export function tile(mask,index,wet,origin=root) {
  const d=path(mask)
  const channel=[['rim',34],['bank',27],['run',18]].map(([name,w])=>
    '<path class="'+name+'" stroke-width="'+w+'" d="'+d+'"/>').join('')
  const face=index===origin?drop:isBud(mask)?flower(index,wet):''
  const bits=index%3===0?'<path fill="#9dcb7e" d="M15 21Q5 20 7 11Q16 12 15 21Q14 10 22 8Q25 18 15 21"/>':''
  return '<svg aria-hidden="true" viewBox="0 0 100 100">'+bits+
    '<g class="ditch" fill="none" stroke-linecap="round">'+channel+'</g>'+face+'</svg>'
}

export function label(mask,i,wet,n=5,origin=root) {
  const kind=i===origin?'Fixed spring':isBud(mask)?(wet?'Bloom':'Bud'):'Path'
  const dirs=['north','east','south','west'].filter((_,d)=>mask&1<<d)
  return 'Row '+(1+Math.floor(i/n))+', column '+(1+i%n)+'. '+kind+', '+dirs.join(' and ')+(wet?', watered':', dry')
}
