import { AboutIntro, Portfolio } from "./Portfolio";
import { Link, useLocation } from "react-router-dom";
import { Founder, Deals } from "./Home";
import { Journey } from "./Trust";
import { Enquiry } from "./Forms";
import { Head, useSite, Disclaimer } from "./shared";
export default function Pages() {
  const { pathname } = useLocation(),
    { t, cfg, contact } = useSite();
  if (pathname === "/completed-deals")
    return (
      <main className="pt-20">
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
                "Your Land. Your Home. Your Future.",
                "మీ స్థలం. మీ ఇల్లు. మీ భవిష్యత్తు.",
              )}
            </h1>
            <p>
              {t(
                "Independent property guidance across Hyderabad and the surrounding areas.",
                "హైదరాబాద్ పరిసరాల్లో ఆస్తుల ఎంపికకు వ్యక్తిగత మార్గదర్శకత్వం.",
              )}
            </p>
          </div>
        </div>
        <AboutIntro />
        <Founder />
        <Portfolio />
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
          <div>
            <h3>Tulla Dananjaya Goud</h3>
            <p>
              {t(
                "Founder & Real Estate Consultant",
                "వ్యవస్థాపకుడు, రియల్ ఎస్టేట్ సలహాదారు",
              )}
            </p>
            <dl>
              {[
                ["Office address", "కార్యాలయం", "address"],
                ["Call", "ఫోన్", "phone"],
                ["WhatsApp", "WhatsApp", "whatsapp"],
                ["Email", "ఈమెయిల్", "email"],
                ["Business hours (IST)", "పని వేళలు", "hours"],
              ].map(([k, v, f]) => (
                <div key={k}>
                  <dt>{t(k, v)}</dt>
                  <dd>{cfg[f] || t("To be confirmed", "ఇంకా నిర్ధారించలేదు")}</dd>
                </div>
              ))}
            </dl>
            <div className="buttons">
              <button className="btn" onClick={() => contact(false)}>
                {t("Call")}
              </button>
              <button className="btn line" onClick={() => contact(true)}>
                WhatsApp
              </button>
            </div>
            <a
              target="_blank"
              rel="noreferrer"
              className="textlink my-6"
              href={
                "https://www.google.com/maps/search/?api=1&query=" +
                encodeURIComponent(cfg.address || "Hyderabad Telangana")
              }
            >
              {cfg.address
                ? t("Office map", "కార్యాలయ పటం")
                : t("Hyderabad service area map", "హైదరాబాద్ సేవా ప్రాంతం")}{" "}
              ↗
            </a>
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
          "Brokerage and registration",
          "Agree any brokerage fee, payer and payment schedule in writing before proceeding. Enquiries do not create agreements. Ownership transfers through applicable registration. This website does not take payments, hold funds or process loans.",
          "కమీషన్, రిజిస్ట్రేషన్",
          "కమీషన్, చెల్లింపు వివరాలను ముందుగానే లిఖితపూర్వకంగా నిర్ణయించండి. విచారణ ఒప్పందం కాదు. రిజిస్ట్రేషన్ ద్వారానే యాజమాన్యం మారుతుంది. ఇక్కడ చెల్లింపులు, రుణ ప్రక్రియ జరగవు.",
        ],
      ];
  return (
    <main className="wrap page">
      <Head
        label="Ashtalakshmi Real Estates"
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
