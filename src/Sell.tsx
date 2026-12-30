import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { kinds, units, type Row } from "./domain";
import { api, Head, useBusy, useSite, DemoNote } from "./shared";
import { Confirmation, Upload } from "./Forms";
import { intake } from "../server/validation.mjs";
const fields: [string, string, (string | string[])?][] = [
  ["kind", "Property type", kinds],
  ["intent", "Sale type", ["Sell", "Resale", "Rent"]],
  ["location", "Location"],
  ["area", "Property area", "number"],
  ["unit", "Area unit", Object.keys(units)],
  ["price", "Expected price", "number"],
  ["dimensions", "Dimensions"],
  ["facing", "Facing"],
  ["road", "Road width"],
  ["beds", "Bedrooms", "number"],
  ["baths", "Bathrooms", "number"],
  ["approval", "Approval status"],
  ["description", "Description", "textarea"],
  ["name", "Full name"],
  ["phone", "Mobile number", "tel"],
  ["email", "Email (optional)", "email"],
  ["contact", "Preferred contact method", ["Call", "WhatsApp", "Email"]],
];
export default function Sell() {
  const { t, te, ask } = useSite(),
    [q] = useSearchParams(),
    [photos, set] = useState<string[]>([]),
    [step, go] = useState(0),
    [ref, done] = useState(""),
    { busy, error, run } = useBusy();
  const [r, edit] = useState<Row>({
    intent: q.get("intent") === "Resale" ? "Resale" : "Sell",
    unit: "sq. yd.",
    contact: "Call",
  });
  const labels = [
    "Property information",
    "Details",
    "Photos",
    "Owner details",
    "Review & submit",
  ].map((s, i) =>
    t(s, ["ఆస్తి సమాచారం", "వివరాలు", "చిత్రాలు", "యజమాని వివరాలు", "సమీక్ష"][i]),
  );
  function move(i: number) {
    go(i);
    window.scrollTo(0, 0);
  }
  return (
    <main className="wrap page">
      <Head
        label={t("List Your Property")}
        title={t(
          "Have a property to sell? Let's find the right buyer.",
          "ఆస్తి అమ్మాలనుకుంటున్నారా? సరైన కొనుగోలుదారుని వెతుకుదాం.",
        )}
      >
        <button className="textlink mt-4" onClick={() => ask(r.intent)}>
          {t("Prefer a quick enquiry?", "ముందుగా మాట్లాడాలా?")}
        </button>
      </Head>
      {ref ? (
        <>
          <Confirmation id={ref} />
          <p>
            {t(
              "Your submission is in the review queue. It is not publicly listed.",
              "మీ వివరాలు పరిశీలనలో ఉన్నాయి. ఇంకా ప్రచురించలేదు.",
            )}
          </p>
        </>
      ) : (
        <form
          className="panel max-w-4xl"
          onSubmit={(e) => {
            e.preventDefault();
            if (step < 4) return move(step + 1);
            run(async () => {
              const parsed = intake.property_submissions.safeParse(r);
              if (!parsed.success)
                throw Error("Check " + parsed.error.issues[0].path.join(" "));
              done(
                (
                  await api({
                    action: "submit",
                    table: "property_submissions",
                    record: parsed.data,
                    photos,
                  })
                ).id,
              );
            });
          }}
        >
          <DemoNote />
          <progress
            className="w-full accent-emerald-900"
            value={step + 1}
            max={5}
          />
          <h3>
            {step + 1} / 5 · {labels[step]}
          </h3>
          <div className="formGrid" key={step}>
            {fields.map(([k, label, kind], i) => {
              if (step === 4)
                return r[k] ? (
                  <div key={k}>
                    <b>{t(label)}</b>
                    <p className="break-words">{t(String(r[k]))}</p>
                  </div>
                ) : null;
              if ((i < 6 ? 0 : i < 13 ? 1 : 3) !== step) return null;
              const props = {
                value: r[k] || "",
                onChange: (e: any) => edit({ ...r, [k]: e.target.value }),
                required:
                  step !== 1 && (k !== "email" || r.contact === "Email"),
              };
              return (
                <label key={k} className={kind === "textarea" ? "full" : ""}>
                  {t(label)}
                  {Array.isArray(kind) ? (
                    <select {...props}>
                      <option value="">—</option>
                      {kind.map((x) => (
                        <option value={x} key={x}>
                          {t(x)}
                        </option>
                      ))}
                    </select>
                  ) : kind === "textarea" ? (
                    <textarea {...props} maxLength={2200} />
                  ) : (
                    <input
                      {...props}
                      type={kind || "text"}
                      maxLength={250}
                      minLength={k === "name" ? 2 : undefined}
                      min={step === 0 ? 1 : 0}
                      step={k === "area" ? 0.01 : 1}
                      pattern={
                        k === "phone"
                          ? "(?:\\+?91[ \\-]?)?[6-9][0-9]{9}"
                          : undefined
                      }
                    />
                  )}
                </label>
              );
            })}
            {step === 2 && <Upload photos={photos} onChange={set} te={te} />}
            {step === 4 && (
              <>
                <div className="buttons full">
                  {photos.map((x, i) => (
                    <img key={i} src={x} className="w-28" alt="" />
                  ))}
                </div>
                {["privacy", "consent"].map((k) => (
                  <label className="full check" key={k}>
                    <input
                      type="checkbox"
                      required
                      checked={!!r[k]}
                      onChange={(e) => edit({ ...r, [k]: e.target.checked })}
                    />
                    {k === "privacy" ? (
                      <Link target="_blank" className="underline" to="/privacy">
                        {t(
                          "I accept the privacy policy",
                          "గోప్యతా విధానానికి అంగీకరిస్తున్నాను",
                        )}
                      </Link>
                    ) : (
                      t(
                        "I consent to be contacted",
                        "నన్ను సంప్రదించడానికి అంగీకరిస్తున్నాను",
                      )
                    )}
                  </label>
                ))}
              </>
            )}
          </div>
          {error && <p className="error">{error}</p>}
          <div className="buttons">
            <button className="btn" disabled={busy}>
              {busy
                ? "…"
                : step === 4
                  ? t("Submit property", "నమోదు చేయండి")
                  : t("Continue", "కొనసాగించండి")}
            </button>
            {step > 0 && (
              <button
                type="button"
                className="btn line"
                onClick={() => move(step - 1)}
              >
                {t("Back", "వెనుకకు")}
              </button>
            )}
          </div>
        </form>
      )}
    </main>
  );
}
