import { writeFileSync } from "node:fs";
const rows = [
  [
    "Green Meadows Residential Plot",
    "Shamirpet",
    200,
    3200000,
    0,
    0,
    17.59,
    78.57,
  ],
  [
    "Emerald Independent House",
    "Kompally",
    1850,
    8900000,
    1,
    7,
    17.54,
    78.49,
    3,
  ],
  ["Serene Valley Farmland", "Yadagirigutta", 1, 4800000, 2, 2, 17.59, 78.94],
  ["Lakshmi Enclave", "Medchal", 167, 2500000, 0, 6, 17.63, 78.48],
  ["Sunrise Open Land", "Ghatkesar", 300, 4500000, 3, 4, 17.45, 78.68],
  ["Urban Nest Residence", "Dundigal", 1450, 6500000, 1, 3, 17.63, 78.4, 2],
  [
    "Future City Investment Plot",
    "Shadnagar",
    200,
    1800000,
    0,
    8,
    17.07,
    78.21,
  ],
  ["Oakwood Rental Residence", "Uppal", 1200, 18000, 4, 5, 17.4, 78.56, 2],
  ["Golden Avenue Plot", "Adibatla", 250, 4200000, 0, 0, 17.24, 78.54],
  [
    "Palm Grove Independent House",
    "Patancheru",
    2100,
    9500000,
    1,
    1,
    17.53,
    78.26,
    3,
  ],
];
const q = (o) => "'" + JSON.stringify(o) + "'";
let seed = rows.map(
  ([title, location, area, price, type, pic, lat, lng, beds], i) => {
    let kind = [
        "Residential plot",
        "Independent house",
        "Agricultural land",
        "Open land",
        "Rental house",
      ][type],
      unit = beds ? "sq. ft." : type === 2 ? "Acre" : "sq. yd.",
      intent =
        type === 4 ? "Rent" : [1, 3, 4, 5, 9].includes(i) ? "Resale" : "Buy";
    let data = {
      loan: [0, 1].includes(type),
      lat,
      lng,
      beds,
      baths: beds,
      images: [pic, beds ? 9 : pic === 8 ? 6 : 8].map((x) => "/" + x + ".webp"),
      facing: i % 2 ? "North" : "East",
      road: i % 2 ? "30 ft" : "40 ft",
      dimensions: area === 200 ? "30 × 60 ft" : "",
      furnishing: beds ? "Semi-furnished" : "",
      parking: beds ? "1 car" : "",
      amenities: beds
        ? "Balcony, water supply, parking"
        : "Road access, boundary markers",
      nearby: location + " town centre",
      description: beds
        ? "A light-filled home with a family living room, a balcony and space for parking."
        : "An open parcel with road access. Ask about the plot boundaries, land use and available documents before planning a visit.",
    };
    return (
      "insert into properties(title,location,area,unit,price,kind,intent,status,published,featured,is_demo,data) values ('" +
      [title, location, area, unit, price, kind, intent, "Available"].join(
        "','",
      ) +
      "',true," +
      (i < 3) +
      ",true," +
      q(data) +
      ");"
    );
  },
);
for (let [i, [location, kind, area, img]] of [
  ["Shamirpet", "Residential plot", "200 sq. yd.", 0],
  ["Medchal", "Independent house", "3 BHK · 1,800 sq. ft.", 3],
  ["Ghatkesar", "Residential plot", "150 sq. yd.", 6],
  ["Shadnagar", "Open land", "300 sq. yd.", 4],
  ["Kompally", "Independent house", "2 BHK · 1,400 sq. ft.", 7],
  ["Dundigal", "Residential plot", "167 sq. yd.", 8],
].entries()) {
  seed.push(
    "insert into completed_deals(published,is_demo,data) values(true,true," +
      q({
        location,
        kind,
        area,
        images: ["/" + img + ".webp"],
        month: [
          "2025-11",
          "2025-08",
          "2025-01",
          "2024-10",
          "2024-07",
          "2024-05",
        ][i],
        summary: [
          "Plot selection and registration coordination.",
          "Family home resale with site visits.",
          "Document review and sale coordination.",
          "Boundary inspection and agreement support.",
          "Buyer introductions and handover coordination.",
          "Plot resale with a joint site inspection.",
        ][i],
      }) +
      ");",
  );
}
writeFileSync("supabase/seed.sql", seed.join("\n"));
