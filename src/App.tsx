import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, MapPin, Menu, X } from 'lucide-react'
import { cases, skills, type CaseKey } from './content'
import { Circuit, Market } from './graphics'
import { Garage } from './Garage'
import { ContactForm } from './ContactForm'

const links = ['About', 'Projects', 'Experience', 'Skills', 'Contact']
const resume = './Basavaraj-Y-H.pdf'

function Header() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const menu = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const sections = links.map((label) => document.getElementById(label.toLowerCase())!)
    function sync() {
      let label = ''
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= Math.min(280, innerHeight * 0.35)) label = links[i]
      })
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) label = 'Contact'
      setActive(label)
      document.body.classList.toggle('scrolled', scrollY > 340)
    }
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape' && menu.current?.getAttribute('aria-expanded') === 'true') {
        setOpen(false)
        menu.current.focus()
      }
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
      window.removeEventListener('keydown', close)
    }
  }, [])
  return (
    <header
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div className="wrap bar">
        <a href="#top" className="brand" onClick={() => setOpen(false)}>
          Basavaraj Y H
          <img src="./ferrari-shield.svg" width="32" height="32" alt="" />
        </a>
        <div className="header-map">
          <Circuit />
        </div>
        <button
          ref={menu}
          className="menu"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-controls="navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" className={open ? 'open' : ''}>
          {links.map((label) => (
            <a
              key={label}
              href={'#' + label.toLowerCase()}
              aria-current={active === label ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <a
          className="resume"
          href={resume}
          target="_blank"
          rel="noreferrer"
          onClick={() => setOpen(false)}
        >
          Résumé <ArrowUpRight size={17} />
        </a>
      </div>
    </header>
  )
}

function Intro() {
  return (
    <section id="intro" className="hero" aria-labelledby="name">
      <div className="intro-info">
        <div className="location">
          <MapPin size={17} /> Bengaluru, India
        </div>
        <h1 id="name">Basavaraj Y H</h1>
        <p className="role">
          Cloud &amp; DevOps <i>/</i> Software Development
        </p>
        <div className="actions">
          <a className="primary" href="#projects">
            View projects <ArrowDown size={19} />
          </a>
          <a href="#contact">
            Get in touch <ArrowUpRight size={19} />
          </a>
        </div>
      </div>
      <div className="showroom" aria-hidden="true">
        <div className="floor" />
        <img
          className="formula"
          src="./formula.webp"
          srcSet="./formula-900.webp 900w, ./formula.webp 1536w"
          sizes="(max-width: 650px) 500px, (max-width: 900px) 100vw, 90vw"
          width="1536"
          height="1024"
          alt=""
          fetchPriority="high"
        />
        <Circuit />
      </div>
    </section>
  )
}

function CaseStudy({ id, onDismiss }: { id: CaseKey; onDismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const item = cases[id]
  useEffect(() => {
    const panel = ref.current!
    panel.showModal()
    return () => panel.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="project-title"
      onClose={onDismiss}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close()
      }}
    >
      <article>
        <button className="close" aria-label="Close project" onClick={() => ref.current?.close()}>
          <X size={21} />
        </button>
        <p className="eyebrow">{item.type}</p>
        <h2 id="project-title">{item.title}</h2>
        <div className="tools">{item.tools.join(' · ')}</div>
        {item.steps.map(([heading, copy]) => (
          <div key={heading}>
            <h3>{heading}</h3>
            <p>{copy}</p>
          </div>
        ))}
      </article>
    </dialog>
  )
}

function Projects() {
  const [project, setProject] = useState<CaseKey | null>(null)
  return (
    <section id="projects" tabIndex={-1}>
      <h2>Projects</h2>
      <div className="projects" id="work">
        {(Object.keys(cases) as CaseKey[]).map((id) => {
          const item = cases[id]
          return (
            <button key={id} className="project" onClick={() => setProject(id)} aria-haspopup="dialog">
              <span className="project-info">
                <span className="eyebrow">{item.type}</span>
                <strong>{item.title}</strong>
                <span className="description">{item.description}</span>
                <span className="tools">{item.tools.join('  ·  ')}</span>
              </span>
              <Market />
              <ArrowUpRight className="open-icon" size={18} />
            </button>
          )
        })}
      </div>
      {project && <CaseStudy id={project} onDismiss={() => setProject(null)} />}
    </section>
  )
}

function About() {
  return (
    <section id="about" className="story">
      <div>
        <h2>About me</h2>
        <p>
          From writing my first lines of code in grade school to earning my MCA from PES University, I
          have always been driven by one thing: building software that solves real-world problems.
        </p>
        <p>
          I specialize in the intersection of AI Engineering, Backend Development, and Cloud DevOps.
          Recently, I architected multi-agent AI pipelines to automate live esports tournaments at SQuare
          Productions and engineered MarketPulse, an NLP and volatility-driven market risk intelligence
          platform using FinBERT and Streamlit.
        </p>
        <p>
          Whether it is orchestrating LLMs (RAG, LangChain, Agentic AI), building fast APIs (Python,
          FastAPI, React), or scaling cloud infrastructure (AWS, Docker, Kubernetes, Terraform, CI/CD), I
          love shipping end-to-end solutions.
        </p>
      </div>
      <div>
        <h3 className="education">Education</h3>
        <dl>
          <div>
            <dt>Master of Computer Applications</dt>
            <dd>PES University, Bengaluru · 2024–2026</dd>
          </div>
          <div>
            <dt>Bachelor of Computer Applications</dt>
            <dd>IBMR Business School, Hubballi · 2021–2024</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

function Profile() {
  return (
    <div className="profile story">
      <section id="experience">
        <h2>Experience</h2>
        <div className="eyebrow">Feb 2026 – May 2026</div>
        <h3>SQuare Productions</h3>
        <p className="position">AI Automation &amp; Bot Development Intern</p>
        <p>
          I built Python bots that helped organizers run esports tournaments on Discord. I connected AI
          services to answer players’ questions and coordinated multiple bots to process tournament data
          and moderate live events.
        </p>
      </section>
      <section id="skills">
        <h2>Technical skills</h2>
        <dl>
          {skills.map(([name, list]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{list}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Garage />
    </div>
  )
}

function Contact() {
  return (
    <section id="contact">
      <div className="showroom" aria-hidden="true">
        <div className="floor" />
        <img
          className="bike"
          src="./bike.webp"
          srcSet="./bike-960.webp 960w, ./bike.webp 1536w"
          sizes="(max-width: 900px) 900px, 90vw"
          alt=""
          width="1536"
          height="1024"
          loading="lazy"
        />
      </div>
      <h2>
        Get in touch<span>.</span>
      </h2>
      <p>I’m looking for Cloud/DevOps Engineer and Software Developer roles.</p>
      <ContactForm />
      <footer>
        <a href="https://github.com/BasavarajYHOfficial" rel="noreferrer" target="_blank">
          GitHub <ArrowUpRight />
        </a>
        <a href="https://www.linkedin.com/in/basavarajyh/" rel="noreferrer" target="_blank">
          LinkedIn <ArrowUpRight />
        </a>
        <a href={resume} download>
          Résumé <ArrowDown />
        </a>
        <a href="#top" aria-label="Back to top">
          <span>Back to top</span>
          <ArrowUp />
        </a>
      </footer>
    </section>
  )
}

export function App() {
  return (
    <>
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <Header />
      <main className="wrap">
        <Intro />
        <About />
        <Projects />
        <Profile />
        <Contact />
      </main>
    </>
  )
}
