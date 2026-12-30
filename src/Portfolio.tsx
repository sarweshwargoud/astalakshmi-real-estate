import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, animate, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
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
  fmt,
  projects,
  projectPath,
  type Project,
  type Plate,
} from "./projects";
import { availablePlots } from "./domain";
import { BrandHeading, Modal, Reveal, useSite } from "./shared";

export function Viewer({
  slides,
  initial = 0,
  enquire,
  close,
}: {
  slides: Plate[];
  initial?: number;
  enquire?: () => void;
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
      {enquire && i === 0 && (
        <div className="planEnquiry">
          <span>
            {t(
              "Choose a plot number and ask us to check with its owner.",
              "ప్లాట్ నంబరు ఎంచుకోండి. యజమానితో లభ్యత తెలుసుకుంటాం.",
            )}
          </span>
          <button className="btn" onClick={enquire}>
            {t("Check plot availability")} <ArrowRight />
          </button>
        </div>
      )}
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
  const { t, properties } = useSite();
  const plots = availablePlots(properties);
  const live = plots.filter((p) => !p.is_demo);
  const figures: [number, string][] = project
    ? [
        [project.plots, t("Plots on plan", "పటంలో ప్లాట్లు")],
        [project.area, t("Layout area · sq. yd.", "మొత్తం విస్తీర్ణం · చ. గజాలు")],
        [project.surveys.split(",").length, t("Survey numbers", "సర్వే నంబర్లు")],
      ]
    : [
        [
          live.length || plots.length,
          !live.length && plots.length
            ? t("Sample plots", "నమూనా స్థలాలు")
            : t("Listed plots", "జాబితాలో స్థలాలు"),
        ],
        [4, t("Property services", "ఆస్తి సేవలు")],
        [projects.length, t("Layouts with past sales", "అమ్మకాలు జరిగిన లేఅవుట్లు")],
      ];
  return (
    <section
      className={project ? "projectFigures" : "projectFigures homeFigures"}
    >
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
  { file: "/8.webp", title: ["Plots for sale", "అమ్మకానికి స్థలాలు"], to: "/lands" },
  {
    file: "/6.webp",
    title: ["Resale plots", "పునర్విక్రయం"],
    to: "/resale?type=All+plots",
  },
  { file: "/7.webp", title: ["List property", "ఆస్తి నమోదు"], to: "/sell" },
] as const;
const duration = 5600;
function ServiceRibbon() {
  const { t } = useSite();
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const items = [
    t("Buy property", "కొనుగోలు"),
    t("Sell property", "అమ్మకం"),
    t("Resale"),
    t("Rent"),
    t("Land & plots", "భూములు, ప్లాట్లు"),
    t("Flats & homes", "ఫ్లాట్లు, ఇళ్లు"),
    t("Loan Assistance"),
    t("Registration support", "రిజిస్ట్రేషన్ సహాయం"),
    t("South Hyderabad"),
    t("Bharat Future City"),
  ];
  return (
    <section
      className="serviceRibbon"
      aria-label={t("Services")}
      data-paused={paused}
    >
      <div className="ribbonWindow" tabIndex={reduced ? 0 : undefined}>
        <div className="ribbonTrack">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1}>
              {items.map((item) => (
                <li key={item}>
                  {item}
                  <span aria-hidden="true">✦</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      {!reduced && (
        <button
          aria-label={
            paused
              ? t("Play service strip", "సేవల పట్టీని కదిలించండి")
              : t("Pause service strip", "సేవల పట్టీని ఆపండి")
          }
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      )}
    </section>
  );
}
export function ProjectHero() {
  const { t, cfg, te, ask } = useSite(),
    reduced = useReducedMotion();
  const projectHeadline = [
    t(cfg.headline || "", cfg.headlineTe),
    t(cfg.subheading || "", cfg.subheadingTe),
  ]
    .filter(Boolean)
    .join(" ");
  const [i, set] = useState(0),
    [playing, play] = useState(true),
    [hidden, hide] = useState(document.hidden);
  const ref = useRef<HTMLElement>(null),
    seen = useInView(ref, { amount: 0.2 }),
    touch = useRef(0);
  const active = playing && !reduced && !hidden && seen;
  const slide = slides[i];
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
        className="hero projectHero"
        ref={ref}
        data-slide={i + 1}
        aria-roledescription="carousel"
        aria-label={t("Property services", "ఆస్తి సేవలు")}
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
              src={file}
              alt=""
              fetchPriority={n === 0 ? "high" : "low"}
            />
          ))}
        </div>
        <div className="wrap heroBody">
          {projectHeadline && <div className="eyebrow">{projectHeadline}</div>}
          <BrandHeading te={te} />
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
          >
            <p>
              {t(
                cfg.intro ||
                  "Buy, sell, resell or rent land, plots, flats and homes across South Hyderabad and the Bharat Future City area.",
                cfg.introTe ||
                  "దక్షిణ హైదరాబాద్, భారత్ ఫ్యూచర్ సిటీ పరిసరాల్లో భూములు, ప్లాట్లు, ఫ్లాట్లు, ఇళ్ల కొనుగోలు, అమ్మకం, పునర్విక్రయం, అద్దె సేవలు.",
              )}
            </p>
            <div className="buttons">
              <a className="btn" href="#find">
                {t("Find property", "ఆస్తి వెతకండి")} <ArrowRight />
              </a>
              <button
                className="btn ghost"
                onClick={() => ask("Property enquiry")}
              >
                {t("Enquire now", "విచారించండి")}
              </button>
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
          <Link className="layoutPeek" to={slide.to}>
            <picture key={slide.file}>
              <img src={slide.file} alt="" />
            </picture>
            <span>
              <strong>{t(slide.title[0], slide.title[1])}</strong>
              <small>
                {i === 2
                  ? t("Find a buyer", "కొనుగోలుదారుని వెతకండి")
                  : t("View listings", "వివరాలు చూడండి")}
              </small>
            </span>
            <ArrowUpRight />
          </Link>
        </div>
      </section>
      <ServiceRibbon />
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
        <div className="eyebrow">{t("Completed Deals")}</div>
        <Title>
          {t("Plots sold in Kongara Kalan", "కొంగర కలాన్‌లో అమ్మిన స్థలాలు")}
        </Title>
        <p>
          {t(
            "SV Infra developed SV Botanica and Prakruti Avenues developed Hyde Park. We helped owners sell selected plots in each layout. We also work with buyers and sellers across South Hyderabad.",
            "ఎస్‌వీ బొటానికా ఎస్‌వీ ఇన్‌ఫ్రా లేఅవుట్. హైడ్ పార్క్ ప్రకృతి అవెన్యూస్ లేఅవుట్. వీటిలో కొన్ని ప్లాట్ల అమ్మకాలకు యజమానులకు సహాయం చేశాం. దక్షిణ హైదరాబాద్ అంతటా కొనుగోలు, అమ్మకం సేవలు అందిస్తాం.",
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
              <span className="developer">
                {t("Sold")} · {t("Individual plots", "ఎంపిక చేసిన ప్లాట్లు")}
              </span>
              <div>
                <span className="inline">
                  <MapPin size={16} />
                  {t("Kongara Kalan", "కొంగర కలాన్")}
                </span>
                <h3>{p.name}</h3>
                <p>
                  {t("Layout by", "లేఅవుట్")} {p.developer}
                </p>
                <span className="explore">
                  {t("View sales & layout", "వివరాలు చూడండి")} <ArrowUpRight />
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
      {page ? (
        <Link to="/projects#compare" className="textlink compareLink">
          {t("Compare archived layouts", "పాత పటాలను పోల్చండి")} <ArrowRight />
        </Link>
      ) : (
        <Link to="/completed-deals" className="textlink compareLink">
          {t("View all completed deals", "పూర్తయిన అమ్మకాలు")} <ArrowRight />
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
        <h2>{t("Ashtalakshmi Infra Developers", "అష్టలక్ష్మి ఇన్‌ఫ్రా డెవలపర్స్")}</h2>
        <p>
          {t(
            "Tulla Dananjay Goud helps people buy, sell, resell and rent land, plots, flats and homes across South Hyderabad and the Bharat Future City area.",
            "తుళ్ల ధనంజయ్ గౌడ్ దక్షిణ హైదరాబాద్, భారత్ ఫ్యూచర్ సిటీ పరిసరాల్లో భూములు, ప్లాట్లు, ఫ్లాట్లు, ఇళ్ల కొనుగోలు, అమ్మకం, పునర్విక్రయం, అద్దెకు సహాయపడతారు.",
          )}
        </p>
        <p>
          {t(
            "We arrange visits, bring both parties together to discuss price and payment terms, and coordinate documents and registration. If either side needs funds, we can discuss a loan-assisted agreement.",
            "సందర్శనలు, ధర, చెల్లింపు నిబంధనలపై చర్చలు, పత్రాలు, రిజిస్ట్రేషన్ సమన్వయం చేస్తాం. ఇరుపక్షాల్లో ఎవరికైనా నిధులు అవసరమైతే రుణ సహాయంపై చర్చిస్తాం.",
          )}
        </p>
        <Link className="textlink" to="/contact">
          {t("Talk to our consultant", "మా సలహాదారుతో మాట్లాడండి")} <ArrowRight />
        </Link>
      </Reveal>
      <Reveal className="companyPhoto">
        <img
          src="/6.webp"
          loading="lazy"
          alt={t("Illustration of residential plots", "నివాస స్థలాల నమూనా")}
        />
      </Reveal>
    </section>
  );
}
