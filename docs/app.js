import {spreads,deck,names,criteria,settings,positions,draw,pick,complete,describe,clarify,layout,summary,textFor,shuffled,option} from './reading.js'

const $=selector=>document.querySelector(selector)
const app=$('#app'),pop=$('#popup')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const paths={
 history:'M3 4v6h6M3 10a9 9 0 1 1 .7 6M12 7v5l4 2',
 help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.3Q12 12.5 12 14M12 17h.01',
 book:'M12 6Q7 3 2 5v14q5-2 10 1q5-3 10-1V5q-5-2-10 1v14',
 arrow:'M4 12h16m-6-6 6 6-6 6',next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',
 back:'M20 12H4m6-6-6 6 6 6',shuffle:'M3 6h2c7 0 6 12 13 12h3l-3-3m3 3-3 3M3 18h2q3 0 5-4m4-6q1-2 4-2h3l-3-3m3 3-3 3',
 star:'M12 2q1 9 10 10-9 1-10 10Q11 13 2 12q9-1 10-10Z',copy:'M8 8h12v13H8ZM4 16V3h11',
 close:'M5 5l14 14M19 5 5 19',link:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 1 0 7 7l2-2',
 trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7'
}
const icon=k=>`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const btn=(a,txt,cls='',attr='')=>`<button class="${cls}" data-do="${a}" ${attr}>${txt}</button>`
const link=(id,title)=>`<a class="back" href="#${id}">${icon('back')} ${title}</a>`
const chip=(a,val,text,on)=>btn(a,text,'chip',`value="${val}" aria-pressed="${on}"`)
const dateOf=t=>new Date(t).toLocaleString('ko-KR',{year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})
const storage='yunha.tarot.v1'
let mode,session,record,filter='전체',collection=spreads[0],group='전체',timer,memory=[],storageError=false
const getMode=key=>spreads.find(x=>x.id===key)
function message(text){
  const el=$('#toast')
  el.textContent=text;el.classList.add('on')
  clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('on'),2700)
}
function modal(title,body){
 pop.innerHTML=`<div class="flex"><h2 id="modalTitle">${esc(title)}</h2>${btn('close',icon('close'),'round','aria-label="닫기"')}</div>${body}`
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
}
function load(){
 if(storageError)return memory
 try{
   const rows=JSON.parse(localStorage.getItem(storage)||'[]')
   if(!Array.isArray(rows))throw Error()
   return rows.filter(r=>getMode(r?.key)&&Number.isSafeInteger(r.time)&&r.c&&Array.isArray(r.picks)&&Array.isArray(r.pack))
 }catch{storageError=true;return memory}
}
function save(rows){
 memory=rows.slice(0,100)
 if(!storageError)try{localStorage.setItem(storage,JSON.stringify(memory))}catch{storageError=true}
 if(storageError)message('브라우저 저장소를 쓸 수 없어 현재 창에서만 보관해요.')
}
function archive(){
 const all=load()
 save([session,...all.filter(x=>x.time!==session.time)])
}
function endPage(){
 document.title=(mode?mode.title+' · ':'')+'윤하 타로'
 window.scrollTo(0,0)
}
function home(){
 const decks=spreads.slice(0,2).map(s=>{
   const covers=s.len?[2,23,8]:[2,18,19]
   return `<a href="#${s.id}" class="bundle b${s.i}"><div><small>${s.len?'LENORMAND':'TAROT'} · ${deck(s).length}장</small>
    <h2>${s.title}</h2><p>1장부터 10장까지 자유롭게</p>
    <strong>직접 뽑기 ${icon('arrow')}</strong></div>
    <div class="fan">${covers.map(n=>`<img src="${deck(s)[n].img}" alt="" draggable="false">`).join('')}</div></a>`
 }).join('')
 app.innerHTML=`<section class="sky"><div class="wrap"><div class="intro">
  <div class="eyebrow">✦　YUNHA TAROT　✦</div>
  <h1>오늘, 무엇이 궁금한가요?</h1>
  <p>마음에 떠오른 질문을 담아 카드를 펼쳐 보세요.</p></div></div></section>
  <div class="wrap home"><section class="bundles" aria-label="자유 뽑기">${decks}</section>
  <section class="topics"><div class="flex"><h2>${icon('star')} 주제별 리딩</h2>
  <div class="chips">${['전체','일상','일과 돈','선택'].map((g,i)=>chip('filter',i,g,filter===g)).join('')}</div></div>
  <div class="gallery">${spreads.slice(2).filter(s=>filter==='전체'||filter===s.group).map(s=>`
  <a class="entry" href="#${s.id}"><div class="scene"><img src="art/s${s.i-2}.webp" alt=""><span>${s.count}</span></div>
  <div class="caption"><h3>${s.title} ${icon('next')}</h3><p>${s.desc}</p></div></a>`).join('')}</div></section></div>`
}
const input=(field,value,placeholder,len=60)=>`<input type="text" data-field="${field}" value="${esc(value)}" placeholder="${placeholder}" aria-label="${placeholder}" maxlength="${len}" autocomplete="off">`
const textField=(label,ctrl)=>`<div class="row"><b>${label}</b><div>${ctrl}</div></div>`
function setup(){
 const s=mode,c=session.c
 const nButtons=Array.from({length:s.multi?5:10},(_,i)=>i+1).filter(v=>!s.multi||v>=3).map(v=>chip('count',v,v+(s.multi?'개':'장'),v===c.n)).join('')
 const meanings=Array.from({length:s.multi?3:c.n},(_,i)=>input('labels.'+i,c.labels[i],s.multi?'기준 '+(i+1)+' · '+criteria[i]:'카드 '+(i+1)+' 의미',35)).join('')
 const options=c.options.slice(0,s.multi?c.n:2).map((v,i)=>input('options.'+i,v,'선택지 '+'ABCDE'[i],50)).join('')
 const question=input('q',c.q,s.id==='business'?'어떤 사업을 운영하고 있고, 무엇이 고민인가요?':'질문이나 고민을 적어 주세요 (선택)',240)
 app.innerHTML=`<div class="wrap inside">${link('home','리딩 목록')}
 <div class="head"><h1>${s.title}</h1><p>${s.desc} · ${s.free?deck(s).length+'장':s.count}</p></div>
 <section class="panel setup">
 ${s.free||s.multi?textField(s.multi?'선택지 수':'카드 수','<div class="chips counts">'+nButtons+'</div>'):''}
 ${textField('질문',question)}
 ${s.paths?textField('비교 대상','<div class="inputs">'+options+'</div>'):''}
 ${s.multi?textField('공통 기준','<div class="inputs">'+meanings+'</div>'):''}
 ${s.free?`<details><summary>카드별 의미 지정 <small>선택</small></summary><div class="inputs">${meanings}</div></details>`:
 `<details><summary>배열과 자리별 의미</summary><div id="preview">${board(s,c)}</div></details>`}
 <div class="prefs"><label>셔플<select id="shuffle">${names.map((v,i)=>`<option value="${i}" ${i===c.shuffle?'selected':''}>${v}</option>`).join('')}</select></label>
 ${s.len?'<small>레노먼드는 정방향만 사용해요.</small>':`<label class="toggle">역방향 포함 <input type="checkbox" id="reverse" role="switch" ${c.reverse?'checked':''}></label>`}</div>
 </section>
 <section class="drawing" aria-label="카드 선택">
 <div class="flex"><h2 id="progress" aria-live="polite"></h2>${btn('mix',icon('shuffle')+' 다시 섞기','quiet')}</div>
 <div class="reel"><div class="shelf" aria-label="카드 더미" tabindex="0"></div>
 ${btn('left',icon('prev'),'round','aria-label="앞쪽 카드"')}${btn('right',icon('next'),'round','aria-label="뒤쪽 카드"')}</div>
 <p class="tip">좌우로 밀어 직접 고르세요. 고른 카드를 다시 누르면 선택이 풀려요.</p>
 <div class="slots"></div>
 <div class="actions">${btn('random',icon('shuffle')+' 무작위로 뽑기','plain')}${btn('reveal',icon('star')+' 완료하고 펼치기','primary')}</div>
 </section></div>`
 refreshDeck()
}
function refreshDeck(){
 const shelf=$('.shelf')
 const scroll=shelf.scrollLeft
 shelf.innerHTML=session.pack.map((_,i)=>btn('pick','', 'cardback',`value="${i}" aria-label="${i+1}번째 카드"`)).join('')
 shelf.scrollLeft=scroll
 let start=null,drag=false
 shelf.onpointerdown=e=>{
   if(e.pointerType==='touch'||e.button!==0)return
   start={x:e.clientX,left:shelf.scrollLeft};drag=false
 }
 shelf.onpointermove=e=>{
  if(!start||!(e.buttons&1))return
  const dx=e.clientX-start.x
  if(Math.abs(dx)>5&&!drag){drag=true;shelf.setPointerCapture(e.pointerId)}
  if(drag)shelf.scrollLeft=start.left-dx
 }
 shelf.onpointerup=shelf.onpointercancel=()=>{start=null}
 shelf.onclick=e=>{if(drag){e.stopPropagation();drag=false}}
 updatePicks()
}
function updatePicks(){
 const {c,picks}=session,labels=positions(mode,c)
 const done=labels.length===picks.length
 $('#progress').innerHTML=`${done?'선택을 마쳤어요':(labels.length-picks.length)+'장 더 골라 주세요'} <small>${picks.length} / ${labels.length}</small>`
 $('.shelf').querySelectorAll('button').forEach((el,i)=>{
   const n=picks.indexOf(i)
   el.setAttribute('aria-pressed',String(n>=0))
   el.disabled=done&&n<0
   el.innerHTML=n>=0?'<b>'+ (n+1)+'</b>':''
 })
 $('.slots').innerHTML=labels.map((v,i)=>`<button ${i<picks.length?'':'disabled'} data-do="undo" value="${i}" aria-label="${i+1}번 ${esc(v)} ${i<picks.length?'선택 해제':'빈 자리'}"><span>${i+1}</span><small>${esc(v)}</small></button>`).join('')
 $('[data-do=random]').disabled=done
 $('[data-do=reveal]').disabled=!done
 if($('#preview'))$('#preview').innerHTML=board(mode,c)
}
function shuffle(){
 session.pack=shuffled(mode,session.c)
 session.picks=[]
 refreshDeck()
 $('.shelf').scrollLeft=0
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('.shelf').animate([{opacity:.4,transform:'scaleX(.6)'},{opacity:1,transform:'scaleX(1)'}],{duration:350})
}
function board(s,c,rows){
 const labels=positions(s,c),cells=layout(s,labels.length),width=Math.max(...cells.map(a=>a[1]))
 return `<div class="arrange ${rows?'':'guideBoard'}" style="--cols:${width}">
 ${cells.map(([n,x,y])=>{
  const item=rows?.[n-1]
  return `<div class="place" style="grid-column:${x};grid-row:${y+1}">${item?
   btn('inspect',`<img class="face ${item.rev?'reverse':''}" src="${item.img}" alt="${item.full}">`,'paper',`value="${n-1}" aria-label="${n}번 ${item.full} 크게 보기"`):''}
   <span>${n}. ${esc(labels[n-1])}</span>${item?'<b>'+item.full+'</b>':''}</div>`
 }).join('')}</div>`
}
function result(){
 const s=mode,r=session,c=r.c,items=describe(s,r),readings=summary(s,c,items)
 app.innerHTML=`<div class="wrap inside">
 <div class="flex">${link(record?'history':'home',record?'리딩 기록':'리딩 목록')}${btn('again',icon('shuffle')+' 다시 뽑기','plain')}</div>
 <div class="head"><h1>${s.title}</h1><p>${dateOf(r.time)} · ${items.length}장 · ${names[c.shuffle]} 셔플${c.reverse?' · 역방향 포함':''}</p>
 ${c.q?`<blockquote>${esc(c.q)}</blockquote>`:''}</div>
 <section class="panel board">${board(s,c,items)}
 <p class="tip">카드를 누르면 큰 그림과 풀이, 보조 카드를 볼 수 있어요.</p></section>
 <div class="actions">${btn('copy',icon('copy')+' 결과 복사','plain')}${btn('prompt',icon('star')+' 해석 문구 복사','primary')}${btn('share',icon('link')+' 리딩 메뉴 공유','plain')}</div>
 <p class="tip">해석 문구를 복사해 <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT ↗</a> 또는 <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">Gemini ↗</a>에 직접 붙여넣을 수 있어요.</p>
 ${readings.length?`<section class="panel stories"><h2>${s.len?'이웃 카드의 조합':s.id==='compare'?'두 선택의 비교 해석':'선택별 흐름'}</h2>${readings.map(([title,p])=>`<article><h3>${esc(title)}</h3><p>${esc(p)}</p></article>`).join('')}
 ${s.id==='compare'?'<small>두 길의 미래와 결과 카드에서 순풍·중립·부담의 상징을 같은 비중으로 비교했어요. 역방향에서는 순풍과 부담을 바꿔 읽어요. 실제 선택의 우열이나 성공 확률을 뜻하지 않아요.</small>':''}</section>`:''}
 <section class="readings"><h2>자리별 풀이</h2>${items.map((v,i)=>`<article class="explain panel">
 <div class="flex"><h3>${i+1}. ${esc(v.where)}</h3>${v.extra?'':btn('extra','＋ 보조 카드','quiet',`value="${i}"`)}</div>
 ${explain(v,i)}${v.extra?explain(v.extra,i,true):''}</article>`).join('')}</section>
 <div class="actions">${link('home','다른 리딩')}${btn('again','다시 뽑기','primary')}</div>
 <p class="tip">${storageError?'기기 저장 불가 · 현재 창에 임시 보관 중':'이 브라우저의 리딩 기록에 저장했어요.'}</p>
 </div>`
}
function explain(v,i,extra=false){
 return `<div class="pair">${btn('inspect',`<img class="face ${v.rev?'reverse':''}" src="${v.img}" alt="${v.full}">`,'paper',`value="${i}" ${extra?'data-extra':''}`)}<div><strong>${extra?'보조 · ':''}${v.full}</strong>
 <p class="gold">${v.meaning}</p><p>${v.advice}</p></div></div>`
}
function inspect(i,extra){
 const item=describe(mode,session)[i],v=extra?item.extra:item
 modal(v.full,`<div class="large"><img class="face ${v.rev?'reverse':''}" src="${v.img}" alt="${v.full}"><h3>${esc(item.where)}${extra?' · 보조':''}</h3><p class="gold">${v.meaning}</p><p>${v.advice}</p>
 ${item.extra?btn('inspect',extra?'본 카드 보기':'보조 카드 보기','plain',`value="${i}" ${extra?'':'data-extra'}`):btn('extra','＋ 보조 카드 한 장 뽑기','primary',`value="${i}"`)}</div>`)
}

function historyPage(){
 app.innerHTML=`<div class="wrap inside">${link('home','리딩 목록')}<div class="head"><h1>리딩 기록</h1>
 <p>이 브라우저에 최근 100건만 보관해요. 사이트 데이터를 지우면 기록도 사라져요.</p></div>
 <div class="flex tools"><input id="search" type="search" aria-label="기록 검색" placeholder="질문, 선택지 또는 주제 검색">${btn('clear','전체 삭제','quiet')}</div>
 <div id="records"></div></div>`
 listRecords()
}
function listRecords(){
 const all=load(),value=$('#search').value.trim().toLowerCase()
 $('[data-do=clear]').disabled=!all.length
 $('#records').innerHTML=all.filter(r=>[getMode(r.key).title,r.c.q,...r.c.options].join(' ').toLowerCase().includes(value)).map(r=>{
  const s=getMode(r.key)
  return `<div class="panel log">${btn('open',`<img class="face" alt="" src="${describe(s,r)[0].img}"><span><small>${dateOf(r.time)}</small><b>${s.title} · ${r.picks.length}장</b>${esc(r.c.q||r.c.options.filter(Boolean).join(' / ')||'질문 없음')}</span>`,'',`value="${r.time}"`)}
  ${btn('remove',icon('trash'),'round',`aria-label="이 기록 삭제" value="${r.time}"`)}</div>`
 }).join('')||`<p class="empty">${all.length?'일치하는 기록이 없어요.':'첫 리딩을 마치면 여기에 기록이 생겨요.'}</p>`
}
function catalog(){
 app.innerHTML=`<div class="wrap inside">${link('home','리딩 목록')}
 <div class="head"><h1>카드 도감</h1><p>그림을 눌러 키워드와 풀이를 살펴보세요.</p></div>
 <div class="chips">${spreads.slice(0,2).map(s=>chip('deck',s.i,(s.len?'레노먼드':'타로')+' '+deck(s).length+'장',s===collection)).join('')}</div>
 <div class="toolbar">${collection.len?'':`<div class="chips">${['전체','메이저','컵','펜타클','소드','완드'].map((g,i)=>chip('suit',i,g,g===group)).join('')}</div>`}<input type="search" id="search" placeholder="카드 이름, 키워드 검색" aria-label="카드 검색"></div>
 <div class="catalog"></div></div>`
 listCards()
}
function listCards(){
 const term=$('#search').value.replaceAll(' ','')
 $('.catalog').innerHTML=deck(collection).filter(v=>(group==='전체'||v.family===group)&&(v.name+v.up+(v.down||'')).replaceAll(' ','').includes(term)).map(v=>btn('lookup',`<img class="face" alt="" loading="lazy" src="${v.img}">${collection.len?v.id+1+'. ':''}${v.name}`,'',`value="${v.id}"`)).join('')||'<p>검색 결과가 없어요.</p>'
}
function lookup(i){
 const v=deck(collection)[i]
 modal(v.name,`<div class="large"><img class="face" src="${v.img}" alt="${v.name}"><p class="gold">${v.down?'정방향 · ':''}${v.up}</p>${v.down?'<p>역방향 · '+v.down+'</p>':''}<p>${v.advice}</p>
 <div class="actions">${btn('lookup','이전','plain',`value="${i-1}" ${i===0?'disabled':''}`)}${btn('lookup','다음','plain',`value="${i+1}" ${i===deck(collection).length-1?'disabled':''}`)}</div></div>`)
}
function route(){
 pop.close()
 const key=location.hash.slice(1)
 record=null
 mode=getMode(key)
 if(/^history\/\d+$/.test(key)){
   const saved=load().find(r=>r.time===Number(key.split('/')[1]))
   if(saved){
     record=saved.time;session=saved;mode=getMode(saved.key)
     result();endPage();return
   }
   history.replaceState(null,'','#history')
   historyPage();endPage();return
 }
 document.querySelectorAll('nav a').forEach(a=>a.hash===location.hash?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 if(mode){
   session=draw(mode,settings(mode));setup()
 }else if(key==='cards'){catalog()}
 else if(key==='history'){historyPage()}
 else{filter='전체';home()}
 endPage()
}
async function copy(text,notice){
 try{await navigator.clipboard.writeText(text);message(notice)}
 catch{modal('직접 복사하기',`<textarea aria-label="복사할 내용" rows="10" readonly>${esc(text)}</textarea>`);$('textarea').select()}
}
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='search')return $('#records')?listRecords():listCards()
 if(!el.dataset.field)return
 const [k,j]=el.dataset.field.split('.')
 if(j==null)session.c[k]=el.value
 else{session.c[k][j]=el.value;updatePicks()}
})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.id==='shuffle'){
   session.c.shuffle=+el.value;shuffle();message(names[+el.value]+' 방식으로 섞었어요.')
 }
 if(el.id==='reverse'){
   session.c.reverse=el.checked
   const newPack=shuffled(mode,session.c)
   session.pack.forEach((card,i)=>card.rev=newPack[i].rev)
 }
})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]')
 if(!el)return
 const i=+el.value,action=el.dataset.do
 switch(action){
 case 'help':modal('처음이라면',`<h3>1. 질문을 떠올려 보세요</h3><p>가볍게 한 장을 고르거나 주제에 맞춰 여러 장을 펼칠 수 있어요. 질문과 선택지 입력은 모두 선택 사항이에요.</p>
 <h3>2. 카드를 골라 보세요</h3><p>뒷면을 좌우로 밀고 원하는 카드를 차례로 누르세요. ‘무작위로 뽑기’는 남은 자리만 채워요. 셔플 방식을 바꾸거나 다시 섞으면 선택이 초기화돼요.</p>
 <h3>3. 흐름을 살펴보세요</h3><p>완료하면 자리별 풀이가 열려요. 애매한 자리에는 남은 카드에서 한 장씩 덧붙일 수 있어요. 역방향은 타로에서만 선택할 수 있어요.</p>
 <p>기록은 현재 브라우저에 저장돼요. 공용 기기라면 사용 후 리딩 기록을 지워 주세요.</p>`);break
 case 'about':modal('출처와 개인정보',`<p>윤하 타로는 질문과 리딩 기록을 브라우저에만 저장합니다. 다른 기기와 자동으로 동기화하지 않으며 사이트 데이터 삭제 시 함께 사라집니다.</p>
 <p>‘리딩 메뉴 공유’는 질문과 결과가 빠진 메뉴 주소만 복사합니다. 해석 문구는 직접 복사해 외부 서비스에 붙여넣는 경우에만 그 서비스에 전달됩니다.</p>
 <h3>카드와 그림</h3><p>타로는 파멜라 콜먼 스미스의 1909년 <a href="https://github.com/mixvlad/TarotCards/tree/main/tarot/rider-waite" target="_blank" rel="noreferrer">라이더 웨이트 스미스 원판 모음 ↗</a>, 레노먼드는 <a href="https://commons.wikimedia.org/wiki/File:Das_Spiel_der_Hofnung_(The_Game_of_Hope).png" target="_blank" rel="noreferrer">희망의 게임 원판 ↗</a>을 사용했습니다. 두 덱은 위키미디어 공용의 공개 도메인 자료입니다.</p>
 <p>배열은 <a href="https://themaintarot.com/" target="_blank" rel="noreferrer">더메인타로 ↗</a>를 참고했습니다. 메뉴 삽화는 이미지 생성 도구로 제작했습니다. <a href="./fonts/LICENSE.txt">Noto Serif KR 글꼴 라이선스</a></p>`);break
 case 'close':pop.close();break
 case 'filter':filter=el.textContent;home();break
 case 'deck':collection=spreads[i];group='전체';catalog();break
 case 'suit':group=el.textContent;catalog();break
 case 'lookup':lookup(i);break
 case 'count':{
  if(i===session.c.n)return
  session.c.n=i
  session.picks.length=Math.min(session.picks.length,mode.multi?3*i:i)
  setup();break
 }
 case 'left':case 'right':{
  const rail=$('.shelf')
  rail.scrollBy({left:(action==='left'?-1:1)*rail.clientWidth*.8,behavior:'smooth'})
  break
 }
 case 'mix':shuffle();message('카드를 다시 섞었어요.');break
 case 'pick':{
  const pos=session.picks.indexOf(i)
  if(pos<0)pick(session,i)
  else session.picks.splice(pos,1)
  updatePicks();break
 }
 case 'undo':session.picks.splice(i,1);updatePicks();break
 case 'random':complete(session);updatePicks();$('[data-do=reveal]').focus({preventScroll:true});break
 case 'reveal':{
  if(session.picks.length!==positions(mode,session.c).length)return
  session.time=Date.now()
  archive();result();endPage();break
 }
 case 'inspect':inspect(i,el.hasAttribute('data-extra'));break
 case 'extra':{
  clarify(session,i)
  archive()
  const y=scrollY
  result();window.scrollTo(0,y)
  inspect(i,true);break
 }
 case 'again':{
   const c=session.c
   if(record){history.pushState(null,'','#'+mode.id);record=null}
   session=draw(mode,c);setup();endPage();break
 }
 case 'open':{
  const row=load().find(r=>r.time===i)
  if(!row){listRecords();return}
  location.hash='history/'+i;break
 }
 case 'remove':case 'clear':{
   const all=action==='clear'
   modal(all?'전체 기록을 지울까요?':'이 기록을 지울까요?',`<p>삭제한 리딩은 복구할 수 없어요.</p><div class="actions">${btn('close','취소','plain')}${btn('confirm','삭제','primary',`value="${all?0:i}"`)}</div>`);break
 }
 case 'confirm':save(i?load().filter(r=>r.time!==i):[]);pop.close();listRecords();break
 case 'copy':copy(textFor(mode,session),'풀이와 결과를 복사했어요.');break
 case 'prompt':copy(textFor(mode,session,true),'질문과 카드가 담긴 해석 요청문을 복사했어요.');break
 case 'share':copy(location.origin+location.pathname+'#'+mode.id,'질문과 결과를 제외한 메뉴 주소를 복사했어요.');break
 }
})
window.addEventListener('hashchange',route)
window.addEventListener('storage',e=>{if(e.key===storage&&$('#records'))listRecords()})
route()
