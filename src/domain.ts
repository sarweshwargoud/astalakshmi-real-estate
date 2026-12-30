export type Row = Record<string, any>;
export type Property = Row & {
  id: string;
  title: string;
  location: string;
  area: number;
  unit: string;
  price: number;
  kind: string;
  intent: string;
  images: string[];
};
export const kinds = [
  "Residential plot",
  "Independent house",
  "Villa",
  "Agricultural land",
  "Open land",
  "Commercial property",
  "Rental house",
  "Flat",
];
export const categories = ["Buy", "Resale", "Rent", "Lands & Plots"];
export const regions: Record<string, string[]> = {
  "South Hyderabad": [
    "Bharat Future City",
    "Ravirala",
    "Kongara Kalan",
    "Adibatla",
    "Maheshwaram",
    "Shadnagar",
    "Ibrahimpatnam",
    "Shamshabad",
  ],
  "North Hyderabad": ["Medchal", "Kompally", "Shamirpet"],
  "East Hyderabad": ["Uppal", "Ghatkesar"],
  "West Hyderabad": ["Patancheru"],
  "Emerging areas": ["Dundigal", "Yadagirigutta"],
};
export const isLand = (p: Property) =>
  ["Residential plot", "Open land", "Agricultural land"].includes(p.kind);
export const availablePlots = (rows: Property[]) =>
  rows
    .filter(
      (p) => p.published !== false && p.status === "Available" && isLand(p),
    )
    .sort(
      (a, b) =>
        Number(!!a.is_demo) - Number(!!b.is_demo) ||
        Number(regions["South Hyderabad"].includes(b.location)) -
          Number(regions["South Hyderabad"].includes(a.location)) ||
        Number(!!b.featured) - Number(!!a.featured),
    );
export const places = [
  ...Object.values(regions).flat(),
  "Hyderabad surroundings",
];
export const units: Record<string, number> = {
  "sq. yd.": 9,
  "sq. ft.": 1,
  Acre: 43560,
  Gunta: 1089,
};
export const docs = {
  ownership: "Ownership type",
  layout: "Layout approval",
  authority: "HMDA / DTCP",
  rera: "TG RERA",
  ec: "Encumbrance certificate",
  tax: "Property tax",
  ready: "Registration readiness",
};
export const rupees = (n: number) =>
  "₹" + Math.round(n).toLocaleString("en-IN");
export function price(n: number, te = false) {
  const f = (m: number) => +(n / m).toFixed(2);
  return n >= 1e7
    ? "₹" + f(1e7) + (te ? " కోట్లు" : " Cr")
    : n >= 1e5
      ? "₹" + f(1e5) + (te ? " లక్షలు" : " Lakhs")
      : rupees(n);
}
export const costPerFoot = (p: Property) => p.price / (p.area * units[p.unit]);
export const modes: Record<string, string> = {
  "/buy": "Buy",
  "/resale": "Resale",
  "/rent": "Rent",
  "/lands": "Lands & Plots",
};
export function filter(rows: Property[], mode: string, q: URLSearchParams) {
  const get = (key: string) => q.get(key) || "";
  return rows
    .filter(
      (p) =>
        !["Sold", "Rented"].includes(p.status) &&
        (!mode ||
          (mode === "Lands & Plots"
            ? isLand(p)
            : mode === "Buy"
              ? p.intent !== "Rent"
              : mode === p.intent)) &&
        (!get("location") ||
          p.location === get("location") ||
          regions[get("location")]?.includes(p.location)) &&
        (!get("type") ||
          (get("type") === "All plots" ? isLand(p) : p.kind === get("type"))) &&
        (!get("loan") || !!p.loan === (get("loan") === "yes")) &&
        p.price >= Number(get("min")) &&
        (!get("max") || p.price <= Number(get("max"))),
    )
    .sort((a, b) =>
      get("sort") === "low"
        ? a.price - b.price
        : get("sort") === "high"
          ? b.price - a.price
          : get("sort") === "area"
            ? b.area * units[b.unit] - a.area * units[a.unit]
            : Number(b.featured) - Number(a.featured),
    );
}
export function emi(
  principal: number,
  annual: number,
  years: number,
  value: number,
) {
  const r = annual / 1200,
    n = years * 12;
  const monthly = r
    ? (principal * r) / -Math.expm1(-n * Math.log1p(r))
    : principal / n;
  return {
    monthly,
    total: monthly * n,
    interest: monthly * n - principal,
    ratio: value ? (principal / value) * 100 : 0,
  };
}
export function financials(t: Row, payments: Row[]) {
  const sum = (purpose: string) =>
    payments
      .filter(
        (p) =>
          p.transaction_id === t.id &&
          p.status === "Received" &&
          p.purpose === purpose,
      )
      .reduce((s, p) => s + Number(p.amount), 0);
  const owned = t.model === "Owned resale",
    fees = owned ? 0 : Number(t.sellerFee || 0) + Number(t.buyerFee || 0),
    received = owned ? 0 : sum("Commission");
  return {
    balance: t.sale - Number(t.advance || 0) - sum("Sale instalment"),
    fees,
    received,
    pending: fees - received,
    profit: owned
      ? t.sale - (t.acquisition || 0) - (t.development || 0) - (t.expenses || 0)
      : 0,
  };
}
export const disclaimer =
  "Loan assistance is subject to applicable terms and conditions, applicant eligibility, property eligibility, lender policies, documentation and approval. Ashtalakshmi Infra Developers does not guarantee loan approval, interest rates or disbursement. Financing decisions are made by the respective lending institutions.";
export const teluguDisclaimer =
  "రుణ సహాయం నిబంధనలు, దరఖాస్తుదారు మరియు ఆస్తి అర్హత, రుణదాత విధానాలు, పత్రాలు, ఆమోదంపై ఆధారపడి ఉంటుంది. అష్టలక్ష్మి ఇన్‌ఫ్రా డెవలపర్స్ రుణ మంజూరు, వడ్డీ రేటు లేదా రుణ చెల్లింపునకు హామీ ఇవ్వదు. తుది నిర్ణయం సంబంధిత రుణ సంస్థదే.";
export const dictionary: Record<string, string> = {
  "Balcony, water supply, parking": "బాల్కనీ, నీటి సరఫరా, పార్కింగ్",
  "Road access, boundary markers": "రోడ్డు సదుపాయం, హద్దు రాళ్లు",
  "1 car": "ఒక కారు",
  "Schedule a Consultation": "సంప్రదించడానికి సమయం కోరండి",
  Home: "హోమ్",
  Properties: "ఆస్తులు",
  Services: "సేవలు",
  "All plots": "అన్ని స్థలాలు",
  "Bharat Future City": "భారత్ ఫ్యూచర్ సిటీ",
  Ravirala: "రావిరాల",
  "Kongara Kalan": "కొంగర కలాన్",
  Shamshabad: "శంషాబాద్",
  Buyer: "కొనుగోలుదారు",
  Seller: "విక్రేత",
  "I am a": "మీ పాత్ర",
  "Property enquiry": "ఆస్తి విచారణ",
  "Message (optional)": "సందేశం (ఐచ్ఛికం)",
  "Location (optional)": "ప్రాంతం (ఐచ్ఛికం)",
  "Amount needed (optional)": "కావాల్సిన మొత్తం (ఐచ్ఛికం)",
  "Completed Deals": "పూర్తయిన లావాదేవీలు",
  Projects: "ప్రాజెక్టులు",
  "All projects": "అన్ని ప్రాజెక్టులు",
  About: "మా గురించి",
  Contact: "సంప్రదించండి",
  Buy: "కొనుగోలు",
  Sell: "అమ్మకం",
  Resale: "పునర్విక్రయం",
  Rent: "అద్దె",
  "Lands & Plots": "భూములు, ప్లాట్లు",
  "All Properties": "అన్ని ఆస్తులు",
  "Loan Assistance": "రుణ సహాయం",
  "Saved Properties": "భద్రపరిచిన ఆస్తులు",
  "Privacy Policy": "గోప్యతా విధానం",
  "Terms and Conditions": "నిబంధనలు",
  "Contact Us": "మమ్మల్ని సంప్రదించండి",
  "Property Consultation": "ఆస్తిపై సలహా",
  "Schedule Visit": "సందర్శనకు సమయం కోరండి",
  "Request Callback": "తిరిగి కాల్ చేయండి",
  "Loan enquiry": "రుణ సమాచారం",
  "List Your Property": "మీ ఆస్తిని నమోదు చేయండి",
  Location: "ప్రాంతం",
  "Preferred location": "కోరుకున్న ప్రాంతం",
  "Property type": "ఆస్తి రకం",
  "Full name": "పూర్తి పేరు",
  "Mobile number": "మొబైల్ నంబర్",
  "Email (optional)": "ఈమెయిల్ (ఐచ్ఛికం)",
  Message: "సందేశం",
  Budget: "బడ్జెట్",
  "Interested service": "కావాల్సిన సేవ",
  "Preferred property": "కోరుకున్న ఆస్తి",
  "Required loan amount": "కావాల్సిన రుణ మొత్తం",
  "Employment category": "ఉద్యోగ రకం",
  "Preferred callback time": "ఫోన్ చేయాల్సిన సమయం",
  "Property area": "విస్తీర్ణం",
  "Area unit": "ప్రమాణం",
  "Expected price": "ఆశించిన ధర",
  Dimensions: "కొలతలు",
  Facing: "దిశ",
  "Road width": "రోడ్డు వెడల్పు",
  Bedrooms: "పడక గదులు",
  Bathrooms: "స్నాన గదులు",
  "Approval status": "అనుమతుల స్థితి",
  Description: "వివరణ",
  "Preferred contact method": "సంప్రదించే విధానం",
  "Visit date and time (IST)": "సందర్శన తేదీ, సమయం (భారత కాలమానం)",
  Available: "అందుబాటులో ఉంది",
  "Under negotiation": "చర్చల్లో ఉంది",
  Reserved: "రిజర్వు అయింది",
  Sold: "అమ్ముడైంది",
  Rented: "అద్దెకిచ్చారు",
  "Pending verification": "ధృవీకరణ పెండింగ్‌లో ఉంది",
  Provided: "అందించారు",
  "Not applicable": "వర్తించదు",
  Verified: "ధృవీకరించారు",
  "Ownership type": "యాజమాన్య రకం",
  "Layout approval": "లేఅవుట్ అనుమతి",
  "Encumbrance certificate": "భార రహిత ధృవపత్రం",
  "Property tax": "ఆస్తి పన్ను",
  "Registration readiness": "రిజిస్ట్రేషన్ సంసిద్ధత",
  "Loan assistance": "రుణ సహాయం",
  "Sale type": "లావాదేవీ రకం",
  Call: "ఫోన్",
  Email: "ఈమెయిల్",
  Salaried: "ఉద్యోగి",
  "Self-employed": "స్వయం ఉపాధి",
  Other: "ఇతర",
  Yes: "అవును",
  No: "లేదు",
  North: "ఉత్తరం",
  East: "తూర్పు",
  South: "దక్షిణం",
  West: "పడమర",
  "Semi-furnished": "కొంత ఫర్నిచర్ ఉంది",
  Acre: "ఎకరం",
  Gunta: "గుంట",
  "sq. yd.": "చ. గజాలు",
  "sq. ft.": "చ. అడుగులు",
  "Residential plot": "నివాస ప్లాట్",
  "Independent house": "స్వతంత్ర ఇల్లు",
  Villa: "విల్లా",
  "Agricultural land": "వ్యవసాయ భూమి",
  "Open land": "ఖాళీ స్థలం",
  "Commercial property": "వాణిజ్య ఆస్తి",
  "Rental house": "అద్దె ఇల్లు",
  Flat: "ఫ్లాట్",
  "South Hyderabad": "దక్షిణ హైదరాబాద్",
  "North Hyderabad": "ఉత్తర హైదరాబాద్",
  "East Hyderabad": "తూర్పు హైదరాబాద్",
  "West Hyderabad": "పశ్చిమ హైదరాబాద్",
  "Emerging areas": "అభివృద్ధి చెందుతున్న ప్రాంతాలు",
  Medchal: "మేడ్చల్",
  Kompally: "కొంపల్లి",
  Shamirpet: "శామీర్‌పేట",
  Uppal: "ఉప్పల్",
  Ghatkesar: "ఘట్‌కేసర్",
  Patancheru: "పటాన్‌చెరు",
  Shadnagar: "షాద్‌నగర్",
  Maheshwaram: "మహేశ్వరం",
  Ibrahimpatnam: "ఇబ్రహీంపట్నం",
  Adibatla: "ఆదిబట్ల",
  Dundigal: "దుండిగల్",
  Yadagirigutta: "యాదగిరిగుట్ట",
  "Hyderabad surroundings": "హైదరాబాద్ పరిసరాలు",
  "Check plot availability": "ప్లాట్ లభ్యత గురించి అడగండి",
  "Plot number (optional)": "ప్లాట్ నంబరు (ఐచ్ఛికం)",
};
