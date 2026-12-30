import { z } from "zod";
const line = z.string().trim().max(250),
  required = line.min(1),
  money = z.coerce.number().positive().max(1e13);
export const base = z.object({
  name: required.min(2),
  phone: z
    .string()
    .trim()
    .regex(/^(?:\+?91[ -]?)?[6-9]\d{9}$/),
  email: z.union([z.literal(""), z.string().email().max(200)]).optional(),
  consent: z.literal(true),
  website: z.literal("").optional(),
});
export const intake = {
  enquiries: base
    .extend({
      service: required,
      location: line.optional(),
      budget: line.optional(),
      plotNumber: line.optional(),
      message: z.string().max(2200).optional(),
      property_id: z.string().uuid().optional(),
      visit: line.optional(),
    })
    .refine(
      (x) =>
        x.service !== "Schedule Visit" ||
        (!!x.visit && Date.parse(x.visit + "+05:30") > Date.now()),
      { path: ["visit"], message: "Choose a future time in IST" },
    ),
  loan_enquiries: base
    .extend({
      role: z.enum(["Buyer", "Seller"]).optional(),
      preferred: line.optional(),
      amount: z.preprocess((v) => (v === "" ? undefined : v), money.optional()),
      employment: line.optional(),
      callback: line.optional(),
      property_id: z.string().uuid().optional(),
      location: line.optional(),
      message: z.string().max(2200).optional(),
    })
    .refine(
      (x) => x.role || (x.preferred && x.amount && x.employment && x.callback),
      { path: ["role"] },
    ),
  property_submissions: base
    .extend({
      kind: z.enum([
        "Residential plot",
        "Independent house",
        "Villa",
        "Agricultural land",
        "Open land",
        "Commercial property",
        "Rental house",
        "Flat",
      ]),
      intent: z.enum(["Sell", "Resale", "Rent"]),
      location: required,
      area: money,
      unit: z.enum(["sq. yd.", "sq. ft.", "Acre", "Gunta"]),
      price: money,
      dimensions: line.optional(),
      facing: line.optional(),
      road: line.optional(),
      beds: line.optional(),
      baths: line.optional(),
      approval: line.optional(),
      description: z.string().max(2200).optional(),
      contact: z.enum(["Email", "Call", "WhatsApp"]),
      privacy: z.literal(true),
    })
    .refine((x) => x.contact !== "Email" || !!x.email, { path: ["email"] }),
};
export function split(table, input) {
  const fields = {
    properties:
      "title location kind intent price area unit status published featured is_demo",
    completed_deals: "published is_demo property_id",
    testimonials: "published",
    enquiries: "status property_id",
    site_visits: "status property_id enquiry_id",
    transactions: "status is_demo property_id sale advance",
    transaction_payments: "status transaction_id amount",
    loan_enquiries: "status property_id",
    property_submissions: "status",
    business_settings: "",
  }[table].split(" ");
  const { id, created_at, updated_at, ...data } = input;
  const row = { data };
  for (const f of fields)
    if (f && f in data) {
      row[f] = data[f];
      delete data[f];
    }
  return row;
}
