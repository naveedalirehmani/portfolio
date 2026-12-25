import type { CSSProperties } from "react";
import { RangeLayer, Summit } from "@/components/Mountains";
import { GilgitTime, ScrollFX } from "@/components/Scroll";
import { Blob, Painting, type SketchName } from "@/components/Sketches";
import { EMBER, InkDefs, WASH } from "@/components/ink";

const EMAIL = "dev.naveedrehmani@gmail.com";

const LINKS = [
  { label: "GitHub", href: "https://github.com/naveedalirehmani" },
  { label: "LinkedIn", href: "https://bit.ly/3sMhjLS" },
  { label: "Intro video", href: "https://youtu.be/xDYBxUaK4SM" },
];

const STATEMENT =
  "I’ve built web and mobile applications that serve millions of users in production. I know what it takes to go from zero to a product people actually use, and to keep it running at scale.";

const NUMBERS: { value: number; suffix: string; label: string; wash: string }[] = [
  { value: 500, suffix: "K+", label: "Downloads of GilgitApp, on the App Store and Play Store", wash: WASH.mist },
  { value: 100, suffix: "%", label: "Job Success on Upwork, Top Rated", wash: WASH.ember },
  { value: 18, suffix: "", label: "Client projects delivered on Upwork", wash: WASH.sage },
  { value: 100, suffix: "+", label: "Developers trained as a full-stack instructor", wash: WASH.sand },
];

/** The climb, from the valley to the summit. */
const CAMPS: { title: string; text: string }[] = [
  { title: "Design", text: "Agree what the product is before a line of code." },
  { title: "Prototype", text: "Something clickable in days, to argue with." },
  { title: "Build the MVP", text: "The smallest version worth paying for." },
  { title: "Launch", text: "Deployed, monitored, in front of real users." },
  { title: "User-test", text: "Watch people use it. Fix what trips them." },
  { title: "Validate", text: "Find out whether the market wants it." },
  { title: "Scale", text: "Architecture that grows with you, not against you." },
];

const WORK: { name: string; kind: string; text: string; tags: string[]; picture: SketchName; href?: string }[] = [
  {
    name: "GilgitApp",
    kind: "Community & news app",
    text: "The app a region opens every day. Past 500K downloads on the App Store and Play Store, serving thousands of people in real time.",
    tags: ["FastAPI", "PostgreSQL", "Redis", "AWS"],
    picture: "gilgit",
    href: "https://gilgit.app/",
  },
  {
    name: "Nixerly",
    kind: "Freelance marketplace",
    text: "A marketplace where blue-collar professionals find work, taken from an idea to a working product.",
    tags: ["Next.js", "Node.js", "Full-stack"],
    picture: "nixerly",
  },
  {
    name: "Invyce",
    kind: "Cloud accounting SaaS",
    text: "Accounting and business management for small companies: multi-tenant, with role-based access, audit logs, and reports that generate about 60% faster after tuning.",
    tags: ["TypeScript", "React", "Prisma", "AWS"],
    picture: "invyce",
  },
  {
    name: "Cannect & Xola",
    kind: "Mortgages & bookings",
    text: "Engineering for Cannect.ca, a Canadian mortgage broker, and Xola.com, a booking system for tours and attractions.",
    tags: ["React", "Node.js", "REST APIs"],
    picture: "booking",
  },
];

const EXPERIENCE: { when: string; company: string; role: string; text: string }[] = [
  { when: "2024 — 2025", company: "Kohminds Technologies", role: "Principal Software Engineer", text: "Rapid MVPs for early-stage founders, from EdTech and FinTech to AI." },
  { when: "2023 — 2024", company: "NorthNine Technologies", role: "Principal Software Engineer", text: "Led the software development department." },
  { when: "2023", company: "uConnect Technologies", role: "Sr. Software Engineer", text: "Built for Cannect.ca and Xola.com, both funded in the millions." },
  { when: "2022 — 2023", company: "GilgitApp", role: "Software Engineer", text: "An app with 500K+ downloads and thousands of users in real time." },
  { when: "2020 — 2022", company: "Full-stack instructor", role: "Teaching", text: "Trained 100+ developers in JavaScript, React, Vue and Node.js." },
];

const WORDS: { quote: string; who: string; lead?: boolean }[] = [
  {
    quote: "Very knowledgeable, a great communicator, and takes initiative when faced with unknowns – these are great characteristics of a developer who cares about their craft.",
    who: "Upwork client · Research & data-flow strategy",
    lead: true,
  },
  { quote: "Excellent developer and very timely on delivery, went above and beyond to deliver a great product!", who: "Upwork client · Node.js deployment on DigitalOcean" },
  { quote: "Naveed Ali did an excellent job on our project using Node.js and Next.js. Great communication, fast delivery, and clean, efficient code.", who: "Upwork client · Web application" },
  { quote: "High quality, honest, expert communication, thank you. Will hire again.", who: "Upwork client · HTML & CSS coaching" },
  {
    quote: "Naveed demonstrated exceptional skill and creativity in addressing complex design challenges, delivering solutions that were not only effective but also aesthetically pleasing.",
    who: "Jamila B., CEO · Front-end development",
  },
];

const STACK_A = ["React", "Next.js", "React Native", "Vue", "Node.js", "NestJS", "GraphQL", "FastAPI"];
const STACK_B = ["PostgreSQL", "MongoDB", "Redis", "AWS", "Docker", "Kubernetes", "CI/CD", "LangChain"];

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const pad = (n: number) => String(n).padStart(2, "0");

function Head({ index, label, children }: { index: number; label: string; children: React.ReactNode }) {
  return (
    <header className="head wrap">
      <p className="mono head-label" data-reveal>
        <span>({pad(index)})</span> {label}
      </p>
      <h2 className="display head-title" data-reveal>
        {children}
      </h2>
    </header>
  );
}

function Marquee({ items, outline = false, reverse = false }: { items: string[]; outline?: boolean; reverse?: boolean }) {
  const run = [...items, ...items, ...items];
  return (
    <div className={`marquee display${outline ? " marquee-outline" : ""}${reverse ? " marquee-reverse" : ""}`} aria-hidden>
      <div className="marquee-run">
        {run.map((item, i) => (
          <span key={i}>
            {item}
            <i>*</i>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  const words = STATEMENT.split(" ");

  return (
    <>
      <InkDefs />
      <ScrollFX />

      <nav className="nav mono">
        <a href="#top" className="nav-name">
          Naveed Ali
        </a>
        <div className="nav-links">
          <a href="#work">Work</a>
          <a href="#process">Process</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </div>
        <a href={`mailto:${EMAIL}`} className="nav-cta">
          <i /> Open for work
        </a>
      </nav>

      <main id="top">
        {/* 01 · Paper. The line, and the mountains it is said under. */}
        <section className="hero paper" data-fx>
          <div className="hero-art hero-art-back">
            <RangeLayer part="sky" />
            <RangeLayer part="far" />
          </div>
          <div className="hero-copy wrap">
            <p className="mono hero-meta">
              <span>Full-stack, cloud &amp; DevOps engineer</span>
              <span>Gilgit, Pakistan · 35.92°N 74.31°E</span>
            </p>
            <h1 className="display hero-title">
              <span className="line" style={vars({ "--l": 0 })}>
                <span>I turn ideas</span>
              </span>
              <span className="line" style={vars({ "--l": 1 })}>
                <span>into products</span>
              </span>
              <span className="line" style={vars({ "--l": 2 })}>
                <span>
                  <em>people use.</em>
                </span>
              </span>
            </h1>
          </div>
          <div className="hero-art hero-art-front">
            <RangeLayer part="mid" />
            <RangeLayer part="near" />
          </div>
          <p className="mono hero-scroll">
            <i /> Scroll
          </p>
        </section>

        {/* 02 · Black. Who this is, lit a word at a time. */}
        <section className="sec black statement" data-fx="pin">
          <div className="statement-pin wrap">
            <p className="mono statement-label">(01) About</p>
            <p className="display statement-text" style={vars({ "--n": words.length })}>
              {words.map((word, i) => (
                <span key={i} className="w" style={vars({ "--i": i })}>
                  {word}{" "}
                </span>
              ))}
            </p>
            <p className="mono statement-foot">
              <span>Top Rated on Upwork</span>
              <span>100% Job Success</span>
              <span>MVPs in weeks</span>
            </p>
          </div>
        </section>

        {/* 03 · Paper. The numbers. */}
        <section className="sec paper numbers">
          <Head index={2} label="In numbers">
            Proof, <em>counted.</em>
          </Head>
          <ul className="numbers-grid">
            {NUMBERS.map((n, i) => (
              <li key={n.label} data-reveal style={vars({ "--d": i })}>
                <Blob color={n.wash} seed={i + 3} />
                <p className="display number">
                  <span data-count={n.value}>0</span>
                  {n.suffix}
                </p>
                <p className="number-label">{n.label}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* 04 · Black. How the work goes: a climb, drawn as you scroll. */}
        <section id="process" className="sec black process" data-fx="pin" data-steps={CAMPS.length}>
          <div className="process-pin">
            <div className="process-copy wrap">
              <p className="mono head-label">
                <span>(03)</span> How I work
              </p>
              <h2 className="display process-title">
                Seven camps <em>to the summit.</em>
              </h2>
              <ol className="camps">
                {CAMPS.map((camp, i) => (
                  <li key={camp.title} className="camp" data-i={i}>
                    <span className="mono camp-index">{pad(i + 1)}</span>
                    <div>
                      <h3 className="display camp-title">{camp.title}</h3>
                      <div className="camp-text">
                        <p>{camp.text}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="process-note">You focus on customers, the market and closing deals. I own the product.</p>
            </div>
            <div className="process-art">
              <Summit />
            </div>
          </div>
        </section>

        {/* 05 · Paper. The work. */}
        <section id="work" className="sec paper work">
          <Head index={4} label="Selected work">
            Built, shipped, <em>in use.</em>
          </Head>
          <div className="projects">
            {WORK.map((project, i) => (
              <article key={project.name} className="project wrap" data-fx>
                <p className="mono project-index">{pad(i + 1)}</p>
                <div className="project-copy">
                  <p className="mono project-kind">{project.kind}</p>
                  <h3 className="display project-name">
                    {project.href ? (
                      <a href={project.href} target="_blank" rel="noreferrer">
                        {project.name}
                        <span aria-hidden>↗</span>
                      </a>
                    ) : (
                      project.name
                    )}
                  </h3>
                  <p className="project-text">{project.text}</p>
                  <ul className="mono tags">
                    {project.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </div>
                <div className="project-art">
                  <Painting name={project.picture} />
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 06 · Black. Where the experience came from. */}
        <section id="experience" className="sec black experience">
          <Head index={5} label="Experience">
            Where I learned <em>to ship.</em>
          </Head>
          <ol className="xp">
            {EXPERIENCE.map((job) => (
              <li key={job.company} className="xp-row wrap" data-reveal>
                <p className="mono xp-when">{job.when}</p>
                <h3 className="display xp-company">{job.company}</h3>
                <div className="xp-role">
                  <p className="mono">{job.role}</p>
                  <p>{job.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="school wrap">
            <p className="mono">Education</p>
            <p>
              <strong>BSc, Software Engineering</strong>
              Karakoram International University, Gilgit
            </p>
            <p>
              <strong>CS50: Introduction to Computer Science</strong>
              Harvard University, certificate, 2024
            </p>
          </div>
        </section>

        {/* 07 · Paper. What clients said. */}
        <section className="sec paper words">
          <Head index={6} label="Kind words">
            What clients <em>said after.</em>
          </Head>
          <div className="quotes wrap">
            {WORDS.map((word) => (
              <figure key={word.who} className={word.lead ? "quote quote-lead" : "quote"} data-reveal>
                <blockquote className="display">“{word.quote}”</blockquote>
                <figcaption className="mono">{word.who}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 08 · Black. The tools, then the ask, then the mountains again before dawn. */}
        <section id="contact" className="sec black contact" data-fx>
          <div className="stack">
            <Marquee items={STACK_A} />
            <Marquee items={STACK_B} outline reverse />
          </div>
          <div className="contact-copy wrap">
            <p className="mono head-label" data-reveal>
              <span>(07)</span> Contact
            </p>
            <h2 className="display contact-title" data-reveal>
              Have an idea?
              <br />
              <em>Let’s build it.</em>
            </h2>
            <a className="display contact-mail" href={`mailto:${EMAIL}`} data-reveal>
              {EMAIL}
            </a>
            <ul className="mono contact-links" data-reveal>
              {LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noreferrer">
                    {link.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="contact-art">
            <RangeLayer part="sky" night />
            <RangeLayer part="far" night />
            <RangeLayer part="mid" night />
            <RangeLayer part="near" night />
          </div>
          <footer className="foot mono wrap">
            <span>© {new Date().getFullYear()} Naveed Ali</span>
            <span>
              Gilgit, Pakistan · <GilgitTime /> local
            </span>
            <span style={{ color: EMBER }}>Drawn in code, not painted.</span>
          </footer>
        </section>
      </main>
    </>
  );
}
