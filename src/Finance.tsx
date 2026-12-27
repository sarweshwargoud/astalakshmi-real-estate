import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Pie, PieChart, ResponsiveContainer } from "recharts";
import { emi, rupees } from "./domain";
import { Head, Disclaimer, useSite } from "./shared";
import { Enquiry } from "./Forms";
export default function Finance() {
  const { t } = useSite(),
    [q] = useSearchParams(),
    initial = Math.max(1, Math.min(1e10, Number(q.get("price")) || 5000000));
  const [values, set] = useState([
    initial,
    initial * 0.2,
    initial * 0.8,
    8.5,
    20,
  ]);
  const [value, , loan, rate, years] = values;
  const { monthly, interest, total, ratio } = emi(loan, rate, years, value);
  const limits = [Math.max(30000000, initial), value, value, 25, 40],
    mins = [1, 0, 0, 0, 1];
  function update(i: number, x: number) {
    const v = values.slice();
    v[i] = Math.min(
      i === 0 ? 1e10 : limits[i],
      Math.max(i === 4 ? 0 : mins[i], i === 3 ? x : Math.round(x)),
    );
    if (i === 0 && x === 0) v[0] = 0;
    if (i === 2) v[1] = v[0] - v[2];
    if (i <= 1) {
      v[1] = Math.min(v[0], v[1]);
      v[2] = v[0] - v[1];
    }
    set(v);
  }
  const labels = [
    t("Property price", "ఆస్తి ధర"),
    t("Down payment", "ముందస్తు చెల్లింపు"),
    t("Loan amount", "రుణం"),
    t("Annual interest (%)", "వార్షిక వడ్డీ (%)"),
    t("Tenure (years)", "కాలపరిమితి (సంవత్సరాలు)"),
  ];
  return (
    <main className="wrap page">
      <Head
        label={t("Loan Assistance")}
        title={t(
          "Your dream property, with flexible financing possibilities.",
          "మీ కలల ఆస్తికి రుణ అవకాశాలు.",
        )}
      >
        <p>
          {t(
            "Explore loan-assisted property deals and financing guidance based on your eligibility and property requirements.",
            "మీ అర్హత, ఆస్తి అవసరాలకు అనుగుణంగా రుణ మార్గాలు తెలుసుకోండి.",
          )}
        </p>
      </Head>
      <div className="panel split">
        <div>
          <h3>{t("EMI calculator", "నెలవారీ వాయిదా")}</h3>
          {labels.map((label, i) => (
            <div className="control" key={label}>
              <label className="row">
                {label}
                <input
                  type="number"
                  min={mins[i]}
                  max={i === 0 ? 1e10 : limits[i]}
                  step={i === 3 ? 0.1 : 1}
                  value={values[i] || ""}
                  placeholder="0"
                  onChange={(e) => update(i, +e.target.value)}
                  onBlur={() => {
                    if (!values[i]) update(i, mins[i]);
                  }}
                />
              </label>
              <input
                type="range"
                aria-label={label + " slider"}
                min={i === 0 ? 0 : mins[i]}
                max={limits[i]}
                step={i === 3 ? 0.1 : i === 4 ? 1 : 10000}
                value={values[i]}
                onChange={(e) => update(i, +e.target.value)}
              />
            </div>
          ))}
        </div>
        <div className="tinted chart">
          <div className="ring">
            <ResponsiveContainer width="100%" height={232}>
              <PieChart>
                <Pie
                  data={[
                    { v: loan, fill: "var(--accent)" },
                    { v: interest || 0, fill: "#526c93" },
                  ]}
                  dataKey="v"
                  innerRadius={89}
                  outerRadius={107}
                  stroke="none"
                  isAnimationActive={false}
                />
              </PieChart>
            </ResponsiveContainer>
            <div>
              {t("Monthly EMI", "నెలవారీ వాయిదా")}
              <h3>{years ? rupees(monthly) : "—"}</h3>
            </div>
          </div>
          {[
            t("Principal", "అసలు"),
            t("Interest", "వడ్డీ"),
            t("Total repayment", "మొత్తం చెల్లింపు"),
            t("Loan to value", "రుణ శాతం"),
          ].map((x, i) => (
            <div key={x} className="row">
              {x}
              <b>
                {!years
                  ? "—"
                  : i === 3
                    ? ratio.toFixed(1) + "%"
                    : rupees([loan, interest, total][i])}
              </b>
            </div>
          ))}
          <p className="small">
            {t(
              "Illustrative estimate only. This is not a loan offer.",
              "ఇది అంచనా మాత్రమే. రుణ ప్రతిపాదన కాదు.",
            )}
          </p>
        </div>
      </div>
      <section className="split block">
        <div>
          <h2>{t("Loan enquiry", "రుణ విచారణ")}</h2>
          <ul className="list-disc ml-5 mb-6 leading-9">
            {[
              "Home loan assistance",
              "Residential plot loan assistance",
              "Property financing consultation",
              "Loan eligibility guidance",
              "EMI estimation",
              "Documentation guidance",
            ].map((x, i) => (
              <li key={x}>
                {t(
                  x,
                  [
                    "గృహ రుణ సహాయం",
                    "నివాస స్థల రుణ సహాయం",
                    "ఆస్తి రుణ సలహా",
                    "రుణ అర్హత మార్గదర్శకత్వం",
                    "వాయిదా అంచనా",
                    "పత్రాలపై సలహా",
                  ][i],
                )}
              </li>
            ))}
          </ul>
          <Disclaimer />
          <Link to="/buy?loan=yes" className="textlink mt-4">
            {t("View listings with loan assistance", "రుణ సహాయం ఉన్న ఆస్తులు")} ↗
          </Link>
        </div>
        <div className="panel">
          <Enquiry service="Loan enquiry" />
        </div>
      </section>
    </main>
  );
}
