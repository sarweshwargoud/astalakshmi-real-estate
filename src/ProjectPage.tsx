import { lazy, Suspense, useState } from "react";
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
import { useSite, Reveal, Modal, WhatsApp } from "./shared";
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
const Enquiry = lazy(() =>
  import("./Forms").then((m) => ({ default: m.Enquiry })),
);
export function BookVisit({ project }: { project?: Project }) {
  const { t } = useSite(),
    [open, set] = useState(false);
  return (
    <>
      <button className="btn bookVisit" onClick={() => set(true)}>
        <CalendarDays />
        {t("Book Site Visit", "సందర్శన కోరండి")}
      </button>
      {open && (
        <Modal
          title={t("Book your site visit", "స్థల సందర్శన కోరండి")}
          close={() => set(false)}
        >
          <Suspense fallback={<div className="loading" />}>
            <Enquiry
              service="Schedule Visit"
              project={project?.name}
              chooseProject
            />
          </Suspense>
        </Modal>
      )}
    </>
  );
}
export function VisitActions({ project }: { project?: Project }) {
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
      <BookVisit project={project} />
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
      [
        "Which plots are available, and at what price?",
        "ఏ ప్లాట్లు అందుబాటులో ఉన్నాయి? ధర ఎంత?",
      ],
      [
        "The layout records plot numbers and dimensions. It does not list current resale inventory or prices. Tell us your preferred plot and budget so we can check with the owner.",
        "పటంలో ప్లాట్ల సంఖ్యలు, కొలతలు మాత్రమే ఉన్నాయి. మీకు నచ్చిన ప్లాటు, బడ్జెట్ తెలియజేస్తే యజమానితో ధర, లభ్యత నిర్ధారిస్తాం.",
      ],
    ],
    [
      ["How do I arrange a visit?", "స్థల సందర్శన ఎలా ఏర్పాటు చేసుకోవాలి?"],
      [
        "Choose Book Site Visit and suggest a date and time in IST. Wait for the consultant to confirm the meeting point and time before travelling.",
        "సందర్శనకు మీకు అనుకూలమైన తేదీ, సమయం ఎంచుకోండి. సలహాదారు సమయం, ప్రదేశం నిర్ధారించిన తర్వాత బయలుదేరండి.",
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
function Detail({ project: p }: { project: Project }) {
  const { t } = useSite(),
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
          <Link to="/projects">{t("Projects", "ప్రాజెక్టులు")}</Link> &nbsp;/&nbsp;{" "}
          {p.developer}
          <h1>{p.name}</h1>
          <p>
            {t(
              "Kongara Kalan, Ibrahimpatnam, Ranga Reddy district",
              "కొంగర కలాన్, ఇబ్రహీంపట్నం, రంగారెడ్డి జిల్లా",
            )}
          </p>
          <div className="buttons">
            <BookVisit project={p} />
            <a className="btn ghost" href={brochure(p)} download>
              <Download />
              {t("Download brochure", "బ్రోచర్ పొందండి")}
            </a>
          </div>
        </motion.div>
        <a href="#project-about" aria-label="About project">
          <ChevronDown />
        </a>
      </section>
      <Figures project={p} />
      <section className="wrap block split aboutProject" id="project-about">
        <Reveal>
          <div className="eyebrow">{t("About the project", "ప్రాజెక్ట్ గురించి")}</div>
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
          <Viewer slides={images} initial={photo} close={() => view(-1)} />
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
            <h2>{t("See the site in person.", "స్థలాన్ని స్వయంగా చూడండి.")}</h2>
          </div>
          <BookVisit project={p} />
        </div>
      </section>
      <div className="wrap row nextProject">
        <Link to="/projects">{t("All projects", "అన్ని ప్రాజెక్టులు")}</Link>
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
        <section className="wrap comparePlans">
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
          <BookVisit />
        </div>
      </main>
    );
  return <Detail project={p} />;
}
