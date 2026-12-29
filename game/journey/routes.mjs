import {day} from '../puzzle.mjs'
import {sprintParams,sprintLink} from '../sprint.mjs'
import {read,write,linkSeed,restore,resumeLevel,normalSeed} from '../storage.mjs'
import {withScore,readTarget} from '../duel/target.mjs'
import {films,levelSeed,clipSeed,queryFor,special,total} from './levels.mjs'

function route(url){
  const q=url.searchParams
  if(q.has('clip')){
    const i=films.findIndex(f=>f.clip===q.get('clip'))
    if(i>=0)return clipSeed(i)
  }
  if(q.get('garden')==='-33'&&q.get('utm_campaign')==='channel_profile'&&
    q.get('utm_source')==='youtube'&&!q.has('beat')&&!q.has('full'))return clipSeed(0)
  if(q.has('garden'))return linkSeed(url)
  const n=Number(q.get('level'))
  if(Number.isInteger(n)&&n>0&&n<=total)return levelSeed(n)
  if(q.has('daily'))return day()
  const last=read('resume',null)
  if(last==='daily'||(!last&&(read('day'+day(),null)||Object.keys(read('history',{})).length)))return day()
  if(last==='practice'){
    const g=read('practice',null)
    if(g?.seed<0&&normalSeed(g.seed)&&!g.won)return g.seed
  }
  return levelSeed(resumeLevel())
}
export function remember(g){
  if(g.race||g.clip||g.rival)return
  if(g.level)write('levelFocus',g.level)
  write('resume',g.level?'levels':g.seed<0?'practice':'daily')
}
export function initialGame(){
  const url=new URL(location.href),seed=route(url)
  const race=!special(seed)&&sprintParams(url,seed)
  let g=restore(seed,race||null)
  if(g.clip&&g.won)g=restore(seed,null,true)
  g.rival=readTarget(url,g)
  return g
}
export function syncLink(g){
  remember(g)
  if(document.documentElement.dataset.portal)return
  const url=new URL('./',location.href)
  for(const [k,v] of new URL(location.href).searchParams){
    if(['utm_source','utm_medium','utm_campaign','utm_content'].includes(k))url.searchParams.set(k,v)
  }
  const fields=g.seed===day()&&!g.rival?{daily:1}:queryFor(g)
  for(const [k,v] of Object.entries(fields))url.searchParams.set(k,v)
  if(g.race)url.searchParams.set('full','1')
  const base=g.race?sprintLink(url.href,g.seed,g.target):url.href
  const next=withScore(base,{...g.rival,race:g.race,won:!!g.rival})
  window.history.replaceState(null,'',next)
}
