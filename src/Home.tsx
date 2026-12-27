import { useState } from "react";
import { Portfolio, ProjectHero } from "./Portfolio";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  HousePlus,
  KeyRound,
  Landmark,
  House,
  Handshake,
  MessagesSquare,
} from "lucide-react";
import { Cards, SearchPanel } from "./Catalogue";
import { useSite, Reveal, WhatsApp } from "./shared";
import { regions, type Row, price } from "./domain";
export function Founder() {
  const { t, cfg, ask, contact } = useSite();
  return (
    <section className="dark">
      <div className="wrap split founder">
        <Reveal className="portrait">
          <img
            src={cfg.portrait || "/founder.jpg"}
            alt="Tulla Dananjaya Goud"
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
          <h3>{t("Tulla Dananjaya Goud", "తుళ్ల ధనంజయ గౌడ్")}</h3>
          <p>
            {t(
              "Founder & Real Estate Consultant",
              "వ్యవస్థాపకుడు, రియల్ ఎస్టేట్ సలహాదారు",
            )}{" "}
            · Astalakshmi Real Estates
          </p>
          <div className="buttons">
            <button className="btn accent" onClick={() => contact(false)}>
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
    .map((p: Row) => ({ ...p, year: p.month?.slice(0, 4) }))
    .sort((a: Row, b: Row) => b.month.localeCompare(a.month));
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
          <h2>
            {t(
              "Properties sold. Relationships built.",
              "ఆస్తుల అమ్మకంతో ఏర్పడిన అనుబంధాలు.",
            )}
          </h2>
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
            "Demo records illustrate the process. They are fictional sales with representative photographs.",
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
export function Journey() {
  const [seller, set] = useState(0),
    { t } = useSite();
  const steps = [
    [
      "Discover a property",
      "Discuss requirements",
      "Schedule a site visit",
      "Review property documents",
      "Negotiate pricing",
      "Explore loan assistance",
      "Agreement and registration",
      "Take possession as agreed",
    ],
    [
      "Submit property details",
      "Property review",
      "Listing and marketing",
      "Buyer enquiries",
      "Site visits",
      "Price negotiation",
      "Sale coordination",
      "Transaction completion",
    ],
  ];
  const translated = [
    [
      "ఆస్తి ఎంపిక",
      "అవసరాలపై చర్చ",
      "స్థల సందర్శన",
      "పత్రాల పరిశీలన",
      "ధర నిర్ణయం",
      "రుణ సహాయం",
      "ఒప్పందం, రిజిస్ట్రేషన్",
      "ఆస్తి స్వాధీనం",
    ],
    [
      "వివరాల నమోదు",
      "ఆస్తి పరిశీలన",
      "ప్రచారం",
      "కొనుగోలుదారుల విచారణలు",
      "స్థల సందర్శన",
      "ధరపై చర్చ",
      "అమ్మకం సమన్వయం",
      "లావాదేవీ పూర్తి",
    ],
  ];
  return (
    <section className="wrap block split journey">
      <div>
        <div className="eyebrow">{t("How it works", "ఎలా జరుగుతుంది")}</div>
        <h2>{t("From first visit to handover.", "సందర్శన నుంచి స్వాధీనం వరకు.")}</h2>
        <div className="tabs">
          {[t("For buyers", "కొనుగోలుదారులు"), t("For sellers", "విక్రేతలు")].map(
            (x, i) => (
              <button
                key={x}
                className={i === seller ? "active" : ""}
                onClick={() => set(i)}
              >
                {x}
              </button>
            ),
          )}
        </div>
        <p>
          {t(
            "Legal ownership transfers through the applicable registration process. The website only coordinates your enquiry.",
            "యాజమాన్య బదిలీ రిజిస్ట్రేషన్ ద్వారా మాత్రమే జరుగుతుంది. ఈ వెబ్‌సైట్ సమాచారం కోసం మాత్రమే.",
          )}
        </p>
      </div>
      <ol key={seller}>
        {steps[seller].map((x, i) => (
          <li key={x}>
            <Reveal>{t(x, translated[seller][i])}</Reveal>
          </li>
        ))}
      </ol>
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
function Reviews() {
  const { data, t } = useSite(),
    [i, set] = useState(0),
    p = data.testimonials[i];
  if (!p) return null;
  return (
    <section className="wrap block">
      <div className="eyebrow">{t("Client stories", "ఖాతాదారుల మాటలు")}</div>
      {p.images?.[0] && (
        <img
          className="size-20 object-cover rounded-full"
          src={p.images[0]}
          alt=""
        />
      )}
      <h2>“{p.review}”</h2>
      {p.name} · {t(p.kind)} · {t(p.location)} · {p.rating}/5{" "}
      {data.testimonials.length > 1 && (
        <button
          className="icon"
          aria-label="Next review"
          onClick={() => set((i + 1) % data.testimonials.length)}
        >
          <ArrowRight />
        </button>
      )}
    </section>
  );
}
export default function Home() {
  const { properties, t, data } = useSite();
  const featured = properties
    .filter((p) => p.featured && !["Sold", "Rented"].includes(p.status))
    .sort((a, b) =>
      a.is_demo && b.is_demo
        ? Number(b.kind === "Residential plot") -
            Number(a.kind === "Residential plot") ||
          a.title.localeCompare(b.title)
        : Number(a.is_demo) - Number(b.is_demo),
    );
  const services = [
    [
      House,
      "Buy a Property",
      "ఆస్తి కొనుగోలు",
      "Find a home or plot that fits your location and budget.",
      "మీ బడ్జెట్‌కు తగిన ఆస్తిని ఎంచుకోండి.",
      "/buy",
    ],
    [
      HousePlus,
      "Sell a Property",
      "ఆస్తి అమ్మకం",
      "Reach potential buyers and discuss offers.",
      "కొనుగోలుదారులతో ధర గురించి చర్చించండి.",
      "/sell",
    ],
    [
      Handshake,
      "Resell a Property",
      "ఆస్తి పునర్విక్రయం",
      "Coordinate buyer visits and the sale of an existing property.",
      "మీ ఆస్తి సందర్శనలు, అమ్మకానికి సహాయం.",
      "/sell?intent=Resale",
    ],
    [
      KeyRound,
      "Rent a Property",
      "ఆస్తి అద్దె",
      "Explore rental homes and arrange viewings.",
      "అద్దె ఇళ్లను చూసేందుకు సమయం కోరండి.",
      "/rent",
    ],
    [
      Landmark,
      "Loan Assistance",
      "రుణ సహాయం",
      "Estimate repayments and discuss eligibility.",
      "వాయిదాలు, అర్హత గురించి తెలుసుకోండి.",
      "/loan-assistance",
    ],
    [
      MessagesSquare,
      "Property Consultation",
      "ఆస్తి సలహా",
      "Plan site visits and coordinate property documentation.",
      "స్థల సందర్శన, పత్రాల సమన్వయం.",
      "/contact",
    ],
  ] as const;
  return (
    <main>
      <ProjectHero />
      <Portfolio />
      <div className="wrap inventorySearch">
        <h2>{t("Find a property", "ఆస్తిని వెతకండి")}</h2>
        <SearchPanel home />
      </div>
      <section id="featured" className="wrap block featured">
        <div className="row end">
          <div>
            <div className="eyebrow">
              {t("Featured properties", "ప్రత్యేక ఆస్తులు")}
            </div>
            <h2>
              {t("Discover your next opportunity.", "మీకు నచ్చిన ఆస్తిని కనుగొనండి.")}
            </h2>
            <p>
              {t(
                "Explore a curated selection of residential properties and land opportunities across Hyderabad.",
                "హైదరాబాద్ పరిసరాల్లో ఎంపిక చేసిన ఇళ్లు, భూములు చూడండి.",
              )}
            </p>
          </div>
          <Link className="textlink" to="/properties">
            {t("View all properties", "అన్ని ఆస్తులు")} <ArrowRight />
          </Link>
        </div>
        <Cards items={featured.slice(0, 6)} />
        {featured.some((p) => p.is_demo) && (
          <p className="small mt-5">
            {t(
              "Demo listings feature representative images.",
              "చిత్రాలు నమూనా కోసం మాత్రమే.",
            )}
          </p>
        )}
      </section>
      <section className="wash" id="services">
        <div className="wrap block">
          <div className="eyebrow">{t("Services")}</div>
          <h2>
            {t("Every property journey starts here.", "మీ ఆస్తి ప్రయాణం ఇక్కడే మొదలు.")}
          </h2>
          <Reveal className="services">
            {services.map(([Icon, title, te, desc, dt, url]) => (
              <Link key={title} to={url}>
                <Icon />
                <ArrowUpRight />
                <h3>{t(title, te)}</h3>
                <p>{t(desc, dt)}</p>
              </Link>
            ))}
          </Reveal>
        </div>
      </section>
      <Founder />
      {!!data.completed_deals.length && <Deals />}
      <section className="wrap block regions">
        <h2>
          {t("Explore Hyderabad by location.", "ప్రాంతాల వారీగా ఆస్తులు చూడండి.")}
        </h2>
        <div>
          {Object.entries(regions).map(([name, list], i) => (
            <Link
              className="photo"
              key={name}
              to={"/properties?location=" + encodeURIComponent(name)}
            >
              <img
                src={"/" + [7, 5, 9, 6, 2][i] + ".webp"}
                loading="lazy"
                alt=""
              />
              <div>
                <h3>{t(name)}</h3>
                {list.map((x) => t(x)).join(" · ")}
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="dark">
        <div className="wrap block split">
          <div>
            <div className="eyebrow">{t("Loan Assistance")}</div>
            <h2>
              {t(
                "Your dream property, with flexible financing possibilities.",
                "మీ కలల ఆస్తికి రుణ అవకాశాలు.",
              )}
            </h2>
          </div>
          <div>
            <p>
              {t(
                "Explore loan-assisted property deals and financing guidance based on your eligibility and property requirements.",
                "మీ అర్హత, అవసరాలకు అనుగుణంగా రుణ అవకాశాలు తెలుసుకోండి.",
              )}
            </p>
            <Link className="btn accent mt-6" to="/loan-assistance">
              {t("Estimate your EMI", "వాయిదా లెక్కించండి")}
              <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
      <Journey />
      <VerifiedFigures />
      <Reviews />
    </main>
  );
}
