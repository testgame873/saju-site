import { useState } from 'react'
import sample from '@sample'

const ELN = ['목', '화', '토', '금', '수'], ELH = ['木', '火', '土', '金', '水']
const S = ({ v }) => v ? <span className={'str s-' + ({ 높음: 3, 보통: 2, 낮음: 1 }[v] || 2)}>근거 {v}</span> : null

function Block({ b }) {
  switch (b.t) {
    case 'p': return <p className="rp">{b.text}</p>
    case 'h': return <h3 className="rh">{b.text}{b.sub && <small>{b.sub}</small>}<S v={b.strength} /></h3>
    case 'list': { const L = b.ordered ? 'ol' : 'ul'; return <L className="rl">{b.items.map((x, i) => <li key={i}>{x}</li>)}</L> }
    case 'callout': return <div className={'call ' + b.tone}>{b.tone === 'roast' && <b className="tag">ROAST</b>}<p>{b.text}</p></div>
    case 'table': return <div className="tw"><table className="rt"><thead><tr>{b.head.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>
    case 'elements': { const max = Math.max(...b.items); return <div className="rel">{b.items.map((n, i) => <div key={i} className={'e' + i}><i>{ELH[i]}</i><span><em style={{ width: (n / 8 * 100) + '%' }} /></span><b>{ELN[i]} {n}</b>{n === max && <small>과다</small>}{n === 0 && <small>없음</small>}</div>)}</div> }
    case 'cards': return <div className="rcards">{b.items.map((c, i) => <div key={i} className={'rc' + (c.el != null ? ' e' + c.el : '')}><i>{c.big}</i><div><small>{c.tag}</small><b>{c.title}</b><p>{c.text}</p></div></div>)}</div>
    case 'trait': return <div className="trait"><h3 className="rh">{b.title}<S v={b.strength} /></h3><p className="basis">근거 · {b.basis}</p><ul className="rl">{b.behaviors.map((x, i) => <li key={i}>{x}</li>)}</ul>{b.note && <p className="rp sub">{b.note}</p>}<div className="call roast"><b className="tag">ROAST</b><p>{b.roast}</p></div></div>
    case 'flow': return <div className="flow">{b.steps.map((x, i) => <div key={i}>{x}</div>)}{b.note && <p>{b.note}</p>}</div>
    case 'two': return <div className="two">{[b.left, b.right].map((s, i) => <div key={i}><b>{s.title}</b><ul className="rl">{s.items.map(x => <li key={x}>{x}</li>)}</ul></div>)}</div>
    case 'levels': return <div className="lv">{b.items.map(([k, n]) => <div key={k}><span>{k}</span><i>{[1, 2, 3, 4, 5].map(j => <em key={j} className={j <= n ? 'on' : ''} />)}</i><small>{b.labels[n]}</small></div>)}</div>
    case 'dayun': return <div className="dy">{b.items.map(d => <div key={d.gz} className={d.current ? 'cur' : ''}><i>{d.gz}</i><b>{d.ko}{d.current && <em>지금</em>}</b><span>{d.age}</span><span>{d.god}</span>{d.note && <small>{d.note}</small>}</div>)}</div>
    case 'years': return <div className="yrs">{b.items.map(([y, g, k]) => <div key={y} className={y === '2026' ? 'cur' : ''}><small>{y}</small><i>{g}</i><span>{k}</span></div>)}</div>
    case 'top': return <div className="top5"><span className="n">TOP {b.n}</span><h3 className="rh">{b.title}<S v={b.strength} /></h3><p className="rp">{b.text}</p><div className="call roast"><b className="tag">ROAST</b><p>{b.roast}</p></div></div>
    case 'check': return <Check items={b.items} />
    case 'final': return <div className="finalroast"><small>최종 ROAST</small><p>{b.text}</p></div>
    default: return null
  }
}

function Check({ items }) {
  const [on, set] = useState([])
  return <div className="chkl"><small>{on.length}/{items.length}</small>{items.map((x, i) => <label key={i}><input type="checkbox" checked={on.includes(i)} onChange={() => set(o => o.includes(i) ? o.filter(k => k !== i) : [...o, i])} />{x}</label>)}</div>
}

export default function Report() {
  const [open, setOpen] = useState(0)
  if (!sample) return <div className="page"><h1>예시 리포트</h1><p className="muted">예시 리포트는 미리보기 버전에서만 볼 수 있어요.</p></div>
  const { meta: m, summary: s, sections } = sample
  return <div className="page report">
    <p className="eyebrow">예시 리포트 · ROAST {m.roast}</p>
    <h1>{m.title}</h1>
    <p className="muted small">{m.birth}</p>
    <div className="rtags">{m.tags.map(t => <span key={t}>{t}</span>)}</div>
    <div className="rpil">{m.pillars.map(p => <div key={p.label} className={p.me ? 'me' : ''}><small>{p.label}</small><i className={'e' + p.el[0]}>{p.gan}</i><i className={'e' + p.el[1]}>{p.zhi}</i><b>{p.ko}</b><span>{p.god[0]}<br />{p.god[1]}</span></div>)}</div>
    <div className="keybox"><small>핵심 구조</small><p>{s.key}</p></div>
    {s.paras.map((x, i) => <p key={i} className="rp">{x}</p>)}
    <p className="roastline dark">{s.verdict}</p>
    <p className="fine">{s.disclaimer}</p>
    <nav className="rtoc">{sections.map((x, i) => <a key={x.id} href={'#report-sample'} onClick={e => { e.preventDefault(); setOpen(i); document.getElementById('r-' + x.id)?.scrollIntoView({ behavior: 'smooth' }) }} className={open === i ? 'on' : ''}>{i + 1}. {x.title}</a>)}</nav>
    {sections.map((x, i) => <section key={x.id} id={'r-' + x.id} className="rsec">
      <button className="rsh" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}><span>{String(i + 1).padStart(2, '0')}</span>{x.title}<em>{open === i ? '−' : '+'}</em></button>
      {open === i && <div className="rbody">{x.blocks.map((b, k) => <Block key={k} b={b} />)}</div>}
    </section>)}
  </div>
}
