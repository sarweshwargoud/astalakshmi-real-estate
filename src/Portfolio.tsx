import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, animate, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Download,
  Expand,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from "lucide-react";
import {
  art,
  brochure,
  fmt,
  projects,
  projectPath,
  type Project,
  type Plate,
} from "./projects";
import { Modal, Reveal, useSite } from "./shared";

export function Viewer({
  slides,
  initial = 0,
  close,
}: {
  slides: Plate[];
  initial?: number;
  close: () => void;
}) {
  const { t } = useSite(),
    [i, set] = useState(initial),
    [scale, zoom] = useState(1);
  const viewport = useRef<HTMLDivElement>(null),
    drag = useRef<number[]>([]);
  const jump = (n: number) => {
    set((n + slides.length) % slides.length);
    zoom(1);
  };
  const current = slides[i];
  useEffect(() => {
    const el = viewport.current;
    if (el) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
    }
  }, [scale, i]);
  useEffect(() => {
    const move = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") jump(i + 1);
      if (event.key === "ArrowLeft") jump(i - 1);
    };
    window.addEventListener("keydown", move);
    return () => window.removeEventListener("keydown", move);
  }, [i]);
  return (
    <Modal title={t(...current.caption)} wide close={close}>
      <div
        className="planViewer"
        ref={viewport}
        tabIndex={0}
        onPointerDown={(e) => {
          if (e.pointerType === "touch") return;
          const el = e.currentTarget;
          el.setPointerCapture(e.pointerId);
          drag.current = [el.scrollLeft + e.clientX, el.scrollTop + e.clientY];
        }}
        onPointerMove={(e) => {
          if (!drag.current.length) return;
          e.currentTarget.scrollLeft = drag.current[0] - e.clientX;
          e.currentTarget.scrollTop = drag.current[1] - e.clientY;
        }}
        onLostPointerCapture={() => (drag.current = [])}
      >
        <img
          src={art(current.file)}
          alt={t(...current.caption)}
          draggable={false}
          style={{ height: scale * 100 + "%", width: scale * 100 + "%" }}
        />
      </div>
      <div className="viewControls">
        <button
          className="icon"
          aria-label="Previous image"
          onClick={() => jump(i - 1)}
        >
          <ArrowLeft />
        </button>
        <span>
          {i + 1} / {slides.length}
        </span>
        <button
          className="icon"
          aria-label="Next image"
          onClick={() => jump(i + 1)}
        >
          <ArrowRight />
        </button>
        <button
          className="icon"
          aria-label="Zoom out"
          disabled={scale === 1}
          onClick={() => zoom(Math.max(1, scale - 1))}
        >
          <Minus />
        </button>
        <button
          className="icon"
          aria-label="Reset zoom"
          onClick={() => zoom(1)}
        >
          <RotateCcw />
        </button>
        <button
          className="icon"
          aria-label="Zoom in"
          disabled={scale >= 8}
          onClick={() => zoom(scale + 1)}
        >
          <Plus />
        </button>
      </div>
    </Modal>
  );
}

function Counter({ number }: { number: number }) {
  const reduced = useReducedMotion(),
    ref = useRef<HTMLSpanElement>(null),
    inView = useInView(ref, { once: true, amount: 0.8 });
  useEffect(() => {
    if (!inView || reduced) return;
    const control = animate(0, number, {
      delay: 0.2,
      duration: 4,
      ease: [0.32, 0.25, 0.55, 0.95],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = fmt(Math.floor(v));
      },
      onComplete: () => {
        if (ref.current) ref.current.textContent = fmt(number);
      },
    });
    return () => control.stop();
  }, [inView, reduced, number]);
  return <span ref={ref}>{reduced ? fmt(number) : "0"}</span>;
}
export function Figures({ project }: { project?: Project }) {
  const { t } = useSite();
  const list = project ? [project] : projects;
  const figures: [number, string][] = [
    ...(project
      ? []
      : [
          [projects.length, t("Plotted projects", "లేఅవుట్లు")] as [
            number,
            string,
          ],
        ]),
    [list.reduce((n, p) => n + p.plots, 0), t("Plots on plan", "పటంలో ప్లాట్లు")],
    [
      list.reduce((n, p) => n + p.area, 0),
      t("Layout area · sq. yd.", "మొత్తం విస్తీర్ణం · చ. గజాలు"),
    ],
    ...(project
      ? [
          [
            project.surveys.split(",").length,
            t("Survey numbers", "సర్వే నంబర్లు"),
          ] as [number, string],
        ]
      : []),
  ];
  return (
    <section className="projectFigures">
      <div className="wrap">
        {figures.map(([n, label], index) => (
          <div key={index}>
            <Counter number={n} />
            <b>{label}</b>
          </div>
        ))}
      </div>
    </section>
  );
}
const slides = [
  { project: projects[0], file: "entrance" },
  { project: projects[0], file: "botanica-streets" },
  { project: projects[1], file: "hyde-streets" },
];
const duration = 5600;
export function ProjectHero() {
  const { t, cfg } = useSite(),
    reduced = useReducedMotion();
  const [i, set] = useState(0),
    [playing, play] = useState(true),
    [viewer, view] = useState(false),
    [hidden, hide] = useState(document.hidden);
  const ref = useRef<HTMLElement>(null),
    seen = useInView(ref, { amount: 0.2 }),
    touch = useRef(0);
  const active = playing && !reduced && !viewer && !hidden && seen;
  const { project: p } = slides[i];
  const change = (delta: number) =>
    set((x) => (x + delta + slides.length) % slides.length);
  useEffect(() => {
    const visibility = () => hide(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);
  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => change(1), duration);
    return () => clearTimeout(timer);
  }, [active, i]);
  return (
    <>
      <section
        className={"hero projectHero" + (i ? " isPlan" : "")}
        ref={ref}
        data-slide={i + 1}
        aria-roledescription="carousel"
        aria-label={t("Project layouts", "లేఅవుట్లు")}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = touch.current - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 65) change(Math.sign(dx));
        }}
      >
        <div className="projectScene" aria-hidden="true">
          {slides.map(({ file }, n) => (
            <img
              key={file}
              className={n === i ? "show" : ""}
              src={art(file)}
              alt=""
              fetchPriority={n === 0 ? "high" : "low"}
            />
          ))}
        </div>
        <button
          tabIndex={-1}
          aria-hidden="true"
          className="printStage"
          onClick={() => view(true)}
        >
          {projects.map((item, n) => (
            <img
              className={i === n + 1 ? "front" : ""}
              key={item.slug}
              src={art(item.plan.file)}
              alt=""
              fetchPriority="low"
            />
          ))}
        </button>
        <div className="wrap heroBody">
          <div className="eyebrow">
            {t("Kongara Kalan · Telangana", "కొంగర కలాన్ · తెలంగాణ")}
          </div>
          <h1>
            {[
              t(
                cfg.headline || "Premium plots in",
                cfg.headlineTe || "దక్షిణ హైదరాబాద్‌లో",
              ),
              t(
                cfg.subheading || "South Hyderabad.",
                cfg.subheadingTe || "నివాస స్థలాలు.",
              ),
            ].map((line, n) => (
              <span key={n}>
                {line.split(" ").map((word, j) => (
                  <motion.span
                    key={j}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.58, delay: 0.22 * n + j * 0.075 }}
                  >
                    {word}
                    {j !== line.split(" ").length - 1 ? " " : ""}
                  </motion.span>
                ))}
              </span>
            ))}
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.36 }}
          >
            <p>
              <span className="wideIntro">
                {t(
                  cfg.intro ||
                    "Explore SV Botanica and Hyde Park in Kongara Kalan. Compare layouts, check plot sizes and plan a visit with our local consultant.",
                  cfg.introTe ||
                    "కొంగర కలాన్‌లో ఎస్‌వీ బొటానికా, హైడ్ పార్క్ లేఅవుట్లు, ప్లాట్ల కొలతలు పోల్చండి. మా సలహాదారుతో స్థల సందర్శన ఏర్పాటు చేసుకోండి.",
                )}
              </span>
              <span className="compactIntro">
                {t(
                  cfg.intro || "Compare plots and layouts at SV Botanica and Hyde Park.",
                  cfg.introTe || "ఎస్‌వీ బొటానికా, హైడ్ పార్క్ లేఅవుట్లు, ప్లాట్ల కొలతలు పోల్చండి.",
                )}
              </span>
            </p>
            <div className="buttons">
              <a className="btn" href="#projects">
                {t("View Projects", "ప్రాజెక్టులు చూడండి")} <ArrowRight />
              </a>
              <a
                className="btn ghost"
                href={brochure(p)}
                title={t("Download", "డౌన్‌లోడ్") + " · " + p.name}
                download
              >
                <Download />
                {t("Get Brochure", "బ్రోచర్ పొందండి")}
              </a>
            </div>
          </motion.div>
        </div>
        <div className="wrap projectDeck">
          <div className="projectPager">
            <button
              className="icon"
              aria-label="Previous slide"
              onClick={() => change(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              className="icon"
              aria-label="Next slide"
              onClick={() => change(1)}
            >
              <ArrowRight />
            </button>
            <span>0{i + 1}</span>
            <div className="progressRail">
              {slides.map(({ file }, n) => (
                <button
                  key={file}
                  aria-label={"Slide " + (n + 1)}
                  aria-current={i === n}
                  onClick={() => set(n)}
                >
                  <i
                    className={
                      n === i
                        ? active
                          ? "filling"
                          : "current"
                        : n < i
                          ? "current"
                          : ""
                    }
                    style={{ animationDuration: duration + "ms" }}
                  />
                </button>
              ))}
            </div>
            <span>03</span>
            {!reduced && (
              <button
                className="icon pause"
                aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                onClick={() => play(!playing)}
              >
                {playing ? <Pause /> : <Play />}
              </button>
            )}
          </div>
          <button className="layoutPeek" onClick={() => view(true)}>
            <picture
              key={i}
              style={{ "--preview": `url("${art(p.preview)}")` } as React.CSSProperties}
            >
              <source
                media="(max-width: 740px)"
                srcSet={art(i ? p.plan.file : slides[0].file)}
              />
              <img src={art(p.preview)} alt="" />
            </picture>
            <span>
              <strong>{p.name}</strong>
              <small>{t("View full layout", "లేఅవుట్ చూడండి")}</small>
            </span>
            <Expand />
          </button>
        </div>
      </section>
      {viewer && (
        <Viewer
          slides={projects.map((x) => x.plan)}
          initial={projects.indexOf(p)}
          close={() => view(false)}
        />
      )}
      <Figures />
    </>
  );
}
export function Portfolio({ page = false }: { page?: boolean }) {
  const { t } = useSite(),
    Title = page ? "h1" : "h2";
  return (
    <section id="projects" className="wrap portfolio">
      <Reveal className="sectionIntro">
        <div className="eyebrow">
          {t("Explore our portfolio", "ప్రాజెక్టుల వివరాలు")}
        </div>
        <Title>{t("Our premium projects", "మా ప్రాజెక్టులు")}</Title>
        <p>
          {t(
            "Compare the two layouts in Kongara Kalan, Ibrahimpatnam. Plot counts are from the plans. Please confirm availability before visiting.",
            "కొంగర కలాన్‌లోని రెండు లేఅవుట్లను పోల్చండి. ప్లాట్ల సంఖ్య పటం ప్రకారం ఇచ్చాం. సందర్శనకు ముందు లభ్యత నిర్ధారించుకోండి.",
          )}
        </p>
      </Reveal>
      <div className="portfolioPair">
        {projects.map((p, i) => (
          <motion.div
            key={p.slug}
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.65, delay: i * 0.14 }}
          >
            <Link className="development" to={projectPath(p)}>
              <img
                src={art(p.cover)}
                loading="lazy"
                alt={t(...(i ? p.plan.caption : p.gallery[0].caption))}
              />
              <span className="developer">{p.developer}</span>
              <div>
                <span className="inline">
                  <MapPin size={16} />
                  {t("Kongara Kalan", "కొంగర కలాన్")}
                </span>
                <h3>{p.name}</h3>
                <p>
                  {p.plots} {t("plots on plan", "ప్లాట్లు")} &nbsp; · &nbsp;{" "}
                  {fmt(p.area)} {t("sq. yd.")}
                </p>
                <span className="explore">
                  {t("Explore project", "వివరాలు చూడండి")} <ArrowUpRight />
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
      {!page && (
        <Link to="/projects" className="textlink compareLink">
          {t("Compare both layouts", "రెండు లేఅవుట్లను పోల్చండి")} <ArrowRight />
        </Link>
      )}
    </section>
  );
}
export function AboutIntro() {
  const { t } = useSite();
  return (
    <section className="aboutCompany wrap block split">
      <Reveal>
        <div className="eyebrow">{t("Who we are", "మా గురించి")}</div>
        <h2>{t("Astalakshmi Real Estates", "అష్టలక్ష్మి రియల్ ఎస్టేట్స్")}</h2>
        <p>
          {t(
            "We help families and land buyers compare plots, independent houses and resale opportunities across Hyderabad. Our founder, Tulla Dananjaya Goud, works directly with buyers and owners to arrange visits and discuss the next steps.",
            "హైదరాబాద్‌లో ప్లాట్లు, స్వతంత్ర ఇళ్లు, పునర్విక్రయ ఆస్తులను పోల్చడంలో సహాయపడతాం. మా వ్యవస్థాపకుడు తుళ్ల ధనంజయ గౌడ్ కొనుగోలుదారులు, యజమానులతో నేరుగా మాట్లాడి సందర్శనలు ఏర్పాటు చేస్తారు.",
          )}
        </p>
        <p>
          {t(
            "For SV Botanica and Hyde Park, we start with the developer’s plan. Bring a plot number or a preferred size and we’ll help you check the approach road, ask for current documents and arrange a site visit.",
            "ఎస్‌వీ బొటానికా, హైడ్ పార్క్ కోసం ముందుగా లేఅవుట్ పటాన్ని పరిశీలిస్తాం. ప్లాటు నంబరు లేదా కావాల్సిన కొలతలు చెబితే రహదారి, పత్రాల పరిశీలన, స్థల సందర్శనలో సహకరిస్తాం.",
          )}
        </p>
        <Link className="textlink" to="/contact">
          {t("Talk to our consultant", "మా సలహాదారుతో మాట్లాడండి")} <ArrowRight />
        </Link>
      </Reveal>
      <Reveal className="companyPhoto">
        <img
          src={art("entrance")}
          loading="lazy"
          alt={t(
            "SV Botanica entrance illustration",
            "ఎస్‌వీ బొటానికా ప్రవేశద్వారం నమూనా",
          )}
        />
      </Reveal>
    </section>
  );
}
