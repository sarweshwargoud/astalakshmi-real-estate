import type { Row } from "./domain";

export const officeDefaults = {
  officeName: "Ashtalakshmi Infra Developers",
  address: "R.R. (Dist.) Collector Office Road, ORR Exit No. 13, Ravirala, Hyderabad, Telangana",
  phone: "8247770682",
  alternatePhone: "9948357558",
  whatsapp: "9948357558",
};

export function officeMap(address: string) {
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address);
}

export function indianMobile(value: unknown) {
  const number = String(value || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(number) ? number : "";
}

export function officeNumbers(cfg: Row) {
  return [...new Set([cfg.phone, cfg.alternatePhone].map(indianMobile).filter(Boolean))];
}
