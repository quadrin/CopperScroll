/* atlas-scholars-data.ts */
export const areas = {
  jerusalem: ["Jerusalem", "in Jerusalem", 35.232, 31.777],
  temple: ["", "at or around the Temple", null, null],
  jericho: ["Jericho", "around Jericho", 35.45, 31.865],
  qumran: ["Qumran", "around Qumran", 35.459, 31.741],
  between: ["Between", "between Jericho and Qumran", 35.456, 31.803],
  buqeia: ["Buqeiʿa", "in the Buqeiʿa", 35.375, 31.725],
  kidron: ["Lower Kidron", "in the lower Kidron valley", 35.33, 31.7],
  south: ["South of the city", "south of Jerusalem", 35.215, 31.69],
  north: ["North of the city", "north of Jerusalem", 35.215, 31.9],
  qelt: ["Upper Wadi Qelt", "by the upper Wadi Qelt", 35.32, 31.84],
  archelais: ["Archelais", "near Archelais", 35.47, 31.955],
  gerizim: ["Gerizim", "on Mount Gerizim", 35.273, 32.2],
  beth_shean: ["Beth Shean", "at Beth Shean", 35.501, 32.5],
  yarmuk: ["Yarmuk", "by the Yarmuk", 35.79, 32.72],
  carmel: ["Carmel", "on Mount Carmel", 34.985, 32.745],
  qabu: ["el-Qabu", "at el-Qabu", 35.12, 31.73],
  nebo: ["ʿAyun Musa", "at ʿAyun Musa, below Mount Nebo", 35.74, 31.775],
  hebron: ["Hebron", "at Hebron", 35.1, 31.535],
  masada: ["Masada", "at Masada", 35.354, 31.315],
  kidron_open: ["", "somewhere in the Kidron valley", null, null],
  either: ["", "either in Jerusalem or around Jericho", null, null],
  golan: ["", "either north of the Yarmuk or near Gamala", null, null],
  shem: ["", "either at Beth Shean or at another Beth Shem", null, null],
  far_north: ["", "somewhere in the north", null, null],
  unshown: ["", "at a place the Atlas does not show", null, null]
};
export const scholars = [
  { id: "allegro", name: "Allegro", year: "1960", at: [
    /* 1 */
    ["buqeia", "Hyrcania (Kh. Mird), at the edge of the Buqeiʿa", ""],
    /* 2 */
    ["buqeia", "A monument belonging to the fortress at Hyrcania (Kh. Mird)", ""],
    /* 3 */
    ["temple", "The Great Cistern in the Temple’s Outer Court (Court of the Gentiles)", ""],
    /* 4 */
    ["temple", "Immersion pool and bathhouse under the Temple’s Chamber of the Hearth", "perhaps"],
    /* 5 */
    ["temple", "Stair from the Temple’s Chamber of the Hearth to the immersion chamber", "perhaps"],
    /* 6 */
    ["temple", "Salt store under the same Temple stair, or the Salt Chamber", "one"],
    /* 7 */
    ["temple", "Chamber of the Hearth in the Temple, site of Nehemiah’s tribute chamber", ""],
    /* 8 */
    ["temple", "An underground passage in the Temple’s Inner Court", ""],
    /* 9 */
    ["temple", "A cistern in front of the Temple’s Nicanor Gate", ""],
    /* 10 */
    ["temple", "Cistern running under the threshold of the Temple’s inner east gate", "perhaps"],
    /* 11 */
    [null, "", "open"],
    /* 12 */
    ["temple", "A Temple court tied to the shambles north of the Altar", "perhaps"],
    /* 12a */
    ["temple", "The same Temple court, tied to the shambles north of the Altar", "perhaps"],
    /* 13 */
    ["jerusalem", "A funerary structure outside the city wall, presumably Jerusalem’s", "perhaps"],
    /* 14 */
    ["jerusalem", "A tomb in the same funerary structure outside the city wall", "perhaps"],
    /* 15 */
    ["temple", "Tank No. 8 under the Haram, the “Great Sea”", "perhaps"],
    /* 16 */
    ["temple", "The conduit entering Haram Tank No. 8 from the east", "perhaps"],
    /* 17 */
    ["buqeia", "Between two oil-presses in the Buqeiʿa, the presses unlocated", ""],
    /* 18 */
    ["buqeia", "A clay pit at the same place in the Buqeiʿa as entry 17", ""],
    /* 19 */
    ["buqeia", "An eastern pit at the same place in the Buqeiʿa as entries 17 and 18", ""],
    /* 20 */
    ["qumran", "The ravine of the Wady Qumran beside Secacah (Kh. Qumran)", ""],
    /* 21 */
    ["qumran", "Where the Qumran conduit meets its settling basin, northwest of the site", ""],
    /* 22 */
    ["qumran", "A large Qumran cistern, split by the earthquake crack", ""],
    /* 23 */
    ["qumran", "Qumran: ninety feet from the aqueduct toward the tower", ""],
    /* 24 */
    ["qumran", "A tomb in the Wady Qumran, by the coast track; not found", ""],
    /* 25 */
    ["temple", "The Temple Mount’s east gate, where the Golden Gate stands", "perhaps"],
    /* 26 */
    ["temple", "A tower in the east wall of the Sanctuary", "perhaps"],
    /* 27 */
    ["jerusalem", "A landmark of Solomon’s Egyptian queen, or Helena’s Tomb of the Kings", "one"],
    /* 28 */
    ["jerusalem", "The bridge from the Temple across the Tyropoeon, at Wilson’s Arch", ""],
    /* 29 */
    [null, "", "open"],
    /* 30 */
    ["temple", "The roof room of the Parwah Chamber in the Temple’s Inner Court", ""],
    /* 31 */
    ["temple", "The roof of the Parwah Chamber in the Temple", "perhaps"],
    /* 32 */
    [null, "", "open"],
    /* 33 */
    ["temple", "The Chamber of Phineas beside the Temple’s Nicanor Gate", ""],
    /* 34 */
    ["jerusalem", "The Stone of the Strayers in the Tyropoeon, below the Temple", ""],
    /* 35 */
    ["jerusalem", "Where the Kidron meets the Hinnom, southeast of the city", "perhaps"],
    /* 36 */
    ["jerusalem", "Aqueduct in the Shaveh, the lower Hinnom up to the Sultan’s Pool", "perhaps"],
    /* 37 */
    ["jerusalem", "Irrigation works or a dam near the Sultan’s Pool, in the Shaveh", "perhaps"],
    /* 38 */
    [null, "", "open"],
    /* 39 */
    ["temple", "Josephus’s “second enclosure”, inside the Temple balustrade", ""],
    /* 40 */
    ["temple", "Passages under the Temple’s Chamber of the Hearth, perhaps at Tank 3", "perhaps"],
    /* 41 */
    ["temple", "The drains of the Temple’s Chamber of Immersion", ""],
    /* 42 */
    ["temple", "The same drainage system, at the Temple’s Chamber of Immersion", ""],
    /* 43 */
    ["archelais", "A palm plantation at Archelais (Kh. el-ʿAwja), or possibly at Phasaelis", "perhaps"],
    /* 44 */
    ["archelais", "The stronghold of Senaah, at upper Kh. ʿAwja near Archelais", "perhaps"],
    /* 45 */
    ["qelt", "The upper Wady Kelt (Wady Fārah) at ʿAin Fārah", "perhaps"],
    /* 46 */
    ["jerusalem", "A vineyard, perhaps Beth Page on Olivet; not Ramat Rahel", "perhaps"],
    /* 47 */
    ["jerusalem", "The Gethsemane oil press, possibly above the tomb of St James", "perhaps"],
    /* 48 */
    ["jerusalem", "Absalom’s Tomb in the Kidron, with the cistern on its west", ""],
    /* 49 */
    [null, "", "open"],
    /* 50 */
    [null, "", "open"],
    /* 51 */
    ["jerusalem", "The Bene Hezir (“St James”) tomb, or the façade just south", "one"],
    /* 52 */
    ["jerusalem", "The Kidron cliff tomb of the previous entry; its garden perhaps Gethsemane", "one"],
    /* 53 */
    [null, "", "open"],
    /* 54 */
    ["jerusalem", "The common graves on the east bank of the Kidron", ""],
    /* 55 */
    ["jerusalem", "The Twin Pools under the Antonia; Bethesda is his alternative", "perhaps"],
    /* 56 */
    ["jerusalem", "The Herod family tomb near the Serpents’ Pool", "perhaps"],
    /* 57 */
    ["jericho", "The Jericho “Gerizim”: Herod’s Cypros at the Wady Kelt outlet", ""],
    /* 58 */
    ["temple", "The Golah Cistern of the Temple Court", "perhaps"],
    /* 59 */
    ["temple", "The Altar’s blood drain under the Rock, in the Temple", "perhaps"],
    /* 60 */
    ["temple", "The pit under the Altar of the Temple", "perhaps"]
  ] },
  { id: "milik", name: "Milik", year: "1960–62", at: [
    /* 1 */
    ["jericho", "Ḥorebbeh (monastery of Chorembe) near Kh. el-Mafjar; Achor = Wadi Nuweiʿimeh", ""],
    /* 2 */
    [null, "", "none"],
    /* 3 */
    ["temple", "Temple inner court, “little peristyle” wall", ""],
    /* 4 */
    ["carmel", "Koḥlit = spring at Wadi ʿEin es-Siaḥ, west slope of Carmel", ""],
    /* 5 */
    [null, "", "none"],
    /* 6 */
    ["temple", "Temple Esplanade (reads hmlh at II 1)", ""],
    /* 7 */
    [null, "", "none"],
    /* 8 */
    ["temple", "Wood stores of the Temple courts", ""],
    /* 9 */
    ["temple", "Golden Gate, only eastern exit of the Temple enclosure", ""],
    /* 10 */
    ["temple", "Rocky projection under the city’s east rampart, north of entry 9", ""],
    /* 11 */
    ["carmel", "Pool east of Koḥlit (his spring on Mount Carmel)", ""],
    /* 12 */
    ["temple", "Southern corner of the Temple enclosure (peribolos)", ""],
    /* 12a */
    ["temple", "Eastern corner of the Temple enclosure (peribolos)", ""],
    /* 13 */
    ["temple", "Temple Esplanade: retaining walls and fill of the platform", ""],
    /* 14 */
    ["temple", "Tomb by the Temple Esplanade; Alexander Jannaeus’s, outside north-east corner", ""],
    /* 15 */
    [null, "", "open"],
    /* 16 */
    [null, "", "open"],
    /* 17 */
    ["jericho", "Valley of Achor = Wadi Nuweiʿimeh (two tamarisks)", ""],
    /* 18 */
    ["between", "Wadi el-ʿAṣla, outlet of the spring ʿEin Nebi Musa", ""],
    /* 19 */
    ["carmel", "Pit north-east of Koḥlit (his spring on Mount Carmel)", ""],
    /* 20 */
    ["qumran", "Lower Wadi Qumran, by ʿEin Feshkha’s cultivated edge (1962)", ""],
    /* 21 */
    ["qumran", "Qumran aqueduct", ""],
    /* 22 */
    ["qumran", "Large cistern south-east of the Qumran site", ""],
    /* 23 */
    ["qumran", "Qumran’s main distribution channel, “Canal of Solomon” (1960)", ""],
    /* 24 */
    ["between", "Stepped underground chamber in Wadi Kuteif", ""],
    /* 25 */
    ["qumran", "Double cave between Wadi Jaufat Zabin and Cave 11", ""],
    /* 26 */
    ["qumran", "The second of the same two east-facing caves", ""],
    /* 27 */
    [null, "", "none"],
    /* 28 */
    ["jericho", "A ford of the Jordan, probably where Joshua was held to have crossed", ""],
    /* 29 */
    [null, "", "open"],
    /* 30 */
    ["jericho", "Tell el-Qos, where Wadi el-Qelt leaves modern Jericho", ""],
    /* 31 */
    ["jericho", "Fortress Dok on the summit of Jebel Qarantal", ""],
    /* 32 */
    ["jericho", "Choziba, the Qelt gorge from ʿAin el-Qelt to Roman Jericho", ""],
    /* 33 */
    ["north", "Ḥazor = el-ʿAṣur (Baal-Hazor), tentatively (1960; names revised 1962)", "perhaps"],
    /* 34 */
    ["kidron_open", "In the Kidron, stretch not stated (his 1960 Revue Biblique order)", ""],
    /* 35 */
    ["kidron", "Kidron gorge shortly before Mar Saba", ""],
    /* 36 */
    ["jerusalem", "Ha-Šoʾ = Bethso, the south-west necropolis of Jerusalem (Baqʿah)", ""],
    /* 37 */
    ["jerusalem", "Irrigated part of ha-Šoʾ, south-west necropolis (Baqʿah)", ""],
    /* 38 */
    ["south", "ʿAin en-Naṭuf in Wadi Khareitun", ""],
    /* 39 */
    ["south", "Judaean desert south of Jerusalem (1960 order); he leaves the name Tekelet ha-Šani unidentified", ""],
    /* 40 */
    ["north", "Upper Beth-Horon, Beit ʿUr el-Foqa (1962; leaned to Horites 1960)", ""],
    /* 41 */
    ["qabu", "Qobʿeh (el-Qabu), on the Eleutheropolis–Jerusalem road", ""],
    /* 42 */
    ["nebo", "Kephar Nebo at the ʿAyun Musa cascade, Transjordan", ""],
    /* 43 */
    ["north", "Beth Tamar near Gibeah (Tell el-Ful), perhaps Ras et-Tawil", ""],
    /* 44 */
    ["masada", "Masada", ""],
    /* 45 */
    [null, "", "none"],
    /* 46 */
    ["jerusalem", "Beth ha-Kerem, “plausibly” Ramat Raḥel", "perhaps"],
    /* 47 */
    ["jerusalem", "Vale of Job = Bîr Ayyûb (1962 Addenda)", ""],
    /* 48 */
    ["jerusalem", "Hand of Absalom in the south-west necropolis (Baqʿah)", ""],
    /* 49 */
    ["jerusalem", "The baths of Siloam", ""],
    /* 50 */
    ["jerusalem", "Pool of Siloam = Birket el-Ḥamra (1962 Addenda)", ""],
    /* 51 */
    ["temple", "Tomb of Zadok, west Kidron bank below the south-east corner", ""],
    /* 52 */
    ["jerusalem", "Across the Kidron from Zadok’s tomb, beside the standing monuments", ""],
    /* 53 */
    [null, "", "none"],
    /* 54 */
    [null, "", "none"],
    /* 55 */
    ["jerusalem", "Bet Eshdatain = Bethesda", ""],
    /* 56 */
    [null, "", "none"],
    /* 57 */
    ["gerizim", "Mount Gerizim, perhaps an earlier phase of the temple stairway", ""],
    /* 58 */
    ["beth_shean", "Main fountain of Beisan (Beth Shean)", ""],
    /* 59 */
    ["hebron", "Hebron and Ramet el-Ḫalîl (Mamre), 1962 Addenda", ""],
    /* 60 */
    ["carmel", "Cave north of Koḥlit (his spring on Mount Carmel)", ""]
  ] },
  { id: "pixner", name: "Pixner", year: "1983", at: [
    /* 1 */
    ["jerusalem", "The upper Hinnom valley, beside the Essene Gate", ""],
    /* 2 */
    ["jerusalem", "The upper Hinnom valley again, beside the Essene Gate", ""],
    /* 3 */
    ["jerusalem", "A court with a large cistern, Essene Quarter, Mt Zion", ""],
    /* 4 */
    ["jerusalem", "Tel Kohlit on Mt Zion, at the Greek Orthodox and Benedictine cemeteries", ""],
    /* 5 */
    ["jerusalem", "A ritual bath with 36 rock-cut steps, northwest of the Essene Gate", ""],
    /* 6 */
    ["jerusalem", "The community salt pit, by implication in the Essene Quarter, Mt Zion", ""],
    /* 7 */
    ["jerusalem", "Pierotti’s cave, now blocked, southeast of the Cenacle on Mt Zion", "perhaps"],
    /* 8 */
    ["jerusalem", "The yard of Matthia, by implication in the Essene Quarter, Mt Zion", ""],
    /* 9 */
    ["jerusalem", "A cistern before the Essene Quarter’s own Eastern Gate, Mt Zion", ""],
    /* 10 */
    ["jerusalem", "A rock-cut cistern under the First Wall, near the Essene Gate", ""],
    /* 11 */
    ["jerusalem", "The unused reservoir in the Benedictine (Dormition) garden, Mt Zion", ""],
    /* 12 */
    ["jerusalem", "A court, its name lost, by implication in his Mt Zion group", ""],
    /* 12a */
    ["jerusalem", "“The other eastern corner”, in his Mt Zion group", ""],
    /* 13 */
    ["jerusalem", "The Milḥam, a rock at the Gobat School entrance, Mt Zion", ""],
    /* 14 */
    ["jerusalem", "An inaccessible tomb at the Milḥam’s northeast corner, Mt Zion", "perhaps"],
    /* 15 */
    ["jerusalem", "The cistern with a rock pillar in the Dormition garden, Mt Zion", ""],
    /* 16 */
    ["either", "A conduit, its place name lost; tentatively his Mt Zion group, or the Jericho group", "one"],
    /* 17 */
    ["qumran", "The Valley of Achor, listed around Qumran; cites Noth’s el-Buqeiʿah without fully committing", "perhaps"],
    /* 18 */
    ["between", "The margin of Asla: the “Gofet el-Asla” hill north of Qumran", ""],
    /* 19 */
    ["qumran", "A crevasse north of Kohlit, which he takes as Khirbet Qumran", ""],
    /* 20 */
    ["qumran", "A stone mount with a cemetery in the Wadi Qumran ravine", ""],
    /* 21 */
    ["qumran", "The head of the water conduit at Qumran, his Sekakah", ""],
    /* 22 */
    ["qumran", "A fissure on the east of “the reservoir of Shlomo”, Qumran", ""],
    /* 23 */
    ["qumran", "The huge rock above “the channel of Shlomo”, Qumran", ""],
    /* 24 */
    ["between", "A grave in Wadi ha-Kippah, between Jericho and Qumran; wadi not identified", ""],
    /* 25 */
    ["between", "Cave of the Pillar, between Jericho and Qumran", ""],
    /* 26 */
    ["between", "An east-facing cave between Jericho and Qumran", ""],
    /* 27 */
    ["jericho", "The “Abode of the Queen”, in the vicinity of Herodian Jericho", ""],
    /* 28 */
    ["jericho", "The high priest’s fording place, in the vicinity of Herodian Jericho", ""],
    /* 29 */
    ["jericho", "“The northern pool”, somewhere around Jericho", "perhaps"],
    /* 30 */
    ["jericho", "A cave near Beth-Hakos, somewhere in the Jericho area", "perhaps"],
    /* 31 */
    ["jericho", "Dok, later the Qarantal monastery", ""],
    /* 32 */
    ["jericho", "Kozibah, later St George’s monastery", ""],
    /* 33 */
    ["yarmuk", "Ruin of Beth-Akkar and the el-Ekser road, in the Yarmuk region", ""],
    /* 34 */
    ["yarmuk", "The “Outer Gorge” near el-Ekser, in the Yarmuk region", ""],
    /* 35 */
    ["yarmuk", "A heap of basalt stones near el-Ekser, in the Yarmuk region", "perhaps"],
    /* 36 */
    ["yarmuk", "Shaveh as Wadi esh-Shaʿeib, just northeast of el-Ekser, Yarmuk region", "perhaps"],
    /* 37 */
    ["yarmuk", "Shaveh again: the Wadi esh-Shaʿeib area, Yarmuk region", "perhaps"],
    /* 38 */
    ["yarmuk", "“Nataf”, for which the Yarmuk village Nafaʿa comes closest", "perhaps"],
    /* 39 */
    ["yarmuk", "Perhaps the south bank of the Yarmuk; “Shany” might be eš-Šune", "perhaps"],
    /* 40 */
    ["yarmuk", "Kafr Som, south of the Yarmuk: its dolmens or grave caves", ""],
    /* 41 */
    ["yarmuk", "Qubeyeh (Kuweyeh), a village on the Yarmuk valley’s north edge", ""],
    /* 42 */
    ["yarmuk", "Water rapids on the Upper Yarmuk", ""],
    /* 43 */
    ["yarmuk", "Kafr Tamer (or Samir), north of Zezun, in the Yarmuk region", ""],
    /* 44 */
    ["yarmuk", "A “Nabatean fort” in the Yarmuk region", ""],
    /* 45 */
    ["yarmuk", "A waterwheel fed by the Yarmuk, his Naḥal ha-Gadol", ""],
    /* 46 */
    ["jerusalem", "Ramat Raḥel, his Beth-Hakerem", ""],
    /* 47 */
    ["jerusalem", "A large basin in Wadi Yasul, north of the UN headquarters", ""],
    /* 48 */
    ["jerusalem", "Yad Absalom in the King’s Valley, today’s Emeq Rephaim, two stadia from the city; not the Kidron", ""],
    /* 49 */
    ["jerusalem", "The pool of Shiloah (Siloam)", ""],
    /* 50 */
    ["jerusalem", "Around Jerusalem, in his run from Siloam up the Kidron; the notes only infer the Siloam pool", ""],
    /* 51 */
    ["temple", "The Temple’s southeast corner, below the Royal Stoa", ""],
    /* 52 */
    ["temple", "A garden by Ṣadok’s tomb, below the Temple’s southeast corner", ""],
    /* 53 */
    ["jerusalem", "A tomb “below the Colonnades”, in his upper Kidron series", ""],
    /* 54 */
    ["jerusalem", "The common burial ground in the Kidron near Gethsemane", ""],
    /* 55 */
    ["jerusalem", "The Bethesda pools at St Anne’s", ""],
    /* 56 */
    ["jerusalem", "An Essene hostel close to the Bethesda pools", ""],
    /* 57 */
    ["gerizim", "Mount Gerizim, though he finds the reading “not quite sure”", "perhaps"],
    /* 58 */
    ["far_north", "Beth-Sham in the north; he finds Milik’s Beth-Shean “problematic, but not impossible”", "perhaps"],
    /* 59 */
    ["golan", "Tell Barak north of the Yarmuk, or “Bazak” northeast of Gamala", "one"],
    /* 60 */
    ["yarmuk", "Tell Shihab on the Yarmuk, the northern Kohlit", ""]
  ] },
  { id: "puech", name: "Puech", year: "2006–15", at: [
    /* 1 */
    ["jericho", "Ḥorebbeh (monastery of Chorembe); Achor = Wadi Nuweiʿimeh", ""],
    /* 2 */
    ["jericho", "With entry 1 at Ḥorebbeh, Valley of Achor", ""],
    /* 3 */
    ["jericho", "Ḥorebbeh, Valley of Achor, with a question mark (2006)", "perhaps"],
    /* 4 */
    ["jericho", "Koḥlit = Tell es-Sultan, as a hypothesis", "perhaps"],
    /* 5 */
    ["temple", "Probably around the Temple enclosure (2006 overview)", "perhaps"],
    /* 6 */
    ["temple", "Probably around the Temple enclosure (2006 overview), though he reads “the salt”", "perhaps"],
    /* 7 */
    ["temple", "Probably around the Temple enclosure (2006 overview)", "perhaps"],
    /* 8 */
    ["temple", "Probably around the Temple enclosure (2006 overview)", "perhaps"],
    /* 9 */
    ["temple", "East Gate of the Temple", ""],
    /* 10 */
    ["temple", "Rampart beside the Temple’s East Gate", ""],
    /* 11 */
    ["jericho", "Pool east of Koḥlit = Tell es-Sultan (hypothesis)", "perhaps"],
    /* 12 */
    ["temple", "Probably around the Temple enclosure (2006 overview)", "perhaps"],
    /* 12a */
    ["temple", "Probably around the Temple enclosure (2006 overview)", "perhaps"],
    /* 13 */
    ["temple", "Embankment or esplanade (2015); Temple Esplanade “entirely possible” (2006)", "perhaps"],
    /* 14 */
    ["temple", "Tomb at the embankment’s east side; Temple Esplanade “entirely possible” (2006)", "perhaps"],
    /* 15 */
    ["jericho", "Cistern [north(?)] of Koḥlit = Tell es-Sultan (hypothesis)", "perhaps"],
    /* 16 */
    ["jericho", "Restored pool at Koḥlit = Tell es-Sultan (2015)", "perhaps"],
    /* 17 */
    ["jericho", "Two cavities, Valley of Achor = Wadi Nuweiʿimeh", ""],
    /* 18 */
    ["between", "ʿAṣla, between ʿAyn Nabi Musa and cliffs north of Qumran", ""],
    /* 19 */
    ["jericho", "Pit north of Koḥlit = Tell es-Sultan (hypothesis)", "perhaps"],
    /* 20 */
    ["qumran", "Valley of Sekakah = Wadi Sokoka/Qumran", ""],
    /* 21 */
    ["qumran", "Large channel carrying water to Sokokah/Qumran", ""],
    /* 22 */
    ["qumran", "Reservoir at Sekakah = Khirbet Qumran", ""],
    /* 23 */
    ["qumran", "Shallum’s trench, at Sekakah (Khirbet Qumran) or around it (2006 route)", ""],
    /* 24 */
    ["between", "Wadi Kuteif, between Jericho and Qumran", ""],
    /* 25 */
    ["qumran", "Limestone-cliff cave south of Cave 11 (2015)", ""],
    /* 26 */
    ["qumran", "A cave at the base of a boulder, around Qumran (2006 route)", ""],
    /* 27 */
    ["qumran", "The queen’s mausoleum (2015), around Qumran (2006 route)", ""],
    /* 28 */
    ["jericho", "Ford over the Jordan", ""],
    /* 29 */
    ["jericho", "Reservoir restored as “[of Jericho(?)]”", "perhaps"],
    /* 30 */
    ["jericho", "Property of the priestly Haqqoṣ family at Jericho (2015)", "perhaps"],
    /* 31 */
    ["jericho", "Doq, the fortress north-west of Jericho (2015); in 2006 the spring area", ""],
    /* 32 */
    ["jericho", "Koziba = Wadi el-Qelt", ""],
    /* 33 */
    [null, "", "none"],
    /* 34 */
    [null, "", "none"],
    /* 35 */
    ["kidron", "Kidron gorge shortly before Mar Saba", ""],
    /* 36 */
    ["jerusalem", "Valley of Shaveh = King’s Valley, towards Beth ha-Kerem", ""],
    /* 37 */
    ["jerusalem", "Low irrigated part of the Shaveh", ""],
    /* 38 */
    ["south", "Dovecote in the rock at the spring ʿAin en-Naṭuf", ""],
    /* 39 */
    ["south", "The Tekoa–Bethlehem area, no site named (2006 route)", ""],
    /* 40 */
    ["south", "The Tekoa–Bethlehem area, no site named (2006 route)", ""],
    /* 41 */
    ["south", "The Tekoa–Bethlehem area, no site named (2006 route)", ""],
    /* 42 */
    ["south", "The Tekoa–Bethlehem area, no site named (2006 route)", ""],
    /* 43 */
    ["south", "The Tekoa–Bethlehem area, no site named (2006 route)", ""],
    /* 44 */
    ["south", "The Tekoa–Bethlehem area, no site named (2006 route)", ""],
    /* 45 */
    ["south", "The Tekoa–Bethlehem area, no site named (2006 route)", ""],
    /* 46 */
    ["south", "Beth ha-Kerem, between the Tekoa–Bethlehem area and the south of Jerusalem (2006 route); no site recorded", ""],
    /* 47 */
    ["jerusalem", "The valley of Job, south-east of Jerusalem (2015)", "perhaps"],
    /* 48 */
    ["jerusalem", "South-east of the city, in the Kidron below Siloam (2006)", ""],
    /* 49 */
    ["jerusalem", "Outlet of the waters of Siloam", ""],
    /* 50 */
    ["jerusalem", "The courtyard of Zadok’s tomb (2015), around the city walls (2006 route); no place recorded for the tomb", ""],
    /* 51 */
    ["temple", "Below the south corner of Solomon’s Portico, Zadok’s tomb", ""],
    /* 52 */
    ["jerusalem", "Opposite Zadok’s court, around the city walls (2006 route)", ""],
    /* 53 */
    ["jerusalem", "A tomb “underneath the colonnades” (2015), around the city walls (2006 route)", "perhaps"],
    /* 54 */
    ["jerusalem", "Around the city walls (2006 route); the Benê Ḥezîr tomb only if a priests’ tomb is meant (2015)", ""],
    /* 55 */
    ["jerusalem", "House of two reservoirs, Bethesda “not completely certain”; rejects the name (2015)", "perhaps"],
    /* 56 */
    ["jerusalem", "Around the city walls, no spot named (2006 route)", ""],
    /* 57 */
    ["gerizim", "Mount Gerizim", ""],
    /* 58 */
    ["shem", "Beth Shean, or Beth Shem(esh), or an unknown Beth Shem", "one"],
    /* 59 */
    ["unshown", "Kh. Ibziq, “for lack of anything better”", "perhaps"],
    /* 60 */
    ["jericho", "Pit north of Koḥlit = Tell es-Sultan (hypothesis)", "perhaps"]
  ] }
];
