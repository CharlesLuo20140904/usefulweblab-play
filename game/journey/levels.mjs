import {puzzle,turns} from '../puzzle.mjs'

// One hexadecimal digit per tile (N, E, S, W bits). Solution, opening, par.
const stages=[
  ["6a852c3a9","6a8a2c3a9",1],
  ["6ac545391","3a654a391",3],
  ["2ea8696c7c1513a9","2e543c667c1513a9",5],
  ["46c4795554153ba9","26c47955541537a6",6],
  ["46e8553c55293ba8","16e8553655296b58",7],
  ["6ea853ac3c292ba8","6ea8a3a63c291754",8],
  ["46e8793c54453939","46d8793c544a6936",9],
  ["6eac552d55451391","6bac552eaa4a4394",10],
  ["2ea86d6c51153aa9","2da43d6ca11ac559",11],
  ["46c6c555517913c52aed3aa91","86c6c5a55879136545ee3a591",12],
  ["46aec57855794515693c13aa9","86aecab8aab94515399c135ac",12],
  ["46ea8793ac542a93bac42aab9","86ea8793a3582a93d5642aab6",13],
  ["2aeac6c16d538553c6952b929","257a96c1cd5385a9c6ca2d919",14],
  ["686ac56b85792a952ec43a939","c46aca6b45e92a9a1ec435699",15],
  ["46c2c553c5538557e83d13aa9","4662c5a39553855de23e46a59",16],
  ["686ec569517943c3c3a92baa8","683eca6352794cc393ac8baa8",16],
  ["2aaac6aac53c295452ed3ba91","25aa3caa6a33295452eb9da61",17],
  ["6ec6c15155692957c6a913ba8","6bc3c1a1556929ab69ac16ea1",18],
  ["6aac456855552953d2ed2ba91","35ac4ac8aaaa29a3e8ed2ba34",19],
  ["6c6e85517c538153c6c52b939","633715517ca381a3c3ca2b363",20],
  ["2c6c46d53d5114556c79393b8","166643d53ba114aa6979c6ce8",21],
  ["46ae87b83c544693d53c293a9","46ae4bb1cc51463ce59329c5c",22],
  ["2aec46a93d5684555479393b8","8ab913a937568255a873333b8",23],
  ["2eea86916c7c29553e85383a9","27e543626c792caa371a98356",24],
  ["6aac456ad55143d56945392b9","65594595da514cda998536479",25],
  ["6c2ec53a957c2c15783c13aa9","c31b3a3a65bc2c2ad89c43aa3",26],
  ["2ec6c693953a845686b93aba8","4ecc639c9a9a82a389b6c5e52",27],
  ["6ac2c52bad56845396952aba9","35986a175da381a33c9a25b59",28],
  ["6aae85683c3d2a9692ec3aa91","95ab8a3833372a6cc1796a564",30],
  ["686ec7a9515687c5529513aa9","913e9d5ca2a68b9aa1ca49a5c",32]
]
export const total=stages.length
export const films=[
  {clip:'countdown',full:-33,taps:[8,17,6],name:'Three turns',prompt:'Water the whole garden in three turns.'},
  {clip:'spot',full:-69,taps:[6],name:'Spot it',prompt:'Which single turn wakes five flowers?'},
  {clip:'choice',full:-116,taps:[16],name:'Pick a tile',prompt:'A, B or C? Wake three more flowers.'}
]
export const levelSeed=n=>-2100000000-n
export const clipSeed=n=>-2200000000-n
const unpack=s=>Array.from(s,x=>parseInt(x,16))
export function special(seed){
  const n=levelSeed(0)-seed
  if(Number.isInteger(n)&&n>0&&n<=total){
    const [a,b,par]=stages[n-1]
    return {level:n,answer:unpack(a),board:unpack(b),par}
  }
  const film=films[clipSeed(0)-seed]
  if(!film)return null
  const {answer}=puzzle(film.full),board=answer.slice()
  for(const i of film.taps) board[i]=turns(turns(turns(board[i])))
  return {answer,board,clip:film.clip,par:film.taps.length,film}
}
export function queryFor(game){
  if(game.level)return {level:game.level}
  if(game.clip)return {clip:game.clip}
  return {garden:game.seed}
}
export function challengeName(g){
  return g.level?'Level '+g.level:g.film?.name
}
export function introFor(g){
  if(g.won)return 'Every flower is in bloom!'
  if(g.clip&&g.moves>=g.par)return 'Keep going or retry for a perfect solve.'
  if(g.clip)return g.film.prompt
  if(g.level===1&&g.moves)return 'Keep turning the glowing paths.'
  if(g.level===1)return 'Tap the glowing tile to wake the flower.'
  if(g.level===2)return 'Turn the paths clockwise to reach the bud.'
  if(g.level===3)return 'Buds turn too. Water every tile.'
  return 'Rotate the paths to water every tile.'
}
export function stars(g){
  return g.hints?1:g.moves<=g.par?3:2
}
