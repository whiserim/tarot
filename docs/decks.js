import {tarotDeck,lenormandDeck} from './cards.js'
import {kipper,iching} from './oracles.js'
import {marseille} from './marseille.js'
import {thoth} from './thoth.js'

export const decks=[
 ['tarot','웨이트','라이더 웨이트 타로','Rider Waite','그림에 담긴 마음과 선택',tarotDeck,[2,18,19]],
 ['lenormand','레노먼드','레노먼드 카드','Lenormand','이웃한 상징과 일상의 사건',lenormandDeck,[2,23,8]],
 ['kipper','키퍼','키퍼 카드','Kipper','주변 인물과 현실의 관계',kipper,[0,9,1]],
 ['marseille','마르세유','마르세유 타로','Marseille','수와 문양으로 읽는 흐름',marseille,[7,30,17]],
 ['iching','주역','주역 64괘 오라클','I Ching','괘로 살피는 변화의 때',iching,[1,52,62]],
 ['thoth','토트','토트 타로','Thoth','원소와 상징에 담긴 힘',thoth,[8,11,2]]
].map(([id,short,title,en,lens,cards,covers])=>({id,short,title,en,lens,cards,covers,reverse:!!cards[0].down}))
export const byId=Object.fromEntries(decks.map(d=>[d.id,d]))
const positive=[1,2,4,5,9,13,16,17,18,20,24,25,30,31,33,34,35]
const difficult=[6,7,8,10,11,14,21,23,36]
for(const d of decks)for(const v of d.cards){
 v.deck=d.id
 if(d.id==='lenormand')v.tone=positive.includes(v.id+1)?1:difficult.includes(v.id+1)?-1:0
 if(d.id==='kipper')v.detail='제'+(v.id+1)+'번 · '+v.family
}

// Artwork is served as seven local sprite sheets. The glyphs and card labels
// remain sharp at every size, independently of the resolution of the painting.
function tile(v){
 if(v.deck==='kipper')return [v.id<18?'kip1':'kip2',6,3,v.id%18]
 if(v.deck==='iching')return ['oracle',4,2,v.upper]
 if(v.id<22)return ['thmaj',6,4,v.id]
 if(v.n===0||v.n>=10)return ['thcourt',4,5,v.suit+(v.n===0?0:4*(v.n-9))]
 return [v.suit<2?'thfire':'thair',6,3,(v.suit%2)*9+v.n-1]
}
function hexagram(v){
 const bars=[...v.lines].map((bit,i)=>`<path transform="translate(0 ${91-i*12})" d="${bit==='1'?'M67 0h66':'M67 0h26m14 0h26'}"/>`).join('')
 return `<rect x="54" y="14" width="92" height="119" rx="4" fill="#fff0d5" opacity=".74"/>
 <g stroke="#2c221b" stroke-width="7">${bars}</g>
 <g fill="#291e17" font-family="serif" text-anchor="middle"><text x="100" y="124" font-size="22">${v.hanja}</text>
 <rect x="17" y="17" width="26" height="25" rx="3" fill="#973d2a"/><text x="30" y="35" font-size="16" fill="#fff5d9">${v.id+1}</text></g>`
}
export function art(v,cls='face',label=v.full||v.name){
 const attr=`class="${cls}${v.rev?' reverse':''}"`
 const thumb=cls==='cover'
 if(v.img){
  const url=thumb?'art/thumb/'+v.img.split('/').at(-1):v.img
  return `<img ${attr} src="${url}" alt="${label}" loading="lazy">`
 }
 const [sheet,cols,rows,k]=tile(v),x=k%cols,y=Math.floor(k/cols)
 const iching=v.deck==='iching',kip=v.deck==='kipper'
 const h=kip?288:320,ph=kip?264:sheet==='thcourt'?242:iching?300:296
 const top=sheet==='thcourt'?16:0
 const caption=kip?(v.id+1)+' · '+v.name:iching?v.name:v.caption
 const a11y=label?`role="img" aria-label="${label}"`:'aria-hidden="true"'
 return `<svg ${attr} ${a11y} viewBox="0 0 200 ${h}" xmlns="http://www.w3.org/2000/svg">
 <rect width="200" height="${h}" fill="#17172a"/>
 <svg width="200" height="${ph}" y="${top}" viewBox="${x*100+3} ${y*100+2} 94 96" preserveAspectRatio="none" overflow="hidden">
 <image href="art/${thumb?'thumb/':''}${sheet}.webp" width="${cols*100}" height="${rows*100}" preserveAspectRatio="none"/></svg>
 ${iching?hexagram(v):''}
 <rect x="4" y="4" width="192" height="${h-8}" rx="4" fill="none" stroke="#efd299" stroke-width="1.6"/>
 <rect x="4" width="192" height="35" y="${h-39}" fill="${kip?'#322216':iching?'#152a30':'#17172a'}" stroke="#d7b987"/>
 <text x="100" y="${h-15}" font-size="17" font-family="serif" font-weight="bold" text-anchor="middle" fill="#ffe1a5">${caption}</text></svg>`
}
