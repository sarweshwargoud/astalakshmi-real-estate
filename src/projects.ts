export type Copy = readonly [string, string];
export type Plate = { file: string; caption: Copy };
export type Project = {
  slug: string;
  name: string;
  developer: string;
  // Illustrative references measured on the developer plan, never transaction data.
  example: {
    number: number;
    area: number;
    dimensions: string;
    x: number;
    y: number;
  };
  plots: number;
  area: number;
  surveys: string;
  plan: Plate;
  preview: string;
  cover: string;
  gallery: Plate[];
  summary: Copy;
  overview: Copy;
  features: Copy[];
  status: Copy;
  location: Copy;
  questions: [Copy, Copy][];
};
const botanicaPlan: Plate = {
  file: "botanica-plan",
  caption: ["SV Botanica layout plan", "ఎస్‌వీ బొటానికా లేఅవుట్"],
};
const hydePlan: Plate = {
  file: "hyde-plan",
  caption: ["Hyde Park layout and plot schedule", "హైడ్ పార్క్ లేఅవుట్, ప్లాట్ల పట్టిక"],
};
export const projects: Project[] = [
  {
    slug: "sv-botanica",
    name: "SV Botanica",
    developer: "SV Infra",
    example: {
      number: 182,
      area: 228,
      dimensions: "57 × 36 ft",
      x: 76.55,
      y: 21.25,
    },
    plots: 201,
    area: 90203,
    surveys: "361, 362, 363, 364, 365, 366",
    plan: botanicaPlan,
    preview: "botanica-preview",
    cover: "entrance",
    summary: [
      "A park at the centre of the layout and a route to ORR Exit 13.",
      "లేఅవుట్ మధ్యలో పార్కు, ఓఆర్‌ఆర్ ఎగ్జిట్ 13కి మార్గం.",
    ],
    overview: [
      "SV Infra’s plan for Kongara Kalan places a central park between two rows of plots. Its area statement assigns 48,670 sq. yd. to plots and 6,569 sq. yd. to parks. The entrance illustration shows the design proposed in the brochure.",
      "కొంగర కలాన్‌లో ఎస్‌వీ ఇన్‌ఫ్రా ప్రణాళిక ప్రకారం రెండు వరుసల ప్లాట్ల మధ్య పార్కు ఉంది. ప్లాట్లకు 48,670 చ. గజాలు, పార్కులకు 6,569 చ. గజాలు కేటాయించారు. ప్రవేశద్వారం చిత్రం బ్రోచర్‌లోని ప్రతిపాదిత రూపం.",
    ],
    features: [
      ["BT roads with kerbs", "అంచులతో బీటీ రహదారులు"],
      ["Parks and avenue planting", "పార్కులు, రోడ్డు వెంట చెట్లు"],
      ["Water lines and overhead tank", "నీటి పైపులు, ఓవర్‌హెడ్ ట్యాంకు"],
      ["Drainage lines", "మురుగు నీటి కాలువలు"],
      ["Rainwater harvesting pits", "వాననీటి ఇంకుడు గుంతలు"],
      ["Separate transformer", "ప్రత్యేక ట్రాన్స్‌ఫార్మర్"],
    ],
    status: [
      "The brochure lists HMDA reference 05/LO/Plg/HMDA/2018. Ask for the current sanctioned plan and check that your plot appears on it.",
      "బ్రోచర్‌లో హెచ్‌ఎండీఏ నంబరు 05/LO/Plg/HMDA/2018 అని ఉంది. తాజా అనుమతి పత్రంలో మీ ప్లాటు ఉందో పరిశీలించండి.",
    ],
    location: [
      "The brochure map marks Outer Ring Road Exit 13, Wonderla and the Ranga Reddy District Collectorate. It labels the 100 ft master plan road as proposed. Confirm the approach road before travelling.",
      "బ్రోచర్ పటంలో ఓఆర్‌ఆర్ ఎగ్జిట్ 13, వండర్‌లా, రంగారెడ్డి జిల్లా కలెక్టరేట్ ఉన్నాయి. 100 అడుగుల రహదారి ప్రతిపాదన దశలో ఉంది. బయలుదేరే ముందు మార్గం నిర్ధారించుకోండి.",
    ],
    questions: [
      [
        ["What sizes does the plan show?", "ప్లాట్ల విస్తీర్ణం ఎంత?"],
        [
          "The plan includes 200, 228 and 240 sq. yd. plots, among other sizes. Open the plan and zoom into a numbered plot to read its dimensions.",
          "పటంలో 200, 228, 240 చ. గజాల ప్లాట్లతో పాటు ఇతర కొలతలు ఉన్నాయి. వివరాలకు పటాన్ని పెద్దదిగా చూడండి.",
        ],
      ],
    ],
    gallery: [
      { file: "entrance", caption: ["Entrance illustration", "ప్రవేశద్వారం నమూనా"] },
      { file: "botanica-park", caption: ["Central park", "మధ్యలోని పార్కు"] },
      {
        file: "botanica-streets",
        caption: ["Plot numbers and internal roads", "ప్లాట్ల సంఖ్యలు, రహదారులు"],
      },
      {
        file: "location",
        caption: ["Brochure location map", "బ్రోచర్‌లోని ప్రదేశ పటం"],
      },
    ],
  },
  {
    slug: "hyde-park",
    name: "Hyde Park",
    developer: "Prakruti Avenues",
    example: {
      number: 78,
      area: 272,
      dimensions: "68 × 36 ft",
      x: 56.2,
      y: 87.96,
    },
    plots: 136,
    area: 57721.2,
    surveys: "355/P, 358/P",
    plan: hydePlan,
    preview: "hyde-preview",
    cover: "hyde-streets",
    summary: [
      "A commercial block on a 66 ft road, with open space inside the layout.",
      "66 అడుగుల రోడ్డుపై వాణిజ్య సముదాయం, లేఅవుట్ లోపల ఖాళీ ప్రదేశం.",
    ],
    overview: [
      "The Hyde Park Adibatla drawing shows 136 plots in Kongara Kalan. A commercial block faces a 66 ft road. Inside, 30 ft and 40 ft roads separate the plot rows from open space and an area reserved for social infrastructure.",
      "హైడ్ పార్క్ ఆదిబట్ల పటంలో కొంగర కలాన్‌లో 136 ప్లాట్లు ఉన్నాయి. 66 అడుగుల రహదారికి ఎదురుగా వాణిజ్య సముదాయం ఉంది. లోపల 30, 40 అడుగుల రహదారులు, ఖాళీ స్థలం, సామాజిక వసతుల కోసం కేటాయించిన ప్రాంతం ఉన్నాయి.",
    ],
    features: [
      ["66 ft frontage road", "66 అడుగుల ప్రధాన రహదారి"],
      ["Commercial block", "వాణిజ్య సముదాయం"],
      ["30 ft and 40 ft roads", "30, 40 అడుగుల రహదారులు"],
      ["Open space", "ఖాళీ ప్రదేశం"],
      ["Social infrastructure area", "సామాజిక వసతుల స్థలం"],
      ["Utility area", "సేవల కోసం స్థలం"],
    ],
    status: [
      "The drawing says “to be approved layout”. It does not establish current HMDA approval. Request the latest sanctioned plan before making a commitment.",
      "ఈ పటంలో అనుమతి రావాల్సి ఉందని ఉంది. ప్రస్తుత హెచ్‌ఎండీఏ అనుమతికి ఇది ఆధారం కాదు. నిర్ణయం తీసుకునే ముందు తాజా అనుమతి పత్రాలు అడగండి.",
    ],
    location: [
      "The drawing identifies survey numbers 355/P and 358/P in Kongara Kalan village, Ibrahimpatnam mandal, Ranga Reddy district. The map link opens the village. Confirm the exact meeting point with your consultant.",
      "పటంలో రంగారెడ్డి జిల్లా ఇబ్రహీంపట్నం మండలం కొంగర కలాన్ గ్రామంలోని సర్వే నంబర్లు 355/P, 358/P ఉన్నాయి. కింది లింక్ గ్రామానికి దారి చూపుతుంది. కలిసే ప్రదేశం ముందుగా నిర్ధారించుకోండి.",
    ],
    questions: [
      [
        ["How do I read the plot schedule?", "ప్లాట్ల పట్టికను ఎలా చదవాలి?"],
        [
          "Match the number in the drawing with the plot number in the orange table. For example, the schedule lists plot 21 at 252 sq. yd. and plot 78 at 272 sq. yd.",
          "పటంలోని సంఖ్యను నారింజ రంగు పట్టికలో వెతకండి. ఉదాహరణకు 21వ ప్లాటు 252 చ. గజాలు, 78వ ప్లాటు 272 చ. గజాలు.",
        ],
      ],
    ],
    gallery: [
      {
        file: "hyde-commercial",
        caption: ["Commercial block and frontage", "వాణిజ్య సముదాయం"],
      },
      {
        file: "hyde-streets",
        caption: ["Internal roads and plots", "అంతర్గత రహదారులు, ప్లాట్లు"],
      },
      {
        file: "hyde-areas",
        caption: ["Plot areas in square yards", "చ. గజాల్లో విస్తీర్ణం"],
      },
    ],
  },
];
export const art = (file: string) => "/projects/" + file + ".webp";
export const brochure = (p: Project) => "/projects/" + p.slug + ".pdf";
export const projectPath = (p: Project) => "/projects/" + p.slug;
export const villageMap =
  "https://www.google.com/maps/search/?api=1&query=Kongara+Kalan+Ibrahimpatnam+Ranga+Reddy+Telangana";
export const fmt = (n: number) =>
  n.toLocaleString("en-IN", { maximumFractionDigits: 1 });
