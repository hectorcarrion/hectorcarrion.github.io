import Image from 'next/image'
import { useState } from 'react'
import clsx from 'clsx'

import { Seo } from '@/components/Seo'
import { WorldModelStage } from '@/components/WorldModelStage'
import { ResumeWidget } from '@/components/ResumeWidget'
import { PublicationsSection } from '@/components/PublicationsSection'
import {
  ChevronDownSmallIcon,
  DownloadFileIcon,
  ExternalArrowIcon,
  GitHubBrandIcon,
  HuggingFaceIcon,
  LinkedInBrandIcon,
  MailOutlineIcon,
} from '@/components/Icons'
import { RESUME_URL } from '@/lib/resume'
import {
  BOOKING_URL,
  CONTACT_EMAIL,
  GITHUB_URL,
  HUGGINGFACE_URL,
  LINKEDIN_URL,
} from '@/lib/site'
import { generateRssFeed } from '@/lib/generateRssFeed'
import { getAllArticles } from '@/lib/getAllArticles'

import profileImage from '@/images/profile.webp'
import logoFunction from '@/images/logos/function.svg'
import logoTera from '@/images/logos/tera.png'
import logoUCSC from '@/images/logos/ucsc.svg'
import logoGoogle from '@/images/logos/google.svg'
import logoX from '@/images/logos/x.svg'
import logoUpr from '@/images/logos/upr.svg'
import logoApple from '@/images/logos/apple.svg'
import logoVisia from '@/images/logos/visia.svg'
import logoCountie from '@/images/logos/countie.svg'
import logoBreedie from '@/images/logos/breedie.svg'
import logoVesta from '@/images/logos/vesta.svg'

const NEWS_ITEMS = [
  {
    date: 'Sep 2026',
    dateTime: '2026-09',
    content: (
      <>
        Joined{' '}
        <a
          href="https://www.functionhealth.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Function
        </a>{' '}
        as <strong>World Model Team Lead</strong>, directing research on JEPA
        and autoregressive longitudinal health models.
      </>
    ),
  },
  {
    date: 'Sep 2026',
    dateTime: '2026-09',
    content: (
      <>
        Presented two first-author papers at <strong>MICCAI 2026</strong>:{' '}
        <a href="#dermdepth">DermDepth</a> (metric 3D dermatology) and{' '}
        <a href="#cgddi">cgDDI</a> (controllable generative fairness), with open
        weights,{' '}
        <a
          href="https://huggingface.co/datasets/hcarrion/D-Synth"
          target="_blank"
          rel="noopener noreferrer"
        >
          D-Synth
        </a>
        ,{' '}
        <a
          href="https://huggingface.co/datasets/hcarrion/ControllableGenDDI"
          target="_blank"
          rel="noopener noreferrer"
        >
          266k+ synthetic images
        </a>
        , and an{' '}
        <a
          href="https://huggingface.co/spaces/hcarrion/DermDepth"
          target="_blank"
          rel="noopener noreferrer"
        >
          interactive 3D Space
        </a>
        .
      </>
    ),
  },
  {
    date: 'Jun 2026',
    dateTime: '2026-06',
    content: (
      <>
        Completed my <strong>Ph.D. in Computer Science</strong> at{' '}
        <a
          href="https://www.ucsc.edu/"
          target="_blank"
          rel="noopener noreferrer"
        >
          UC Santa Cruz
        </a>
        , advised by{' '}
        <a
          href="https://people.eecs.berkeley.edu/~narges/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Dr. Narges Norouzi
        </a>{' '}
        at UC Berkeley.
      </>
    ),
  },
  {
    date: 'Jul 2025',
    dateTime: '2025-07',
    content: (
      <>
        Published our study on{' '}
        <a
          href="https://www.nature.com/articles/s42003-025-08423-y"
          target="_blank"
          rel="noopener noreferrer"
        >
          portable fluorescent imaging in healing tissue
        </a>{' '}
        in <strong>Nature Communications Biology</strong>.
      </>
    ),
  },
  {
    date: 'Jun 2025',
    dateTime: '2025-06',
    content: (
      <>
        Released{' '}
        <a
          href="https://arxiv.org/abs/2506.11302"
          target="_blank"
          rel="noopener noreferrer"
        >
          TARDIS STRIDE
        </a>
        , our spatio-temporal world model and street-view autonomy dataset at
        Tera AI, with{' '}
        <a
          href="https://github.com/tera-ai/tardis"
          target="_blank"
          rel="noopener noreferrer"
        >
          training code
        </a>{' '}
        and{' '}
        <a
          href="https://huggingface.co/datasets/Tera-AI/STRIDE"
          target="_blank"
          rel="noopener noreferrer"
        >
          open dataset
        </a>
        .
      </>
    ),
  },
  {
    date: 'May 2025',
    dateTime: '2025-05',
    content: (
      <>
        Published{' '}
        <a
          href="https://advanced.onlinelibrary.wiley.com/doi/full/10.1002/admt.202500040"
          target="_blank"
          rel="noopener noreferrer"
        >
          Remote-Controlled Wireless Bioelectronics for Fluoxetine Therapy
        </a>{' '}
        in <strong>Advanced Materials Technologies</strong>.
      </>
    ),
  },
  {
    date: 'Sep 2024',
    dateTime: '2024-09',
    content: (
      <>
        Published{' '}
        <a
          href="https://onlinelibrary.wiley.com/doi/epdf/10.1002/admt.202301115"
          target="_blank"
          rel="noopener noreferrer"
        >
          Programmable Delivery of Fluoxetine via Wearable Bioelectronics
        </a>{' '}
        in <strong>Advanced Materials Technologies</strong>.
      </>
    ),
  },
  {
    date: 'Jun 2024',
    dateTime: '2024-06',
    content: (
      <>
        Joined{' '}
        <a
          href="https://www.tera-ai.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Tera AI
        </a>{' '}
        as <strong>Founding Lead Research Scientist</strong> (Employee #3) to
        build world models for spatial reasoning and autonomy.
      </>
    ),
  },
  {
    date: 'Oct 2023',
    dateTime: '2023-10',
    content: (
      <>
        Presented our first-author paper <a href="#fedd">FEDD</a> on diffusion
        feature learning for label-efficient dermatology at{' '}
        <strong>MICCAI 2023</strong>.
      </>
    ),
  },
  {
    date: 'Jun 2023',
    dateTime: '2023-06',
    content: (
      <>
        Joined <strong>Google Research</strong> as a Ph.D. Student Researcher
        working on unified video and image foundation encoders.
      </>
    ),
  },
]

const EXPERIENCE_WORK = [
  {
    date: 'Sep 2026–Present',
    role: 'World Model Team Lead',
    org: 'Function',
    href: 'https://www.functionhealth.com/',
    logo: logoFunction,
    desc: 'Directing the World Model team and roadmap on JEPA and autoregressive architectures over longitudinal lab tests, imaging, and member history. Demonstrated self-supervised methods outperforming and outscaling FST (>2x) on clinical trajectory predictions.',
  },
  {
    date: '2024–2026',
    role: 'Founding Lead Research Scientist',
    org: 'Tera AI',
    href: 'https://www.tera-ai.com/',
    logo: logoTera,
    desc: 'Employee #3; set and delivered AI R&D milestones behind $25M+ raised across Pre-Seed, Seed, and Series A (>10x valuation growth). Led TARDIS and STRIDE (with P. Perona and J. Malik) and trained a >7B-parameter spatio-temporal world model from scratch on 64 H100s.',
  },
  {
    date: 'Summer 2023',
    role: 'Student Researcher (Ph.D.)',
    org: 'Google Research',
    href: 'https://research.google/',
    logo: logoGoogle,
    desc: 'Trained unified multimodal video-image foundation encoders, improving downstream transfer by >25% over deployed single-modality baselines.',
  },
  {
    date: '2021–2022',
    role: 'AI Resident (Ph.D.)',
    org: 'X, The Moonshot Factory (Google [X])',
    href: 'https://x.company/',
    logo: logoX,
    desc: 'Built simulation, edge-perception, and aerial/ground computer vision systems for autonomous platforms, exceeding deployment benchmarks and earning granted Google patents.',
  },
  {
    date: '2020–2026',
    role: 'Graduate Student Researcher',
    org: 'UC Santa Cruz & UC Berkeley',
    href: 'https://www.ucsc.edu/',
    logo: logoUCSC,
    desc: 'Built label-efficient medical vision models (<100 labeled samples) using controllable diffusion (cgDDI, FEDD) and monocular metric 3D reconstruction (DermDepth), plus temporal SSL stage discovery (HealNet) for DARPA-funded NIH bioelectronic studies.',
  },
]

const EXPERIENCE_EDU = [
  {
    date: '2020–2026',
    role: 'Ph.D. in Computer Science',
    org: 'University of California, Santa Cruz',
    logo: logoUCSC,
    desc: 'Advisor: Dr. Narges Norouzi (UC Berkeley). 3.92 GPA.',
  },
  {
    date: '2017–2021',
    role: 'B.Sc. in Computer Science',
    org: 'University of Puerto Rico, Río Piedras',
    logo: logoUpr,
    desc: 'Research PI: Dr. Rémi Mégret. 3.75 GPA.',
  },
  {
    date: '2018–2019',
    role: 'Software Engineering & Design',
    org: 'Apple Developer Academy, Univ. of Naples Federico II',
    logo: logoApple,
    desc: 'Full-stack iOS engineering, interface design, and on-device CoreML applications.',
  },
]

const PROJECTS = [
  {
    name: 'Function World Models',
    meta: 'Longitudinal health',
    logo: logoFunction,
    href: 'https://www.functionhealth.com/',
    linkLabel: 'functionhealth.com',
    desc: 'JEPA and autoregressive models over longitudinal lab tests, imaging, and health history to monitor early indicators and surface member insights.',
  },
  {
    name: 'Tera AI: TARDIS & STRIDE',
    meta: 'Embodied autonomy',
    logo: logoTera,
    href: 'https://github.com/tera-ai/tardis',
    linkLabel: 'github.com/tera-ai/tardis',
    desc: 'Open-source spatio-temporal transformer and 360° road-network graph uniting view synthesis, georeferencing, and action prediction.',
  },
  {
    name: 'DermDepth & D-Synth',
    meta: 'Open weights & Space',
    logo: logoUCSC,
    href: 'https://huggingface.co/spaces/hcarrion/DermDepth',
    linkLabel: 'Hugging Face Space',
    desc: 'Monocular metric 3D skin reconstruction model and synthetic 3D dataset estimating millimeter geometry from a single photograph.',
  },
  {
    name: 'Visia AI',
    meta: 'Technical advisor',
    logo: logoVisia,
    href: 'https://www.visia.ai/',
    linkLabel: 'visia.ai',
    desc: 'Advising on computer vision for inbound material visibility, hazard monitoring, and recyclability.',
  },
  {
    name: 'Breedie',
    meta: 'iOS on-device ML',
    logo: logoBreedie,
    href: 'https://apps.apple.com/th/app/breedie/id1492837097',
    linkLabel: 'App Store',
    desc: 'Privacy-first on-device CoreML dog breed-mix app built to support shelter adoption with love4satos.org.',
  },
  {
    name: 'Countie & Vesta',
    meta: 'Open source',
    logo: logoCountie,
    secondLogo: logoVesta,
    href: 'https://github.com/hectorcarrion/Countie',
    linkLabel: 'github.com/hectorcarrion',
    desc: 'Minimalist iOS Lock Screen countdown widgets (Countie) and open-source chest X-ray research code (Vesta).',
  },
]

export default function Home({ articles }) {
  const [newsExpanded, setNewsExpanded] = useState(false)
  const visibleNews = newsExpanded ? NEWS_ITEMS : NEWS_ITEMS.slice(0, 6)

  return (
    <>
      <Seo />

      {/* ===================== Monumental Hero + Interactive World-Modeling Stage ===================== */}
      <section className="hero" id="top">
        <div className="site-container">
          <div className="hero-header">
            <h1 className="hero-title">
              <span>Dr. Héctor</span>
              <span className="hero-inline-portrait">
                <Image
                  src={profileImage}
                  width={204}
                  height={204}
                  alt="Portrait of Dr. Héctor Carrión"
                  priority
                />
              </span>
              <span className="hero-surname">Carrión</span>
            </h1>

            <p className="hero-lede">
              World Model Team Lead at{' '}
              <a
                href="https://www.functionhealth.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Function
              </a>
              , CS Ph.D. from{' '}
              <a
                href="https://www.ucsc.edu/"
                target="_blank"
                rel="noopener noreferrer"
              >
                UC Santa Cruz
              </a>{' '}
              and{' '}
              <a
                href="https://www.berkeley.edu/"
                target="_blank"
                rel="noopener noreferrer"
              >
                UC Berkeley
              </a>
              . Previously{' '}
              <a
                href="https://www.tera-ai.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Tera AI
              </a>{' '}
              and{' '}
              <a
                href="https://research.google/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Research
              </a>
              .
            </p>

            <div className="hero-actions">
              <a
                className="btn-primary"
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <DownloadFileIcon className="h-[18px] w-[18px]" />
                <span>Download CV</span>
              </a>

              <div className="hero-links">
                <a
                  className="hero-text-link"
                  href={BOOKING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Schedule a 1:1
                </a>

                <div className="hero-icon-links" aria-label="Profiles">
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    title="GitHub"
                  >
                    <GitHubBrandIcon className="h-[19px] w-[19px]" />
                  </a>
                  <a
                    href={HUGGINGFACE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Hugging Face"
                    title="Hugging Face"
                  >
                    <HuggingFaceIcon className="h-[19px] w-[19px]" />
                  </a>
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    title="LinkedIn"
                  >
                    <LinkedInBrandIcon className="h-[19px] w-[19px]" />
                  </a>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    aria-label="Email"
                    title={CONTACT_EMAIL}
                  >
                    <MailOutlineIcon className="h-[19px] w-[19px]" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <WorldModelStage />
        </div>
      </section>

      {/* ===================== About + Signature Work & School Logo Widget ===================== */}
      <section className="site-section" id="about">
        <div className="site-container">
          <div className="about-grid">
            <header className="about-heading">
              <h2 className="section-title">About</h2>
            </header>

            <div className="about-text">
              <p>
                I lead the <strong>World Model</strong> team at{' '}
                <a
                  href="https://www.functionhealth.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Function
                </a>
                , building <strong>JEPA and autoregressive models</strong> over
                longitudinal lab tests, imaging, and member health history to
                monitor for early indicators and give members a clearer picture
                of how their biology changes over time.
              </p>

              <p>
                My work across autonomy and medical AI focuses on one core
                problem: learning structured state representations across space,
                time, and actions when labeled data is scarce. Before Function,
                I was <strong>Founding Lead Research Scientist</strong> at{' '}
                <a
                  href="https://www.tera-ai.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Tera AI
                </a>
                , where I led <a href="#tardis-stride">TARDIS &amp; STRIDE</a>{' '}
                (with Pietro Perona and Jitendra Malik), a spatio-temporal world
                model for street-view synthesis, georeferencing, and action
                prediction. Earlier, I built multimodal video-image encoders and
                simulation systems at{' '}
                <a
                  href="https://research.google/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google Research
                </a>{' '}
                and{' '}
                <a
                  href="https://x.company/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  X (Google [X])
                </a>
                .
              </p>

              <p>
                I earned my Computer Science Ph.D. at{' '}
                <a
                  href="https://www.ucsc.edu/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  UC Santa Cruz
                </a>
                , advised by{' '}
                <a
                  href="https://people.eecs.berkeley.edu/~narges/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Dr. Narges Norouzi
                </a>{' '}
                at UC Berkeley. My doctoral research developed single-view
                metric 3D reconstruction (<a href="#dermdepth">DermDepth</a>),
                self-supervised temporal stage discovery (
                <a href="#healnet">HealNet</a>), controllable diffusion priors
                for underrepresented populations (<a href="#cgddi">cgDDI</a>,{' '}
                <a href="#fedd">FEDD</a>), and closed-loop bioelectronic imaging
                pipelines.
              </p>

              <p>
                A practical focus on building reliable systems that directly
                contribute to real-life positive impact shapes how I lead teams,
                advise{' '}
                <a
                  href="https://www.visia.ai/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visia AI
                </a>
                , and open-source models and datasets.
              </p>
            </div>

            <aside className="about-resume" aria-label="Work and school">
              <ResumeWidget />
            </aside>

            <aside className="about-glance" aria-label="At a glance">
              <dl className="facts">
                <div>
                  <dt>Focus</dt>
                  <dd>
                    World models, JEPA, 3D vision, diffusion, medical AI,
                    physical AI
                  </dd>
                </div>
                <div>
                  <dt>Ph.D.</dt>
                  <dd>UC Santa Cruz · Advisor Dr. Narges Norouzi (Berkeley)</dd>
                </div>
                <div>
                  <dt>Advisory</dt>
                  <dd>
                    <a
                      href="https://www.visia.ai/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visia AI
                    </a>{' '}
                    (2021&ndash;present)
                  </dd>
                </div>
                <div>
                  <dt>Contact</dt>
                  <dd>
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </section>

      {/* ===================== Publications — Open Editorial Ledger ===================== */}
      <PublicationsSection articles={articles} />

      {/* ===================== Full-Bleed Midnight Band: Experience, Education & Honors ===================== */}
      <section className="band-midnight" id="experience">
        <div className="site-container">
          <header className="section-head">
            <h2 className="section-title">Experience &amp; background</h2>
          </header>

          <div className="exp-split">
            <div>
              <h3 className="exp-col-heading">
                Research &amp; industry leadership
              </h3>
              <ol className="exp-list">
                {EXPERIENCE_WORK.map((item) => (
                  <li key={`${item.org}-${item.date}`} className="exp-row">
                    <div className="exp-logo">
                      <Image
                        src={item.logo}
                        alt={`${item.org} logo`}
                        className="h-6 w-6 object-contain"
                        unoptimized
                      />
                    </div>
                    <div>
                      <div className="exp-row-head">
                        <h4 className="exp-role">{item.role}</h4>
                        <span className="exp-date">{item.date}</span>
                      </div>
                      <p className="exp-org">
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {item.org}
                        </a>
                      </p>
                      <p className="exp-desc">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="exp-col-heading">Education</h3>
              <ol className="exp-list">
                {EXPERIENCE_EDU.map((item) => (
                  <li key={item.role} className="exp-row">
                    <div className="exp-logo">
                      <Image
                        src={item.logo}
                        alt={`${item.org} logo`}
                        className="h-6 w-6 object-contain"
                        unoptimized
                      />
                    </div>
                    <div>
                      <div className="exp-row-head">
                        <h4 className="exp-role">{item.role}</h4>
                        <span className="exp-date">{item.date}</span>
                      </div>
                      <p className="exp-org">{item.org}</p>
                      <p className="exp-desc">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="honors-subblock" id="honors">
                <h3 className="exp-col-heading">
                  Honors, patents &amp; advisory
                </h3>
                <ul className="honors-list">
                  <li>
                    <span className="honors-label">Patents</span>
                    <span>
                      <strong>Google Patent Award</strong>: Granted perception
                      and autonomous systems patents at X (Google [X])
                    </span>
                  </li>
                  <li>
                    <span className="honors-label">Fellowships</span>
                    <span>
                      <strong>Google&ndash;CAHSI Doctoral Fellowship</strong>{' '}
                      and <strong>NIH BD2K Fellowship</strong>
                    </span>
                  </li>
                  <li>
                    <span className="honors-label">Awards</span>
                    <span>
                      <strong>MICCAI STAR Award</strong> and{' '}
                      <strong>SIDIM Outstanding Research Award</strong>
                    </span>
                  </li>
                  <li>
                    <span className="honors-label">Advisory</span>
                    <span>
                      Technical Advisor at{' '}
                      <a
                        href="https://www.visia.ai/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Visia AI
                      </a>{' '}
                      (2021&ndash;present)
                    </span>
                  </li>
                  <li>
                    <span className="honors-label">Mentorship</span>
                    <span>
                      Machine Learning Tutor at UC Santa Cruz (2020&ndash;2022)
                    </span>
                  </li>
                  <li>
                    <span className="honors-label">Languages</span>
                    <span>English (native) and Spanish (native)</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== Systems & Ventures — Hairline Two-Column Directory ===================== */}
      <section className="site-section" id="projects">
        <div className="site-container">
          <header className="section-head">
            <h2 className="section-title">Systems &amp; ventures</h2>
          </header>

          <div className="systems-grid">
            {PROJECTS.map((project) => (
              <article key={project.name} className="system-row">
                <div className="flex flex-none items-center gap-1.5 pt-0.5">
                  <div className="resume-logo-badge">
                    <Image
                      src={project.logo}
                      alt=""
                      className="h-7 w-7 object-contain"
                      unoptimized
                    />
                  </div>
                  {project.secondLogo && (
                    <div className="resume-logo-badge">
                      <Image
                        src={project.secondLogo}
                        alt=""
                        className="h-7 w-7 object-contain"
                        unoptimized
                      />
                    </div>
                  )}
                </div>

                <div className="system-body">
                  <div className="system-head">
                    <h3 className="system-name">
                      <a
                        href={project.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {project.name}
                      </a>
                    </h3>
                    <span className="system-meta">{project.meta}</span>
                  </div>
                  <p className="system-desc">{project.desc}</p>
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="system-link"
                  >
                    <span>{project.linkLabel}</span>
                    <ExternalArrowIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== News & Open Releases ===================== */}
      <section className="site-section" id="news">
        <div className="site-container">
          <header className="section-head">
            <h2 className="section-title">News &amp; open releases</h2>
          </header>

          <div className="updates-split">
            <div>
              <ol className="news-list">
                {visibleNews.map((item, idx) => (
                  <li key={`${item.dateTime}-${idx}`} className="news-item">
                    <time className="news-date" dateTime={item.dateTime}>
                      {item.date}
                    </time>
                    <p>{item.content}</p>
                  </li>
                ))}
              </ol>

              {NEWS_ITEMS.length > 6 && (
                <button
                  type="button"
                  className="text-toggle"
                  aria-expanded={newsExpanded}
                  onClick={() => setNewsExpanded((v) => !v)}
                >
                  <span>
                    {newsExpanded
                      ? 'Show fewer updates'
                      : `Show all updates (${NEWS_ITEMS.length})`}
                  </span>
                  <ChevronDownSmallIcon
                    className={clsx(
                      'h-4 w-4 transition-transform duration-200',
                      newsExpanded && 'rotate-180'
                    )}
                  />
                </button>
              )}
            </div>

            <aside aria-label="Open models and datasets">
              <h3 className="releases-col-heading">
                Open models &amp; datasets
              </h3>
              <ul className="releases-list">
                <li>
                  <a
                    href="https://huggingface.co/datasets/hcarrion/D-Synth"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    D-Synth &amp; DermDepth
                  </a>
                  Synthetic 3D dermatology dataset, weights, and live browser
                  Space.
                </li>
                <li>
                  <a
                    href="https://huggingface.co/datasets/hcarrion/ControllableGenDDI"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ControllableGenDDI
                  </a>
                  266,136 skin-tone-balanced synthetic dermatology images.
                </li>
                <li>
                  <a
                    href="https://huggingface.co/datasets/Tera-AI/STRIDE"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    TARDIS &amp; STRIDE
                  </a>
                  1B-parameter spatio-temporal world model and street-view
                  graph.
                </li>
                <li>
                  <a
                    href="https://github.com/hectorcarrion/fedd"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    FEDD DDI Masks
                  </a>
                  Annotated lesion segmentation masks and diffusion probes.
                </li>
              </ul>

              <p
                className="mt-6 text-[var(--muted)]"
                style={{ fontSize: 'var(--text-sm)', lineHeight: 1.6 }}
              >
                <strong className="font-semibold text-[var(--text)]">
                  Core stack:
                </strong>{' '}
                PyTorch, JAX, EasyLM, Python, C++, Swift, JEPA, Diffusion.
              </p>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}

export async function getStaticProps() {
  if (process.env.NODE_ENV === 'production') {
    await generateRssFeed()
  }

  return {
    props: {
      articles: (await getAllArticles()).map(({ component, ...meta }) => meta),
    },
  }
}
