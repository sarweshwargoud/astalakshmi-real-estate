import test from "node:test";
import assert from "node:assert/strict";
import {
  costPerFoot,
  availablePlots,
  emi,
  filter,
  financials,
  type Property,
} from "../src/domain";
import { intake } from "../server/validation.mjs";
import { toCSV } from "../src/adminFields";
test("EMI including zero interest and zero balance", () => {
  const f = emi(4000000, 8.5, 20, 5000000);
  assert.equal(Math.round(f.monthly), 34713);
  assert.equal(f.ratio, 80);
  assert.equal(f.interest, f.total - 4000000);
  assert.equal(emi(1200000, 0, 10, 1200000).monthly, 10000);
  assert.equal(emi(0, 8.5, 20, 1).interest, 0);
});
test("brokerage, owned profit and payment separation", () => {
  const t = {
    id: "A",
    sale: 5000000,
    advance: 200000,
    sellerFee: 50000,
    buyerFee: 50000,
  };
  const payments = [
    {
      transaction_id: "A",
      amount: 30000,
      purpose: "Commission",
      status: "Received",
    },
    {
      transaction_id: "A",
      amount: 50000,
      purpose: "Commission",
      status: "Pending",
    },
  ];
  assert.deepEqual(financials(t, payments), {
    balance: 4800000,
    fees: 100000,
    received: 30000,
    pending: 70000,
    profit: 0,
  });
  const f = financials(
    {
      ...t,
      model: "Owned resale",
      acquisition: 4000000,
      development: 250000,
      expenses: 50000,
    },
    [
      ...payments,
      {
        transaction_id: "A",
        amount: 800000,
        purpose: "Sale instalment",
        status: "Received",
      },
    ],
  );
  assert.equal(f.profit, 700000);
  assert.equal(f.balance, 4000000);
  assert.equal(f.fees, 0);
});
test("sale and area filters with normalized units", () => {
  const one = {
    title: "Test",
    images: [],
    id: "example",
    area: 1,
    unit: "Acre",
    location: "Shamirpet",
    intent: "Buy",
    kind: "Residential plot",
    price: 4356000,
    loan: true,
  } as Property;
  const two = { ...one, area: 40, unit: "Gunta", intent: "Rent" };
  assert.equal(costPerFoot(one), 100);
  assert.equal(costPerFoot(two), 100);
  assert.equal(costPerFoot({ ...one, area: 4840, unit: "sq. yd." }), 100);
  assert.deepEqual(
    filter(
      [one, two],
      "Buy",
      new URLSearchParams("location=North+Hyderabad&loan=yes&min=100"),
    ),
    [one],
  );
  assert.deepEqual(filter([one], "Buy", new URLSearchParams("max=12")), []);
});
test("intake strips privileged fields and rejects invalid consent, spam and mobiles", () => {
  const r = {
    name: "Demo",
    phone: "9000000000",
    service: "Buy",
    status: "Completed",
    consent: true,
  };
  assert.equal("status" in intake.enquiries.parse(r), false);
  for (const x of [
    { phone: "5555" },
    { consent: false },
    { website: "spam" },
    { service: "Schedule Visit", visit: "2020-01-01T12:00" },
  ])
    assert.equal(intake.enquiries.safeParse({ ...r, ...x }).success, false);
  assert.ok(toCSV([{ name: "=1+1" }]).includes("'=1+1"));
});

test("plot browsing prioritizes local available land and separates demos", () => {
  const plot: Property = {
    id: "1",
    title: "Plot",
    area: 120,
    unit: "sq. yd.",
    images: [],
    status: "Available",
    intent: "Buy",
    location: "Bharat Future City",
    kind: "Residential plot",
    price: 50000,
  };
  const resale = { ...plot, intent: "Resale", location: "Medchal" };
  const demo = { ...plot, is_demo: true, featured: true };
  const home = { ...plot, kind: "Villa" };
  const excluded = [
    "Sold",
    "Rented",
    "Reserved",
    "Archived",
    "Under negotiation",
  ].map((status) => ({ ...plot, status }));
  assert.deepEqual(
    availablePlots([
      demo,
      ...excluded,
      home,
      resale,
      plot,
      { ...plot, published: false },
    ]),
    [plot, resale, demo],
  );
  assert.deepEqual(
    filter(
      [plot, home, resale],
      "Buy",
      new URLSearchParams("type=All+plots&location=South+Hyderabad"),
    ),
    [plot],
  );
});
test("buyer and seller requests accept a short message without a loan amount", () => {
  const request = {
    name: "Demo",
    phone: "9000000000",
    consent: true,
    message: "Please call",
    amount: "",
  };
  for (const role of ["Buyer", "Seller"]) {
    const saved = intake.loan_enquiries.parse({ ...request, role });
    assert.equal(saved.role, role);
    assert.equal(saved.amount, undefined);
  }
  assert.equal(
    intake.loan_enquiries.safeParse({
      ...request,
      role: "Seller",
      amount: "-1",
    }).success,
    false,
  );
});

test("flat submissions and optional plot references survive enquiry validation", () => {
  const base = { name: "Test", phone: "9000000000", consent: true };
  const flat = intake.property_submissions.parse({
    ...base,
    kind: "Flat",
    intent: "Rent",
    location: "Ravirala",
    area: 850,
    unit: "sq. ft.",
    price: 15000,
    contact: "Call",
    privacy: true,
  });
  assert.equal(flat.kind, "Flat");
  assert.equal(
    intake.enquiries.parse({
      ...base,
      service: "Check plot availability",
      location: "Hyde Park",
      plotNumber: "77",
    }).plotNumber,
    "77",
  );
});
