// 무료 콘텐츠용 규칙 기반 해석 (AI 연결 전). 계산값은 saju.js 에서만 받는다.
import LunarPkg from 'lunar-javascript'
import { GAN, ZHI, GAN_KO, ZHI_KO, EL } from './saju.js'
const { Solar } = LunarPkg

const GAN_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]
export const EL_INFO = [
  { name: '목', han: '木', color: '초록', hex: '#2f8f5b', dir: '동쪽', num: '3·8', vibe: '뻗어나가는 기운' },
  { name: '화', han: '火', color: '빨강', hex: '#e2462d', dir: '남쪽', num: '2·7', vibe: '드러내는 기운' },
  { name: '토', han: '土', color: '베이지', hex: '#b8893e', dir: '중앙', num: '5·10', vibe: '버티는 기운' },
  { name: '금', han: '金', color: '흰색·은색', hex: '#8a8f98', dir: '서쪽', num: '4·9', vibe: '잘라내는 기운' },
  { name: '수', han: '水', color: '검정·남색', hex: '#1f3a68', dir: '북쪽', num: '1·6', vibe: '흐르는 기운' },
]

// 필요한 오행(간이 용신): 신강이면 설기(식상)·재성, 신약이면 인성·비겁. 학파 차이 큼 → 화면에 '간이' 표시
export function neededElement(c) {
  const me = c.dayGan.el
  const cnt = c.elements.map(e => e.n)
  const cand = c.strength.label === '신강' ? [(me + 1) % 5, (me + 2) % 5] : c.strength.label === '신약' ? [(me + 4) % 5, me] : [cnt.indexOf(Math.min(...cnt))]
  return cand.sort((a, b) => cnt[a] - cnt[b])[0]
}

const GODS = {
  비견: { t: '내 편 같은 경쟁자', b: '나랑 비슷한 사람이 자꾸 눈에 걸리는 날. 같이 하면 힘이 되고 비교하면 피곤해져요.', good: 1, r: ['비교는 내일 해도 늦지 않아요.', '남 잘되는 거 구경하느라 내 할 일이 밀려요.', '질투를 자기계발이라고 부르지 마세요.'] },
  겁재: { t: '돈이 새는 구멍', b: '지갑이 쉽게 열리고 승부욕이 올라가는 날. 큰 결제와 내기는 미루는 게 이득이에요.', good: -1, r: ['오늘 장바구니는 내일 다시 보기.', '"이건 투자야"라고 말하는 순간 이미 소비예요.', '지는 거 싫어서 돈 쓰는 건 이기는 게 아니에요.'] },
  식신: { t: '먹고 놀고 만드는 날', b: '여유가 생기고 손이 풀리는 날. 맛있는 거 먹고 하고 싶던 걸 시작하기 좋아요.', good: 2, r: ['오늘은 좀 즐겨도 돼요.', '시작은 잘하는데 끝은 누가 내요?', '먹은 만큼 움직이면 그게 오늘의 기적이에요.'] },
  상관: { t: '말이 칼이 되는 날', b: '머리 회전이 빠르고 말이 날카로워지는 날. 아이디어는 좋은데 말투는 한 번 걸러야 해요.', good: 0, r: ['보내기 전에 한 번만 다시 읽어요.', '맞는 말을 기분 나쁘게 하는 재능이 만개해요.', '팩트로 때리고 사과는 안 하는 날. 그러다 혼자 남아요.'] },
  편재: { t: '큰 판이 움직이는 날', b: '즉흥적인 기회와 돈 얘기가 들어오는 날. 크게 벌릴 수 있지만 확인은 두 번.', good: 1, r: ['좋은 기회는 내일도 좋아요.', '감으로 지르는 건 오늘까지만.', '"한방"을 노리는 사람이 제일 먼저 털려요.'] },
  정재: { t: '꼼꼼하게 쌓는 날', b: '계산이 잘 되고 정리가 되는 날. 가계부·정산·밀린 일 처리에 딱이에요.', good: 2, r: ['차근차근이 오늘의 무기예요.', '아끼는 건 좋은데 쓸 땐 써야 사람이 붙어요.', '통장은 불어나는데 인생이 재미없으면 그것도 손해예요.'] },
  편관: { t: '압박이 들어오는 날', b: '갑자기 일이 몰리거나 누가 나를 시험하는 날. 버티면 실력이 되고 터지면 사고가 돼요.', good: -1, r: ['오늘은 무리하지 말고 하나씩.', '다 짊어지고 생색은 못 내는 타입이 오늘 제일 손해 봐요.', '스트레스를 남한테 푸는 순간 오늘의 빌런은 당신이에요.'] },
  정관: { t: '평가받는 날', b: '규칙과 약속이 중요해지는 날. 단정하게 하면 인정받고, 대충 하면 바로 티가 나요.', good: 1, r: ['약속 시간만 지켜도 반은 먹고 들어가요.', '남 눈치 보느라 내 선택을 미루지 마세요.', '착한 척 말고 일 잘하는 척을 하세요. 그게 더 오래가요.'] },
  편인: { t: '생각이 많아지는 날', b: '직감은 날카로운데 잡생각도 같이 많은 날. 결정은 메모해두고 하루 묵히세요.', good: 0, r: ['혼자만의 시간이 필요한 날이에요.', '머릿속 시뮬레이션은 100번, 실행은 0번.', '의심이 많으면 신중한 게 아니라 그냥 느린 거예요.'] },
  정인: { t: '도움이 들어오는 날', b: '누가 챙겨주거나 배울 게 생기는 날. 물어보면 답이 오고 공부가 잘 돼요.', good: 2, r: ['도움은 받아도 괜찮아요.', '받기만 하면 다음엔 아무도 안 줘요.', '배우는 척만 하고 적용 안 하면 그냥 구경꾼이에요.'] },
}
const ROAST_IDX = { 순한맛: 0, 보통: 1, 매운맛: 2 }

function godOf(me, otherGan) {
  const o = GAN_EL[otherGan], m = GAN_EL[me], same = (me % 2) === (otherGan % 2)
  return [['비견', '겁재'], ['식신', '상관'], ['편재', '정재'], ['편관', '정관'], ['편인', '정인']][(o - m + 5) % 5][same ? 0 : 1]
}
const CHONG = (a, b) => Math.abs(a - b) === 6
const HE = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]]

export function todayFortune(c, roast = '보통', date = new Date()) {
  const l = Solar.fromYmd(date.getFullYear(), date.getMonth() + 1, date.getDate()).getLunar()
  const gz = l.getDayInGanZhi(), g = GAN.indexOf(gz[0]), z = ZHI.indexOf(gz[1])
  const me = GAN.indexOf(c.dayGan.han), myZ = ZHI.indexOf(c.pillars[2].zhi.han)
  const god = godOf(me, g), info = GODS[god]
  const need = neededElement(c)
  let score = 62 + info.good * 9
  if (GAN_EL[g] === need) score += 10
  if (CHONG(z, myZ)) score -= 12
  if (HE.some(([a, b]) => (a === z && b === myZ) || (b === z && a === myZ))) score += 8
  score = Math.max(28, Math.min(96, score))
  const notes = []
  if (CHONG(z, myZ)) notes.push(`오늘 일진의 ${ZHI_KO[z]}가 내 일지 ${ZHI_KO[myZ]}와 충돌해요. 이동·약속 변경이 생기기 쉬워요.`)
  if (HE.some(([a, b]) => (a === z && b === myZ) || (b === z && a === myZ))) notes.push(`오늘 일진이 내 일지와 합이 돼요. 사람 만나기 좋은 날이에요.`)
  return {
    date: `${date.getMonth() + 1}월 ${date.getDate()}일`, dayGz: `${GAN_KO[g]}${ZHI_KO[z]}(${gz})일`,
    god, title: info.t, body: info.b, roast: info.r[ROAST_IDX[roast] ?? 1], score, notes, lucky: EL_INFO[need],
  }
}

// 사주 맞춤 도시 (방위 기준, 재미용)
const PLACES = {
  동쪽: { kr: ['강릉', '속초', '포항'], kr2: ['서울 강동·송파', '하남', '양평'], world: ['도쿄', '오사카', '하와이'] },
  남쪽: { kr: ['제주', '여수', '광주'], kr2: ['서울 서초·강남', '분당', '과천'], world: ['다낭', '방콕', '싱가포르'] },
  중앙: { kr: ['대전', '세종', '청주'], kr2: ['서울 중구·종로', '용산', '마포'], world: ['베를린', '프라하', '빈'] },
  서쪽: { kr: ['인천', '서산', '태안'], kr2: ['서울 강서·양천', '김포', '부천'], world: ['파리', '런던', '이스탄불'] },
  북쪽: { kr: ['파주', '철원', '춘천'], kr2: ['서울 노원·도봉', '의정부', '고양 일산'], world: ['삿포로', '헬싱키', '밴쿠버'] },
}
export function cityFortune(c) {
  const need = neededElement(c), info = EL_INFO[need]
  const bad = (c.dayGan.el + 3) % 5 === need ? null : EL_INFO[(need + 3) % 5]
  return { need: info, places: PLACES[info.dir], avoid: bad }
}

// 단톡방 역할 카드
const ROLES = [
  { role: '판 벌리는 기획러', d: '아이디어는 제일 먼저 내고 예약은 제일 늦게 해요.' },
  { role: '분위기 메이커', d: '이 사람 빠지면 단톡방이 조용해져요. 대신 텐션 조절은 못 해요.' },
  { role: '중재자 겸 엄마', d: '싸움 나면 제일 먼저 말리고 정산도 결국 이 사람이 해요.' },
  { role: '팩폭 총무', d: '돈 계산 정확하고 말도 정확해요. 정확해서 가끔 아파요.' },
  { role: '조용한 정보통', d: '말은 없는데 맛집·꿀팁 링크는 다 이 사람이 올려요.' },
]
export function groupRoles(list) {
  const people = list.map(({ name, c }) => {
    const cnt = c.elements.map(e => e.n), max = Math.max(...cnt)
    const el = cnt[c.dayGan.el] === max ? c.dayGan.el : cnt.indexOf(max)
    return { name, el, ...ROLES[el], day: c.dayGan }
  })
  const pairs = []
  for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
    const a = people[i], b = people[j], ae = a.day.el, be = b.day.el
    let t
    if (ae === be) t = '닮은꼴 — 편한데 같이 있으면 일이 안 굴러가요'
    else if ((ae + 1) % 5 === be) t = `${a.name} → ${b.name} 챙겨주는 사이`
    else if ((be + 1) % 5 === ae) t = `${b.name} → ${a.name} 챙겨주는 사이`
    else if ((ae + 2) % 5 === be) t = `${a.name} → ${b.name} 주도권 쥐는 사이`
    else t = `${b.name} → ${a.name} 주도권 쥐는 사이`
    pairs.push({ a: a.name, b: b.name, t })
  }
  return { people, pairs }
}

// 유료 리포트 미리보기 한 줄 (AI 연결 전 임시)
export function previewVerdict(c, topic) {
  const st = c.strength.label, el = EL[c.dayGan.el]
  const base = {
    me: `${c.dayGan.ko}${el} 일간, ${st}. ${st === '신강' ? '밀어붙이는 힘은 충분한데 브레이크가 약한 구조예요.' : st === '신약' ? '감은 좋은데 버티는 힘을 밖에서 빌려와야 하는 구조예요.' : '균형은 맞는데 그래서 결정을 미루기 쉬운 구조예요.'}`,
    love: `연애에서 ${c.gods['정관'] || c.gods['정재'] ? '안정감을 원하면서' : '자극을 원하면서'} ${st === '신강' ? '주도권은 절대 안 놓는 타입' : '상대에게 맞추다 지치는 타입'}이에요.`,
    money: `돈은 ${(c.gods['정재'] || 0) + (c.gods['편재'] || 0) ? '들어오는 길은 있는데' : '버는 길부터 만들어야 하는데'} ${c.gods['겁재'] ? '새는 구멍도 같이 있어요.' : '모으는 속도가 관건이에요.'}`,
  }
  return base[topic] || base.me
}
