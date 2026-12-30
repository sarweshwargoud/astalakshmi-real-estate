import { projects } from "./projects";
import { officeDefaults } from "./office";
import { kinds, units, docs, type Row } from "./domain";
export const sections: Record<string, string> = {
  overview: "Overview",
  properties: "Properties",
  property_submissions: "Review queue",
  enquiries: "Leads",
  site_visits: "Site visits",
  loan_enquiries: "Loan enquiries",
  transactions: "Transactions",
  transaction_payments: "Payments",
  completed_deals: "Completed deals",
  testimonials: "Testimonials",
  business_settings: "Settings",
  activity_logs: "Audit log",
};
export const pipeline = [
  "New Enquiry",
  "Contacted",
  "Site Visit Scheduled",
  "Interested",
  "Negotiation",
  "Agreement",
  "Completed",
  "Lost or Cancelled",
];
export const statuses = [
  "Draft",
  "Pending review",
  "Available",
  "Under negotiation",
  "Reserved",
  "Sold",
  "Rented",
  "Archived",
];
const verified = [
  "Pending verification",
  "Provided",
  "Not applicable",
  "Verified",
];
type Field = [string, string, (string | string[])?, boolean?];
const notes: Field = ["notes", "Internal notes", "textarea"];
const publish: Field = ["published", "Published", "checkbox"];
const demo: Field = ["is_demo", "Demo record", "checkbox"];
const kind: Field = ["kind", "Property type", kinds, true];
const location: Field = ["location", "Location", "text", true];
const follow: Field = ["follow", "Follow-up (IST)", "datetime-local"];
const visit: Field = ["visit", "Visit time (IST)", "datetime-local"];
const property: Field = ["property_id", "Property", "property"];
const month: Field = ["month", "Month completed", "month", true];
const title: Field = ["title", "Property title", "text", true];
const money = (k: string, label: string, req = false): Field => [
  k,
  label + " (₹)",
  "number",
  req,
];
const contactFields: Field[] = [
  ["name", "Customer"],
  ["phone", "Mobile"],
  ["email", "Email", "email"],
];
const details: Field[] = [
  ["dimensions", "Dimensions"],
  ["facing", "Facing"],
  ["road", "Road width"],
  ["beds", "Bedrooms", "number"],
  ["baths", "Bathrooms", "number"],
  ["description", "Description", "textarea"],
];
export const fields: Record<string, Field[]> = {
  properties: [
    title,
    ["titleTe", "Title in Telugu"],
    location,
    kind,
    ["intent", "Intent", ["Buy", "Resale", "Rent"], true],
    money("price", "Price", true),
    ["area", "Area", "number", true],
    ["unit", "Unit", Object.keys(units), true],
    ["status", "Status", statuses, true],
    publish,
    ["featured", "Featured", "checkbox"],
    demo,
    ["loan", "Loan assistance", "checkbox"],
    ["lat", "Latitude", "coord"],
    ["lng", "Longitude", "coord"],
    ...details,
    ["descriptionTe", "Description in Telugu", "textarea"],
    ["reasons", "Why choose this property?", "textarea"],
    ["reasonsTe", "Reasons in Telugu", "textarea"],
    ["outlook", "Future use and local plans (include sources)", "textarea"],
    ["outlookTe", "Future use in Telugu", "textarea"],
    ["furnishing", "Furnishing"],
    ["parking", "Parking"],
    ["amenities", "Amenities"],
    ["nearby", "Landmarks"],
    ["ownership", "Ownership type"],
    ...Object.entries(docs)
      .slice(1)
      .map(([k, v]) => [k, v, k === "rera" ? "text" : verified] as Field),
    [
      "evidence",
      "Public supporting references for verified documents",
      "textarea",
    ],
  ],
  property_submissions: [
    [
      "status",
      "Review",
      ["Pending review", "Contacted", "Draft created", "Rejected"],
    ],
    ...contactFields,
    ["contact", "Preferred contact"],
    kind,
    ["intent", "Intent"],
    location,
    ["area", "Area"],
    ["unit", "Unit"],
    money("price", "Expected"),
    ...details,
    ["approval", "Owner approval statement"],
    notes,
  ],
  enquiries: [
    ["status", "Stage", pipeline],
    ...contactFields,
    ["service", "Service"],
    ["plotNumber", "Plot number requested"],
    ["location", "Location"],
    ["budget", "Budget"],
    ["message", "Message", "textarea"],
    visit,
    follow,
    notes,
  ],
  site_visits: [
    [
      "status",
      "Visit status",
      ["Requested", "Scheduled", "Completed", "Cancelled"],
    ],
    ...contactFields.slice(0, 2),
    visit,
    notes,
  ],
  loan_enquiries: [
    [
      "status",
      "Loan enquiry status",
      [
        "New",
        "Contacted",
        "Eligibility discussion",
        "Referred to lender",
        "Under review",
        "Closed",
      ],
    ],
    ...contactFields,
    ["role", "Enquiring as", ["Buyer", "Seller"]],
    ["preferred", "Property"],
    ["location", "Location"],
    ["message", "Message", "textarea"],
    money("amount", "Requested"),
    ["employment", "Employment"],
    ["callback", "Preferred time"],
    ["follow", "Callback (IST)", "datetime-local"],
    notes,
  ],
  transactions: [
    property,
    ["model", "Business model", ["Brokerage", "Owned resale"], true],
    ["owner", "Current owner", "text", true],
    ["buyer", "Interested buyer", "text", true],
    ["type", "Transaction type", ["Sale", "Resale", "Rental"], true],
    [
      "status",
      "Progress",
      ["Negotiation", "Agreement", "Registered", "Completed", "Cancelled"],
      true,
    ],
    money("sale", "Agreed sale value", true),
    money("advance", "Booking advance", true),
    money("loanAmount", "Loan assistance"),
    money("sellerFee", "Seller commission"),
    money("buyerFee", "Buyer commission"),
    money("acquisition", "Acquisition cost"),
    money("development", "Development cost"),
    money("expenses", "Selling expenses"),
    [
      "registration",
      "Registration status",
      ["Pending", "Scheduled", "Registered", "Not applicable"],
    ],
    ["registrationDate", "Registration date", "date"],
    ["handover", "Handover status", ["Pending", "Scheduled", "Completed"]],
    demo,
    notes,
  ],
  transaction_payments: [
    ["transaction_id", "Transaction", "transaction", true],
    money("amount", "Payment", true),
    ["date", "Date", "date", true],
    [
      "method",
      "Payment method",
      ["Bank transfer", "UPI", "Cheque", "Cash", "Other"],
      true,
    ],
    ["payer", "Payer", "text", true],
    ["recipient", "Recipient", "text", true],
    [
      "purpose",
      "Purpose",
      ["Sale instalment", "Commission", "Expense", "Other"],
      true,
    ],
    ["reference", "Reference", "text", true],
    ["status", "Status", ["Pending", "Received", "Cancelled"], true],
    notes,
  ],
  completed_deals: [
    ["layoutName", "Layout for a past plot sale", projects.map((p) => p.name)],
    ["plotNumber", "Sold plot number"],
    property,
    kind,
    location,
    ["area", "Area with unit", "text", true],
    month,
    ["summary", "Public summary", "textarea", true],
    money("price", "Public sold price (leave blank to hide)"),
    publish,
    demo,
  ],
  testimonials: [
    ["name", "Customer", "text", true],
    kind,
    location,
    ["rating", "Rating", ["1", "2", "3", "4", "5"], true],
    ["review", "Review", "textarea", true],
    ["genuine", "Genuine review confirmed", "checkbox"],
    ["consent", "Publication consent recorded", "checkbox"],
    publish,
  ],
  business_settings: [
    ["officeName", "Office name"],
    ["phone", "Primary mobile"],
    ["alternatePhone", "Alternate mobile"],
    ["whatsapp", "WhatsApp"],
    ["address", "Office address"],
    ["email", "Business email", "email"],
    ["hours", "Business hours (IST)"],
    ["rera", "TG RERA agent number"],
    ["instagram", "Instagram", "url"],
    ["facebook", "Facebook", "url"],
    ["linkedin", "LinkedIn", "url"],
    ["bio", "Founder biography", "textarea"],
    ["bioTe", "Biography in Telugu", "textarea"],
    ["headline", "Homepage headline"],
    ["subheading", "Second line"],
    ["intro", "Homepage copy", "textarea"],
    ["headlineTe", "Headline in Telugu"],
    ["subheadingTe", "Second line in Telugu"],
    ["introTe", "Homepage copy in Telugu", "textarea"],
    ["disclaimer", "Loan disclaimer", "textarea"],
    ["disclaimerTe", "Loan disclaimer in Telugu", "textarea"],
    ["seoTitle", "SEO title suffix"],
    ["seoDescription", "SEO description", "textarea"],
    ["years", "Experience in years", "number"],
    ["sales", "Sales count", "number"],
    ["volume", "Transaction volume", "number"],
    ["rating", "Rating", "number"],
    ["verifiedStats", "Publish verified figures", "checkbox"],
  ],
};
export const defaults: Record<string, Row> = {
  business_settings: officeDefaults,
  properties: { status: "Draft", intent: "Buy", unit: "sq. yd." },
  transactions: {
    model: "Brokerage",
    advance: 0,
    status: "Negotiation",
    type: "Resale",
  },
  transaction_payments: { status: "Pending" },
};
export const summary = (r: Row) =>
  r.title || r.name || r.buyer || r.reference || r.location || r.entity || r.id;
export function toCSV(rows: Row[]) {
  const keys = Array.from(new Set(rows.flatMap(Object.keys)));
  const cell = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[\s]*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  return [keys, ...rows.map((r) => keys.map((k) => r[k]))]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");
}
