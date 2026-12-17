const repo = "https://github.com/quadrin/CopperScroll/blob/main/";
const record = path => `${repo}${path}`;
export const dossierSources = [{
  id: "siloam-plan",
  title: "Greenhut & Mazor · Dam and receiving basin",
  locator: "ʿAtiqot 101 (2020) Plan 1 p. 74*; Fig. 5 p. 76*; conclusion p. 83*",
  url: "https://publications.iaa.org.il/atiqot/vol101/iss1/6/",
  kind: "plan",
  note: "L103 crosses W1 into the small L102/L104 receiving basin. The reported 0.75 m height is above this basin’s floor, not a surveyed datum inside the larger basin."
}, {
  id: "siloam-names",
  title: "Szanton · The pools’ ancient names",
  locator: "ʿAtiqot 113 (printed 2023) pp. 34–42 · Figs. 1, 4, 6",
  url: "https://publications.iaa.org.il/atiqot/vol113/iss1/3/",
  kind: "text",
  note: "The publication distinguishes the Silwan tunnel-mouth pool and larger Birket al-Hamra and proposes different ancient names. These associations are hypotheses, rather than independent readings of the scroll."
}, {
  id: "siloam-2024",
  title: "Szanton, Vukosavović & Berko · Birket al-Hamra",
  locator: "2024 pp. 27*, 33*–39* · Fig. 5 excavation plan; Fig. 6 reconstruction",
  url: "https://cityofdavid.org.il/wp-content/uploads/2025/12/New-archaeological-discoveries-in-the-excavations-of-Birket-al-Hamra-in-Jerusalem.pdf",
  kind: "plan",
  note: "Fig. 5 maps exposures; Fig. 6 reconstructs a complete stepped basin. Water and excavation depth left the dam/wall stratigraphic relationship unresolved (p. 33* n. 3)."
}, {
  id: "siloam-test",
  title: "Entry 49 · Basin, function and under-pipe relation",
  locator: "Milik 1960 pp. 142, 152; Puech 2015 pp. 85–86, 91–93; main-pool test 6 October 2026",
  url: record("research/measurements/cycle15/siloam_bathing.md"),
  kind: "text",
  note: "The reviewed main-basin claim ended as not identifiable. A receiver-side datum cannot be moved into Birket; the bath function and a dated main-basin junction remain unresolved."
}, {
  id: "siloam-readings",
  title: "Entry 49 · Reading register",
  locator: "X 15–16 · Lefkovits 2000 pp. 352–354; Puech 2006 p. 200 / 2015 p. 92",
  url: record("text/readings.json"),
  kind: "text",
  note: "The current base text’s baths / Raḥil(?) differs from Puech’s outlet / restored Siloam branch and Lefkovits’s water-closet / Jehu branch. No single geographical requirement can be borrowed across them."
}];
export const entryArguments = [{
  entryId: "49",
  summary: "Outlet/Siloam, baths/Raḥil and water-closet/Jehu impose different geographical and functional requirements. The photographed basin is contextual evidence, not a merged interpretation.",
  branches: [{
    id: "outlet-siloam",
    label: "Outlet / Siloam",
    attribution: "Puech 2015 pp. 85–86, 91–93",
    reading: "A water outlet with a reading-dependent Siloam association and a trough/gutter relation.",
    requirements: ["The disputed letter and supplied genitive", "A matching outlet and terminal installation", "The required under-feature relation in one phase"],
    chronology: "L103’s built masonry conditionally excludes it under the strict hollowed-stone model. A broader gutter interpretation remains unresolved; its receiver-floor and insertion dates require their own contacts.",
    evidence: "The tunnel and pools offer a compatible hydraulic setting. Printed plates lean toward Puech; original target registration and the required trough remain unresolved.",
    open: "An authenticated X 15–16 original and a dated, physically identified trough or outlet relation.",
    sourceIds: ["siloam-readings", "photo-audit", "siloam-test"]
  }, {
    id: "displayed-baths",
    label: "Base text · baths / Raḥil?",
    attribution: "Current project transcription; compare Milik’s bath models",
    reading: "The displayed base text reads a basin(?) of the bathhouse(?) of Raḥil(?). Milik 1960 instead associates baths with Siloah; that is an additional name hypothesis.",
    requirements: ["Evidence that the selected basin served the required bath function", "An independently justified name association", "A place under the pipe belonging to that same basin"],
    chronology: "Neither the receiver’s coin date nor general pool occupation dates establish a contemporary main-basin pipe and bathing floor.",
    evidence: "L103 is observed at the small receiver. The main-basin under-pipe model is not identifiable from the available plans and function evidence.",
    open: "A surveyed main-basin junction, structural underside and ancient floor, plus the function/name evidence required by the selected bath model.",
    sourceIds: ["siloam-readings", "siloam-plan", "siloam-test"]
  }, {
    id: "water-closet-jehu",
    label: "Water closet / Jehu",
    attribution: "Lefkovits 2000 pp. 352–354",
    reading: "A pool associated with a water closet and Jehu, without a Siloam place name.",
    requirements: ["The retained installation and personal-name reading", "A documented corresponding function", "An independent locality argument"],
    chronology: "A compatible date for a Siloam pool does not establish the function or locality of this branch.",
    evidence: "The edition alternative is retained. The Siloam label and photographed steps do not independently support its locality.",
    open: "A defensible reading and feature-specific function/locality evidence.",
    sourceIds: ["siloam-readings", "photo-audit"]
  }]
}];
