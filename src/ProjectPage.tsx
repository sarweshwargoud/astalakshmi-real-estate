import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Download,
  Expand,
  FileText,
  MapPin,
  Plus,
  Trees,
  Route,
  LandPlot,
  UtilityPole,
  Building2,
  Waypoints,
} from "lucide-react";
import { useSite, Reveal, WhatsApp } from "./shared";
import { PropertyContact } from "./OfficeDetails";
import { type Row } from "./domain";
import { Portfolio, Figures, Viewer } from "./Portfolio";
import {
  art,
  projects,
  projectPath,
  brochure,
  villageMap,
  fmt,
  type Copy,
  type Project,
} from "./projects";
export function BookVisit() {
  const { t, ask } = useSite();
  return (
    <button className="btn bookVisit" onClick={() => ask("Schedule Visit")}>
      <CalendarDays />
      {t("Book Site Visit", "సందర్శన కోరండి")}
    </button>
  );
}
export function VisitActions() {
  const { t, contact } = useSite();
  return (
    <>
      <button className="btn" onClick={() => contact(false)}>
        {t("Call", "ఫోన్")}
      </button>
      <button className="btn line" onClick={() => contact(true)}>
        <WhatsApp />
        WhatsApp
      </button>
      <BookVisit />
    </>
  );
}
function Faq({ project: p }: { project: Project }) {
  const { t } = useSite(),
    [open, set] = useState(-1);
  const questions: [Copy, Copy][] = [
    ...p.questions,
    [
      [
        "What does the plan say about approvals?",
        "అనుమతులకు సంబంధించిన వివరాలు ఏమిటి?",
      ],
      p.status,
    ],
    [
      ["What was sold here?", "ఇక్కడ ఏవి అమ్మారు?"],
      [
        "We helped owners complete sales of individual plots here. The full layout is shown for context. See our listings for plots currently offered by owners.",
        "ఇక్కడ కొన్ని స్థలాల అమ్మకాల్లో యజమానులకు సహాయం చేశాం. పటం పూర్తి లేఅవుట్ చూపిస్తుంది. ప్రస్తుతం అందుబాటులో ఉన్న స్థలాలకు జాబితా చూడండి.",
      ],
    ],
  ];
  return (
    <section className="wrap block projectFAQ">
      <div className="sectionIntro">
        <div className="eyebrow">{p.name}</div>
        <h2>{t("Frequently asked questions", "తరచూ అడిగే ప్రశ్నలు")}</h2>
      </div>
      {questions.map(([q, a], i) => (
        <div className="question" key={q[0]}>
          <button
            aria-expanded={open === i}
            onClick={() => set(open === i ? -1 : i)}
          >
            {t(...q)}
            <Plus />
          </button>
          <AnimatePresence>
            {open === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                <p>{t(...a)}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </section>
  );
}
function PlotSales({
  project: p,
  viewPlan,
}: {
  project: Project;
  viewPlan: () => void;
}) {
  const { t, data, te, ask } = useSite();
  const sales: Row[] = data.completed_deals.filter(
    (d: Row) =>
      d.layoutName === p.name && d.published && !d.is_demo && d.plotNumber,
  );
  const example = p.example;
  return (
    <section className="wrap plotSales" id="plot-sales">
      <div>
        <div className="eyebrow">{t("Completed Deals")}</div>
        <h2>
          {t("Plot sales at", "ప్లాట్ల అమ్మకాలు ·")} {p.name}
        </h2>
        <p>
          {t("This third-party layout was developed by", "ఈ లేఅవుట్ డెవలపర్")}{" "}
          <strong>{p.developer}</strong>.{" "}
          {t(
            "Tulla Dananjay Goud connected individual plot owners with buyers and helped them complete their sales.",
            "తుళ్ల ధనంజయ్ గౌడ్ కొందరు ప్లాట్ల యజమానులను కొనుగోలుదారులతో కలిపి అమ్మకాలు పూర్తి చేసేందుకు సహాయపడ్డారు.",
          )}
        </p>
        {sales.length ? (
          <ul className="soldPlots">
            {sales.map((deal) => (
              <li key={deal.id}>
                <strong>
                  {t("Sold")} · {t("Plot", "ప్లాట్")} {deal.plotNumber}
                </strong>
                <span>
                  {[
                    deal.area,
                    deal.month &&
                      new Date(deal.month + "-01T00:00:00").toLocaleDateString(
                        te ? "te-IN" : "en-IN",
                        { month: "long", year: "numeric" },
                      ),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                {deal.summary && <p>{deal.summary}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <div className="examplePlot" data-nosnippet="">
            <button
              className="plotCrop"
              aria-label={t("View example on full layout", "పూర్తి లేఅవుట్ చూడండి")}
              onClick={viewPlan}
            >
              <img
                src={art(p.plan.file)}
                style={{
                  transform:
                    "translate(-" + example.x + "%,-" + example.y + "%)",
                }}
                alt=""
              />
            </button>
            <div>
              <span>{t("Sample plot", "నమూనా ప్లాట్")}</span>
              <strong>
                {t("Plot", "ప్లాట్")} {example.number} · {example.area}{" "}
                {t("sq. yd.")}
              </strong>
              <small>{example.dimensions}</small>
              <p>
                {t(
                  "This example comes from the plan. The actual sold plot numbers are unconfirmed.",
                  "ఇది పటం నుంచి తీసుకున్న నమూనా. అమ్మిన ప్లాట్ల నంబర్లు ఇంకా నిర్ధారించలేదు.",
                )}
              </p>
            </div>
          </div>
        )}
      </div>
      <div className="plotInterest">
        <h3>{t("Interested in another plot?", "వేరే ప్లాట్ కావాలా?")}</h3>
        <p>
          {t(
            "Open the full layout and share a plot number. We’ll check the owner’s interest in selling and confirm the current asking price.",
            "పూర్తి లేఅవుట్ చూసి మీకు నచ్చిన ప్లాట్ నంబరు చెప్పండి. యజమానితో మాట్లాడి అమ్మడానికి ఆసక్తి ఉందో, ప్రస్తుత ధర ఎంతో తెలుసుకుంటాం.",
          )}
        </p>
        <div className="buttons">
          <button className="textlink" onClick={viewPlan}>
            <Expand size={18} />
            {t("View full layout", "పూర్తి లేఅవుట్ చూడండి")}
          </button>
          <button
            className="btn"
            onClick={() => ask("Check plot availability")}
          >
            {t("Check plot availability")}
          </button>
        </div>
        <PropertyContact />
      </div>
    </section>
  );
}
function Detail({ project: p }: { project: Project }) {
  const { t, ask } = useSite(),
    [photo, view] = useState(-1),
    [filter, select] = useState(0);
  const images = [p.plan, ...p.gallery],
    other = projects.find((x) => x !== p)!;
  const icons = [Route, Trees, Waypoints, Building2, LandPlot, UtilityPole];
  return (
    <main className="projectDetail">
      <section className="projectBanner">
        <img src={art(p.cover)} alt="" />
        <motion.div
          className="wrap"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <Link to="/completed-deals">{t("Completed Deals")}</Link>{" "}
          &nbsp;/&nbsp; {p.developer}
          <h1>{p.name}</h1>
          <strong>
            {t(
              "Completed sales of individual plots",
              "విక్రయించిన స్థలాలు · అమ్మకాలు పూర్తయ్యాయి",
            )}
          </strong>
          <p>
            {t(
              "Kongara Kalan, Ibrahimpatnam, Ranga Reddy district",
              "కొంగర కలాన్, ఇబ్రహీంపట్నం, రంగారెడ్డి జిల్లా",
            )}
          </p>
          <div className="buttons">
            <button className="btn" onClick={() => view(0)}>
              <Expand />
              {t("View full layout", "పూర్తి లేఅవుట్ చూడండి")}
            </button>
            <a className="btn ghost" href={brochure(p)} download>
              <Download />
              {t("Download brochure", "బ్రోచర్ పొందండి")}
            </a>
          </div>
        </motion.div>
        <a href="#plot-sales" aria-label="Completed plot sales">
          <ChevronDown />
        </a>
      </section>
      <PlotSales project={p} viewPlan={() => view(0)} />
      <div className="planCaption">
        {t(
          "Full layout figures from the developer’s plan",
          "డెవలపర్ పటం ప్రకారం మొత్తం లేఅవుట్ వివరాలు",
        )}
      </div>
      <Figures project={p} />
      <section className="wrap block split aboutProject" id="project-about">
        <Reveal>
          <div className="eyebrow">{t("Layout details", "లేఅవుట్ వివరాలు")}</div>
          <h2>{p.name}</h2>
          <p>{t(...p.overview)}</p>
          <p className="small">
            {t("Survey numbers", "సర్వే నంబర్లు")} · {p.surveys}
          </p>
          <div className="planStatus">
            <FileText />
            <p>{t(...p.status)}</p>
          </div>
          <button className="textlink" onClick={() => view(0)}>
            {t("View full layout", "పూర్తి లేఅవుట్ చూడండి")} <Expand />
          </button>
        </Reveal>
        <Reveal>
          <button
            className="planPreview"
            aria-label="Open layout"
            onClick={() => view(0)}
          >
            <img src={art(p.preview)} alt={t(...p.plan.caption)} />
            <span className="icon">
              <Expand />
            </span>
          </button>
        </Reveal>
      </section>
      <section className="wash">
        <div className="wrap block">
          <Reveal className="sectionIntro">
            <div className="eyebrow">
              {t("From the developer’s plan", "లేఅవుట్ పటం ప్రకారం")}
            </div>
            <h2>{t("Layout highlights", "లేఅవుట్ ప్రత్యేకతలు")}</h2>
            <p>
              {t(
                "Check construction and access on site. These features are shown in the project documents.",
                "ఈ వివరాలు ప్రాజెక్ట్ పత్రాల నుంచి తీసుకున్నవి. నిర్మాణం, రహదారి పరిస్థితులను స్థలంలో పరిశీలించండి.",
              )}
            </p>
          </Reveal>
          <div className="projectFeatures">
            {p.features.map((item, i) => {
              const Icon = icons[i];
              return (
                <motion.div
                  key={item[0]}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.065 }}
                >
                  <Icon />
                  {t(...item)}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
      <section className="wrap block">
        <div className="sectionIntro">
          <div className="eyebrow">{t("Project gallery", "చిత్రాలు")}</div>
          <h2>
            {t("A closer look at", "పటంలో వివరాలు ·")} {p.name}
          </h2>
        </div>
        <div className="tabs galleryTabs">
          {[
            t("All", "అన్నీ"),
            t("Full layout", "పూర్తి పటం"),
            t("Details", "వివరాలు"),
          ].map((title, i) => (
            <button
              className={filter === i ? "active" : ""}
              aria-pressed={i === filter}
              onClick={() => select(i)}
              key={title}
            >
              {title}
            </button>
          ))}
        </div>
        <div className="projectGallery">
          {images.map(
            (x, i) =>
              (filter === 0 || (filter === 1 ? i === 0 : i > 0)) && (
                <motion.button
                  layout
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  key={x.file}
                  onClick={() => view(i)}
                >
                  <img loading="lazy" src={art(x.file)} alt="" />
                  <span>
                    {t(...x.caption)}
                    <Expand size={18} />
                  </span>
                </motion.button>
              ),
          )}
        </div>
        {photo >= 0 && (
          <Viewer
            slides={images}
            initial={photo}
            close={() => view(-1)}
            enquire={() => {
              view(-1);
              ask("Check plot availability");
            }}
          />
        )}
      </section>
      <section className="wash">
        <div className="wrap block split projectPlace">
          <div>
            <div className="eyebrow">{t("Location")}</div>
            <h2>{t("Kongara Kalan", "కొంగర కలాన్")}</h2>
            <p>{t(...p.location)}</p>
            <a
              href={villageMap}
              className="btn"
              target="_blank"
              rel="noreferrer"
            >
              <MapPin />
              {t("Open village map", "గ్రామ పటం చూడండి")}
            </a>
          </div>
          {p.slug === "sv-botanica" ? (
            <button onClick={() => view(images.length - 1)}>
              <img
                src={art("location")}
                alt={t("Open location map", "ప్రదేశ పటం తెరవండి")}
              />
            </button>
          ) : (
            <div>
              <h3>{t("Adibatla · Ibrahimpatnam", "ఆదిబట్ల · ఇబ్రహీంపట్నం")}</h3>
              <p>
                {t("Survey numbers", "సర్వే నంబర్లు")} · {p.surveys}
              </p>
              <a
                href={brochure(p)}
                target="_blank"
                rel="noreferrer"
                className="textlink"
              >
                {t("Open source plan", "అసలు పటం చూడండి")} <ArrowUpRight />
              </a>
            </div>
          )}
        </div>
      </section>
      <Faq project={p} />
      <section className="tinted">
        <div className="wrap block row flex-wrap">
          <div>
            <div className="eyebrow">{p.name}</div>
            <h2>
              {t("Looking beyond this layout?", "ఇతర ప్రాంతాల్లో వెతుకుతున్నారా?")}
            </h2>
            <p>
              {t(
                "We handle purchases, sales, resales and rentals of land, plots, flats and homes across South Hyderabad.",
                "దక్షిణ హైదరాబాద్ అంతటా భూములు, ప్లాట్లు, ఫ్లాట్లు, ఇళ్ల కొనుగోలు, అమ్మకం, పునర్విక్రయం, అద్దె సేవలు అందిస్తాం.",
              )}
            </p>
          </div>
          <div className="buttons mt-4">
            <Link className="btn" to="/properties">
              {t("All Properties")}
            </Link>
            <Link className="btn line" to="/sell">
              {t("List Your Property")}
            </Link>
          </div>
        </div>
      </section>
      <div className="wrap row nextProject">
        <Link to="/completed-deals">{t("Completed Deals")}</Link>
        <Link className="textlink" to={projectPath(other)}>
          {other.name} <ArrowRight />
        </Link>
      </div>
    </main>
  );
}
export default function ProjectPage() {
  const { t } = useSite();
  const { slug } = useParams(),
    p = projects.find((x) => x.slug === slug);
  if (!p)
    return (
      <main className="projectIndex">
        <Portfolio page />
        <section id="compare" className="wrap comparePlans">
          <h2>{t("Compare the layouts", "లేఅవుట్లను పోల్చండి")}</h2>
          <table>
            <thead>
              <tr>
                <th>{t("Project", "ప్రాజెక్ట్")}</th>
                {projects.map((p) => (
                  <th key={p.slug}>
                    <Link to={projectPath(p)}>{p.name} ↗</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                [t("Developer", "డెవలపర్"), ...projects.map((p) => p.developer)],
                [t("Plots on plan", "ప్లాట్లు"), ...projects.map((p) => p.plots)],
                [
                  t("Area in sq. yd.", "చ. గజాలు"),
                  ...projects.map((p) => fmt(p.area)),
                ],
                [
                  t("Survey numbers", "సర్వే నంబర్లు"),
                  ...projects.map((p) => p.surveys),
                ],
                [t("Layout", "లేఅవుట్"), ...projects.map((p) => t(...p.summary))],
                [
                  t("Approval notes", "అనుమతులు"),
                  ...projects.map((p) => t(...p.status)),
                ],
              ].map(([label, ...values]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {values.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <th>{t("Source", "మూలం")}</th>
                {projects.map((p) => (
                  <td key={p.slug}>
                    <a
                      className="textlink"
                      href={brochure(p)}
                      download
                      aria-label={p.name + " PDF"}
                    >
                      <Download /> PDF
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>
        <div className="wrap row nextProject">
          <Link to="/about">{"Ashtalakshmi Infra Developers"}</Link>
          <Link to="/lands" className="btn">
            {t("Lands & Plots")}
          </Link>
        </div>
      </main>
    );
  return <Detail key={p.slug} project={p} />;
}
