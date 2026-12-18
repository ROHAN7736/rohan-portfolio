import { useEffect, useRef, useState } from 'react'
import { RESUME, getProjects, sendContact } from './api'
import { EDU, JOBS, MARQUEE, NAV, SERVICES, SKILLS, SOCIAL, STEPS, WORDS } from './data'

const Ico = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
)
const ICONS = {
  box: <Ico><path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10" /></Ico>,
  bag: <Ico><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20" /></Ico>,
  cap: <Ico><path d="M22 10 12 5 2 10l10 5zM6 12v5c3 2 9 2 12 0v-5" /></Ico>,
  github: <Ico><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" /></Ico>,
  linkedin: <Ico><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" /><circle cx="4" cy="4" r="2" /></Ico>,
  instagram: <Ico><rect x="2" y="2" width="20" height="20" rx="5" /><path d="M16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4zM17.5 6.5h.01" /></Ico>,
}

const Section = ({ id, num, label, title, className, children }) => (
  <section id={id} className={className}>
    <div className="wrap">
      <div className="sh rv"><span className="mono">{num} / {label}</span><h2>{title}</h2></div>
      {children}
    </div>
  </section>
)

function Typewriter() {
  const [txt, setTxt] = useState('')
  useEffect(() => {
    let i = 0, j = 0, d = 0, timer
    const tick = () => {
      const s = WORDS[i]
      setTxt(s.slice(0, j))
      if (!d && j++ === s.length) { d = 1; timer = setTimeout(tick, 1400); return }
      if (d && j-- === 0) { d = 0; i = (i + 1) % WORDS.length }
      timer = setTimeout(tick, d ? 35 : 70)
    }
    tick()
    return () => clearTimeout(timer)
  }, [])
  return <b id="t">{txt}</b>
}

function ProjectBody({ p }) {
  return (
    <>
      <span className="num">{p.num}</span>
      <h3>{p.title}</h3>
      <p>{p.description}</p>
      <div className="tags">{p.tags.map((t) => <span key={t}>{t}</span>)}</div>
      {p.links.length > 0 && (
        <div className="lk">
          {p.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>{l.label} ↗</a>
          ))}
        </div>
      )}
    </>
  )
}

function ContactForm() {
  const [f, setF] = useState({ name: '', email: '', message: '', website: '' })
  const [st, setSt] = useState({ s: 'idle', m: '' })
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setSt({ s: 'sending', m: '' })
    try {
      await sendContact(f)
      setF({ name: '', email: '', message: '', website: '' })
      setSt({ s: 'ok', m: 'Thanks! Your message is in. I’ll reply soon.' })
    } catch (err) {
      setSt({ s: 'err', m: err.message })
    }
  }
  return (
    <form className="cf" onSubmit={submit}>
      <input placeholder="Your name" value={f.name} onChange={on('name')} maxLength={100} required />
      <input type="email" placeholder="Your email" value={f.email} onChange={on('email')} required />
      <textarea placeholder="What would you like to build?" value={f.message} onChange={on('message')} maxLength={3000} required />
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={on('website')} />
      <button className="btn p" type="submit" disabled={st.s === 'sending'}>{st.s === 'sending' ? 'Sending…' : 'Send message →'}</button>
      {st.m && <p className={'msg' + (st.s === 'err' ? ' err' : '')} role="status">{st.m}</p>}
    </form>
  )
}

export default function App() {
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('th2') } catch { return null } })
  const [projects, setProjects] = useState(null)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(null)
  const pg = useRef(null), cg = useRef(null)

  useEffect(() => {
    if (theme) document.documentElement.dataset.theme = theme
    try { theme && localStorage.setItem('th2', theme) } catch { /* storage unavailable */ }
  }, [theme])
  const toggleTheme = () => setTheme(document.documentElement.dataset.theme === 'ivory' ? 'crimson' : 'ivory')

  useEffect(() => { getProjects().then(setProjects).catch(() => setFailed(true)) }, [])

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((x) => x.isIntersecting && x.target.classList.add('in')), { threshold: 0.1 })
    document.querySelectorAll('.rv').forEach((e) => io.observe(e))
    const onScroll = () => { pg.current.style.width = (scrollY / (document.body.scrollHeight - innerHeight)) * 100 + '%' }
    const onMove = (e) => {
      cg.current.style.left = e.clientX + 'px'; cg.current.style.top = e.clientY + 'px'
      const c = e.target.closest?.('.card,.srow')
      if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px') }
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(null)
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('pointermove', onMove); addEventListener('keydown', onKey)
    return () => { io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('pointermove', onMove); removeEventListener('keydown', onKey) }
  }, [])

  return (
    <>
      <div id="pg" ref={pg} /><div className="cg" id="cg" ref={cg} /><div className="bgfx" />
      <nav><div className="wrap">
        <a className="logo hf" href="#home"><em>&lt;/&gt;</em> Rohan K P</a>
        <ul>{NAV.map(([id, l]) => <li key={id}><a className={id === 'home' ? 'act' : undefined} href={'#' + id}>{l}</a></li>)}</ul>
        <div className="flex gap-2.5">
          <button className="btn tg" id="th" aria-label="Switch theme" onClick={toggleTheme}>◐ Theme</button>
          <a className="btn tg rs" href={RESUME} download>Resume ↓</a>
        </div>
      </div></nav>

      <header className="hero" id="home">
        <div className="fx" aria-hidden="true">
          <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="gc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff4560" /><stop offset="1" stopColor="#4a0816" /></linearGradient>
              <linearGradient id="gi" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f1e3c8" /><stop offset="1" stopColor="#f1e3c800" /></linearGradient>
            </defs>
            <path d="M0 0H120C90 50 45 92 0 118Z" fill="url(#gc)" />
            <path d="M0 380C60 255 175 235 340 190 205 262 95 305 0 392Z" fill="url(#gi)" opacity=".75" />
            <path d="M0 640C120 720 260 740 390 762 205 792 90 804 0 764Z" fill="url(#gc)" opacity=".9" />
            <path d="M1600 100C1500 132 1420 232 1330 284 1460 272 1560 242 1600 212Z" fill="url(#gc)" />
            <path d="M1600 176C1540 192 1480 242 1400 292 1500 252 1560 218 1600 200Z" fill="#f1e3c8" opacity=".8" />
            <path d="M1600 770C1530 808 1460 862 1400 900H1600Z" fill="url(#gc)" />
            <path d="M1600 800C1560 820 1520 860 1500 900H1600Z" fill="#f1e3c8" opacity=".7" />
          </svg>
          <i className="dg" style={{ left: 14, top: 150 }} /><i className="dg" style={{ right: '4%', bottom: '26%' }} />
          <i className="s4" style={{ left: '73%', top: '24%' }} />
          <i className="s4" style={{ left: '3.5%', top: '62%', width: 12, height: 12, animationDelay: '-1s' }} />
          <i className="s4" style={{ left: '60%', top: '6%', width: 11, height: 11, animationDelay: '-2s' }} />
          <i className="sm" style={{ left: '18%', bottom: '6%' }} /><i className="sm" style={{ right: '16%', bottom: '2%', animationDelay: '-4s' }} />
          <div className="lp" />
        </div>
        <div className="hx">
          <div className="hl">
            <div className="sc">
              <a href="#projects"><i className="ic">{ICONS.box}</i><div><b>6+</b><span>AI Projects</span></div></a>
              <a href="#experience"><i className="ic">{ICONS.bag}</i><div><b>2</b><span>Internships</span></div></a>
              <a href="#education"><i className="ic">{ICONS.cap}</i><div><b>2026</b><span>B.Tech CSE</span></div></a>
            </div>
            <div className="soc">
              {['github', 'linkedin', 'instagram'].map((k) => (
                <a key={k} href={SOCIAL[k]} target="_blank" rel="noopener noreferrer" aria-label={{ github: 'GitHub', linkedin: 'LinkedIn', instagram: 'Instagram' }[k]}>{ICONS[k]}</a>
              ))}
            </div>
          </div>
          <div className="hc">
            <div className="pt"><i className="ring" /><i className="orb" /><img src="/portrait.webp" alt="Portrait of Rohan K P" /></div>
            <div className="ht">
              <span className="mono">● Open to work · India &amp; UAE</span>
              <h1>Hi, I’m <em>Rohan</em> K&nbsp;P</h1>
              <div className="role">AI Engineer who builds <Typewriter /><span className="cur" /></div>
              <p className="lead" style={{ margin: '16px auto 26px' }}>Python full stack developer from Kerala creating LLM-powered apps, RAG systems and computer vision products that work in the real world.</p>
              <div className="cta" style={{ justifyContent: 'center' }}>
                <a className="btn p" href="#projects">See my work →</a>
                <a className="btn rs" href={RESUME} download>Resume ↓</a>
              </div>
              <a className="sd" href="#about" aria-label="Scroll down"><i /></a>
            </div>
          </div>
          <div className="hr"><div className="cw"><div className="dd"><i /><i /><i /></div>
            <u style={{ width: '70%' }} /><u style={{ width: '45%', opacity: 0.5 }} /><u style={{ width: '80%' }} /><u style={{ width: '35%', opacity: 0.5 }} /><u style={{ width: '60%' }} />
          </div><div className="bdg">&lt;/&gt;</div></div>
        </div>
      </header>

      <div className="tick"><div id="mq">{[...MARQUEE, ...MARQUEE].map((x, i) => <span key={i}>{x}</span>)}</div></div>

      <Section id="about" num="01" label="About" title={<>Code that <em>earns</em> real results</>}>
        <div className="about rv">
          <div>
            <p>I’m a Computer Science graduate (B.Tech, 2026) who enjoys the whole journey of an AI product: the React interface, the FastAPI backend, the retrieval pipeline and the model behind it.</p>
            <p>At Techolas, Kochi, I integrate LLM APIs and RAG search into production-style apps. Outside work I build privacy-first tools that run fully offline with local LLMs, like a medical report analyzer and a PDF chat app.</p>
            <p>Now looking for AI Engineer, GenAI and Python full stack roles in India and the UAE.</p>
          </div>
          <div className="card">
            <p className="mono" style={{ marginBottom: 14 }}>Quick facts</p>
            <p>📍 Kannur, Kerala, India</p><p>💼 AI-Integrated Full Stack Intern</p>
            <p>🗣️ English · Malayalam · Hindi</p><p>🎓 St Thomas College of Engineering &amp; Technology</p>
          </div>
        </div>
      </Section>

      <Section id="skills" num="02" label="Stack" title={<>The stack, <em>in your hands</em></>}>
        <div className="rv">
          {SKILLS.map(([label, chips]) => (
            <div className="srow" key={label}>
              <span className="mono">{label}<b>{chips.length} skills</b></span>
              <div className="chips">{chips.map((c) => <span className="chip" key={c}>{c}</span>)}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="services" num="03" label="Services" title={<>What I <em>do</em></>}>
        <div className="svc rv">{SERVICES.map(([ic, t, d]) => <div className="card" key={t}><div className="ic">{ic}</div><h3>{t}</h3><p>{d}</p></div>)}</div>
        <div className="steps rv">{STEPS.map(([t, d], i) => <div key={t}><span className="mono">Step 0{i + 1}</span><b>{t}</b><span>{d}</span></div>)}</div>
        <div className="now rv"><i /><span className="mono">Now building</span><span>LLM and RAG search features at Techolas, and a PDF RAG tool for my personal AI agent.</span></div>
      </Section>

      <div className="quote"><p className="rv">Privacy-first, <em>local-first</em> AI that earns real trust.</p></div>

      <Section id="experience" num="04" label="Experience" title={<>Where I’ve <em>worked</em></>}>
        <div className="tl rv">
          {JOBS.map((j) => (
            <div className="card" key={j.title}>
              <span className="mono">{j.when}</span>
              <div><h3>{j.title}</h3><p className="mono" style={{ marginBottom: 12 }}>{j.org}</p><ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul></div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="projects" num="05" label="Work" title={<>Things I’ve <em>shipped</em></>}>
        <div className="proj rv">
          {projects?.map((p) => <div className="card" key={p.id} onClick={() => setOpen(p)}><ProjectBody p={p} /></div>)}
          {!projects && <p className="mono">{failed ? 'Couldn’t load projects. Please refresh.' : 'Loading projects…'}</p>}
        </div>
      </Section>

      <Section id="education" num="06" label="Education" title={<>Learning <em>path</em></>}>
        <div className="edu rv">{EDU.map(([y, t, s]) => <div className="card" key={t}><span className="mono">{y}</span><h3>{t}</h3><p>{s}</p></div>)}</div>
      </Section>

      <section id="contact" className="contact">
        <div className="wrap rv">
          <div className="big" aria-hidden="true">ROHAN</div>
          <h2>Got something <em>to build?</em></h2>
          <p>I take on AI products, full stack apps and internships. Open to roles in India and the UAE.</p>
          <a className="btn p" href="mailto:rohankp1608@gmail.com">rohankp1608@gmail.com</a>
          <ContactForm />
          <div className="cl">
            <a className="btn rs" href={RESUME} download>Resume ↓</a>
            <a className="btn" href="tel:+917736542369">+91 77365 42369</a>
            <a className="btn" href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            <a className="btn" href={SOCIAL.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a className="btn" href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer">Instagram ↗</a>
          </div>
        </div>
      </section>

      <div id="ov" className={open ? 'on' : ''} onClick={(e) => (e.target === e.currentTarget) && setOpen(null)}>
        <div className="card">
          <button className="x" aria-label="Close" onClick={() => setOpen(null)}>×</button>
          <div id="mb">
            {open && <ProjectBody p={open} />}
            {open && open.links.length === 0 && <p className="note">Source code is private. Ask me for a walkthrough or demo.</p>}
          </div>
        </div>
      </div>
      <footer className="mono">© 2026 Rohan K P · Built in Kerala</footer>
    </>
  )
}
