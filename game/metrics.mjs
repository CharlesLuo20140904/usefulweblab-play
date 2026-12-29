import {read,write} from './storage.mjs'
import {el,show} from './ui.mjs'

const id='G-554TWQ868E'
const itch=document.documentElement.dataset.portal==='itchio'
const production=itch?/^(?:html-classic|html)\.itch\.zone$/.test(location.hostname):
  ['play.usefulweblab.com','charlesluo20140904.github.io'].includes(location.hostname)
const prefix=itch?'sproutway5815414':'sprout'
const flags=itch?'SameSite=None;Secure;Partitioned':'SameSite=Lax;Secure'
const context=itch?{page_location:'https://lawds.itch.io/sproutway',page_referrer:'',page_title:'Sproutway on itch.io'}:{}
const disabled='ga-disable-'+id
const enabled=()=>read('analytics',false)===true && production && !navigator.globalPrivacyControl
function tag(){ window.dataLayer.push(arguments) }

function start(){
  if(!enabled()) return
  window[disabled]=false
  if(el('ga4')) return
  window.dataLayer=window.dataLayer||[]
  tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
  tag('js',new Date())
  tag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,
    cookie_domain:'none',cookie_prefix:prefix,cookie_flags:flags,...context})
  const script=document.createElement('script')
  script.id='ga4'
  script.async=true
  script.src='https://www.googletagmanager.com/gtag/js?id='+id
  document.head.append(script)
}
start()
el('consent').hidden=read('analytics',null)!==null || !!navigator.globalPrivacyControl
el('accept').onclick=()=>choose(true)
el('decline').onclick=()=>choose(false)
export function track(name,game,extra={}){
  if(!enabled()) return
  const game_mode=game.level?'level':game.clip?'clip':game.race?'sprint':game.seed<0?'practice':'daily'
  const source=game.rival||game.target?'friend':'solo'
  tag('event',(itch?'itch_sprout_':'sprout_')+name,{game_mode,challenge_type:source,level:game.level,clip:game.clip,...context,...extra})
}

const observed=new WeakSet()
const played=new WeakSet()
export function activity(game,isHint){
  const ongoing=played.has(game)
  played.add(game)
  if(!enabled())return
  if(!observed.has(game)){
    observed.add(game)
    const resumed=game.moves>1&&!ongoing
    const entry=resumed?'saved':game.moves>1?'after_consent':'first_move'
    track(resumed?'resume':'start',game,{entry})
  }
  if(isHint&&game.hints===1)track('hint',game)
}

function forgetCookies(){
  try{
    for(const cookie of document.cookie.split('; ')){
      const name=cookie.split('=')[0]
      if(name.startsWith(prefix+'_')) document.cookie=name+'=;Max-Age=0;Path=/;'+flags
    }
  }catch{/* The frame may already block all cookies. */}
}

function choose(allow){
  write('analytics',allow)
  if(allow) start()
  else {
    window[disabled]=true
    forgetCookies()
  }
  el('consent').hidden=true
  if(el('choice')) privacy()
}
export function privacy(){
  show('Privacy',el('policy').innerHTML)
  el('choice').textContent='Analytics '+(enabled()?'on':'off')+(navigator.globalPrivacyControl?' · Global Privacy Control active':'')
  el('allow').disabled=!!navigator.globalPrivacyControl
  el('allow').onclick=()=>choose(true)
  el('deny').onclick=()=>choose(false)
}
