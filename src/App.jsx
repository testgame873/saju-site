import { useEffect, useMemo, useState } from 'react'
import { useStore, setStore, chartOf, activeProfile } from './store.js'
import { CITIES, EL } from './engine/saju.js'
import { todayFortune, cityFortune, groupRoles, previewVerdict, EL_INFO, neededElement } from './engine/fortune.js'
import { TOPICS, SECTIONS, won } from './data.js'
import Report from './Report.jsx'

// 해시 라우터 (#home, #today, #topic-love …)
const go = r => { location.hash = r }
function useRoute() {
  const get = () => location.hash.slice(1) || 'home'
  const [r, set] = useState(get)
  useEffect(() => { const f = () => { set(get()); window.scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return r
}

export default function App() {
  const route = useRoute(), s = useStore(), me = activeProfile(s)
  const chart = useMemo(() => { try { return chartOf(me, s) } catch { return null } }, [me, s.yajasi, s.solarFix])
  const needs = ['today', 'city', 'chart'].includes(route) || route.startsWith('topic-')
  let page
  if (route === 'profile' || (needs && !me)) page = <ProfileForm next={needs ? route : 'chart'} />
  else if (route === 'today') page = <Today c={chart} me={me} roast={s.roast} />
  else if (route === 'city') page = <City c={chart} me={me} />
  else if (route === 'group') page = <Group s={s} />
  else if (route === 'chart') page = <Chart c={chart} me={me} />
  else if (route.startsWith('topic-')) page = <Topic id={route.slice(6)} c={chart} me={me} />
  else if (route === 'report-sample') page = <Report />
  else if (route === 'box') page = <Box s={s} />
  else if (route === 'my') page = <My s={s} />
  else page = <Home me={me} c={chart} />
  const tab = ['home', 'today', 'box', 'my'].includes(route) ? route : route === 'chart' ? 'box' : ''
  return (
    <div className="app">
      <header className="top">
        <a className="logo" href="#home">팩폭사주<small>가칭</small></a>
        <button className="who" onClick={() => go(me ? 'box' : 'profile')}>{me ? me.name : '내 사주 입력'}</button>
      </header>
      <main>{page}</main>
      <nav className="tabs">
        {[['home', '홈'], ['today', '오늘'], ['box', '보관함'], ['my', '설정']].map(([k, n]) =>
          <a key={k} href={'#' + k} className={tab === k ? 'on' : ''}>{n}</a>)}
      </nav>
    </div>
  )
}

/* ---------------- 홈 */
function Home({ me, c }) {
  const hot = TOPICS.find(t => t.hot)
  const f = c && todayFortune(c, '매운맛')
  return <>
    <section className="hero" onClick={() => go('topic-' + hot.id)}>
      <span className="hanbig">{hot.han}</span>
      <p className="eyebrow">시즌 한정</p>
      <h1>2027년, 위로 말고<br />팩트로 봅니다</h1>
      <p>분야별 운세 + 1~12월 흐름 + 올해 가장 중요한 선택</p>
      <span className="pill light">{won(hot.price)} 보러가기</span>
    </section>

    <h2 className="sec">무료로 바로</h2>
    <div className="free">
      <a href="#today"><b>오늘의 운세</b><span>{f ? `오늘 ${f.score}점` : '생일만 넣으면 끝'}</span></a>
      <a href="#city"><b>나한테 맞는 도시</b><span>사주 방위로 고른 TOP 3</span></a>
      <a href="#group"><b>단톡방 궁합</b><span>우리 방에서 넌 무슨 역할</span></a>
    </div>

    {f && <section className="roastcard">
      <p className="eyebrow">{me.name}님 오늘의 한 줄 · 매운맛</p>
      <p className="roastline">{f.roast}</p>
    </section>}

    <h2 className="sec">주제별 리포트</h2>
    <div className="grid">
      {TOPICS.map(t => <a key={t.id} href={'#topic-' + t.id} className="tile">
        <span className="han">{t.han}</span><b>{t.name}</b><span>{t.sub}</span><em>{won(t.price)}</em>
      </a>)}
    </div>
    <p className="fine">모든 결과는 재미로 보는 참고용이에요. 이사·투자·건강 같은 중요한 결정은 사주만 보고 하지 마세요.</p>
  </>
}

/* ---------------- 프로필 입력 */
function ProfileForm({ next }) {
  const s = useStore()
  const [p, set] = useState({ name: '', gender: 'F', calendar: 'solar', leap: false, y: '', m: '', d: '', hour: '', minute: '', noTime: false, city: '서울' })
  const [err, setErr] = useState('')
  const up = k => e => set({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const submit = e => {
    e.preventDefault()
    const y = +p.y, m = +p.m, d = +p.d
    if (!p.name.trim()) return setErr('이름(닉네임)을 넣어주세요')
    if (!(y >= 1920 && y <= 2026 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return setErr('생년월일을 확인해주세요')
    if (!p.noTime && !(p.hour !== '' && +p.hour >= 0 && +p.hour <= 23)) return setErr('태어난 시간을 고르거나 "모름"을 체크해주세요')
    try { chartOf({ ...p }) } catch { return setErr('없는 날짜예요. 음력이면 윤달 여부도 확인해주세요') }
    const id = Date.now().toString(36)
    setStore({ profiles: [...s.profiles, { ...p, id }], active: id })
    go(next === 'profile' ? 'chart' : next)
  }
  return <form className="form" onSubmit={submit}>
    <h1>사주 입력</h1>
    <p className="muted">한 번만 넣으면 모든 메뉴에서 써요.</p>
    <label>이름 또는 닉네임<input id="pf-name" value={p.name} onChange={up('name')} maxLength={12} /></label>
    <div className="seg"><span>성별</span>
      {[['F', '여성'], ['M', '남성']].map(([v, n]) => <button type="button" key={v} className={p.gender === v ? 'on' : ''} onClick={() => set({ ...p, gender: v })}>{n}</button>)}
    </div>
    <div className="seg"><span>달력</span>
      {[['solar', '양력'], ['lunar', '음력']].map(([v, n]) => <button type="button" key={v} className={p.calendar === v ? 'on' : ''} onClick={() => set({ ...p, calendar: v })}>{n}</button>)}
      {p.calendar === 'lunar' && <label className="chk"><input id="pf-leap" type="checkbox" checked={p.leap} onChange={up('leap')} />윤달</label>}
    </div>
    <div className="row3">
      <label>년<input id="pf-y" inputMode="numeric" placeholder="1995" value={p.y} onChange={up('y')} /></label>
      <label>월<input id="pf-m" inputMode="numeric" placeholder="3" value={p.m} onChange={up('m')} /></label>
      <label>일<input id="pf-d" inputMode="numeric" placeholder="14" value={p.d} onChange={up('d')} /></label>
    </div>
    <div className="row3">
      <label>시<select id="pf-hour" value={p.hour} onChange={up('hour')} disabled={p.noTime}>
        <option value="">선택</option>{Array.from({ length: 24 }, (_, i) => <option key={i} value={i}>{i}시</option>)}
      </select></label>
      <label>분<select id="pf-minute" value={p.minute} onChange={up('minute')} disabled={p.noTime}>
        {Array.from({ length: 12 }, (_, i) => <option key={i} value={i * 5}>{i * 5}분</option>)}
      </select></label>
      <label className="chk tall"><input id="pf-notime" type="checkbox" checked={p.noTime} onChange={up('noTime')} />시간 모름</label>
    </div>
    <label>태어난 곳<select id="pf-city" value={p.city} onChange={up('city')}>{CITIES.map(([n]) => <option key={n}>{n}</option>)}</select></label>
    <p className="fine">태어난 곳은 시간 보정(경도)에만 써요. 서머타임 시절 출생도 자동으로 맞춰요.</p>
    {err && <p className="err">{err}</p>}
    <button className="pill big">내 사주 보기</button>
  </form>
}

/* ---------------- 공통 조각 */
function Pillars({ c }) {
  return <div className="pillars">
    {[3, 2, 1, 0].map(i => { const p = c.pillars[i]
      return <div key={i} className={'pl' + (i === 2 ? ' me' : '')}>
        <small>{['년주', '월주', '일주', '시주'][i]}</small>
        {p ? <>
          <span className="god">{p.gan.god}</span>
          <b className={'e' + p.gan.el}>{p.gan.han}</b><b className={'e' + p.zhi.el}>{p.zhi.han}</b>
          <span className="god">{p.zhi.god}</span>
          <span className="ko">{p.ko}</span>
        </> : <span className="none">시간<br />모름</span>}
      </div>
    })}
  </div>
}
function Elements({ c }) {
  const max = Math.max(...c.elements.map(e => e.n), 1)
  return <div className="bars">
    {c.elements.map((e, i) => <div key={i}><span>{e.name} {e.han}</span><s style={{ width: `${Math.max(e.n / max * 100, 3)}%`, background: EL_INFO[i].hex }} /><b>{e.n}</b></div>)}
  </div>
}

/* ---------------- 만세력 */
function Chart({ c, me }) {
  if (!c) return <p className="muted pad">계산할 수 없는 날짜예요.</p>
  return <div className="page">
    <h1>{me.name}님의 만세력</h1>
    <p className="muted">{me.calendar === 'lunar' ? '음력' : '양력'} {me.y}.{me.m}.{me.d} {c.input.noTime ? '시간 모름' : `${me.hour}:${String(me.minute || 0).padStart(2, '0')}`} · {me.city} · {c.meta.zodiac}띠</p>
    <Pillars c={c} />
    <p className="fine">시간 보정: {c.input.noTime ? '시간 모름이라 시주 없이 계산' : `${me.city} 경도 기준 ${c.meta.solarFixMin}분 → ${c.meta.lmt}`}{c.meta.dst ? ' · 서머타임 적용 기간' : ''}</p>

    <h2 className="sec">오행</h2>
    <Elements c={c} />
    <div className="facts">
      <div><small>일간</small><b>{c.dayGan.desc}</b></div>
      <div><small>강약 (간이)</small><b>{c.strength.label} {c.strength.score}</b></div>
      <div><small>필요한 기운 (간이)</small><b>{EL[neededElement(c)]}</b></div>
    </div>

    <h2 className="sec">지장간</h2>
    <div className="hide">{[0, 1, 2, 3].map(i => c.pillars[i] && <div key={i}><small>{['년', '월', '일', '시'][i]}지 {c.pillars[i].zhi.ko}</small>{c.pillars[i].zhi.hide.map(h => h.ko).join(' · ')}</div>)}</div>

    <h2 className="sec">합·충·형 / 신살</h2>
    <div className="chips">
      {[...c.relations.map(r => r.text), ...c.shensha.map(x => x.text)].map(t => <span key={t}>{t}</span>)}
      {!c.relations.length && !c.shensha.length && <span>눈에 띄는 합충·신살 없음</span>}
    </div>

    <h2 className="sec">대운 <small>{c.dayun.forward ? '순행' : '역행'} · 대운수 {c.dayun.start}</small></h2>
    <div className="scroll dayun">
      {c.dayun.list.map(d => <div key={d.age} className={c.dayun.current?.age === d.age ? 'cur' : ''}>
        <small>{d.age}세</small><b className={'e' + d.gan.el}>{d.gan.han}</b><b className={'e' + d.zhi.el}>{d.zhi.han}</b><span>{d.gan.god}</span>
      </div>)}
    </div>
    <h2 className="sec">세운</h2>
    <div className="chips">{c.seyun.map(x => <span key={x.year}>{x.year} {x.ko}({x.gz}) · {x.gan.god}</span>)}</div>
    <p className="fine">강약·필요한 기운은 단순 점수 계산이에요. 학파마다 판단이 달라서, 유료 리포트에서 근거와 함께 따로 풀어요.</p>
  </div>
}

/* ---------------- 오늘의 운세 */
function Today({ c, me, roast }) {
  const [r, setR] = useState(roast)
  if (!c) return null
  const f = todayFortune(c, r)
  return <div className="page">
    <p className="eyebrow">{f.date} · {f.dayGz}</p>
    <h1>{me.name}님 오늘은<br />「{f.title}」</h1>
    <div className="score"><b>{f.score}</b><span>/ 100</span><s style={{ width: f.score + '%' }} /></div>
    <p>{f.body}</p>
    {f.notes.map(n => <p key={n} className="note">{n}</p>)}
    <div className="seg roastsel"><span>ROAST</span>{['순한맛', '보통', '매운맛'].map(k => <button key={k} className={r === k ? 'on' : ''} onClick={() => setR(k)}>{k}</button>)}</div>
    <p className="roastline dark">{f.roast}</p>
    <h2 className="sec">오늘의 행운</h2>
    <div className="facts">
      <div><small>색</small><b><i className="dot" style={{ background: f.lucky.hex }} />{f.lucky.color}</b></div>
      <div><small>방향</small><b>{f.lucky.dir}</b></div>
      <div><small>숫자</small><b>{f.lucky.num}</b></div>
    </div>
    <p className="fine">오늘 일진의 천간이 내 일간에게 「{f.god}」이라서 나온 결과예요. 재미로 참고하세요.</p>
    <a className="pill big" href="#topic-newyear">2027년 전체 흐름 보기</a>
  </div>
}

/* ---------------- 도시 */
function City({ c, me }) {
  if (!c) return null
  const r = cityFortune(c)
  return <div className="page">
    <p className="eyebrow">무료 · 사주 방위</p>
    <h1>{me.name}님한테 맞는 곳은<br /><span style={{ color: r.need.hex }}>{r.need.dir}</span></h1>
    <p>내 사주에 필요한 기운은 <b>{r.need.name}({r.need.han})</b>, {r.need.vibe}이에요. 이 기운이 강한 방향이 {r.need.dir}이에요.</p>
    <h2 className="sec">국내 도시 TOP 3</h2>
    <ol className="rank">{r.places.kr.map(x => <li key={x}>{x}</li>)}</ol>
    <h2 className="sec">해외 도시 TOP 3</h2>
    <ol className="rank">{r.places.world.map(x => <li key={x}>{x}</li>)}</ol>
    <div className="locked">
      <h2 className="sec">서울·수도권 동네 추천</h2>
      <ol className="rank blur">{r.places.kr2.map(x => <li key={x}>{x}</li>)}</ol>
      <p className="blur">이사·자취방·신혼집 고를 때 피해야 할 방향과 이유까지</p>
      <div className="lock"><b>동네 단위 상세</b><span>{won(4900)} · 결제 기능 준비 중</span></div>
    </div>
    <p className="fine">방위는 서울을 기준으로 잡았어요. 집 계약·이사 같은 큰 결정은 재미로만 참고하세요.</p>
  </div>
}

/* ---------------- 단톡방 궁합 */
function Group({ s }) {
  const [sel, setSel] = useState(() => s.profiles.slice(0, 6).map(p => p.id))
  const list = s.profiles.filter(p => sel.includes(p.id)).map(p => ({ name: p.name, c: chartOf(p, s) }))
  const r = list.length >= 2 ? groupRoles(list) : null
  return <div className="page">
    <p className="eyebrow">무료 · 2~6명</p>
    <h1>우리 단톡방에서<br />넌 무슨 역할?</h1>
    <p className="muted">보관함에 친구 사주를 추가하고 고르면 돼요. 링크로 친구가 직접 입력하는 방 만들기는 회원 기능과 같이 열려요.</p>
    <div className="chips sel">
      {s.profiles.map(p => <button key={p.id} className={sel.includes(p.id) ? 'on' : ''} onClick={() => setSel(sel.includes(p.id) ? sel.filter(x => x !== p.id) : sel.length < 6 ? [...sel, p.id] : sel)}>{p.name}</button>)}
      <button onClick={() => go('profile')}>+ 친구 추가</button>
    </div>
    {r ? <>
      <div className="roles">{r.people.map(p => <div key={p.name} style={{ borderColor: EL_INFO[p.el].hex }}>
        <small>{p.name} · {EL[p.el]} 기운</small><b>{p.role}</b><p>{p.d}</p></div>)}</div>
      <h2 className="sec">둘씩 케미</h2>
      <ul className="pairs">{r.pairs.map(x => <li key={x.a + x.b}><b>{x.a} × {x.b}</b><span>{x.t}</span></li>)}</ul>
    </> : <p className="note">두 명 이상 골라주세요.</p>}
  </div>
}

/* ---------------- 유료 리포트 미리보기 */
function Topic({ id, c, me }) {
  const t = TOPICS.find(x => x.id === id) || TOPICS[0]
  if (!c) return null
  const secs = SECTIONS[t.preview]
  return <div className="page">
    <p className="eyebrow">{t.name} 리포트</p>
    <h1>{t.sub}</h1>
    <Pillars c={c} />
    <h2 className="sec">한 줄 판결 <small>무료</small></h2>
    <p className="roastline dark">{previewVerdict(c, t.preview)}</p>
    <Elements c={c} />
    <div className="locked">
      <h2 className="sec">전체 리포트 <small>{secs.length}개 섹션</small></h2>
      <ol className="toc">{secs.map(x => <li key={x}>{x}</li>)}</ol>
      <p className="blur">명리학적 근거 → 예상되는 실제 행동 → ROAST 한마디 순서로, 해석마다 근거 강도(높음·보통·낮음)를 붙여 드려요. 학파마다 다르게 보는 부분은 숨기지 않고 같이 적어요.</p>
      <div className="lock"><b>{won(t.price)}</b><span>결제·AI 해석 연결 준비 중</span></div>
    </div>
    <a className="pill big" href="#report-sample">예시 리포트 미리 보기</a>
  </div>
}

/* ---------------- 보관함 */
function Box({ s }) {
  return <div className="page">
    <h1>보관함</h1>
    <p className="muted">내 사주와 친구 사주. 고르면 그 사람 기준으로 모든 메뉴가 바뀌어요.</p>
    <ul className="people">
      {s.profiles.map(p => <li key={p.id} className={(s.active || s.profiles[0]?.id) === p.id ? 'on' : ''}>
        <button onClick={() => { setStore({ active: p.id }); go('chart') }}><b>{p.name}</b><span>{p.calendar === 'lunar' ? '음' : '양'} {p.y}.{p.m}.{p.d} {p.noTime ? '시간 모름' : p.hour + '시'}</span></button>
        <button className="x" aria-label={p.name + ' 삭제'} onClick={() => setStore(st => ({ profiles: st.profiles.filter(x => x.id !== p.id), active: st.active === p.id ? null : st.active }))}>삭제</button>
      </li>)}
    </ul>
    <a className="pill big" href="#profile">+ 사주 추가</a>
    <p className="fine">지금은 이 기기 브라우저에만 저장돼요. 로그인 기능이 붙으면 계정에 저장돼요.</p>
  </div>
}

/* ---------------- 설정 */
function My({ s }) {
  return <div className="page">
    <h1>설정</h1>
    <h2 className="sec">ROAST 강도 기본값</h2>
    <div className="seg">{['순한맛', '보통', '매운맛'].map(k => <button key={k} className={s.roast === k ? 'on' : ''} onClick={() => setStore({ roast: k })}>{k}</button>)}</div>
    <h2 className="sec">자시(밤 11시~1시) 기준</h2>
    <div className="seg col">
      <button className={!s.yajasi ? 'on' : ''} onClick={() => setStore({ yajasi: false })}>밤 11시부터 다음 날 일주</button>
      <button className={s.yajasi ? 'on' : ''} onClick={() => setStore({ yajasi: true })}>자정까지 그날 일주 (야자시)</button>
    </div>
    <h2 className="sec">출생지 경도 보정</h2>
    <div className="seg">
      <button className={s.solarFix ? 'on' : ''} onClick={() => setStore({ solarFix: true })}>적용 (권장)</button>
      <button className={!s.solarFix ? 'on' : ''} onClick={() => setStore({ solarFix: false })}>안 함</button>
    </div>
    <p className="fine">학파마다 기준이 달라 결과 일주·시주가 바뀔 수 있어요. 다른 만세력과 다르게 나오면 이 두 설정을 먼저 확인하세요.</p>
    <p className="fine">이용약관 · 개인정보처리방침 · 환불 규정 · 사업자 정보 (준비 중)</p>
  </div>
}
