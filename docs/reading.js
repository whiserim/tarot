import {byId,decks} from './decks.js'

export const spreads=[
 ['tarot','라이더 웨이트 타로','그림에 담긴 마음과 선택','자유',''],
 ['lenormand','레노먼드 카드 뽑기','레노먼드','자유',''],
 ['news','다가올 소식','어떤 소식이 나를 찾아올까요?','일상','소식의 내용|전해 줄 사람|시기를 짐작할 단서|첫 반응과 변화|시간이 지난 뒤|기억할 조언'],
 ['business','사업의 방향','강점과 기회, 앞으로의 1년','일과 돈','지금의 사업|가장 시급한 과제|밖에서 얻는 도움|오래 남을 결실|가까운 성과|살릴 강점|채워야 할 부분|첫 번째 할 일|올해 집중할 방향|지나친 기회'],
 ['money','금전 흐름','들어오고 나가는 돈의 흐름','일과 돈','현재 자금 사정|수입에 영향을 줄 요인|눈여겨볼 기회|내가 할 수 있는 일|이후의 흐름'],
 ['cup','풍요의 잔','막힌 흐름을 풀어낼 실마리','일과 돈','지금의 걸림돌|변화를 도울 외부 계기|필요한 마음가짐|시도해 볼 행동'],
 ['choice','양자택일','두 선택의 가까운 미래와 결말','선택','현재 상황|A 가까운 미래|A 도착점|B 가까운 미래|B 도착점'],
 ['cross','교차로','두 길의 기대와 대가, 뜻밖의 변수','선택','갈림길에 선 나|B 치를 대가|A 치를 대가|A 뜻밖의 변수|B 뜻밖의 변수|B 기대하는 것|A 기대하는 것|A 도착점|B 도착점'],
 ['multi','다자택일','3~5개 선택지를 같은 기준으로','선택',''],
 ['compare','두 선택의 해석','두 가지 시나리오와 비교 풀이','선택','현재 상황|A 가까운 미래|A 도착점|B 가까운 미래|B 도착점']
].map(([id,title,desc,group,labels],i)=>({
 id,title,desc,group,i,labels:labels?labels.split('|'):[],free:i<2,len:i===1,multi:i===8,paths:i>=6,
 count:i<2?'1~10장':i===8?'9~15장':labels.split('|').length+'장'
}))
export const freeModes=decks.map((d,i)=>i<2?spreads[i]:{
 id:d.id,title:d.title,desc:d.lens,free:true,labels:[],count:'1~10장'
})
export const blend={id:'blend',title:'다중 덱 교차 리딩',desc:'하나의 질문을 여러 덱으로 읽고 공통점과 차이를 살펴보세요.',blend:true}
export const modes=[...freeModes,...spreads.slice(2),blend]
export const deck=s=>byId[s.id]?.cards||byId.tarot.cards
export const deckIds=(s,c)=>s.blend?c.decks:[s.free?s.id:c.deck||'tarot']
export const canReverse=(s,c)=>deckIds(s,c).some(id=>byId[id].reverse)
export const names=['기본','리플','오버핸드','몽지안','파로']
export const criteria=['과거','현재','미래']
export function positions(s,c){
 if(s.blend)return Array.from({length:c.n},(_,i)=>c.decks.map(id=>(c.n===1?'':(c.labels[i]||criteria[i])+' · ')+byId[id].short)).flat()
 if(s.free)return Array.from({length:c.n},(_,i)=>c.labels[i]||'카드 '+(i+1))
 if(s.multi)return c.options.slice(0,c.n).flatMap((v,i)=>criteria.map((d,j)=>option(c,i)+' · '+(c.labels[j]||d)))
 return s.labels.map(v=>/^[AB] /.test(v)?option(c,v[0]==='A'?0:1)+' · '+v.slice(2):v)
}
export const option=(c,i)=>c.options[i]||'선택지 '+'ABCDE'[i]
export const settings=s=>({q:'',n:s.multi||s.len||s.id==='kipper'?3:s.free||s.blend?1:s.labels.length,
 ...(s.blend?{decks:['tarot','lenormand','iching']}:{deck:s.free?s.id:'tarot'}),
 options:Array(5).fill(''),labels:Array(10).fill(''),reverse:false,shuffle:0})
export function random(n){
 const a=new Uint32Array(1)
 const limit=2**32-2**32%n
 do{crypto.getRandomValues(a)}while(a[0]>=limit)
 return a[0]%n
}
export function shuffled(s,c){
 const ids=deck(s).map(x=>x.id)
 // Always randomize before a named shuffle, including deterministic perfect interleaving.
 for(let i=ids.length-1;i>0;i--){
   const j=random(i+1)
   ;[ids[i],ids[j]]=[ids[j],ids[i]]
 }
 let cards=ids.map(id=>({id,rev:!!(byId[s.id]?.reverse!==false&&c.reverse&&random(2))}))
 if(c.shuffle===1||c.shuffle===4){
   const half=cards.length/2
   const left=cards.splice(0,c.shuffle===4?half:half+random(7)-3), right=cards
   cards=[]
   while(left.length+right.length){
     const fromLeft=c.shuffle===4?cards.length%2===0:random(left.length+right.length)<left.length
     cards.push((fromLeft?left:right).shift())
   }
 }else if(c.shuffle===2){
   const stack=[]
   while(cards.length)stack.unshift(...cards.splice(0,1+random(7)))
   cards=stack
 }else if(c.shuffle===3){
   const stack=[]
   cards.forEach((v,i)=>i%2?stack.push(v):stack.unshift(v))
   cards=stack
 }
 return cards
}
export function draw(s,c){
 const pack=deckIds(s,c).flatMap(d=>packFor(d,c))
 return {key:s.id,c,pack,picks:[],extras:{},time:0}
}
const packFor=(d,c)=>shuffled(byId[d],c).map(v=>({...v,d}))
// Pre-expansion records are untagged, and share a single pack.
export const source=(r,v)=>v.d||(r.key==='lenormand'?'lenormand':'tarot')
const size=r=>r.c.n*(r.key==='multi'?3:r.key==='blend'?r.c.decks.length:1)
export const nextDeck=r=>r.key==='blend'?r.c.decks[r.picks.length%r.c.decks.length]:source(r,r.pack[0])
export function pick(reading,index){
 const {pack,picks}=reading
 if(!pack[index]||picks.length>=size(reading)||picks.includes(index)||source(reading,pack[index])!==nextDeck(reading))return
 picks.push(index)
}
export function complete(r){
 while(r.picks.length<size(r)){
   const rest=available(r,nextDeck(r))
   if(!rest.length)return
   pick(r,rest[random(rest.length)])
 }
}
export function reveal(s,v){
 const card=(v.d?byId[v.d].cards:deck(s))[v.id]
 return {...card,rev:v.rev,meaning:v.rev?card.down:card.up,sign:v.rev?-card.tone:card.tone,
  full:card.name+(v.rev?' (역방향)':'')}
}
// Older readings stored one numeric deck index (including zero) per slot.
function extrasAt(r,i){
 const value=r.extras[i]
 return value==null?[]:Array.isArray(value)?value:[value]
}
function taken(r){return [...r.picks,...Object.values(r.extras).flat()]}
function available(r,d){
 const used=new Set(taken(r))
 return r.pack.flatMap((v,j)=>source(r,v)===d&&!used.has(j)?[j]:[])
}
export function remaining(r,d=source(r,r.pack[0])){
 return byId[d].cards.length-taken(r).filter(j=>source(r,r.pack[j])===d).length
}
export function describe(s,r){
 const where=positions(s,r.c)
 return r.picks.map((j,i)=>({...reveal(s,r.pack[j]),where:where[i],extras:extrasAt(r,i).map(k=>reveal(s,r.pack[k]))}))
}
export function clarify(r,i,d){
 if(!Number.isInteger(i)||i<0||i>=r.picks.length)return false
 d=d||source(r,r.pack[r.picks[i]])
 if(!Object.hasOwn(byId,d))return false
 if(!r.pack.some(v=>source(r,v)===d))r.pack.push(...packFor(d,r.c))
 const rest=available(r,d)
 if(!rest.length)return false
 r.extras[i]=[...extrasAt(r,i),rest[random(rest.length)]]
 return true
}
// Numbered positions stay in draw order even where the physical layout branches.
export function layout(s,n,c){
 switch(s.id){
 case 'blend':return Array.from({length:n},(_,j)=>[j+1,j%c.decks.length+1,Math.floor(j/c.decks.length)])
 case 'choice': case 'compare':return [[1,3,2],[2,2,1],[3,1,0],[4,4,1],[5,5,0]]
 case 'cross':return [[1,3,1],[2,4,1],[3,2,1],[4,1,1],[5,5,1],[6,4,0],[7,2,0],[8,1,2],[9,5,2]]
 case 'cup':return [[1,1,0],[2,2,0],[3,3,0],[4,2,1]]
 default:{
  const w=s.multi||n===6||n===9?3:n>=7?Math.ceil(n/2):n
  return Array.from({length:n},(_,j)=>[j+1,j%w+1,Math.floor(j/w)])
 }
 }
}
export function summary(s,c,list){
 const tag=k=>list[k].full+'('+list[k].meaning+')'
 if(s.blend)return compareDecks(c,list)
 if(s.free&&['lenormand','kipper'].includes(s.id))return list.slice(1).map((b,i)=>[list[i].name+' + '+b.name,'‘'+list[i].up+'’에서 ‘'+b.up+'’으로 이어지는 흐름이에요. '+b.advice])
 if(s.multi)return c.options.slice(0,c.n).map((_,i)=>[option(c,i),list.slice(3*i,3*i+3).map((v,j)=>(c.labels[j]||criteria[j])+' · '+v.full+' ('+v.meaning+')').join('  /  ')+'. '+list[i*3+2].advice])
 if(!s.paths)return []
 const paths=[option(c,0),option(c,1)]
 if(s.id==='cross')return [[6,2,3,7],[5,1,4,8]].map(([a,b,d,e],i)=>[paths[i],'기대하는 것은 '+tag(a)+', 감수할 부분은 '+tag(b)+'입니다. 변수로는 '+tag(d)+', 도착점으로는 '+tag(e)+'이 놓였어요. '+list[e].advice])
 if(s.id==='choice')return paths.map((name,i)=>[name,tag(0)+' → '+tag(1+i*2)+' → '+tag(2+i*2)])
 const tone=x=>x>0?'힘을 보태는 상징이 주로 보여요.':x<0?'미리 점검할 부담이 더 눈에 띄어요.':'기회와 제약을 함께 살펴야 해요.'
 const outlook=paths.map((name,i)=>{
   const a=1+2*i,b=a+1
   return [name+' 선택 시','현재의 ‘'+list[0].meaning+'’에서 출발해, 가까운 시기에는 '+tag(a)+'에 주목해 보세요. '+list[a].advice+' 도착점은 '+tag(b)+'입니다. '+tone(list[a].sign+list[b].sign)+' '+list[b].advice]
 })
 const delta=list[1].sign+list[2].sign-list[3].sign-list[4].sign
 const conclusion=delta?'두 흐름 중 ‘'+paths[delta>0?0:1]+'’ 쪽에 힘을 실어 주는 상징이 상대적으로 많아요.':'상징만으로 어느 한쪽에 무게가 실리지는 않아요.'
 outlook.push(['두 길을 가르는 기준',conclusion+' 두 도착점의 상징인 ‘'+list[2].meaning+'’, ‘'+list[4].meaning+'’ 중 지금의 고민에 더 중요한 것이 무엇인지 생각해 보세요.'])
 return outlook
}
// Editorial keywords are a reading aid, never a vote or a prediction.
const themes=[
 ['관계와 소통',/관계|합의|연대|인맥|만남|화해|소통|신뢰|동료|친밀|교류|약속|조화|사랑|유대|교감|대화|협력/,'서로 확인해야 할 기대를 한 가지씩 말해 보세요.'],
 ['새로운 시도',/시작|시도|잠재|호기심|창조|기회|가능성|출발|모험|행동|추진|의욕|열정|주도/,'작게 시도해서 반응을 확인할 수 있는 일부터 골라 보세요.'],
 ['현실의 기반',/돈|생활|자원|노동|직업|일터|성과|성공|물질|재물|풍요|수입|안정|기반|결실|부유|이득|터전|보상/,'시간과 자원 중 어느 쪽이 더 필요한지 가늠해 보세요.'],
 ['성취와 인정',/승리|명예|성취|승진|인정|성공|수확|결실|보상/,'어떤 결과를 누구에게 인정받고 싶은지 구체적으로 적어 보세요.'],
 ['불확실한 정보',/감춰진|숨은|비밀|혼란|속마음|혼선|오해|모호|가면|의심|환상|불확실/,'이미 아는 것과 직접 물어봐야 할 것을 나눠 보세요.'],
 ['전환과 정리',/전환|이동|전진|전개|변화|변동|종결|완결|작별|변모|이사|정리|순환|갱신|회복/,'지금 마칠 일과 다음에 이어 갈 일을 구분해 보세요.'],
 ['판단과 배움',/숙고|관찰|정보|배움|규칙|통찰|공부|판단|분석|선택|분별|지식|결정|결단|결론|사고|직관/,'판단을 바꿀 만한 정보가 무엇인지 먼저 정해 보세요.'],
 ['속도 조절',/한도|절제|인내|쉬기|휴식|기다림|제약|관망|신중|과부하|소진|정체|멈춤|지연|보류/,'얼마나 기다릴지, 다시 움직일 신호는 무엇인지 정해 보세요.'],
 ['갈등과 부담',/마찰|갈등|다툼|제약|균열|방해|상실|위험|불안|상심|손실|불확실|걱정|불화|고갈|압박|혼란|실망/,'지금의 부담을 줄이기 위해 요청할 수 있는 도움은 무엇인가요?']
]
export function compareDecks(c,list){
 const n=c.decks.length
 return Array.from({length:c.n},(_,i)=>{
   const cards=list.slice(i*n,(i+1)*n),label=c.n===1?'같은 질문':c.labels[i]||criteria[i]
   const matches=themes.map(([title,re,advice])=>({title,advice,hits:cards.filter(v=>re.test(v.meaning))}))
    .filter(x=>x.hits.length>=2).sort((a,b)=>b.hits.length-a.hits.length)
   const keys=xs=>xs.map(x=>byId[x.deck].short).join('·')
   const common=matches[0],pros=cards.filter(x=>x.sign>0),cons=cards.filter(x=>x.sign<0)
   const clue=v=>`${byId[v.deck].short} ‘${v.full}’(${v.meaning})`
   const observations=[]
   if(common)observations.push(`${keys(common.hits)}에서 ‘${common.title}’에 관한 단서가 겹쳐요. ${common.advice}`)
   if(pros.length&&cons.length){
    observations.push(`${clue(pros[0])}에서 보이는 기회와 ${clue(cons[0])}에서 짚는 부담을 함께 보세요. ${cons[0].advice}`)
   }else if(!common){
    const focus=cons[0]||pros[0]||cards[0],other=cards.find(v=>v!==focus)
    observations.push(`${clue(focus)}에 먼저 주목해 보세요. ${focus.advice} ${byId[other.deck].short}에서 짚은 ‘${other.meaning}’까지 고려하면 어떤 점이 달라질까요?`)
   }
   const evidence=cards.map(v=>`${byId[v.deck].short}  ${v.full} · ${v.meaning} (${v.sign>0?'기회':v.sign<0?'부담':'중립'})`)
   return [label+' · '+(common?common.title:pros.length&&cons.length?'기회와 부담':'서로 다른 관점'),observations.join('\n')+'\n\n'+evidence.join('\n')]
 })
}
export function textFor(s,r,prompt=false){
 const rows=describe(s,r)
 const lines=[s.title+' · '+deckIds(s,r.c).map(id=>byId[id].title).join(' + '),r.c.q?'질문  '+r.c.q:'']
 const line=v=>v.full+' ['+byId[v.deck].short+'] · '+v.meaning+(v.detail?' · '+v.detail:'')+(prompt?'':'\n'+v.advice)
 rows.forEach((x,i)=>{
   const extra=x.extras.map((v,j)=>'보조 '+(j+1)+' / '+line(v))
   lines.push([(i+1)+'. '+x.where+' / '+line(x),...extra].join('\n'))
 })
 if(prompt)lines.push('카드의 자리와 순서를 지켜 이 질문을 한국어로 해석해 줘. '+(s.blend?'같은 자리에서 덱별 상징이 일치하는 점과 다른 점을 비교해 줘. ':s.len||s.id==='kipper'?'이웃한 상징의 조합을 이어서 설명해 줘. ':s.paths?'각 선택의 전개를 따로 읽은 뒤 공통점과 차이를 비교해 줘. ':'')+'각 보조 카드는 해당 본 카드와 연결하고 덱의 특성을 반영해 줘. 초보자도 이해하기 쉽게 근거와 돌아볼 질문을 써 줘. 미래를 단정하거나 투자 결정을 권하지 마.')
 else for(const [h,p] of summary(s,r.c,rows))lines.push(h+'\n'+p)
 return lines.filter(Boolean).join('\n\n')
}
