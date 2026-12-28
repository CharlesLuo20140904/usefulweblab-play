import {read,write} from './storage.mjs'
import {el,show} from './ui.mjs'

const id='G-554TWQ868E'
const production=['play.usefulweblab.com','charlesluo20140904.github.io'].includes(location.hostname)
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
  tag('config',id,{allow_google_signals:false,cookie_domain:'none',cookie_prefix:'sprout',cookie_flags:'SameSite=Lax;Secure'})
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
  if(enabled()) tag('event','sprout_'+name,{game_mode:game.race?'sprint':game.seed<0?'practice':'daily',...extra})
}

function choose(allow){
  write('analytics',allow)
  if(allow) start()
  else {
    window[disabled]=true
    for(const cookie of document.cookie.split('; ')){
      const name=cookie.split('=')[0]
      if(name.startsWith('sprout')) document.cookie=name+'=;Max-Age=0;Path=/;Secure'
    }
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
