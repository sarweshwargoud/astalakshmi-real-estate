import { createContext, useContext, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, Heart, X, Phone } from "lucide-react";
import { motion } from "framer-motion";
import {
  type Property,
  type Row,
  dictionary,
  disclaimer,
  teluguDisclaimer,
} from "./domain";
export type Store = {
  te: boolean;
  change: () => void;
  cfg: Row;
  properties: Property[];
  data: Row;
  saved: string[];
  toggle: (id: string) => void;
  ask: (service: string, p?: Property) => void;
  contact: (wa: boolean, p?: Property) => void;
};
export const Context = createContext<Store>(null!);
export function useSite() {
  const s = useContext(Context);
  const t = (en: string, te?: string) =>
    s.te ? te || dictionary[en] || en : en;
  return { ...s, t };
}
export function BrandHeading({ te }: { te: boolean }) {
  return (
    <div className="brandHeading">
      <h1>
        <span>{te ? "అష్టలక్ష్మి" : "Ashtalakshmi"}</span>{" "}
        <span>{te ? "రియల్ ఎస్టేట్స్" : "Real Estates"}</span>
      </h1>
      <div className="brandTagline">
        {te
          ? "మీ స్థలం. మీ ఇల్లు. మీ భవిష్యత్తు."
          : "Your Land. Your Home. Your Future."}
      </div>
    </div>
  );
}
export async function api(body?: Row): Promise<Row> {
  const response = await fetch(
    "/api/estate",
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const result = await response.json();
  if (!response.ok) throw Error(result.error || "Connection failed");
  return result;
}
export function Modal({
  title,
  children,
  close,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  wide?: boolean;
}) {
  return (
    <Dialog.Root open onOpenChange={(v) => !v && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="shade" />
        <Dialog.Content
          aria-describedby={undefined}
          className={"modal " + (wide ? "wide" : "")}
        >
          <Dialog.Close className="close icon" aria-label="Close">
            <X />
          </Dialog.Close>
          <Dialog.Title>{title}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px 60px" }}
      transition={{ duration: 0.52, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
export function Save({ p }: { p: Property }) {
  const { t, saved, toggle } = useSite(),
    on = saved.includes(p.id);
  return (
    <button
      className={"icon save " + (on ? "on" : "")}
      aria-label={
        on ? t("Remove from saved", "తొలగించండి") : t("Save Property", "భద్రపరచండి")
      }
      aria-pressed={on}
      onClick={() => toggle(p.id)}
    >
      <Heart fill={on ? "currentColor" : "none"} />
    </button>
  );
}
export function WhatsApp() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    >
      <path d="M4.1 17.1A9.6 9.6 0 1 1 7 20L2 21.7z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M8 6.5c.4-.3 1.1-.3 1.4.1l1.2 2.7c.1.4-.5 1-1 1.6.8 1.7 2 2.8 3.7 3.5l1.3-1.3c.3-.2 2.9 1 3 1.3.4 1.6-1.4 3.1-3 2.9-3.7-.4-8-4.4-8.2-7.9 0-1.1.8-2.4 1.6-2.9Z"
      />
    </svg>
  );
}
export function Actions({ p }: { p?: Property }) {
  const { ask, t, contact } = useSite();
  return (
    <>
      <button className="btn" onClick={() => contact(false, p)}>
        <Phone />
        {t("Call")}
      </button>
      <button className="btn line" onClick={() => contact(true, p)}>
        <WhatsApp />
        WhatsApp
      </button>
      <button className="btn" onClick={() => ask("Request Callback", p)}>
        {t("Enquire", "విచారించండి")}
      </button>
    </>
  );
}
export function Disclaimer() {
  const { cfg, t } = useSite();
  return (
    <p className="small">
      {t(cfg.disclaimer || disclaimer, cfg.disclaimerTe || teluguDisclaimer)}
    </p>
  );
}
export function DemoNote() {
  const { data, t } = useSite();
  return data.demo ? (
    <p className="note">
      {t(
        "Local demo · Use sample details only. Requests stay on this computer.",
        "స్థానిక నమూనా · ఉదాహరణ వివరాలు మాత్రమే వాడండి. సమాచారం ఈ కంప్యూటర్‌లోనే ఉంటుంది.",
      )}
    </p>
  ) : null;
}
export function Empty() {
  const { t } = useSite();
  return (
    <div className="empty">
      <h3>{t("No matching properties", "సరిపోలే ఆస్తులు లేవు")}</h3>
      <Link className="btn" to="/properties">
        {t("All Properties")} <ArrowRight />
      </Link>
    </div>
  );
}
export function Head({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="head">
      <div className="eyebrow">{label}</div>
      <h1>{title}</h1>
      {children}
    </div>
  );
}
export function useBusy() {
  const [busy, set] = useState(false),
    [error, err] = useState("");
  async function run(fn: () => Promise<void>) {
    set(true);
    err("");
    try {
      await fn();
    } catch (e) {
      err((e as Error).message);
    } finally {
      set(false);
    }
  }
  return { busy, error, run };
}
