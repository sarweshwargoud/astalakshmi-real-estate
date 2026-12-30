import { useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BadgeIndianRupee,
  CalendarCheck,
  ClipboardCheck,
  FileCheck2,
  Handshake,
  House,
  KeyRound,
  MapPinned,
  MessagesSquare,
  Megaphone,
  Pause,
  Play,
  Search,
  Star,
  type LucideIcon,
} from "lucide-react";
import { Reveal, useSite } from "./shared";
import type { Copy } from "./projects";
import type { Row } from "./domain";
import "./trust.css";

type Card = [LucideIcon, Copy, Copy];

const benefits: Card[] = [
  [
    MessagesSquare,
    ["Personal guidance", "వ్యక్తిగత సలహా"],
    [
      "Tell us your budget, preferred neighbourhood and timeline. We’ll help narrow down your options.",
      "మీ బడ్జెట్, నచ్చిన ప్రాంతం, సమయం చెప్పండి. మీకు సరిపోయే ఆస్తులను ఎంచుకోవడంలో సహాయపడతాం.",
    ],
  ],
  [
    MapPinned,
    ["Local knowledge", "స్థానిక పరిజ్ఞానం"],
    [
      "Compare plot sizes, road access and nearby landmarks in South Hyderabad and around Bharat Future City.",
      "దక్షిణ హైదరాబాద్, భారత్ ఫ్యూచర్ సిటీ పరిసరాల్లో ప్లాట్ల కొలతలు, రహదారులు, సమీప ప్రదేశాలను పోల్చండి.",
    ],
  ],
  [
    CalendarCheck,
    ["Guided site visits", "స్థల సందర్శనలు"],
    [
      "Choose a convenient time. We’ll check with the owner and confirm where to meet before you travel.",
      "మీకు అనువైన సమయం చెప్పండి. యజమానితో మాట్లాడి సందర్శన సమయం, కలిసే చోటు నిర్ధారిస్తాం.",
    ],
  ],
  [
    FileCheck2,
    ["Document support", "పత్రాల సమన్వయం"],
    [
      "We’ll help you request the layout and ownership records from the seller for your lawyer to review.",
      "మీ న్యాయవాది పరిశీలన కోసం విక్రేత నుంచి లేఅవుట్, యాజమాన్య పత్రాలు కోరడంలో సహాయపడతాం.",
    ],
  ],
];

const buying: Card[] = [
  [
    Search,
    ["Shortlist properties", "ఆస్తుల ఎంపిక"],
    [
      "Share your priorities and compare homes or plots within your budget.",
      "మీ అవసరాలు చెప్పి బడ్జెట్‌కు సరిపోయే ఇళ్లు లేదా ప్లాట్లను పోల్చండి.",
    ],
  ],
  [
    ClipboardCheck,
    ["Visit and review", "సందర్శన, పరిశీలన"],
    [
      "Visit the site and request the documents you need for an independent review.",
      "స్థలాన్ని సందర్శించి స్వతంత్ర పరిశీలనకు అవసరమైన పత్రాలను కోరండి.",
    ],
  ],
  [
    BadgeIndianRupee,
    ["Discuss the price", "ధరపై చర్చ"],
    [
      "Negotiate with the owner and explore loan options if you need financing.",
      "యజమానితో ధరపై చర్చించి అవసరమైతే రుణ అవకాశాలు తెలుసుకోండి.",
    ],
  ],
  [
    KeyRound,
    ["Plan the handover", "స్వాధీనం"],
    [
      "Complete the agreement and registration, then take possession on the agreed date.",
      "ఒప్పందం, రిజిస్ట్రేషన్ పూర్తి చేసి నిర్ణయించిన తేదీన ఆస్తిని స్వాధీనం చేసుకోండి.",
    ],
  ],
];

const selling: Card[] = [
  [
    House,
    ["Share your details", "ఆస్తి వివరాలు"],
    [
      "Send your property details, asking price and photos for review.",
      "పరిశీలన కోసం ఆస్తి వివరాలు, ధర, ఫోటోలు పంపండి.",
    ],
  ],
  [
    Megaphone,
    ["Reach buyers", "కొనుగోలుదారుల పరిచయం"],
    [
      "Once the listing is ready, we’ll promote it and coordinate buyer enquiries.",
      "ప్రకటన సిద్ధమయ్యాక ప్రచారం చేసి కొనుగోలుదారుల విచారణలను సమన్వయం చేస్తాం.",
    ],
  ],
  [
    CalendarCheck,
    ["Arrange visits", "సందర్శనలు"],
    [
      "Choose viewing times, meet interested buyers and discuss their offers.",
      "సమయం నిర్ణయించి కొనుగోలుదారులకు ఆస్తిని చూపించి ధరపై చర్చించండి.",
    ],
  ],
  [
    Handshake,
    ["Complete the sale", "అమ్మకం పూర్తి"],
    [
      "Agree on the terms and coordinate the paperwork, registration and handover.",
      "షరతులు ఖరారు చేసి పత్రాలు, రిజిస్ట్రేషన్, ఆస్తి అప్పగింతను పూర్తి చేయండి.",
    ],
  ],
];

function InfoCards({
  cards,
  numbered = false,
}: {
  cards: Card[];
  numbered?: boolean;
}) {
  const { t } = useSite();
  const List = numbered ? "ol" : "ul";
  return (
    <List className="trustCards">
      {cards.map(([Icon, title, description], index) => (
        <li key={title[0]}>
          {numbered && <span aria-hidden="true">0{index + 1}</span>}
          <Icon aria-hidden="true" />
          <h3>{t(...title)}</h3>
          <p>{t(...description)}</p>
        </li>
      ))}
    </List>
  );
}

export function Advantages() {
  const { t } = useSite();
  return (
    <section className="trustSection advantages" id="why-us">
      <div className="wrap">
        <Reveal className="sectionIntro">
          <div className="eyebrow">
            {t("The Ashtalakshmi advantage", "అష్టలక్ష్మి ప్రత్యేకత")}
          </div>
          <h2>{t("Why choose Ashtalakshmi?", "అష్టలక్ష్మిని ఎందుకు ఎంచుకోవాలి?")}</h2>
        </Reveal>
        <Reveal>
          <InfoCards cards={benefits} />
        </Reveal>
      </div>
    </section>
  );
}

export function Journey() {
  const { t } = useSite();
  const [seller, setSeller] = useState(false);
  return (
    <section className="trustSection journey wrap" id="process">
      <Reveal className="sectionIntro">
        <div className="eyebrow">{t("Our process", "మా విధానం")}</div>
        <h2>{t("How it works", "ఎలా జరుగుతుంది")}</h2>
      </Reveal>
      <div
        className="journeySwitch"
        role="group"
        aria-label={t("Property journey", "ఆస్తి ప్రక్రియ")}
      >
        <button aria-pressed={!seller} onClick={() => setSeller(false)}>
          {t("For buyers", "కొనుగోలుదారులు")}
        </button>
        <button aria-pressed={seller} onClick={() => setSeller(true)}>
          {t("For sellers", "విక్రేతలు")}
        </button>
      </div>
      <Reveal>
        <InfoCards cards={seller ? selling : buying} numbered />
      </Reveal>
      <p>
        {t(
          "Legal ownership transfers through the applicable registration process. The website only coordinates your enquiry.",
          "యాజమాన్య బదిలీ రిజిస్ట్రేషన్ ద్వారా మాత్రమే జరుగుతుంది. ఈ వెబ్‌సైట్ సమాచారం కోసం మాత్రమే.",
        )}
      </p>
    </section>
  );
}

// These examples stay separate from customer records and never mix with them.
const examples = [
  [
    "plot",
    "Kongara Kalan",
    "I could compare the two layouts side by side before deciding which plots to visit.",
    "స్థల సందర్శనకు ముందే రెండు లేఅవుట్లను పక్కపక్కన పోల్చగలిగాను.",
  ],
  [
    "home",
    "Adibatla",
    "We had one afternoon for viewings. The meeting points and timings were clear.",
    "మాకు ఒక మధ్యాహ్నమే సమయం ఉంది. కలిసే చోటు, సమయం ముందే తెలిసాయి.",
  ],
  [
    "plot",
    "Shamshabad",
    "The plot numbers on my shortlist matched the ones we looked at during our visit.",
    "నేను ఎంచుకున్న ప్లాట్లను పటం ఆధారంగా స్థలంలో చూసుకున్నాను.",
  ],
  [
    "home",
    "Kompally",
    "We talked through our monthly budget before making a list of homes to see.",
    "ఇళ్లను ఎంచుకునే ముందు మా నెలవారీ బడ్జెట్ గురించి మాట్లాడుకున్నాం.",
  ],
  [
    "plot",
    "Ibrahimpatnam",
    "Checking the approach roads in person helped us decide between the two sites.",
    "రెండు స్థలాలకు వెళ్లే రహదారులు చూసి నిర్ణయం తీసుకున్నాం.",
  ],
  [
    "seller",
    "Gachibowli",
    "I shared the location and photos once and could arrange visits around my work hours.",
    "వివరాలు, ఫోటోలు పంపి నా పని వేళలకు అనుగుణంగా సందర్శనలు ఏర్పాటు చేసుకున్నాను.",
  ],
  [
    "plot",
    "Kokapet",
    "We knew which documents to ask the seller for before speaking to our lawyer.",
    "న్యాయవాదిని కలిసే ముందు విక్రేతను ఏ పత్రాలు అడగాలో తెలుసుకున్నాం.",
  ],
  [
    "home",
    "Miyapur",
    "The shortlist helped us spend the weekend looking only at homes in our price range.",
    "వారాంతంలో మా బడ్జెట్‌కు సరిపోయే ఇళ్లు మాత్రమే చూసేందుకు జాబితా ఉపయోగపడింది.",
  ],
];

function ReviewCard({ item, sample }: { item: Row; sample: boolean }) {
  const { t } = useSite();
  const rating = Number(item.rating);
  return (
    <figure>
      <div className="storyRating">
        <span
          role="img"
          aria-label={t(`${rating} out of 5 stars`, `5లో ${rating} రేటింగ్`)}
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              aria-hidden="true"
              fill={n <= rating ? "currentColor" : "none"}
            />
          ))}
        </span>
        {sample && <small>{t("Demo", "నమూనా")}</small>}
      </div>
      <blockquote>“{item.review}”</blockquote>
      <figcaption>
        {item.images?.[0] ? (
          <img loading="lazy" src={item.images[0]} alt="" />
        ) : (
          <span aria-hidden="true">{item.name?.trim().charAt(0)}</span>
        )}
        <div>
          <strong>{item.name}</strong>
          <small>
            {[item.location, item.kind]
              .filter(Boolean)
              .map((x) => t(x))
              .join(" · ")}
          </small>
        </div>
      </figcaption>
    </figure>
  );
}

export function Reviews() {
  const { data, t } = useSite();
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const list = useRef<HTMLDivElement>(null);
  const published: Row[] = data.testimonials.filter(
    (r: Row) => r.published && r.genuine && r.consent,
  );
  const sample = published.length === 0;
  const reviews = sample
    ? examples.map(([role, location, en, te], i) => ({
        id: location,
        name:
          role === "seller"
            ? t("Property seller", "ఆస్తి విక్రేత")
            : role === "home"
              ? t("Home buyer", "ఇంటి కొనుగోలుదారు")
              : t("Plot buyer", "ప్లాటు కొనుగోలుదారు"),
        location,
        rating: i % 3 ? 5 : 4,
        review: t(en, te),
      }))
    : published;
  const moving = reviews.length >= 4 && !reduced;
  const split =
    reviews.length >= 8 ? Math.ceil(reviews.length / 2) : reviews.length;
  const lanes = [reviews.slice(0, split), reviews.slice(split)].filter(
    (row) => row.length,
  );
  function scroll(direction: number) {
    const row = list.current;
    if (!row) return;
    const step =
      row.children[1].getBoundingClientRect().left -
      row.children[0].getBoundingClientRect().left;
    const end = row.scrollWidth - row.clientWidth;
    const next = row.scrollLeft + direction * step;
    row.scrollTo({
      left:
        direction > 0 && row.scrollLeft >= end - 2
          ? 0
          : direction < 0 && row.scrollLeft < 2
            ? end
            : next,
      behavior: reduced ? "instant" : "smooth",
    });
  }
  return (
    <section
      id="reviews"
      data-nosnippet={sample ? "" : undefined}
      className={`trustSection stories${moving ? " moving" : ""}`}
    >
      <Reveal className="sectionIntro">
        <div className="eyebrow">
          {sample ? t("Demo", "డెమో") : t("Client stories", "ఖాతాదారుల మాటలు")}
        </div>
        <h2>
          {sample
            ? t("Sample reviews", "నమూనా సమీక్షలు")
            : t("What our clients say", "మా ఖాతాదారుల అభిప్రాయాలు")}
        </h2>
        {sample && (
          <p>
            {t(
              "These fictional examples show how client reviews and ratings will appear.",
              "సమీక్షలు, రేటింగ్‌లు ఎలా కనిపిస్తాయో చూపేందుకు రూపొందించిన కల్పిత ఉదాహరణలు ఇవి.",
            )}
          </p>
        )}
      </Reveal>
      {moving && (
        <div className="storyLoop" data-paused={paused}>
          {lanes.map((row, n) => (
            <div className="storyLane" key={n}>
              <div
                className="storyTrack"
                style={{ animationDuration: row.length * 10 + "s" }}
              >
                {[0, 1].map((copy) => (
                  <div key={copy} aria-hidden={copy === 1}>
                    {row.map((item) => (
                      <ReviewCard key={item.id} item={item} sample={sample} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <button
            className="storyControl"
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play /> : <Pause />}
            {paused
              ? t("Play reviews", "కొనసాగించండి")
              : t("Pause reviews", "ఆపండి")}
          </button>
        </div>
      )}
      <div className="manualStories wrap">
        <div className="storyList" ref={list}>
          {reviews.map((item) => (
            <ReviewCard key={item.id} item={item} sample={sample} />
          ))}
        </div>
        {reviews.length > 1 && (
          <div className={`storyArrows count${Math.min(reviews.length, 4)}`}>
            <button
              className="icon"
              aria-label={t("Previous review", "మునుపటి సమీక్ష")}
              onClick={() => scroll(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              className="icon"
              aria-label={t("Next review", "తదుపరి సమీక్ష")}
              onClick={() => scroll(1)}
            >
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
