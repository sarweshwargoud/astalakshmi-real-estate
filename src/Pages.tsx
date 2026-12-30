import { OfficeLocation, OfficePhones } from "./OfficeDetails";
import { indianMobile } from "./office";
import { AboutIntro, Portfolio } from "./Portfolio";
import { Link, useLocation } from "react-router-dom";
import { Founder, Deals } from "./Home";
import { Journey } from "./Trust";
import { Enquiry } from "./Forms";
import { Head, useSite, Disclaimer, WhatsApp } from "./shared";
export default function Pages() {
  const { pathname } = useLocation(),
    { t, cfg, contact } = useSite();
  if (pathname === "/completed-deals")
    return (
      <main className="pt-20">
        <Portfolio page />
        <Deals all />
      </main>
    );
  if (pathname === "/about")
    return (
      <main className="projectIndex aboutPage">
        <div className="tinted aboutBanner">
          <div className="wrap">
            <div className="eyebrow">{t("About")}</div>
            <h1>
              {t(
                "Your Property. Our Priority.",
                "మీ ఆస్తి. మా ప్రాధాన్యం.",
              )}
            </h1>
            <p>
              {t(
                "Land, plots, flats and homes for sale, resale and rent across South Hyderabad and around Bharat Future City.",
                "దక్షిణ హైదరాబాద్, భారత్ ఫ్యూచర్ సిటీ ప్రాంతంలో భూములు, ప్లాట్లు, ఫ్లాట్లు, ఇళ్ల కొనుగోలు, అమ్మకం, అద్దె సేవలు.",
              )}
            </p>
          </div>
        </div>
        <AboutIntro />
        <Founder />
        <Journey />
      </main>
    );
  if (pathname === "/contact")
    return (
      <main className="wrap page">
        <Head
          label={t("Contact Us")}
          title={t(
            "Let's talk about your property.",
            "మీ ఆస్తి గురించి మాట్లాడుకుందాం.",
          )}
        />
        <div className="split contact">
          <div id="office">
            <div className="eyebrow">{t("Office location", "కార్యాలయం")}</div>
            <OfficeLocation />
            <h3>{t("Tulla Dananjay Goud", "తుళ్ల ధనంజయ్ గౌడ్")}</h3>
            <p>
              {t(
                "Contact me to buy, sell, resell or rent in South Hyderabad and around Bharat Future City.",
                "ప్లాట్లు, భూములు, ఇళ్ల కొనుగోలు లేదా అమ్మకం కోసం నన్ను సంప్రదించండి.",
              )}
            </p>
            <OfficePhones />
            {cfg.hours && (
              <p>
                {t("Business hours (IST)", "పని వేళలు")} · {cfg.hours}
              </p>
            )}
            {cfg.email && (
              <a className="textlink" href={"mailto:" + cfg.email}>
                {cfg.email}
              </a>
            )}
            {indianMobile(cfg.whatsapp) && (
              <button className="btn line" onClick={() => contact(true)}>
                <WhatsApp />
                WhatsApp
              </button>
            )}
          </div>
          <div className="panel">
            <Enquiry service="Property Consultation" />
          </div>
        </div>
      </main>
    );
  const privacy = pathname === "/privacy";
  if (!privacy && pathname !== "/terms")
    return (
      <main className="wrap page">
        <h1>404</h1>
        <Link to="/">{t("Home")}</Link>
      </main>
    );
  const rows = privacy
    ? [
        [
          "What we collect",
          "Your name, phone number, optional email and details you choose to submit help us respond to your enquiry. Property submissions may include photos. Do not send identity documents or financial statements.",
          "సేకరించే సమాచారం",
          "మీ పేరు, ఫోన్, ఈమెయిల్, ఆస్తి వివరాలు, చిత్రాలను మీ అభ్యర్థన కోసం ఉపయోగిస్తాము. గుర్తింపు లేదా ఆర్థిక పత్రాలు పంపవద్దు.",
        ],
        [
          "How we use it",
          "We use your information to coordinate callbacks, visits, listing reviews and requested services. We ask before sharing contact details with buyers, sellers or lenders. Only submit photos you have permission to publish.",
          "వినియోగం",
          "కాల్‌లు, సందర్శనలు, ఆస్తి పరిశీలన కోసం వివరాలు ఉపయోగిస్తాము. ఇతరులకు అందించే ముందు మీ అనుమతి కోరుతాము. ప్రచురణకు అనుమతి ఉన్న చిత్రాలనే పంపండి.",
        ],
        [
          "Storage and choices",
          "Saved properties and language preferences stay in your browser. We retain enquiry records for service and recordkeeping needs. Contact us to withdraw consent, correct details or request deletion. Hosting providers process site data. Maps and WhatsApp connect to external providers when used.",
          "నిల్వ, మీ ఎంపికలు",
          "ఎంచుకున్న ఆస్తులు, భాష మీ బ్రౌజర్‌లో ఉంటాయి. సేవలు, రికార్డుల కోసం విచారణ వివరాలు ఉంచుతాము. సమ్మతి ఉపసంహరణ, సవరణ, తొలగింపు కోసం సంప్రదించండి. మ్యాప్స్, వాట్సాప్ బాహ్య సేవలు.",
        ],
      ]
    : [
        [
          "Property information",
          "Confirm prices, availability, area, approvals, ownership and documents independently before making a decision. Demo listings and transactions are fictional. Images marked representative are illustrative. No investment return is promised.",
          "ఆస్తి సమాచారం",
          "ధర, లభ్యత, విస్తీర్ణం, అనుమతులు, యాజమాన్యం, పత్రాలు స్వతంత్రంగా నిర్ధారించుకోండి. నమూనా వివరాలు కల్పితం. లాభాలకు హామీ లేదు.",
        ],
        [
          "Service fees and registration",
          "Agree any service fee, payer and payment schedule in writing before proceeding. Enquiries do not create agreements. Ownership transfers through applicable registration. This website does not take payments, hold funds or process loans.",
          "సేవా రుసుము, రిజిస్ట్రేషన్",
          "సేవా రుసుము, చెల్లింపు వివరాలను ముందుగానే లిఖితపూర్వకంగా నిర్ణయించండి. విచారణ ఒప్పందం కాదు. రిజిస్ట్రేషన్ ద్వారానే యాజమాన్యం మారుతుంది. ఇక్కడ చెల్లింపులు, రుణ ప్రక్రియ జరగవు.",
        ],
      ];
  return (
    <main className="wrap page">
      <Head
        label="Ashtalakshmi Infra Developers"
        title={t(privacy ? "Privacy Policy" : "Terms and Conditions")}
      />
      <div className="max-w-3xl">
        {rows.map(([a, b, c, d]) => (
          <section className="mb-8" key={a}>
            <h3>{t(a, c)}</h3>
            <p>{t(b, d)}</p>
          </section>
        ))}
        {!privacy && <Disclaimer />}
        <Link className="btn mt-8" to="/contact">
          {t("Contact Us")}
        </Link>
      </div>
    </main>
  );
}
