import { projects, art } from "./projects";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { LogOut, Plus, Download } from "lucide-react";
import { api, useBusy, Modal, WhatsApp } from "./shared";
import { Upload, compress } from "./Forms";
import { financials, rupees, type Row } from "./domain";
import {
  defaults,
  sections,
  fields,
  summary,
  pipeline,
  toCSV,
} from "./adminFields";
import "./admin.css";
type Edit = { table: string; record: Row; source?: Row };
const time = (d: string) =>
  new Date(d).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
function Overview({ d }: { d: Row }) {
  const list: Row[] = d.properties,
    tx: Row[] = d.transactions.filter(
      (x: Row) => !x.is_demo && x.status !== "Cancelled",
    ),
    finance = tx.map((t) => financials(t, d.transaction_payments));
  const active = list.filter(
    (x) => x.published && !["Sold", "Rented"].includes(x.status),
  );
  const metrics: Row = {
    "Active properties": active.length,
    Available: active.filter((x) => x.status === "Available").length,
    Sold: list.filter((x) => x.status === "Sold").length,
    Rentals: active.filter((x) => x.intent === "Rent").length,
    "Pending review": d.property_submissions.filter(
      (x: Row) => x.status === "Pending review",
    ).length,
    "New enquiries": d.enquiries.filter((x: Row) => x.status === pipeline[0])
      .length,
    "Scheduled visits": d.site_visits.filter(
      (x: Row) => x.status === "Scheduled",
    ).length,
    "Loan enquiries": d.loan_enquiries.length,
    "Completed transactions": tx.filter((x) => x.status === "Completed").length,
    "Commission received": rupees(finance.reduce((n, x) => n + x.received, 0)),
    "Commission pending": rupees(finance.reduce((n, x) => n + x.pending, 0)),
  };
  return (
    <>
      <div className="metrics">
        {Object.entries(metrics).map(([k, v]) => (
          <div key={k}>
            {k}
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <div className="panel">
        <h3>Enquiry pipeline</h3>
        <ResponsiveContainer width="100%" height={310}>
          <BarChart
            layout="vertical"
            data={pipeline.map((name) => ({
              name,
              leads: d.enquiries.filter((r: Row) => r.status === name).length,
            }))}
          >
            <CartesianGrid horizontal={false} />
            <XAxis type="number" allowDecimals={false} />
            <YAxis dataKey="name" type="category" width={125} fontSize={12} />
            <Tooltip />
            <Bar dataKey="leads" fill="var(--accent)" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="small">
        Inventory includes demo listings. Financial figures exclude demo and
        cancelled transactions.
      </p>
    </>
  );
}
function Balance({ record: r, d }: { record: Row; d: Row }) {
  const f = financials(r, d.transaction_payments);
  return (
    <div className="note full">
      Sale {rupees(r.sale || 0)} · Balance {rupees(f.balance || 0)} ·{" "}
      {r.model === "Owned resale"
        ? "Estimated profit " + rupees(f.profit)
        : "Commission " +
          rupees(f.fees) +
          " · Received " +
          rupees(f.received) +
          " · Pending " +
          rupees(f.pending)}
    </div>
  );
}
function Editor({
  edit,
  d,
  close,
  refresh,
  open,
}: {
  edit: Edit;
  d: Row;
  close: () => void;
  refresh: () => Promise<void>;
  open: (e: Edit) => void;
}) {
  const { table, source } = edit,
    [r, set] = useState<Row>({ ...defaults[table], ...edit.record }),
    { busy, error, run } = useBusy();
  const [photos, change] = useState<string[]>(r.images || []);
  const settings = table === "business_settings",
    tx = table === "transactions",
    submission = table === "property_submissions";
  const layout =
    table === "completed_deals"
      ? projects.find((p) => p.name === r.layoutName)
      : undefined;
  const save = async () => {
    const record = { ...r };
    if (layout && !record.plotNumber?.trim())
      throw Error("Enter the plot number from the completed sale.");

    if (
      table === "properties" &&
      record.published &&
      Object.values(record).includes("Verified") &&
      !record.evidence
    )
      throw Error("Add supporting references for verified documents.");
    if (tx && r.model === "Owned resale") {
      record.sellerFee = 0;
      record.buyerFee = 0;
    }
    if (
      table === "transaction_payments" &&
      r.purpose === "Commission" &&
      d.transactions.some(
        (x: Row) => x.id === r.transaction_id && x.model === "Owned resale",
      )
    )
      throw Error("Commission applies only to assisted sales.");
    if (
      table === "enquiries" &&
      r.status === "Site Visit Scheduled" &&
      !r.visit
    )
      throw Error("Enter the scheduled visit time.");
    if (submission || settings) delete record.previews;
    const assets: string[] = settings
      ? ["logo", "portrait"].filter((k) => r[k])
      : [];
    if (settings) assets.forEach((k) => delete record[k]);
    const uploads = settings
      ? assets.map((k) => r[k])
      : !submission
        ? layout && !photos.length
          ? [art(layout.cover)]
          : photos
        : [];
    if (!submission && !settings && r.images) record.images = [];
    if (uploads.join("").length > 4000000)
      throw Error("Reduce photo size before saving");
    await api({ action: "save", table, record, photos: uploads, assets });
    if (source)
      await api({
        action: "save",
        table: "property_submissions",
        record: { ...source, status: "Draft created" },
      });
    await refresh();
    close();
  };
  function draft() {
    run(async () => {
      const publicRecord: Row = {
        status: "Draft",
        intent: r.intent === "Sell" ? "Buy" : r.intent,
      };
      for (const key of [
        "kind",
        "area",
        "unit",
        "location",
        "price",
        "dimensions",
        "facing",
        "road",
        "beds",
        "baths",
        "description",
      ])
        publicRecord[key] = r[key];
      publicRecord.images = r.previews
        ? await Promise.all(
            r.previews.map(async (url: string) =>
              compress(await (await fetch(url)).blob()),
            ),
          )
        : r.images;
      open({ table: "properties", record: publicRecord, source: r });
    });
  }
  return (
    <Modal title={sections[table]} close={close} wide>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(save);
        }}
      >
        {r.id && (
          <p className="small">
            ARE-{r.id.slice(0, 8).toUpperCase()} · {time(r.created_at)} IST{" "}
            {r.consent ? " · Consent recorded" : ""}
          </p>
        )}
        {r.enquiry_id && (
          <p>{d.enquiries.find((x: Row) => x.id === r.enquiry_id)?.location}</p>
        )}
        {r.property_id && (
          <b>{d.properties.find((x: Row) => x.id === r.property_id)?.title}</b>
        )}
        {source && (
          <p className="note">
            Review all details and images. Remove personal information before
            saving. Uploaded listing photos use public storage.
          </p>
        )}
        {table === "transaction_payments" && (
          <p className="note">
            Record only payments after the booking advance. Sale instalments
            reduce the balance. Received commission counts toward service
            income.
          </p>
        )}
        <div className="formGrid">
          {layout && (
            <p className="note full">
              Publish one confirmed plot per record. Only the plot number, area,
              month and public summary appear on the layout page. Do not include
              customer details.
            </p>
          )}
          {fields[table].map(([key, label, type = "text", required]) => {
            if (table === "completed_deals") {
              if (key === "plotNumber" && !layout) return null;
              if (layout && ["month", "area", "summary"].includes(key))
                required = false;
              if (layout && key === "plotNumber") required = true;
            }
            if (
              tx &&
              (r.model === "Owned resale"
                ? ["sellerFee", "buyerFee"]
                : ["acquisition", "development", "expenses"]
              ).includes(key)
            )
              return null;
            const props = {
              required,
              value: r[key] ?? "",
              onChange: (e: any) => {
                const val = e.target.value;
                if (key === "layoutName" && val) {
                  set({
                    ...r,
                    layoutName: val,
                    kind: "Residential plot",
                    location: "Kongara Kalan",
                  });
                } else
                  set({
                    ...r,
                    [key]: type === "property" && !val ? null : val,
                  });
              },
            };
            return (
              <label
                key={key}
                className={
                  type === "checkbox"
                    ? "check"
                    : type === "textarea"
                      ? "full"
                      : ""
                }
              >
                {type === "checkbox" && (
                  <input
                    type="checkbox"
                    checked={!!r[key]}
                    onChange={(e) => set({ ...r, [key]: e.target.checked })}
                  />
                )}
                {label}
                {required ? " *" : ""}
                {type === "checkbox" ? null : Array.isArray(type) ? (
                  <select {...props}>
                    <option value="">Select</option>
                    {type.map((v) => (
                      <option key={v} value={v}>
                        {v === "Brokerage" ? "Assisted sale" : v}
                      </option>
                    ))}
                  </select>
                ) : type === "property" || type === "transaction" ? (
                  <select {...props}>
                    <option value="">Select</option>
                    {d[type === "property" ? "properties" : "transactions"].map(
                      (x: Row) => (
                        <option value={x.id} key={x.id}>
                          {summary(x)} · {x.id.slice(0, 8)}
                        </option>
                      ),
                    )}
                  </select>
                ) : type === "textarea" ? (
                  <textarea {...props} />
                ) : (
                  <input
                    type={type === "coord" ? "number" : type}
                    step={
                      type === "coord"
                        ? "any"
                        : type === "number"
                          ? ".01"
                          : undefined
                    }
                    min={type === "number" ? 0 : undefined}
                    {...props}
                  />
                )}
              </label>
            );
          })}
          {tx && <Balance d={d} record={r} />}
          {settings &&
            ["logo", "portrait"].map((k) => (
              <div key={k}>
                <b>{k === "logo" ? "Brand mark" : "Founder photograph"}</b>
                <Upload
                  limit={1}
                  photos={r[k] ? [r[k]] : []}
                  onChange={(p) => set({ ...r, [k]: p[0] || "" })}
                />
              </div>
            ))}
          {["properties", "completed_deals", "testimonials"].includes(
            table,
          ) && <Upload photos={photos} onChange={change} />}
          {submission && (
            <div className="buttons full">
              {(r.previews || photos).map((x: string, i: number) => (
                <a key={i} href={x} target="_blank" rel="noreferrer">
                  <img className="w-36" src={x} alt="Submitted property" />
                </a>
              ))}
            </div>
          )}
        </div>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <div className="buttons">
          <button disabled={busy} className="btn">
            {busy ? "Saving…" : "Save changes"}
          </button>
          {r.phone && (
            <a
              className="btn line"
              target="_blank"
              rel="noreferrer"
              href={
                "https://wa.me/91" +
                String(r.phone).replace(/\D/g, "").slice(-10)
              }
            >
              <WhatsApp />
              WhatsApp
            </a>
          )}
          {submission && r.status !== "Draft created" && (
            <button
              type="button"
              className="btn line"
              disabled={busy}
              onClick={draft}
            >
              Prepare listing
            </button>
          )}
          {r.id &&
            ["properties", "completed_deals", "testimonials"].includes(
              table,
            ) && (
              <button
                type="button"
                className="text-red-900"
                onClick={() =>
                  confirm("Delete this record permanently?") &&
                  run(async () => {
                    await api({
                      action: "delete",
                      table,
                      record: { id: r.id },
                    });
                    await refresh();
                    close();
                  })
                }
              >
                Delete
              </button>
            )}
        </div>
      </form>
    </Modal>
  );
}
function exportCSV(rows: Row[]) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff", toCSV(rows)], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "enquiries.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
export default function Admin() {
  const client = useQueryClient(),
    [table, select] = useState("overview"),
    [edit, open] = useState<Edit>(),
    [query, search] = useState(""),
    { busy, error, run } = useBusy();
  const {
    data: d,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin"],
    queryFn: () => api({ action: "dashboard" }),
    retry: false,
    refetchOnWindowFocus: true,
    gcTime: 0,
  });
  useEffect(() => {
    document.title = "Owner workspace | Ashtalakshmi Infra Developers";
    document.documentElement.lang = "en";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex,nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
  async function refresh() {
    await client.invalidateQueries({ queryKey: ["public"] });
    await refetch();
  }
  if (isLoading) return <div className="loading" />;
  if (!d || isError)
    return (
      <div className="signin">
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            run(async () => {
              await api({ action: "login", ...Object.fromEntries(f) });
              await refresh();
            });
          }}
        >
          <img width="58" src="/mark.svg" alt="" />
          <h3>Owner sign in</h3>
          <p>Ashtalakshmi Infra Developers</p>
          <label>
            Email
            <input required type="email" name="email" autoComplete="username" />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn" disabled={busy}>
            Sign in
          </button>
        </form>
      </div>
    );
  const rows: Row[] = (d[table] || []).filter((r: Row) =>
    [
      summary(r),
      r.phone,
      r.email,
      r.location,
      r.status,
      r.id,
      r.layoutName,
      r.plotNumber,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const canAdd = [
    "properties",
    "transactions",
    "transaction_payments",
    "completed_deals",
    "testimonials",
  ].includes(table);
  const editRow = (record: Row) => open({ table, record });
  return (
    <div className="admin">
      <aside>
        <LinkBrand />
        {Object.entries(sections).map(([k, label]) => (
          <button
            className={table === k ? "selected" : ""}
            key={k}
            onClick={() => {
              select(k);
              search("");
            }}
          >
            {label}
          </button>
        ))}
        <button
          onClick={() =>
            run(async () => {
              await api({ action: "logout" });
              client.clear();
              location.reload();
            })
          }
        >
          <LogOut size={16} /> Sign out
        </button>
      </aside>
      <main>
        {d.demo && (
          <p className="note">Local demo · Use fictional information only</p>
        )}
        <div className="row flex-wrap">
          <h2>{sections[table]}</h2>
          {canAdd && (
            <button className="btn" onClick={() => editRow({})}>
              <Plus />
              Add record
            </button>
          )}
          {table === "enquiries" && (
            <button className="btn" onClick={() => exportCSV(rows)}>
              <Download />
              Export CSV
            </button>
          )}
        </div>
        {table === "overview" ? (
          <Overview d={d} />
        ) : table === "business_settings" ? (
          <div className="panel">
            <h3>Business and website settings</h3>
            <p className="mb-5">
              Contact details, images, homepage, social profiles, compliance and
              SEO
            </p>
            <button className="btn" onClick={() => editRow(rows[0])}>
              Edit settings
            </button>
          </div>
        ) : (
          <>
            <input
              className="my-5 max-w-sm"
              type="search"
              placeholder="Search by name, status or reference"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            {table === "enquiries" ? (
              <div className="kanban">
                {pipeline.map((status) => (
                  <div key={status}>
                    <b>{status}</b>
                    {rows
                      .filter((x) => x.status === status)
                      .map((r) => (
                        <button key={r.id} onClick={() => editRow(r)}>
                          <b>{r.name}</b>
                          <p>
                            {[
                              r.service,
                              r.plotNumber && "Plot " + r.plotNumber,
                              d.properties.find(
                                (p: Row) => p.id === r.property_id,
                              )?.title,
                              r.location,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                          {r.phone}
                          <p>{r.follow?.replace("T", " ")}</p>
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className="records">
                {rows.map((r) => (
                  <div className="record" key={r.id}>
                    <div>
                      <b>{summary(r)}</b>
                      <p>
                        {[
                          r.action,
                          r.layoutName,
                          r.plotNumber && "Plot " + r.plotNumber,
                          r.role,
                          r.preferred,
                          r.location,
                          r.kind,
                          r.status,
                          r.published ? "Published" : "",
                          r.is_demo ? "Demo" : "",
                          r.phone,
                          r.enquiry_id &&
                            d.enquiries.find((x: Row) => x.id === r.enquiry_id)
                              ?.location,
                          r.visit?.replace("T", " "),
                          r.amount && rupees(r.amount),
                          r.purpose,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <small>
                        {time(r.created_at)} IST · {r.record_id || r.id}
                      </small>
                      {table === "transactions" && <Balance record={r} d={d} />}
                    </div>
                    {table !== "activity_logs" && (
                      <button className="btn line" onClick={() => editRow(r)}>
                        Open
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            {!rows.length && <p className="my-5">No matching records yet.</p>}
          </>
        )}
        {error && <p className="error">{error}</p>}
        {edit && (
          <Editor
            key={edit.table}
            edit={edit}
            open={open}
            close={() => open(undefined)}
            refresh={refresh}
            d={d}
          />
        )}
      </main>
    </div>
  );
}
function LinkBrand() {
  return (
    <a href="/" className="logo">
      <img src="/mark.svg" alt="" />
      <span>
        ASHTALAKSHMI <small>INFRA DEVELOPERS</small>
      </span>
    </a>
  );
}
