// 만세력 계산 엔진 — 간지 계산은 전부 여기서 (AI는 이 결과만 해석)
// 기준:
//  · 연주·월주·대운: 절기 시각은 실제 순간(UTC) 기준. lunar-javascript 는 중국시(UTC+8)로 절기를 계산하므로
//    출생 순간을 UTC+8 벽시계로 바꿔서 넣는다.
//  · 일주·시주: 출생지 경도로 보정한 지방평균태양시(진태양시 보정) 벽시계로 넣는다.
//  · 서머타임·옛 표준시(+8:30 시절)는 IANA 'Asia/Seoul' 시간대 기록으로 자동 반영.
import LunarPkg from 'lunar-javascript'
const { Solar, Lunar } = LunarPkg

export const GAN = '甲乙丙丁戊己庚辛壬癸'
export const ZHI = '子丑寅卯辰巳午未申酉戌亥'
export const GAN_KO = '갑을병정무기경신임계'
export const ZHI_KO = '자축인묘진사오미신유술해'
export const EL = ['목', '화', '토', '금', '수']
const EL_HAN = '木火土金水'
const GAN_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]
const ZHI_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4]
const ZHI_YANG = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0] // 子=양(체 기준)
// 지장간 (여기·중기·정기 순, 마지막이 정기)
const HIDE = ['壬癸', '癸辛己', '戊丙甲', '甲乙', '乙癸戊', '戊庚丙', '丙己丁', '丁乙己', '戊壬庚', '庚辛', '辛丁戊', '戊甲壬']
const ZODIAC = '쥐소호랑이토끼용뱀말양원숭이닭개돼지'.match(/원숭이|호랑이|돼지|토끼|[^원호돼토]/g)

export const CITIES = [
  ['서울', 126.98], ['인천', 126.71], ['수원', 127.01], ['춘천', 127.73], ['강릉', 128.88],
  ['대전', 127.38], ['청주', 127.49], ['전주', 127.15], ['광주', 126.85], ['목포', 126.39],
  ['대구', 128.6], ['포항', 129.37], ['부산', 129.08], ['울산', 129.31], ['창원', 128.68],
  ['제주', 126.53], ['해외/모름(서울 기준)', 126.98],
]

const ko = gz => [...gz].map(c => GAN.includes(c) ? GAN_KO[GAN.indexOf(c)] : ZHI_KO[ZHI.indexOf(c)]).join('')

// 서울 벽시계 → UTC 순간 (서머타임·+8:30 시절 포함)
function seoulOffsetMin(utcMs) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
  const p = Object.fromEntries(f.formatToParts(new Date(utcMs)).map(x => [x.type, x.value]))
  return (Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute) - utcMs) / 60000
}
export function wallToUtc(y, m, d, h, mi) {
  const guess = Date.UTC(y, m - 1, d, h, mi)
  let off = seoulOffsetMin(guess - 9 * 3600e3)
  off = seoulOffsetMin(guess - off * 60e3)
  return { utc: guess - off * 60e3, offsetMin: off }
}
const parts = ms => { const t = new Date(ms); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes()] }

function tenGod(dayGanIdx, otherEl, otherYang) {
  const me = GAN_EL[dayGanIdx], meYang = dayGanIdx % 2 === 0
  const same = meYang === otherYang
  const rel = (otherEl - me + 5) % 5 // 0 같음 1 내가 생함 2 내가 극함 3 나를 극함 4 나를 생함
  return [['비견', '겁재'], ['식신', '상관'], ['편재', '정재'], ['편관', '정관'], ['편인', '정인']][rel][same ? 0 : 1]
}
const ganInfo = (c, dg) => { const i = GAN.indexOf(c); return { han: c, ko: GAN_KO[i], el: GAN_EL[i], yang: i % 2 === 0, god: tenGod(dg, GAN_EL[i], i % 2 === 0) } }
const zhiInfo = (c, dg) => {
  const i = ZHI.indexOf(c), main = HIDE[i].at(-1)
  return { han: c, ko: ZHI_KO[i], el: ZHI_EL[i], yang: !!ZHI_YANG[i], god: tenGod(dg, GAN_EL[GAN.indexOf(main)], GAN.indexOf(main) % 2 === 0), hide: [...HIDE[i]].map(h => ganInfo(h, dg)) }
}

// 지지 관계
const CHONG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]]
const LIUHE = [[0, 1, 2], [2, 11, 0], [3, 10, 1], [4, 9, 3], [5, 8, 4], [6, 7, 1]] // [a,b,합화오행]
const SANHE = [[8, 0, 4, 4], [11, 3, 7, 0], [2, 6, 10, 1], [5, 9, 1, 3]] // 신자진 수, 해묘미 목, 인오술 화, 사유축 금
const XING = [[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7], [0, 3]]
const GANHE = [[0, 5, 2], [1, 6, 3], [2, 7, 4], [3, 8, 0], [4, 9, 1]]
const POS = ['년', '월', '일', '시']

function relations(p) {
  const out = [], z = p.map(x => x && ZHI.indexOf(x.zhi.han)), g = p.map(x => x && GAN.indexOf(x.gan.han))
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
    if (z[a] == null || z[b] == null) continue
    const pair = [z[a], z[b]].sort((x, y) => x - y)
    const nm = `${POS[a]}지-${POS[b]}지 ${ZHI_KO[z[a]]}${ZHI_KO[z[b]]}`
    if (CHONG.some(c => c[0] === pair[0] && c[1] === pair[1])) out.push({ type: '충', text: nm + ' 충' })
    const lh = LIUHE.find(c => (c[0] === z[a] && c[1] === z[b]) || (c[1] === z[a] && c[0] === z[b]))
    if (lh) out.push({ type: '합', text: `${nm} 육합(${EL[lh[2]]})` })
    if (XING.some(c => (c[0] === z[a] && c[1] === z[b]) || (c[1] === z[a] && c[0] === z[b]))) out.push({ type: '형', text: nm + ' 형' })
    if (g[a] != null && g[b] != null) {
      const gh = GANHE.find(c => (c[0] === g[a] && c[1] === g[b]) || (c[1] === g[a] && c[0] === g[b]))
      if (gh) out.push({ type: '합', text: `${POS[a]}간-${POS[b]}간 ${GAN_KO[g[a]]}${GAN_KO[g[b]]} 합(${EL[gh[2]]})` })
    }
  }
  for (const s of SANHE) {
    const have = s.slice(0, 3).filter(x => z.includes(x))
    if (have.length === 3) out.push({ type: '합', text: `${s.slice(0, 3).map(x => ZHI_KO[x]).join('')} 삼합(${EL[s[3]]})` })
    else if (have.length === 2 && have.includes(s[1])) out.push({ type: '합', text: `${have.map(x => ZHI_KO[x]).join('')} 반합(${EL[s[3]]})` })
  }
  return out
}

// 신살 (년지·일지 삼합 기준)
function shensha(p) {
  const z = p.map(x => x && ZHI.indexOf(x.zhi.han))
  const grp = i => [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]].findIndex(s => s.includes(i))
  const TAO = [9, 0, 3, 6], YIMA = [2, 5, 8, 11], HUAGAI = [4, 7, 10, 1] // 그룹순: 신자진 해묘미 인오술 사유축
  const out = []
  for (const base of [0, 2]) {
    if (z[base] == null) continue
    const gi = grp(z[base])
    for (const [nm, tb] of [['도화살', TAO], ['역마살', YIMA], ['화개살', HUAGAI]])
      z.forEach((x, k) => { if (k !== base && x === tb[gi] && !out.some(o => o.name === nm && o.pos === k)) out.push({ name: nm, pos: k, text: `${nm} (${POS[k]}지 ${ZHI_KO[x]})` }) })
  }
  return out
}

function strength(p, dg) {
  // 학파마다 다름 → 단순 가중 점수: 월지 3, 일지 2, 나머지 지지 1.5, 천간 1 (일간 제외)
  const me = GAN_EL[dg], help = el => el === me || (el + 1) % 5 === me
  let s = 0, tot = 0
  p.forEach((x, k) => {
    if (!x) return
    if (k !== 2) { tot += 1; if (help(x.gan.el)) s += 1 }
    const w = k === 1 ? 3 : k === 2 ? 2 : 1.5
    tot += w; if (help(x.zhi.el)) s += w
  })
  const r = s / tot
  return { score: Math.round(r * 100), label: r >= 0.55 ? '신강' : r <= 0.4 ? '신약' : '중화', deukryeong: help(p[1].zhi.el), deukji: help(p[2].zhi.el) }
}

/**
 * @param {object} o { y,m,d, hour?, minute?, calendar:'solar'|'lunar', leap?, gender:'M'|'F', lon?, yajasi?, solarFix? }
 *   hour 가 null 이면 시주 없음. yajasi=true → 23시대 출생도 그날 일주(야자시). solarFix=false → 경도 보정 안 함.
 */
export function calcSaju(o) {
  let { y, m, d } = o
  if (o.calendar === 'lunar') {
    const s = Lunar.fromYmd(y, o.leap ? -m : m, d).getSolar(); y = s.getYear(); m = s.getMonth(); d = s.getDay()
  }
  const noTime = o.hour == null || o.hour === ''
  const h = noTime ? 12 : +o.hour, mi = noTime ? 0 : +(o.minute || 0)
  const { utc, offsetMin } = wallToUtc(y, m, d, h, mi)
  const lon = o.lon ?? 126.98
  const lmtMs = o.solarFix === false ? utc + offsetMin * 60e3 : utc + lon * 4 * 60e3
  const cst = parts(utc + 8 * 3600e3), lmt = parts(lmtMs)

  const ecI = Solar.fromYmdHms(cst[0], cst[1], cst[2], cst[3], cst[4], 0).getLunar().getEightChar()
  const ecL = Solar.fromYmdHms(lmt[0], lmt[1], lmt[2], lmt[3], lmt[4], 0).getLunar().getEightChar()
  ecL.setSect(o.yajasi ? 2 : 1)
  const dg = GAN.indexOf(ecL.getDayGan())
  const pill = (gz, label) => ({ label, gz, ko: ko(gz), gan: ganInfo(gz[0], dg), zhi: zhiInfo(gz[1], dg) })
  const pillars = [pill(ecI.getYear(), '년주'), pill(ecI.getMonth(), '월주'), pill(ecL.getDay(), '일주'), noTime ? null : pill(ecL.getTime(), '시주')]
  pillars[2].gan.god = '일간'

  const count = [0, 0, 0, 0, 0]
  pillars.forEach(p => { if (p) { count[p.gan.el]++; count[p.zhi.el]++ } })
  const gods = {}
  pillars.forEach((p, k) => { if (!p) return; if (k !== 2) gods[p.gan.god] = (gods[p.gan.god] || 0) + 1; gods[p.zhi.god] = (gods[p.zhi.god] || 0) + 1 })

  const yun = ecI.getYun(o.gender === 'M' ? 1 : 0)
  const now = new Date().getFullYear()
  const dayun = yun.getDaYun(11).slice(1, 11).map(x => ({ age: x.getStartAge(), year: x.getStartYear(), gz: x.getGanZhi(), ko: ko(x.getGanZhi()), gan: ganInfo(x.getGanZhi()[0], dg), zhi: zhiInfo(x.getGanZhi()[1], dg) }))
  const cur = [...dayun].reverse().find(x => x.year <= now) || null
  const seyunOf = yr => { const gz = Solar.fromYmd(yr, 7, 1).getLunar().getYearInGanZhiExact(); return { year: yr, gz, ko: ko(gz), gan: ganInfo(gz[0], dg), zhi: zhiInfo(gz[1], dg) } }

  const dayGan = pillars[2].gan
  return {
    input: { ...o, solar: [y, m, d], noTime },
    meta: {
      utcOffset: offsetMin, dst: offsetMin === 600 || offsetMin === 570,
      solarFixMin: o.solarFix === false ? 0 : Math.round(lon * 4 - offsetMin),
      lmt: lmt.slice(3).map(n => String(n).padStart(2, '0')).join(':'),
      zodiac: ZODIAC[ZHI.indexOf(pillars[0].zhi.han)],
    },
    pillars, dayGan: { ...dayGan, desc: `${dayGan.ko}${EL[dayGan.el]}(${dayGan.han}${EL_HAN[dayGan.el]})` },
    elements: EL.map((n, i) => ({ name: n, han: EL_HAN[i], n: count[i] })),
    gods, strength: strength(pillars, dg), relations: relations(pillars), shensha: shensha(pillars),
    dayun: { forward: yun.isForward(), start: `${yun.getStartYear()}년 ${yun.getStartMonth()}개월`, list: dayun, current: cur },
    seyun: [now, now + 1, now + 2].map(seyunOf),
  }
}

// AI 에 넘길 요약 (계산값만)
export function chartForAI(c) {
  return {
    사주: c.pillars.map(p => p ? `${p.label} ${p.ko}(${p.gz}) 천간 ${p.gan.god} / 지지 ${p.zhi.god} 지장간 ${p.zhi.hide.map(h => h.ko).join('')}` : '시주 없음(출생시간 모름)'),
    일간: c.dayGan.desc, 오행: c.elements.map(e => `${e.name}${e.n}`).join(' '),
    십성개수: c.gods, 신강약: `${c.strength.label}(점수 ${c.strength.score}, 득령 ${c.strength.deukryeong ? 'O' : 'X'}, 득지 ${c.strength.deukji ? 'O' : 'X'})`,
    합충형: c.relations.map(r => r.text), 신살: c.shensha.map(s => s.text),
    대운: `${c.dayun.forward ? '순행' : '역행'}, 대운수 ${c.dayun.start}, ` + c.dayun.list.map(d => `${d.age}세 ${d.ko}`).join(' · '),
    현재대운: c.dayun.current ? `${c.dayun.current.age}세~ ${c.dayun.current.ko}` : '대운 전',
    세운: c.seyun.map(s => `${s.year} ${s.ko}`).join(' · '),
  }
}
