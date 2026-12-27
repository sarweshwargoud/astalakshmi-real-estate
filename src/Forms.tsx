import { projects } from "./projects";
import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { api, useSite, useBusy, DemoNote } from "./shared";
import { intake } from "../server/validation.mjs";
import { type Row, type Property } from "./domain";
export function Confirmation({ id }: { id: string }) {
  const { t, data } = useSite();
  return (
    <div className="success" role="status">
      <h3>
        {data.demo
          ? t("Saved in local demo", "నమూనాలో నమోదు అయింది")
          : t("Request received", "అభ్యర్థన అందింది")}
      </h3>
      {t("Reference", "సూచన సంఖ్య")}{" "}
      <strong>ARE-{id.slice(0, 8).toUpperCase()}</strong>
      <DemoNote />
    </div>
  );
}
export function Enquiry({
  service,
  p,
  project,
  chooseProject,
}: {
  service: string;
  p?: Property;
  project?: string;
  chooseProject?: boolean;
}) {
  const { t } = useSite(),
    [ref, done] = useState(""),
    { busy, error, run } = useBusy(),
    loan = service === "Loan enquiry",
    visit = service === "Schedule Visit";
  const table = loan ? "loan_enquiries" : "enquiries";
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Row>({
    resolver: zodResolver(intake[table]) as unknown as Resolver<Row>,
    defaultValues: {
      ...(!loan && { service }),
      ...(p && { location: p.location, property_id: p.id }),
      ...((project || chooseProject) && {
        location: project ? project + " · Kongara Kalan" : "Kongara Kalan",
      }),
    },
  });
  const field = (
    key: string,
    label: string,
    type: string | string[] = "text",
  ) => (
    <label className={type === "textarea" ? "full" : ""}>
      {t(label)}
      {Array.isArray(type) ? (
        <select {...register(key)}>
          <option value="">—</option>
          {type.map((x) => (
            <option value={x} key={x}>
              {t(x)}
            </option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea {...register(key)} maxLength={2200} />
      ) : (
        <input
          type={type}
          {...register(key)}
          min={type === "number" ? 1 : undefined}
        />
      )}
      {errors[key] && (
        <small className="error block">
          {key === "phone"
            ? t("Enter a valid Indian mobile number", "సరైన మొబైల్ నంబర్ ఇవ్వండి")
            : key === "visit"
              ? t("Select a future time", "రాబోయే సమయం ఎంచుకోండి")
              : t("Check this field", "వివరాలు సరిచూడండి")}
        </small>
      )}
    </label>
  );
  if (ref) return <Confirmation id={ref} />;
  return (
    <form
      noValidate
      onSubmit={handleSubmit((record) =>
        run(async () =>
          done((await api({ action: "submit", table, record })).id),
        ),
      )}
    >
      {p && (
        <b>
          {p.title} · {t(p.location)}
        </b>
      )}
      {(chooseProject || project) && (
        <p>
          {t(
            "Kongara Kalan · Select a project and include any plot numbers in your message.",
            "కొంగర కలాన్ · ప్రాజెక్ట్ ఎంచుకుని మీకు నచ్చిన ప్లాట్ల సంఖ్యలు సందేశంలో రాయండి.",
          )}
        </p>
      )}
      <DemoNote />
      <div className="formGrid">
        {field("name", "Full name")}
        {field("phone", "Mobile number", "tel")}
        {field("email", "Email (optional)", "email")}
        {loan ? (
          <>
            {field("preferred", "Preferred property")}
            {field("amount", "Required loan amount", "number")}
            {field("employment", "Employment category", [
              "Salaried",
              "Self-employed",
              "Other",
            ])}
            {field("callback", "Preferred callback time")}
          </>
        ) : (
          <>
            {visit
              ? field("visit", "Visit date and time (IST)", "datetime-local")
              : field("service", "Interested service", [
                  ...new Set([
                    service,
                    "Buy",
                    "Sell",
                    "Resale",
                    "Rent",
                    "Property Consultation",
                    "Request Callback",
                  ]),
                ])}
            {chooseProject || project ? (
              <label>
                {t("Project", "ప్రాజెక్ట్")}
                <select {...register("location")}>
                  <option value="Kongara Kalan">
                    {t("Both projects", "రెండు ప్రాజెక్టులు")}
                  </option>
                  {projects.map((x) => (
                    <option key={x.slug} value={x.name + " · Kongara Kalan"}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              field("location", "Preferred location")
            )}
            {field("budget", "Budget")}
            {field("message", "Message", "textarea")}
          </>
        )}
        <input
          hidden
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
        <label className="check full">
          <input type="checkbox" {...register("consent")} />
          {t(
            "I agree to be contacted about this request.",
            "ఈ అభ్యర్థన గురించి నన్ను సంప్రదించడానికి అంగీకరిస్తున్నాను.",
          )}
        </label>
        {errors.consent && (
          <small className="error full">
            {t("Consent required", "సమ్మతి అవసరం")}
          </small>
        )}
      </div>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button disabled={busy} className="btn">
        {busy ? "…" : t("Submit enquiry", "అభ్యర్థన పంపండి")}
        <ArrowRight />
      </button>
    </form>
  );
}
export async function compress(file: File | Blob) {
  if (
    file.size > 10000000 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  )
    throw Error("Use JPG, PNG or WebP files under 10 MB");
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas"),
    scale = Math.min(1, 1500 / Math.max(img.width, img.height));
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.toDataURL("image/webp", 0.8);
}
export function Upload({
  photos,
  onChange,
  te = false,
  limit = 8,
}: {
  photos: string[];
  onChange: (p: string[]) => void;
  te?: boolean;
  limit?: number;
}) {
  const { busy, error, run } = useBusy();
  function move(i: number, n: number) {
    const next = photos.slice();
    next.splice(n, 0, ...next.splice(i, 1));
    onChange(next);
  }
  return (
    <div className="full my-4">
      <label>
        {te ? "చిత్రాలు ఎంచుకోండి" : "Add photos"} · JPG, PNG, WebP
        <input
          type="file"
          multiple={limit > 1}
          disabled={busy}
          accept="image/jpeg,image/webp,image/png"
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = "";
            run(async () => {
              if (files.length + photos.length > limit)
                throw Error("Maximum " + limit + " images");
              const all = photos.slice();
              for (const f of files) all.push(await compress(f));
              if (all.join("").length > 3900000)
                throw Error("Please use smaller photos");
              onChange(all);
            });
          }}
        />
      </label>
      {busy && "…"}
      {error && <p className="error">{error}</p>}
      <div className="buttons">
        {photos.map((url, i) => (
          <div key={i} className="my-3">
            <img
              className="w-36 h-24 object-cover"
              alt={"Photo " + (i + 1)}
              src={url}
            />
            <button
              type="button"
              className="icon"
              aria-label="Move left"
              disabled={!i}
              onClick={() => move(i, i - 1)}
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              className="icon"
              aria-label="Move right"
              disabled={i === photos.length - 1}
              onClick={() => move(i, i + 1)}
            >
              <ArrowRight />
            </button>
            <button
              className="icon"
              aria-label="Remove"
              type="button"
              onClick={() => onChange(photos.filter((_, j) => j !== i))}
            >
              <X />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
