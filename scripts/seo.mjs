import { loadEnv } from "vite";
import { createClient } from "@supabase/supabase-js";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const { SITE_URL, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = {
  ...loadEnv("production", process.cwd(), ""),
  ...process.env,
};
const routes = {
  "": "Properties in South Hyderabad & Bharat Future City",
  projects: "Completed plot sales in Kongara Kalan",
  "projects/sv-botanica": "SV Botanica · Completed plot sales",
  "projects/hyde-park": "Hyde Park · Completed plot sales",
  properties: "Residential properties in Hyderabad",
  buy: "Buy a property",
  sell: "List your property",
  resale: "Independent houses for resale",
  rent: "Rental properties",
  lands: "Residential plots in Hyderabad",
  "completed-deals": "Completed deals",
  "loan-assistance": "Loan-assisted property deals Hyderabad",
  about: "Tulla Dananjay Goud Real Estate",
  contact: "Contact Ashtalakshmi Infra Developers",
  privacy: "Privacy policy",
  terms: "Terms and conditions",
};
let properties = [],
  settings = {};
const ready = !!(SITE_URL && SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
if (ready) {
  const db = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const { data, error } = await db
    .from("properties")
    .select("*")
    .eq("published", true)
    .eq("is_demo", false);
  if (error) throw error;
  properties = data;
  settings =
    (await db.from("business_settings").select("data").single()).data?.data ||
    {};
  for (const p of data)
    routes["properties/" + p.id] = p.title + " in " + p.location;
}
const html = readFileSync("dist/index.html", "utf8");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
for (const [path, name] of Object.entries(routes)) {
  const p = properties.find((x) => path === "properties/" + x.id),
    title = esc(
      name + " | " + (settings.seoTitle || "Ashtalakshmi Infra Developers"),
    );
  const desc = esc(
    p?.data.description ||
      name +
        " · " +
        (settings.seoDescription ||
          "Consult Tulla Dananjay Goud to buy, sell, resell or rent land, plots, flats and homes in South Hyderabad and around Bharat Future City."),
  );
  const image =
    p?.data.images?.[0] ||
    (path === "projects/hyde-park"
      ? "/projects/hyde-streets.webp"
      : path === "projects/sv-botanica" ? "/projects/entrance.webp" : "/8.webp");
  const dir = "dist/" + path;
  mkdirSync(dir, { recursive: true });
  let result = html
    .replace(/<title>.*?<\/title>/, "<title>" + title + "</title>")
    .replace(
      /<meta name="description"[^>]*>/,
      '<meta name="description" content="' + desc + '">',
    )
    .replace("/villa.webp", esc(ready ? new URL(image, SITE_URL).href : image));
  if (p)
    result = result.replace(
      /<div id="root">.*?<\/body>/s,
      '<div id="root"><main><h1>' +
        esc(name) +
        '</h1><img width="600" src="' +
        esc(image) +
        '" alt="' +
        esc(name) +
        '"><p>' +
        desc +
        "</p><p>₹" +
        Number(p.price).toLocaleString("en-IN") +
        " · " +
        esc(p.area + " " + p.unit) +
        "</p></main></div></body>",
    );
  result = result.replace(
    "</head>",
    '<meta property="og:title" content="' +
      title +
      '"><meta property="og:description" content="' +
      desc +
      '">' +
      (ready
        ? '<link rel="canonical" href="' + SITE_URL + "/" + path + '"/>'
        : '<meta name="robots" content="noindex"/>') +
      "</head>",
  );
  writeFileSync(dir + "/index.html", result);
}
writeFileSync(
  "dist/robots.txt",
  ready
    ? "User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /saved\nSitemap: " +
        SITE_URL +
        "/sitemap.xml\n"
    : "User-agent: *\nDisallow: /\n",
);
writeFileSync(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    (ready
      ? Object.keys(routes)
          .map(
            (path) =>
              "<url><loc>" + esc(SITE_URL + "/" + path) + "</loc></url>",
          )
          .join("")
      : "") +
    "</urlset>",
);
