import { OfficeLocation } from "./OfficeDetails";
import { useRef, useState } from "react";
import { Advantages, Journey, Reviews } from "./Trust";
import { Portfolio, ProjectHero } from "./Portfolio";
import { VisitActions } from "./ProjectPage";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  HousePlus,
  KeyRound,
  LandPlot,
  Handshake,
} from "lucide-react";
import {
  Cards,
  SearchPanel,
  searchTarget,
  type PropertySearch,
} from "./Catalogue";
import { useSite, Reveal, WhatsApp, InstagramLink } from "./shared";
import { availablePlots, filter, type Row, price } from "./domain";
export function Founder() {
  const { t, cfg, ask, contact } = useSite();
  return (
    <section className="tinted">
      <div className="wrap split founder">
        <Reveal className="portrait">
          <img
            src={cfg.portrait || "/founder.jpg"}
            alt="Tulla Dananjay Goud"
            loading="lazy"
          />
        </Reveal>
        <div>
          <div className="eyebrow">
            {t("Meet your property consultant", "మీ ఆస్తి సలహాదారుని కలవండి")}
          </div>
          <h2>
            {t(
              "Real estate is more than a transaction. It's about building trust.",
              "ఆస్తి లావాదేవీలకు పునాది నమ్మకం.",
            )}
          </h2>
          <p>
            {t(
              cfg.bio ||
                "I start by listening to what you need, where you want to live and what you can spend. From arranging a first visit to coordinating documents for a resale, I’ll work with you through each step.",
              cfg.bioTe ||
                "మీ అవసరాలు, అభిరుచులు, బడ్జెట్ తెలుసుకుని తగిన ఆస్తి ఎంపిక నుంచి సందర్శన, పత్రాల సమన్వయం వరకు మీకు తోడుగా ఉంటాను.",
            )}
          </p>
          <h3>{t("Tulla Dananjay Goud", "తుళ్ల ధనంజయ్ గౌడ్")}</h3>
          <p>
            {t(
              "Founder & Real Estate Consultant",
              "వ్యవస్థాపకుడు, రియల్ ఎస్టేట్ సలహాదారు",
            )}{" "}
            · Ashtalakshmi Infra Developers
          </p>
          <OfficeLocation />
          <div className="buttons">
            <button className="btn" onClick={() => contact(false)}>
              {t("Speak with the Founder", "వ్యవస్థాపకుడితో మాట్లాడండి")}
            </button>
            <button
              className="textlink"
              onClick={() => ask("Schedule a Consultation")}
            >
              {t("Schedule a Consultation", "సంప్రదించండి")}
            </button>
            <button
              className="icon"
              aria-label="WhatsApp Enquiry"
              onClick={() => contact(true)}
            >
              <WhatsApp />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Deals({ all = false }: { all?: boolean }) {
  const { data, t, te } = useSite(),
    [filters, set] = useState<Row>({});
  const deals: Row[] = data.completed_deals
    .filter((d: Row) => !d.layoutName)
    .map((p: Row) => ({ ...p, year: p.month?.slice(0, 4) }))
    .sort((a: Row, b: Row) => b.month.localeCompare(a.month));
  if (!deals.length) return null;
  const visible = all
    ? deals.filter((p) =>
        Object.entries(filters).every(([k, v]) => !v || p[k] === v),
      )
    : deals.slice(0, 3);
  return (
    <section className="wrap block">
      <div className="row end">
        <div>
          <div className="eyebrow">{t("Completed Deals")}</div>
          <h2>{t("Other completed sales", "ఇతర పూర్తి చేసిన అమ్మకాలు.")}</h2>
          <p>
            {t(
              "Explore our journey of connecting property owners with suitable buyers.",
              "విక్రేతలను కొనుగోలుదారులతో ఎలా కలుపుతామో తెలుసుకోండి.",
            )}
          </p>
        </div>
        {!all && (
          <Link className="textlink" to="/completed-deals">
            {t("View all deals", "అన్నీ చూడండి")}
            <ArrowRight />
          </Link>
        )}
      </div>
      {all && (
        <div className="buttons my-6">
          {["kind", "location", "year"].map((k, i) => (
            <select
              aria-label={k}
              key={k}
              value={filters[k] || ""}
              onChange={(e) => set({ ...filters, [k]: e.target.value })}
            >
              <option value="">
                {t(
                  ["Property type", "Location", "Year"][i],
                  i === 2 ? "సంవత్సరం" : undefined,
                )}
              </option>
              {[...new Set(deals.map((d) => d[k]))].map((v) => (
                <option key={v} value={v}>
                  {t(v)}
                </option>
              ))}
            </select>
          ))}
        </div>
      )}
      {deals.some((d) => d.is_demo) && (
        <p className="small my-4">
          {t(
            "Cards marked “Demo record” are fictional examples with illustrative photos.",
            "నమూనా లావాదేవీలు, చిత్రాలు ఉదాహరణలు మాత్రమే. ఇవి వాస్తవ అమ్మకాలు కావు.",
          )}
        </p>
      )}
      <div className="cards">
        {visible.map((p) => (
          <Reveal key={p.id}>
            <div className="photo">
              <img loading="lazy" src={p.images?.[0]} alt={t(p.kind)} />
              <div className="flags">
                <span>{t("Sold")}</span>
                {p.is_demo && <span>{t("Demo record", "నమూనా")}</span>}
              </div>
            </div>
            <p className="mt-4">
              {t(p.location)} ·{" "}
              {new Date(p.month + "-01T00:00:00").toLocaleDateString(
                te ? "te-IN" : "en-IN",
                { month: "long", year: "numeric" },
              )}
            </p>
            <h3>
              {t(p.kind)} · {p.area}
            </h3>
            <p>{p.is_demo && te ? "ఆస్తి సందర్శన, అమ్మకం సమన్వయం." : p.summary}</p>
            {p.price && <b>{price(p.price, te)}</b>}
          </Reveal>
        ))}
      </div>
      {!visible.length && <p>{t("No deals found.", "లావాదేవీలు లేవు.")}</p>}
    </section>
  );
}
function VerifiedFigures() {
  const { cfg, t } = useSite();
  if (!cfg.verifiedStats) return null;
  return (
    <div className="wrap buttons mb-10">
      {["years", "sales", "volume", "rating"].map(
        (k, i) =>
          cfg[k] && (
            <div key={k}>
              <h3>{cfg[k]}</h3>
              {t(
                [
                  "Years of experience",
                  "Sales",
                  "Transaction volume (₹)",
                  "Rating",
                ][i],
                ["అనుభవం (సంవత్సరాలు)", "అమ్మకాలు", "లావాదేవీల మొత్తం", "రేటింగ్"][i],
              )}
            </div>
          ),
      )}
    </div>
  );
}
export default function Home() {
  const { properties, t, ask } = useSite();
  const [selection, setSelection] = useState<PropertySearch>();
  const matches = selection && filter(properties, selection.mode, selection.q);
  const rail = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const step =
      el.children[1].getBoundingClientRect().left -
      el.children[0].getBoundingClientRect().left;
    el.scrollTo({
      left:
        direction > 0 && el.scrollLeft >= max - 2
          ? 0
          : direction < 0 && el.scrollLeft <= 2
            ? max
            : el.scrollLeft + direction * step,
    });
  };
  const services = [
    [
      LandPlot,
      "Buy property",
      "ఆస్తి కొనండి",
      "Compare land, plots, flats and homes by size, location and price. Arrange a visit with the owner.",
      "భూములు, స్థలాలు, ఫ్లాట్లు, ఇళ్ల విస్తీర్ణం, ప్రాంతం, ధర పోల్చి సందర్శన కోరండి.",
      "Buy",
      "/buy",
      "Browse listings",
      "ఆస్తులు చూడండి",
    ],
    [
      HousePlus,
      "Sell property",
      "ఆస్తి అమ్మండి",
      "Share the location and your asking price. We’ll find interested buyers and arrange visits.",
      "స్థలం, ధర చెప్పండి. కొనుగోలుదారులతో సందర్శనలు ఏర్పాటు చేస్తాం.",
      "Sell",
      "/sell",
      "List property",
      "ఆస్తి నమోదు",
    ],
    [
      Handshake,
      "Resell property",
      "పునర్విక్రయం",
      "Meet buyers, discuss offers and plan the paperwork for registration.",
      "కొనుగోలుదారులతో ధర చర్చించి రిజిస్ట్రేషన్ పత్రాలు సిద్ధం చేసుకోండి.",
      "Resale",
      "/sell?intent=Resale",
      "List for resale",
      "పునర్విక్రయ నమోదు",
    ],
    [
      KeyRound,
      "Rent property",
      "ఆస్తి అద్దెకు",
      "Find a home or land to rent, or a tenant for your property. Discuss rent and lease terms.",
      "ఆస్తి లేదా అద్దెదారుని కనుగొని వినియోగం, అద్దె, గడువు గురించి చర్చించండి.",
      "Rent",
      "/rent",
      "View rentals",
      "అద్దె స్థలాలు",
    ],
  ] as const;
  return (
    <main>
      <ProjectHero />
      <section id="services" className="wrap block">
        <div className="row">
          <div>
            <div className="eyebrow">{t("Services")}</div>
            <h2>{t("What would you like to do?", "మీకు ఏ సేవ కావాలి?")}</h2>
          </div>
          <div className="railControls">
            <button
              aria-label={t("Previous service", "మునుపటి సేవ")}
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              aria-label={t("Next service", "తదుపరి సేవ")}
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
        <div
          className="services"
          ref={rail}
          tabIndex={0}
          role="region"
          aria-label={t("Services")}
        >
          {services.map(
            ([Icon, title, te, desc, dt, service, url, label, lt]) => (
              <div className="plotService" key={service}>
                <Icon className="serviceIcon" aria-hidden="true" />
                <h3>{t(title, te)}</h3>
                <p>{t(desc, dt)}</p>
                <div className="buttons">
                  <button className="textlink" onClick={() => ask(service)}>
                    {t("Enquire", "విచారించండి")} <ArrowRight size={16} />
                  </button>
                  <Link to={url}>
                    {t(label, lt)} <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            ),
          )}
        </div>
      </section>
      <div className="mobileBar homeActions">
        <InstagramLink />
        <VisitActions />
      </div>
      <section id="find" className="wrap inventorySearch">
        <div className="eyebrow">
          {t(
            "South Hyderabad & Bharat Future City",
            "దక్షిణ హైదరాబాద్, భారత్ ఫ్యూచర్ సిటీ",
          )}
        </div>
        <h2>{t("Find a property", "ఆస్తిని వెతకండి")}</h2>
        <p className="areaNote">
          {t(
            "We also handle individual sales and rentals outside the featured layouts. Search for land, plots, flats or homes, or tell us about a property you own.",
            "ఇక్కడ చూపిన లేఅవుట్లతో పాటు ఇతర ప్రాంతాల్లోనూ అమ్మకాలు, అద్దె సేవలు అందిస్తాం. భూములు, ప్లాట్లు, ఫ్లాట్లు, ఇళ్లు వెతకండి లేదా మీ ఆస్తి వివరాలు పంపండి.",
          )}
        </p>
        <SearchPanel home={{ selection, onChange: setSelection }} />
      </section>
      <section id="featured" className="wrap block featured">
        {selection && matches ? (
          <>
            <div className="row end">
              <h2 aria-live="polite">
                {matches.length}{" "}
                {matches.length === 1
                  ? t("property", "ఆస్తి")
                  : t("properties", "ఆస్తులు")}
              </h2>
              <button
                className="textlink"
                onClick={() => setSelection(undefined)}
              >
                {t("Reset filters", "ఫిల్టర్లు తొలగించండి")}
              </button>
            </div>
            <Cards items={matches.slice(0, 6)} />
            {matches.length > 6 && (
              <Link className="textlink mt-6" to={searchTarget(selection)}>
                {t("View all results", "అన్ని ఫలితాలు")} <ArrowRight />
              </Link>
            )}
          </>
        ) : (
          <FeaturedPlots />
        )}
      </section>
      <Portfolio />
      <Advantages />
      <Founder />
      <section className="wrap block split">
        <div>
          <div className="eyebrow">{t("Loan Assistance")}</div>
          <h2>
            {t(
              "Funding for buyers and sellers",
              "కొనుగోలుదారులు, విక్రేతలకు రుణ సహాయం",
            )}
          </h2>
        </div>
        <div>
          <p>
            {t(
              "If either party needs funds, we can discuss a loan-assisted deal and coordinate payment dates, paperwork and registration. Funding depends on agreed terms, eligibility and approval.",
              "ఇరుపక్షాల్లో ఎవరికైనా నిధులు అవసరమైతే రుణ సహాయం, చెల్లింపు తేదీలు, పత్రాలు, రిజిస్ట్రేషన్ సమన్వయం చేస్తాం. రుణం ఒప్పందం, అర్హత, ఆమోదంపై ఆధారపడి ఉంటుంది.",
            )}
          </p>
          <div className="buttons mt-6">
            <button className="btn" onClick={() => ask("Loan enquiry")}>
              {t("Loan enquiry")}
            </button>
            <Link className="textlink" to="/loan-assistance">
              {t("How it works", "వివరాలు")} <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
      <VerifiedFigures />
      <Reviews />
      <Journey />
    </main>
  );
}

function FeaturedPlots() {
  const { properties, t, ask } = useSite();
  const plots = availablePlots(properties);
  const real = plots.filter((p) => !p.is_demo);
  const inventory = real.length ? real : plots;
  const [intent, setIntent] = useState("");
  const visible = inventory.filter((p) => !intent || p.intent === intent);
  return (
    <>
      <div className="row end">
        <h2>
          {real.length
            ? t("Available plots", "అందుబాటులోని స్థలాలు")
            : inventory.length
              ? t("Sample plot listings", "స్థలాల నమూనాలు")
              : t("Looking for a plot?", "స్థలం కావాలా?")}
        </h2>
        <Link className="textlink" to="/lands">
          {t("View all plots", "అన్ని స్థలాలు")} <ArrowRight />
        </Link>
      </div>
      <div className="plotFilters">
        {["", "Buy", "Resale", "Rent"].map((key, i) => (
          <button
            key={key}
            aria-pressed={intent === key}
            onClick={() => setIntent(key)}
          >
            {t(
              ["All plots", "For sale", "Resale", "For rent"][i],
              ["అన్నీ", "అమ్మకం", "పునర్విక్రయం", "అద్దె"][i],
            )}
          </button>
        ))}
        <Link to="/sell">
          {t("Sell your plot", "స్థలం అమ్మండి")} <ArrowUpRight size={16} />
        </Link>
      </div>
      {visible.length > 0 && <Cards items={visible.slice(0, 6)} />}
      <div className="plotRequest">
        <p>
          {!visible.length
            ? t(
                "No plots match this selection. Tell us what you need and we’ll check with owners.",
                "ఈ ఎంపికకు స్థలాలు లేవు. మీ అవసరం చెబితే యజమానులను సంప్రదిస్తాం.",
              )
            : !real.length
              ? t(
                  "These examples use sample prices and photos. Ask about current availability in your area.",
                  "ఇవి నమూనా ధరలు, చిత్రాలు. మీ ప్రాంతంలో లభ్యత గురించి అడగండి.",
                )
              : t(
                  "Need a different size, location or price? Tell us what to look for.",
                  "వేరే కొలత, ప్రాంతం లేదా ధర కావాలా? మాకు చెప్పండి.",
                )}
        </p>
        <button className="btn" onClick={() => ask(intent || "Buy")}>
          {t("Send enquiry", "విచారణ పంపండి")} <ArrowRight />
        </button>
      </div>
    </>
  );
}
