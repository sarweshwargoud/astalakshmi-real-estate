import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { useSite } from "./shared";
import { officeDefaults, officeMap, officeNumbers } from "./office";

export function OfficeLocation() {
  const { cfg, t } = useSite();
  if (!cfg.address) return null;
  const address = cfg.address === officeDefaults.address
    ? t(cfg.address, "ఆర్.ఆర్. జిల్లా కలెక్టర్ ఆఫీస్ రోడ్, ఓఆర్‌ఆర్ ఎగ్జిట్ నం. 13, రావిరాల, హైదరాబాద్, తెలంగాణ")
    : cfg.address;
  return (
    <a className="officeLocation" href={officeMap(cfg.address)} target="_blank" rel="noreferrer">
      <MapPin size={21} />
      <span>
        <strong>{cfg.officeName || t("Office location", "కార్యాలయం")}</strong>
        {address}
        <span className="officeMap">
          {t("Open in Google Maps", "Google Mapsలో చూడండి")} <ArrowUpRight size={16} />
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
