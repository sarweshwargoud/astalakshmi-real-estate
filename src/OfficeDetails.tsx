import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { useSite, WhatsApp } from "./shared";
import type { Property } from "./domain";
import {
  indianMobile,
  officeDefaults,
  officeMap,
  officeNumbers,
} from "./office";

export function OfficeLocation() {
  const { cfg, t } = useSite();
  if (!cfg.address) return null;
  const address =
    cfg.address === officeDefaults.address
      ? t(
          cfg.address,
          "ఆర్.ఆర్. జిల్లా కలెక్టర్ ఆఫీస్ రోడ్, ఓఆర్‌ఆర్ ఎగ్జిట్ నం. 13, రావిరాల, హైదరాబాద్, తెలంగాణ",
        )
      : cfg.address;
  return (
    <a
      className="officeLocation"
      href={officeMap(cfg.address)}
      target="_blank"
      rel="noreferrer"
    >
      <MapPin size={21} />
      <span>
        <strong>{cfg.officeName || t("Office location", "కార్యాలయం")}</strong>
        {address}
        <span className="officeMap">
          {t("Open in Google Maps", "Google Mapsలో చూడండి")}{" "}
          <ArrowUpRight size={16} />
        </span>
      </span>
    </a>
  );
}

export function OfficePhones() {
  const { cfg, t } = useSite();
  return (
    <div className="officePhones">
      {officeNumbers(cfg).map((number) => (
        <a key={number} href={"tel:+91" + number}>
          <Phone size={16} aria-label={t("Call")} />
          +91 {number.slice(0, 5)} {number.slice(5)}
        </a>
      ))}
    </div>
  );
}

export function PropertyContact({ property }: { property?: Property }) {
  const { cfg, t, contact } = useSite();
  const phone = officeNumbers(cfg)[0];
  const whatsapp = indianMobile(cfg.whatsapp);
  if (!phone && !whatsapp) return null;
  const format = (n: string) => "+91 " + n.slice(0, 5) + " " + n.slice(5);
  return (
    <div className="propertyContact">
      {phone && (
        <a href={"tel:+91" + phone}>
          <Phone size={19} />
          <span>
            {t("Call")}
            <strong>{format(phone)}</strong>
          </span>
        </a>
      )}
      {whatsapp && (
        <button onClick={() => contact(true, property)}>
          <WhatsApp />
          <span>
            WhatsApp<strong>{format(whatsapp)}</strong>
          </span>
        </button>
      )}
    </div>
  );
}
