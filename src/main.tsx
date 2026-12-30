import { OfficeLocation, OfficePhones } from "./OfficeDetails";
import {
  indianMobile,
  officeDefaults,
  officeMap,
  officeNumbers,
} from "./office";
import { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  NavLink,
} from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import {
  Heart,
  ArrowUpRight,
  ChevronDown,
  Globe2,
  Menu,
  X,
} from "lucide-react";
import {
  QueryClientProvider,
  QueryClient,
  useQuery,
} from "@tanstack/react-query";
import "@fontsource-variable/manrope";
import "@fontsource-variable/noto-sans-telugu";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "./style.css";
import {
  BrandHeading,
  Context,
  api,
  Modal,
  WhatsApp,
  InstagramLink,
  useSite,
  Actions,
  Disclaimer,
} from "./shared";
import { type Property, type Row, modes, places } from "./domain";
import Home from "./Home";
import ProjectPage, { BookVisit, VisitActions } from "./ProjectPage";
import { projects, projectPath, art } from "./projects";
import Catalogue from "./Catalogue";
const Enquiry = lazy(() =>
  import("./Forms").then((m) => ({ default: m.Enquiry })),
);
const Admin = lazy(() => import("./Admin")),
  Details = lazy(() => import("./Details")),
  Pages = lazy(() => import("./Pages")),
  Finance = lazy(() => import("./Finance")),
  Sell = lazy(() => import("./Sell"));
const links = [
  ["Home", "/"],
  ["Properties", "/properties"],
  ["Services", "/#services"],
  ["Completed Deals", "/completed-deals"],
  ["About", "/about"],
  ["Contact", "/contact"],
];
const services = [
  ["Buy", "/buy"],
  ["Sell", "/sell"],
  ["Resale", "/resale"],
  ["Rent", "/rent"],
  ["Loan Assistance", "/loan-assistance"],
  ["Property Consultation", "/contact"],
];
const categories = [
  ["All Properties", "/properties"],
  ...["Residential plot", "Open land", "Flat", "Independent house"].map(
    (kind) => [kind, "/properties?type=" + encodeURIComponent(kind)],
  ),
  ["Lands & Plots", "/lands"],
  ["Resale", "/resale"],
  ["Rent", "/rent"],
];
const titles: Record<string, string> = Object.fromEntries(
  [
    ...links,
    ...services,
    ["Completed plot sales", "/projects"],
    ...projects.map((p) => [
      p.name + " · Completed plot sales",
      projectPath(p),
    ]),
    ["Saved Properties", "/saved"],
    ["Privacy Policy", "/privacy"],
    ["Terms and Conditions", "/terms"],
    ["Lands & Plots", "/lands"],
    ["Properties in South Hyderabad & Bharat Future City", "/"],
  ].map(([x, y]) => [y, x]),
);
function Logo() {
  const { cfg } = useSite();
  return (
    <Link className="logo" to="/">
      <img src={cfg.logo || "/mark.svg"} alt="" />
      <span>
        ASHTALAKSHMI <small>INFRA DEVELOPERS</small>
      </span>
    </Link>
  );
}
function Header() {
  const { t, te, change, saved } = useSite(),
    { pathname, key } = useLocation();
  const [solid, set] = useState(scrollY > 20),
    [menu, open] = useState(false),
    [drop, show] = useState("");
  useEffect(() => {
    const move = () => set(scrollY > 20);
    window.addEventListener("scroll", move);
    return () => window.removeEventListener("scroll", move);
  }, []);
  useEffect(() => {
    open(false);
    show("");
  }, [key]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menu]);
  return (
    <header
      className={
        (solid || pathname !== "/" || menu ? "solid " : "mast ") +
        (menu ? "expanded" : "")
      }
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          open(false);
          show("");
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show("");
      }}
    >
      <div className="nav">
        <Logo />
        <nav>
          {links.map(([text, to]) => {
            const children =
              text === "Properties"
                ? categories
                : text === "Services"
                  ? services
                  : null;
            return (
              <div
                key={text}
                onMouseLeave={() => !menu && show("")}
                onMouseEnter={() => !menu && children && show(text)}
              >
                {children ? (
                  <button
                    aria-expanded={drop === text}
                    onClick={() => show(drop === text && menu ? "" : text)}
                  >
                    {t(text)}
                    <ChevronDown size={14} />
                  </button>
                ) : (
                  <NavLink to={to}>{t(text)}</NavLink>
                )}
                {children && drop === text && (
                  <div className="dropdown">
                    {text === "Services" && (
                      <Link to="/#services">{t("Services")}</Link>
                    )}
                    {children.map(([label, url]) => (
                      <Link to={url} key={url}>
                        {t(label)}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          <Link className="btn mobile" to="/sell">
            {t("List Your Property")}
          </Link>
        </nav>
        <div className="tools">
          <Link className="icon" aria-label={t("Saved Properties")} to="/saved">
            <Heart />
            {!!saved.length && <i>{saved.length}</i>}
          </Link>
          <button
            className="language"
            aria-label="English / తెలుగు"
            onClick={change}
          >
            <Globe2 />
            {te ? "తెలుగు" : "EN"}
            <ChevronDown size={13} />
          </button>
          <Link className="btn" to="/sell">
            {t("List Your Property")}
            <ArrowUpRight />
          </Link>
          <button
            className="mobile icon"
            aria-label="Menu"
            onClick={() => open(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Footer() {
  const { t, cfg, data } = useSite();
  return (
    <footer>
      <div className="wrap">
        <div className="row end">
          <h2>
            {t(
              "Let's find your next opportunity.",
              "మీ తదుపరి ఆస్తిని కలిసి వెతుకుదాం.",
            )}
          </h2>
          <Link className="btn" to="/contact">
            {t("Contact Us")} <ArrowUpRight />
          </Link>
        </div>
        <div className="footerGrid">
          <div>
            <Logo />
            <p>{t("Your Property. Our Priority.", "మీ ఆస్తి. మా ప్రాధాన్యం.")}</p>
            <address className="footerOffice">
              <p>{t("Tulla Dananjay Goud", "తుళ్ల ధనంజయ్ గౌడ్")}</p>
              <OfficeLocation />
              <OfficePhones />
              {cfg.email && <a href={"mailto:" + cfg.email}>{cfg.email}</a>}
            </address>
            <InstagramLink />
            {["facebook", "linkedin"].map(
              (k) =>
                /^https:\/\//.test(cfg[k]) && (
                  <a key={k} href={cfg[k]}>
                    {k}
                  </a>
                ),
            )}
            {cfg.rera && <p>TG RERA {cfg.rera}</p>}
          </div>
          {[
            links,
            services,
            categories,
            places
              .slice(0, 6)
              .map((l) => [l, "/properties?location=" + encodeURIComponent(l)]),
          ].map((list, i) => (
            <div key={i}>
              <b>
                {t(
                  ["Explore", "Services", "Properties", "Location"][i],
                  ["అన్వేషించండి", "సేవలు", "ఆస్తులు", "ప్రాంతాలు"][i],
                )}
              </b>
              {list.map(([label, url]) => (
                <Link key={url} to={url}>
                  {t(label)}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <Disclaimer />
        <p className="small">
          {t(
            "Prices and availability require confirmation. Illustrative images do not depict actual listings.",
            "ధరలు, లభ్యతను నిర్ధారించుకోండి. నమూనా చిత్రాలు వాస్తవ ఆస్తులవి కావు.",
          )}
          {data.demo && t(" Local demo mode.", " స్థానిక నమూనా.")}
        </p>
        <div className="row copyright">
          <span>© Ashtalakshmi Infra Developers. All rights reserved.</span>
          <Link to="/privacy">{t("Privacy Policy")}</Link>
          <Link to="/terms">{t("Terms and Conditions")}</Link>
        </div>
      </div>
    </footer>
  );
}
function Site() {
  const loc = useLocation(),
    path = loc.pathname;
  // The category routes share one finder. Keep its focus and scroll position.
  const pageKey = modes[path] ? "/properties" : path;
  const { data, isError, refetch } = useQuery({
    queryKey: ["public"],
    queryFn: () => api(),
    staleTime: 30000,
  });
  const [te, lang] = useState(localStorage.lang === "te"),
    [saved, save] = useState<string[]>(() =>
      JSON.parse(localStorage.saved || "[]"),
    );
  const [form, askFor] = useState<{ service: string; p?: Property }>(),
    [notice, warn] = useState("");
  const properties: Property[] = (data?.properties || []).map((p: Row) => ({
    ...p,
    price: +p.price,
    area: +p.area,
  }));
  const cfg: Row = { ...officeDefaults, ...data?.business_settings[0] };
  const ready = Boolean(data);
  useEffect(() => {
    if (!ready) return;
    askFor(undefined);
    warn("");
    if (!loc.hash) {
      if (!loc.state?.filtering) window.scrollTo(0, 0);
      return;
    }
    const frame = requestAnimationFrame(() =>
      document.getElementById(loc.hash.slice(1))?.scrollIntoView(),
    );
    return () => cancelAnimationFrame(frame);
  }, [path, loc.hash, ready]);
  useEffect(() => {
    document.documentElement.lang = te ? "te" : "en-IN";
    const p = properties.find((p) => path === "/properties/" + p.id);
    const projectPage = projects.find((x) => projectPath(x) === path);
    const title =
      (p ? p.title + " in " + p.location : titles[path] || "Page unavailable") +
      " | " +
      (cfg.seoTitle || "Ashtalakshmi Infra Developers");
    document.title = title;
    const meta = (key: string, value: string, prop = "name") => {
      const el =
        document.querySelector("meta[" + prop + '="' + key + '"]') ||
        document.head.appendChild(document.createElement("meta"));
      el.setAttribute(prop, key);
      el.setAttribute("content", value);
    };
    const desc =
      (projectPage &&
        (te ? "పూర్తయిన స్థల అమ్మకాలు · " : "Completed plot sales · ") +
          projectPage.name +
          " · " +
          projectPage.summary[te ? 1 : 0]) ||
      p?.description ||
      cfg.seoDescription ||
      title +
        " · Buy, sell, resell or rent land, plots, flats and homes in South Hyderabad and around Bharat Future City. Schedule visits and discuss loan assistance.";
    meta("description", desc);
    meta("og:title", title, "property");
    meta("og:description", desc, "property");
    meta(
      "og:image",
      new URL(
        p?.images[0] || (projectPage ? art(projectPage.cover) : "/8.webp"),
        location.origin,
      ).href,
      "property",
    );
    meta(
      "robots",
      data?.demo || p?.is_demo || path === "/saved" || (!titles[path] && !p)
        ? "noindex,nofollow"
        : "index,follow",
    );
    const link =
      document.querySelector<HTMLLinkElement>("link[rel=canonical]") ||
      document.head.appendChild(document.createElement("link"));
    link.rel = "canonical";
    link.href = location.origin + path;
    const schema = document.createElement("script");
    schema.type = "application/ld+json";
    schema.textContent = JSON.stringify(
      p && !p.is_demo && p.status === "Available"
        ? {
            "@context": "https://schema.org",
            "@type": "RealEstateListing",
            name: p.title,
            image: p.images,
            offers: { "@type": "Offer", price: p.price, priceCurrency: "INR" },
          }
        : {
            "@context": "https://schema.org",
            "@type": "RealEstateAgent",
            name: "Ashtalakshmi Infra Developers",
            founder: "Tulla Dananjay Goud",
            areaServed: ["South Hyderabad", "Bharat Future City"],
            address: cfg.address || undefined,
            hasMap: cfg.address ? officeMap(cfg.address) : undefined,
            telephone: officeNumbers(cfg).map((n) => "+91" + n),
            url: location.origin,
          },
    );
    document.head.appendChild(schema);
    return () => schema.remove();
  }, [path, data, te]);
  if (isError)
    return (
      <div className="empty">
        Could not load properties.{" "}
        <button className="btn" onClick={() => refetch()}>
          Retry
        </button>
      </div>
    );
  if (!data)
    return path === "/" ? (
      <div className="brandWelcome" role="status">
        <img width="64" src="/mark.svg" alt="" />
        <BrandHeading te={te} />
      </div>
    ) : (
      <div className="loading" />
    );
  const project = projects.find((x) => projectPath(x) === path);
  const showVisit = path === "/" || path === "/about";
  function contact(wa: boolean, p?: Property) {
    const num = wa ? indianMobile(cfg.whatsapp) : officeNumbers(cfg)[0];
    if (!num) {
      warn(wa ? "WhatsApp" : te ? "ఫోన్" : "Call");
      return;
    }
    const message = te
      ? "నమస్కారం, " +
        (p
          ? p.title + " · " + p.location
          : project
            ? project.name + " లో అమ్మకానికి ఉన్న స్థలాల"
            : "దక్షిణ హైదరాబాద్‌లో స్థలాల") +
        " గురించి వివరాలు, సందర్శన సమయాలు తెలియజేయండి."
      : "Hello Ashtalakshmi Infra Developers, I am interested in " +
        (p
          ? p.title + " in " + p.location
          : project
            ? "checking whether an owner has a plot for sale in " + project.name
            : "properties in South Hyderabad and around Bharat Future City") +
        ". Please share more details and available site visit timings.";
    if (wa)
      window.open(
        "https://wa.me/91" + num + "?text=" + encodeURIComponent(message),
        "_blank",
        "noopener",
      );
    else location.href = "tel:+91" + num;
  }
  return (
    <Context.Provider
      value={{
        te,
        change: () => {
          lang(!te);
          localStorage.lang = te ? "en" : "te";
        },
        cfg,
        data,
        properties,
        saved,
        toggle: (id) => {
          const next = saved.includes(id)
            ? saved.filter((x) => x !== id)
            : [...saved, id];
          localStorage.saved = JSON.stringify(next);
          save(next);
        },
        ask: (service, p) => askFor({ service, p }),
        contact,
      }}
    >
      <Header />
      <motion.div
        key={pageKey}
        initial={{ opacity: 0.7 }}
        animate={{ opacity: 1 }}
      >
        <Suspense fallback={<div className="loading" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects" element={<ProjectPage />} />
            <Route path="/projects/:slug" element={<ProjectPage />} />
            {["properties", "buy", "resale", "rent", "lands", "saved"].map(
              (x) => (
                <Route path={x} element={<Catalogue />} key={x} />
              ),
            )}
            <Route path="/properties/:id" element={<Details />} />
            <Route path="/sell" element={<Sell />} />
            <Route path="/loan-assistance" element={<Finance />} />
            <Route path="*" element={<Pages />} />
          </Routes>
        </Suspense>
        <Footer />
      </motion.div>
      {showVisit && (
        <div className="floatingVisit">
          <BookVisit />
        </div>
      )}
      <div className="socialLinks">
        <InstagramLink />
        <button
          aria-label="WhatsApp enquiry"
          className="whatsapp"
          onClick={() =>
            contact(
              true,
              properties.find((p) => path.endsWith(p.id)),
            )
          }
        >
          <WhatsApp />
        </button>
      </div>
      {path !== "/" && !path.startsWith("/properties/") && (
        <div className="mobileBar">
          {showVisit ? <VisitActions /> : <Actions layout={!!project} />}
        </div>
      )}
      <Suspense fallback={<div className="shade" />}>
        {form && (
          <Modal
            title={
              te
                ? (
                    {
                      ["Schedule Visit"]: "సందర్శన అభ్యర్థన",
                      ["Loan enquiry"]: "రుణ సమాచారం",
                      ["Check plot availability"]: "ప్లాట్ లభ్యత గురించి అడగండి",
                    } as Row
                  )[form.service] || "సంప్రదించండి"
                : form.service
            }
            close={() => askFor(undefined)}
          >
            <Enquiry
              {...form}
              reference={
                form.service === "Check plot availability"
                  ? project?.name
                  : undefined
              }
            />
          </Modal>
        )}
        {notice && (
          <Modal title={notice} close={() => warn("")}>
            <p>
              {te
                ? "ఈ సేవ ప్రస్తుతం అందుబాటులో లేదు. తిరిగి కాల్ చేయమని కోరవచ్చు."
                : notice +
                  " is currently unavailable. You can request a callback here."}
            </p>
            <Enquiry
              service="Request Callback"
              p={properties.find((p) => path.endsWith(p.id))}
            />
          </Modal>
        )}
      </Suspense>
    </Context.Provider>
  );
}
const client = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Suspense fallback={<div className="loading" />}>
          <Routes>
            <Route path="/admin/*" element={<Admin />} />
            <Route path="*" element={<Site />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  </QueryClientProvider>,
);
import "./extra.css";
import "./projects.css";
