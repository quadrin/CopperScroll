import screens from "./atlas-pair-screens.json";
import inventory from "./atlas-inventory-counts.json";
import review from "../research/register-v102.json";

export default function SurveyEvidence({entryId, placeId}: {entryId: string; placeId: string | null}) {
  const checks:Record<string,Record<string,{reported?:number;silent?:number}>>=screens;
  const pair=placeId ? checks[entryId+"|"+placeId] : undefined;
  const excluded=review.entries.find(e=>e.entry===entryId)?.candidates.some(c=>c.placeId===placeId && "decision" in c);
  const extents: Record<string, number> = review.extentAudit.polygonsByPlaceId;
  const tags: Record<string, number> = review.asiScreen.recordsExplicitlyTaggedByEntry;
  const count = placeId ? extents[placeId] : undefined;
  const base = (import.meta.env as {BASE_URL?: string} | undefined)?.BASE_URL ?? "/";
  const byEntry:Record<string,Record<string,Record<string,number>>> = inventory;
  const notes: Record<string,string> = review.entryNotes;
  const decisions: Record<string,{reason:string}> = review.locationReview;
  return <div className="flow-survey">
    <h3>Survey evidence · E{entryId}</h3>
    <p>Project register v102 · {review.date}. {notes[entryId]}</p>
    {["12","12a","21"].includes(entryId) && <p>Score disputed. The register reports F1 and the Atlas evidence table reports F2 for affected pairs. Both retain weak overall.</p>}
    <p>The 19 November 2026 ASI screen tagged {tags[entryId] ?? 0} of 210 descriptions for this entry. Tags may overlap and do not establish identity, date or field coverage.</p>
    <a href={base+"inventory.html?entry="+encodeURIComponent(entryId)}>Map and survey inventory for E{entryId}</a>
    {pair&&<details><summary>Report checks for this candidate</summary>
      {excluded&&<p>Excluded for this entry. Earlier checks are retained for review.</p>}
      {Object.entries(pair).map(([source,n])=><p key={source}>{source} · {n.reported??0} reported · {n.silent??0} silent</p>)}
      <p>These counts come from feature checks in looks_asi.csv, looks_haesi.csv and looks_haesi_phase2.csv. A report can recur. A mention cannot confirm identity, and silence cannot establish absence or field coverage.</p>
    </details>}
    <details><summary>Source records linked to E{entryId}</summary>
      <p>Counts include repeated observations and comparison leads. A linked record need not identify a site. Untagged records are available in the full inventory.</p>
      {Object.entries(byEntry[entryId]??{}).map(([family,counts])=><p key={family}><strong>{family}</strong><br/>
        {Object.entries(counts).map(([label,n])=>label+" · "+n).join(", ")}</p>)}
      <a href={base+"inventory.html"}>Browse all source families</a>
    </details>
    <details><summary>Location review and survey limits</summary>
    {placeId&&decisions[placeId] && <p>{decisions[placeId].reason}</p>}
    <p>{count === undefined ? "No result for this selection in the 34-anchor audit sample." :
      count ? "The historical anchor intersects one source extent." : "The historical anchor falls outside the indexed extents."}
      {" "}The 17 November 2026 audit used the historical anchors and the
      {" "}<a href="https://doi.org/10.5281/zenodo.17285091">Villages to Empires v1.2 index</a>.
      Its polygons do not measure field coverage.</p>

    </details>
    <details><summary>Historical survey inventories</summary>
      <p>The regional cave table lists 635 individual units and 30 clusters. Only 405 units and 14 clusters carry the exact status “surveyed”. Other descriptions include qualifications and missing data. Three rows have adopted comparisons across E25 and E26. All three locations are withheld.</p>
      <p>De Vaux, RB 60 (1953), pl. XX, and DJD III (1962), pp. 6–12: 27 legible numbered observations in the digitized layer, with varying label confidence. The later IAA comparison uses its own identifiers and uncertainty.</p>
      <p>Register B01: 216 of 226 positions in the original tomb-sector join were linked. Several sectors lay outside the sample. Neither inventory establishes a scroll identification.</p>
    </details>
  </div>;
}
