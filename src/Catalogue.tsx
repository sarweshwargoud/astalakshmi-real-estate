import { useState, useEffect, useRef, lazy, Suspense } from "react";
import {
  Link,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import {
  MapPin,
  House,
  Search,
  ChevronDown,
  ArrowUpRight,
  ArrowRight,
  Banknote,
  Landmark,
  Map,
  LayoutGrid,
  Maximize,
  BedDouble,
  Bath,
  IndianRupee,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  price,
  rupees,
  categories,
  kinds,
  places,
  regions,
  filter,
  modes,
  costPerFoot,
  type Property,
} from "./domain";
import { Save, WhatsApp, Empty, Head, useSite } from "./shared";
export const MapView = lazy(() => import("./MapView"));
export type PropertySearch = { mode: string; q: URLSearchParams };

export function searchTarget({ mode, q }: PropertySearch) {
  return {
    pathname:
      Object.keys(modes).find((path) => modes[path] === mode) || "/properties",
    search: q.toString(),
  };
}

export function SearchPanel({
  home,
}: {
  home?: {
    selection?: PropertySearch;
    onChange: (next: PropertySearch) => void;
  };
}) {
  const { t, properties, te } = useSite(),
    navigate = useNavigate(),
    { pathname } = useLocation(),
    [query] = useSearchParams();
  const mode = home ? home.selection?.mode || "Buy" : modes[pathname] || "All";
  const q = home?.selection?.q ?? query;
  const [open, setOpen] = useState("");
  // Router updates can lag behind typing. Keep each keystroke in the input.
  const [budgetDraft, setBudgetDraft] = useState<URLSearchParams>();
  const show = (key: string) => {
    setOpen(key);
    setBudgetDraft(undefined);
  };
  const wrap = useRef<HTMLFormElement>(null);
  const apply = (next: PropertySearch, replace = false) => {
    if (home) home.onChange(next);
    else navigate(searchTarget(next), { replace, state: { filtering: true } });
  };
  const get = (k: string) => (budgetDraft ?? q).get(k) || "";
  const invalidRange = (params: URLSearchParams) => {
    const min = Number(params.get("min"));
    return min < 0 || (params.has("max") && Number(params.get("max")) < min);
  };
  const update = (k: string, v: string) => {
    const next = new URLSearchParams(budgetDraft ?? q);
    if (v) next.set(k, v);
    else next.delete(k);
    const budget = k === "min" || k === "max";
    if (budget) {
      setBudgetDraft(next);
      if (invalidRange(next)) return;
    }
    apply({ mode, q: next }, budget);
  };
  const locations = [
    ...new Set([
      ...places,
      ...properties.map((p) => p.location),
      ...Object.keys(regions),
    ]),
  ];
  const fields = [
    [
      "location",
      MapPin,
      t("Location"),
      t("Select location", "ప్రాంతం ఎంచుకోండి"),
      locations,
    ],
    [
      "type",
      House,
      t("Property type"),
      t("All property types", "అన్ని రకాలు"),
      ["All plots", ...kinds],
    ],
    ["budget", IndianRupee, t("Budget"), t("Any budget", "ఏ బడ్జెట్ అయినా"), []],
    [
      "loan",
      Landmark,
      t("Loan assistance"),
      t("No preference", "ఏదైనా"),
      ["yes", "no"],
    ],
  ] as const;
  useEffect(() => {
    const outside = (e: Event) => {
      if (!wrap.current?.contains(e.target as Node)) show("");
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  const invalid = invalidRange(budgetDraft ?? q);
  return (
    <form
      className={"finder " + (home ? "floating" : "")}
      ref={wrap}
      onKeyDown={(e) => e.key === "Escape" && show("")}
      onSubmit={(e) => {
        e.preventDefault();
        if (invalid) return;
        show("");
        if (home) navigate(searchTarget({ mode, q }));
        else document.getElementById("property-results")?.scrollIntoView();
      }}
    >
      <div className="tabs">
        {[...(home ? [] : ["All"]), ...categories].map((x) => (
          <button
            type="button"
            key={x}
            className={mode === x ? "active" : ""}
            aria-pressed={mode === x}
            onClick={() => {
              show("");
              if (mode === x && (!home || home.selection)) return;
              const next = new URLSearchParams(q);
              if (x === "Rent" || mode === "Rent" || x === "Lands & Plots") {
                for (const key of ["type", "min", "max", "loan"])
                  next.delete(key);
              }
              apply({ mode: x, q: next });
            }}
          >
            {t(x, x === "All" ? "అన్నీ" : undefined)}
          </button>
        ))}
      </div>
      <div className="filters">
        {fields.map(([key, Icon, label, placeholder, options]) => {
          const selected =
            key === "budget"
              ? get("min") || get("max")
                ? price(+get("min"), te) +
                  " – " +
                  (get("max") ? price(+get("max"), te) : "∞")
                : ""
              : key === "loan" && get(key)
                ? t(get(key) === "yes" ? "Yes" : "No")
                : t(get(key));
          return (
            <div className="filter" key={key}>
              <button
                type="button"
                aria-expanded={key === open}
                onClick={() => show(open === key ? "" : key)}
              >
                <Icon />
                <span>
                  <b>{label}</b>
                  <span>{selected || placeholder}</span>
                </span>
                <ChevronDown size={15} />
              </button>
              {key === open && (
                <div className="options">
                  {key === "budget" ? (
                    <div className="budget">
                      {["min", "max"].map((k, i) => (
                        <label key={k}>
                          {i
                            ? t("Maximum (₹)", "గరిష్ఠ ధర")
                            : t("Minimum (₹)", "కనిష్ఠ ధర")}
                          <input
                            type="number"
                            min={0}
                            placeholder={i ? "No limit" : "0"}
                            value={get(k)}
                            onChange={(e) => update(k, e.target.value)}
                          />
                          <small>{get(k) && price(+get(k), te)}</small>
                        </label>
                      ))}
                      {invalid && (
                        <p className="error">
                          {t("Check budget range", "ధరలను సరిచూడండి")}
                        </p>
                      )}
                      <button
                        className="btn"
                        disabled={invalid}
                        type="button"
                        onClick={() => show("")}
                      >
                        {t("Done", "సరే")}
                      </button>
                    </div>
                  ) : (
                    ["", ...options].map((v) => (
                      <button
                        type="button"
                        key={v}
                        onClick={() => {
                          update(key, v);
                          show("");
                        }}
                      >
                        {v
                          ? t(v === "yes" ? "Yes" : v === "no" ? "No" : v)
                          : placeholder}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}
        <button className="btn search">
          <Search />
          {t("Search", "వెతకండి")}
        </button>
      </div>
    </form>
  );
}
export function Cards({ items }: { items: Property[] }) {
  const { t, te, contact } = useSite();
  return items.length ? (
    <div className="cards">
      {items.map((p) => {
        const to = "/properties/" + p.id;
        return (
          <article key={p.id}>
            <div className="photo">
              <Link to={to}>
                <img
                  src={p.images?.[0]}
                  alt={p.title + " · " + t(p.location)}
                  loading="lazy"
                />
              </Link>
              <div className="flags">
                <span>
                  {p.status === "Available" && p.intent === "Buy"
                    ? t("For sale", "అమ్మకానికి")
                    : t(p.status === "Available" ? p.intent : p.status)}
                </span>
                {p.is_demo && <span>{t("Demo Listing", "నమూనా ఆస్తి")}</span>}
              </div>
              <Save p={p} />
            </div>
            <div className="row mt-5">
              <span className="inline">
                <MapPin />
                {t(p.location)}
              </span>
              <strong>
                {price(p.price, te)}
                {p.intent === "Rent" && t("/month", "/నెల")}
              </strong>
            </div>
            <h3>
              <Link to={to}>{(te && p.titleTe) || p.title}</Link>
            </h3>
            <div className="facts">
              {p.beds && <span>{t(p.kind)}</span>}
              <span>
                <Maximize />
                {p.area} {t(p.unit)}
              </span>
              {p.beds ? (
                <>
                  <span>
                    <BedDouble />
                    {p.beds} BHK
                  </span>
                  <span>
                    <Bath />
                    {p.baths}
                  </span>
                </>
              ) : (
                t(p.kind)
              )}
              {p.loan && (
                <span title={t("Loan Assistance")}>
                  <Landmark />
                  {t("Loan", "రుణం")}
                </span>
              )}
            </div>
            <div className="row">
              <Link className="textlink" to={to}>
                {t("View details", "వివరాలు")} <ArrowUpRight />
              </Link>
              <button
                className="icon"
                aria-label="WhatsApp"
                onClick={() => contact(true, p)}
              >
                <WhatsApp />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  ) : (
    <Empty />
  );
}
export function Compare({ items }: { items: Property[] }) {
  const { t, te } = useSite(),
    [ids, set] = useState(items.slice(0, 3).map((x) => x.id));
  const chosen = items.filter((p) => ids.includes(p.id));
  const rows: [string, (p: Property) => string][] = [
    [
      t("Price", "ధర"),
      (p) =>
        price(p.price, te) + (p.intent === "Rent" ? t("/month", "/నెల") : ""),
    ],
    [t("Location"), (p) => t(p.location)],
    [t("Property area"), (p) => p.area + " " + t(p.unit)],
    [t("Per sq. ft.", "చ. అడుగుకు"), (p) => rupees(costPerFoot(p))],
    [t("Property type"), (p) => t(p.kind)],
    [t("Loan Assistance"), (p) => t(p.loan ? "Yes" : "No")],
    [t("Layout approval"), (p) => t(p.layout || "Pending verification")],
    [t("Status", "స్థితి"), (p) => t(p.status)],
    [t("Amenities", "సదుపాయాలు"), (p) => p.amenities || "—"],
  ];
  return (
    <section className="compare">
      <h3>{t("Compare up to three properties", "మూడు ఆస్తుల వరకు పోల్చండి")}</h3>
      <div className="flex gap-5 flex-wrap my-5">
        {items.map((p) => (
          <label className="check" key={p.id}>
            <input
              type="checkbox"
              checked={ids.includes(p.id)}
              disabled={!ids.includes(p.id) && chosen.length === 3}
              onChange={(e) =>
                set(
                  e.target.checked
                    ? [...ids, p.id]
                    : ids.filter((x) => x !== p.id),
                )
              }
            />
            {p.title}
          </label>
        ))}
      </div>
      {chosen.length > 1 && (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th />
                {chosen.map((p) => (
                  <th key={p.id}>{p.title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, value]) => (
                <tr key={label}>
                  <th>{label}</th>
                  {chosen.map((p) => (
                    <td key={p.id}>{value(p)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
export default function Catalogue() {
  const { pathname, search } = useLocation(),
    [q, set] = useSearchParams(),
    { properties, t, saved, ask } = useSite(),
    bookmarks = pathname === "/saved",
    map = q.get("view") === "map";
  const items = bookmarks
    ? properties.filter((p) => saved.includes(p.id))
    : filter(properties, modes[pathname], q);
  const change = (key: string, value: string) => {
    if (value) q.set(key, value);
    else q.delete(key);
    set(q, { preventScrollReset: true });
  };
  return (
    <main className="wrap page">
      <Head
        label={t(
          "South Hyderabad & Bharat Future City",
          "దక్షిణ హైదరాబాద్, భారత్ ఫ్యూచర్ సిటీ",
        )}
        title={t(
          bookmarks
            ? "Saved Properties"
            : (
                {
                  "/buy": "Buy Properties",
                  "/resale": "Resale Properties",
                  "/rent": "Rental Properties",
                  "/lands": "Lands & Plots",
                } as Record<string, string>
              )[pathname] || "All Properties",
          bookmarks
            ? "భద్రపరిచిన ఆస్తులు"
            : modes[pathname]
              ? t(modes[pathname])
              : "అన్ని ఆస్తులు",
        )}
      />
      {!bookmarks ? (
        <SearchPanel />
      ) : (
        items.length > 1 && <Compare items={items} />
      )}
      <div className="row catalogueBar" id="property-results">
        <b role="status">
          {items.length}{" "}
          {items.length === 1
            ? t("property", "ఆస్తి")
            : t("properties", "ఆస్తులు")}
        </b>
        {!bookmarks && (
          <>
            <Link to="/properties">{t("Reset filters", "ఫిల్టర్లు తొలగించండి")}</Link>
            <select
              aria-label="Sort"
              value={q.get("sort") || ""}
              onChange={(e) => change("sort", e.target.value)}
            >
              <option value="">{t("Featured", "ప్రత్యేకం")}</option>
              <option value="low">
                {t("Price · Low to high", "ధర పెరుగుతూ")}
              </option>
              <option value="high">
                {t("Price · High to low", "ధర తగ్గుతూ")}
              </option>
              <option value="area">{t("Largest first", "అధిక విస్తీర్ణం")}</option>
            </select>
          </>
        )}
        <button
          className="textlink"
          onClick={() => change("view", map ? "" : "map")}
        >
          {map ? <LayoutGrid /> : <Map />}
          {map ? t("List", "జాబితా") : t("Map", "పటం")}
        </button>
      </div>
      {items.some((p) => p.is_demo) && (
        <p className="small mb-5">
          {t(
            "Demo listings use representative images and approximate locations.",
            "నమూనా చిత్రాలు, ప్రాంతాలు సూచన కోసం మాత్రమే.",
          )}
        </p>
      )}
      {!bookmarks && (
        <div className="row flex-wrap gap-3 mb-6">
          <button
            className="textlink"
            onClick={() =>
              ask(
                pathname === "/rent"
                  ? "Rent"
                  : pathname === "/resale"
                    ? "Resale"
                    : "Buy",
              )
            }
          >
            {t("Tell us what you need", "మీ అవసరం చెప్పండి")} <ArrowRight />
          </button>
          <Link to="/sell" className="textlink">
            {t("Sell your property", "ఆస్తి అమ్మండి")} <ArrowRight />
          </Link>
        </div>
      )}
      <motion.div
        key={pathname + search}
        initial={{ opacity: 0.4 }}
        animate={{ opacity: 1 }}
      >
        {map && items.length ? (
          <Suspense fallback={<div className="loading" />}>
            <MapView items={items} />
          </Suspense>
        ) : (
          <Cards items={items} />
        )}
      </motion.div>
    </main>
  );
}
