import {tarotDeck,lenormandDeck} from './cards.js'

export const spreads=[
 ['tarot','타로 카드 뽑기','라이더 웨이트 스미스','자유',''],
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
export const deck=s=>s.len?lenormandDeck:tarotDeck
export const names=['기본','리플','오버핸드','몽지안','파로']
export const criteria=['과거','현재','미래']
export function positions(s,c){
 if(s.free)return Array.from({length:c.n},(_,i)=>c.labels[i]||'카드 '+(i+1))
 if(s.multi)return c.options.slice(0,c.n).flatMap((v,i)=>criteria.map((d,j)=>option(c,i)+' · '+(c.labels[j]||d)))
 return s.labels.map(v=>/^[AB] /.test(v)?option(c,v[0]==='A'?0:1)+' · '+v.slice(2):v)
}
export const option=(c,i)=>c.options[i]||'선택지 '+'ABCDE'[i]
export const settings=s=>({q:'',n:s.multi||s.len?3:s.free?1:s.labels.length,options:Array(5).fill(''),labels:Array(10).fill(''),reverse:false,shuffle:0})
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
 let cards=ids.map(id=>({id,rev:!!(!s.len&&c.reverse&&random(2))}))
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
 return {key:s.id,c,pack:shuffled(s,c),picks:[],extras:{},time:0}
}
export function pick(reading,index){
 const {pack,picks,key,c}=reading
 const size=key==='multi'?c.n*3:c.n
 if(!pack[index]||picks.length>=size||picks.includes(index))return
 picks.push(index)
}
export function complete(r){
 const count=r.key==='multi'?r.c.n*3:r.c.n
 const rest=r.pack.map((_,i)=>i).filter(i=>!r.picks.includes(i))
 while(r.picks.length<count)r.picks.push(...rest.splice(random(rest.length),1))
}
export function reveal(s,v){
 const card=deck(s)[v.id]
 return {...card,rev:v.rev,meaning:v.rev?card.down:card.up,sign:v.rev?-card.tone:card.tone,
  full:card.name+(v.rev?' (역방향)':'')}
}
// Older readings stored one numeric deck index (including zero) per slot.
function extrasAt(r,i){
 const value=r.extras[i]
 return value==null?[]:Array.isArray(value)?value:[value]
}
export function remaining(r){
 return r.pack.length-r.picks.length-Object.values(r.extras).flat().length
}
export function describe(s,r){
 const where=positions(s,r.c)
 return r.picks.map((j,i)=>({...reveal(s,r.pack[j]),where:where[i],extras:extrasAt(r,i).map(k=>reveal(s,r.pack[k]))}))
}
export function clarify(r,i){
 if(!Number.isInteger(i)||i<0||i>=r.picks.length)return false
 const taken=new Set([...r.picks,...Object.values(r.extras).flat()])
 const rest=r.pack.map((_,j)=>j).filter(j=>!taken.has(j))
 if(!rest.length)return false
 r.extras[i]=[...extrasAt(r,i),rest[random(rest.length)]]
 return true
}
// Numbered positions stay in draw order even where the physical layout branches.
export function layout(s,n){
 switch(s.id){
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
 if(s.len)return list.slice(1).map((b,i)=>[list[i].name+' + '+b.name,'‘'+list[i].up+'’에서 ‘'+b.up+'’으로 이어지는 흐름이에요. '+b.advice])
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
export function textFor(s,r,prompt=false){
 const rows=describe(s,r)
 const lines=[s.title+' · '+(s.len?'레노먼드':'타로'),r.c.q?'질문  '+r.c.q:'']
 const line=v=>v.full+' · '+v.meaning+(prompt?'':'\n'+v.advice)
 rows.forEach((x,i)=>{
   const extra=x.extras.map((v,j)=>'보조 '+(j+1)+' / '+line(v))
   lines.push([(i+1)+'. '+x.where+' / '+line(x),...extra].join('\n'))
 })
 if(prompt)lines.push('카드의 자리와 순서를 지켜 이 질문을 한국어로 해석해 줘. '+(s.len?'이웃한 상징의 조합을 이어서 설명해 줘. ':s.paths?'각 선택의 전개를 따로 읽은 뒤 공통점과 차이를 비교해 줘. ':'주요 카드와 보조 카드가 연결되는 흐름을 알려 줘. ')+'초보자도 이해하기 쉽게 근거와 돌아볼 질문을 써 줘. 미래를 단정하거나 투자 결정을 권하지 마.')
 else for(const [h,p] of summary(s,r.c,rows))lines.push(h+'\n'+p)
 return lines.filter(Boolean).join('\n\n')
}
