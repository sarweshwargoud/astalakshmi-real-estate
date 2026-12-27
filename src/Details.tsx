import { Suspense, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Expand, Share2 } from "lucide-react";
import { Actions, Save, useSite, Modal, Empty, Disclaimer, WhatsApp } from "./shared";
import { Cards, MapView } from "./Catalogue";
import { docs, price } from "./domain";
export default function Details() {
  const { id } = useParams(),
    { properties, t, te, ask, contact } = useSite(),
    p = properties.find((x) => x.id === id),
    [current, set] = useState(0),
    [open, show] = useState(false),
    [share, setShare] = useState(false);
  if (!p)
    return (
      <main className="page">
        <Empty />
      </main>
    );
  const images = p.images || [],
    title = (te && p.titleTe) || p.title;
  const data = {
    kind: t("Property type"),
    area: t("Property area"),
    dimensions: t("Dimensions"),
    facing: t("Facing"),
    road: t("Road width"),
    beds: t("Bedrooms"),
    baths: t("Bathrooms"),
    furnishing: t("Furnishing", "ఫర్నిచర్"),
    parking: t("Parking", "పార్కింగ్"),
    amenities: t("Amenities", "సదుపాయాలు"),
    nearby: t("Nearby landmarks", "సమీప ప్రదేశాలు"),
    loan: t("Loan Assistance"),
  };
  function gallery(full: boolean) {
    return (
      <div className={"gallery " + (full ? "large" : "")}>
        <button className="w-full h-full" onClick={() => show(!full)}>
          <img src={images[current]} alt={title + " " + (current + 1)} />
          <Expand />
        </button>
        {images.length > 1 && (
          <div className="buttons">
            <button
              className="icon"
              aria-label="Previous"
              onClick={() => set((current + images.length - 1) % images.length)}
            >
              <ArrowLeft />
            </button>
            {current + 1} / {images.length}
            <button
              className="icon"
              aria-label="Next"
              onClick={() => set((current + 1) % images.length)}
            >
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
    );
  }
  return (
    <main className="wrap page">
      <div className="buttons small">
        <Link to="/">{t("Home")}</Link> /{" "}
        <Link to="/properties">{t("Properties")}</Link> / {t(p.location)}
      </div>
      {p.is_demo && (
        <p className="note">
          {t(
            "Demo Listing · Representative images and approximate location. All specifications are examples.",
            "నమూనా ఆస్తి · చిత్రాలు, వివరాలు, ప్రదేశం సూచన కోసం మాత్రమే.",
          )}
        </p>
      )}
      <div className="row my-6 flex-wrap">
        <div>
          <h1>{title}</h1>
          <p>
            {t(p.location)} · {t(p.status)} · {t(p.intent)}
          </p>
        </div>
        <div className="buttons">
          <Save p={p} />
          <button
            className="btn line"
            onClick={async () => {
              if (navigator.share) {
                try {
                  await navigator.share({ title, url: location.href });
                  return;
                } catch {}
              }
              setShare(true);
            }}
          >
            <Share2 />
            {t("Share", "పంచుకోండి")}
          </button>
        </div>
      </div>
      {share && (
        <Modal
          title={t("Share property", "ఆస్తి లింక్")}
          close={() => setShare(false)}
        >
          <input
            readOnly
            value={location.href}
            onFocus={(e) => e.target.select()}
          />
        </Modal>
      )}
      {open && (
        <Modal wide title={title} close={() => show(false)}>
          {gallery(true)}
        </Modal>
      )}
      <div className="detailGrid">
        <div>
          {gallery(false)}
          <h3>{t("About this property", "ఆస్తి వివరాలు")}</h3>
          <p>
            {te && (p.descriptionTe || p.is_demo)
              ? p.descriptionTe ||
                "ఈ ఆస్తి నమూనా మాత్రమే. సందర్శనకు ముందు స్థల కొలతలు, పత్రాల గురించి అడగండి."
              : p.description}
          </p>
          <dl>
            {Object.entries(data).map(([k, name]) => (
              <div key={k}>
                <dt>{name}</dt>
                <dd>
                  {k === "area"
                    ? p.area + " " + t(p.unit)
                    : k === "loan"
                      ? t(p.loan ? "Yes" : "No")
                      : te && p.is_demo && k === "nearby"
                        ? t(p.location) + " పట్టణ కేంద్రం"
                        : t(String(p[k] || "—"))}
                </dd>
              </div>
            ))}
          </dl>
          <h3>{t("Property documents", "ఆస్తి పత్రాలు")}</h3>
          <dl>
            {Object.entries(docs).map(([k, label]) => (
              <div key={k}>
                <dt>{t(label)}</dt>
                <dd>{t(p[k] || "Pending verification")}</dd>
              </div>
            ))}
          </dl>
          {p.evidence && <p>{p.evidence}</p>}
          <h3>{t("Location")}</h3>
          <Suspense fallback={<div className="loading" />}>
            <MapView items={[p]} />
          </Suspense>
        </div>
        <aside className="panel">
          <h3>
            {price(p.price, te)}
            {p.intent === "Rent" && t("/month", "/నెల")}
          </h3>
          <p>
            {t(
              "Price and availability are subject to confirmation.",
              "ధర, లభ్యత నిర్ధారించుకోవాలి.",
            )}
          </p>
          <button className="btn" onClick={() => ask("Schedule Visit", p)}>
            {t("Schedule Visit")}
          </button>
          <button className="btn" onClick={() => ask("Request Callback", p)}>
            {t("Request Callback")}
          </button>
          <button className="btn line" onClick={() => contact(false, p)}>
            {t("Call")}
          </button>
          <button className="btn line" onClick={() => contact(true, p)}>
            <WhatsApp />
            WhatsApp
          </button>
          {p.loan && (
            <>
              <Link
                className="textlink"
                to={"/loan-assistance?price=" + p.price}
              >
                {t("Estimate EMI", "వాయిదా లెక్కించండి")}
              </Link>
              <Disclaimer />
            </>
          )}
        </aside>
      </div>
      <h2 className="pt-12">{t("Similar properties", "ఇలాంటి ఆస్తులు")}</h2>
      <Cards
        items={properties
          .filter((x) => x.id !== id && !["Sold", "Rented"].includes(x.status))
          .sort((a, b) => Number(b.kind === p.kind) - Number(a.kind === p.kind))
          .slice(0, 3)}
      />
      <div className="mobileBar">
        <Actions p={p} />
      </div>
    </main>
  );
}
