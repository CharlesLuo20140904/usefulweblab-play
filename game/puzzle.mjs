export const root = 12
export const step = [-5,1,5,-1]
export const turns = mask => (mask << 1 & 15) | mask >> 3
export const isBud = mask => !(mask & (mask - 1))
export const day = () => Math.floor(Date.now()/86400000)
export const epoch = Date.UTC(2026,11,25)/86400000
export const title = seed => seed < 0 ? 'Practice' : 'Daily #' + (seed - epoch + 1)
export const date = seed => new Date(seed*86400000).toISOString().slice(0,10)
export const time = ms => [Math.floor(ms/60000),Math.floor(ms/1000)%60]
  .map(n => String(n).padStart(2,'0')).join(':')

function random(seed) {
  let s = (seed ^ 0x751bd7ed) >>> 0
  return n => {
    s = (Math.imul(s,1664525)+1013904223) >>> 0
    return Math.floor(s / 4294967296 * n)
  }
}

export const spring = board => {
  const side=Math.sqrt(board.length)
  return Math.floor(side/2)*(side+1)
}
function neighbor(i,d,n=5) {
  if ((d===1 && i%n===n-1) || (d===3 && i%n===0)) return -1
  return i + [-n,1,n,-1][d]
}

function garden(rand) {
  const answer = Array(25).fill(0)
  const stack = [root]
  while (stack.length) {
    const i = stack.at(-1)
    const options = step.map((_,d)=>d).filter(d=>answer[neighbor(i,d)]===0)
    if (!options.length) {
      stack.pop()
      continue
    }
    const d = options[rand(options.length)]
    const j = neighbor(i,d)
    answer[i] |= 1<<d
    answer[j] |= 1<<(d^2)
    stack.push(j)
  }
  return answer
}

export function flow(board) {
  const water = new Set([spring(board)])
  for (const i of water) {
    step.forEach((_,d)=>{
      const j = neighbor(i,d,Math.sqrt(board.length))
      if (board[i] & 1<<d && board[j] & 1<<(d^2)) water.add(j)
    })
  }
  return water
}

function scramble(answer,rand) {
  return answer.map((mask,i)=>{
    if (i===root) return mask
    for(let n=rand(4);n>0;n--) mask=turns(mask)
    return mask
  })
}

export function puzzle(seed) {
  const rand = random(seed)
  for(let attempt=0;attempt<200;attempt++) {
    const answer = garden(rand)
    const count = answer.filter(isBud).length
    if (attempt<199 && (count<5 || count>7 || answer.includes(15))) continue
    for(let n=0;n<60;n++){
      const board = scramble(answer,rand)
      const size = flow(board).size
      if (size>=3 && size<=7) return {answer,board}
    }
    const board = answer.slice()
    const bud=answer.findIndex((m,i)=>i!==root && isBud(m))
    board[bud]=turns(answer[bud])
    if(attempt===199) return {answer,board}
  }
}

export function hint(board,answer) {
  const seen = new Set([spring(board)])
  for (const i of seen) {
    if(board[i]!==answer[i]) return i
    step.forEach((delta,d)=>{ if(answer[i] & 1<<d) seen.add(neighbor(i,d,Math.sqrt(board.length))) })
  }
  return -1
}
