import data from "./atlas-data.json";
import register from "../research/register-v102.json";
import {modelHash,plansForPlace} from "./atlas-explorer-model";
import models from "./atlas-public-models.json";
import SurveyEvidence from "./atlas-survey-evidence";
import type {ContextEvidenceProps} from "./atlas-context-evidence";

export default function ReviewedEvidence({entryId,placeId,view}:ContextEvidenceProps) {
  const entry=data.entries.find(e=>e.id===entryId);
  const row=register.entries.find(e=>e.entry===entryId);
  const permitted:Record<string,string[]>=models;
  const base=import.meta.env?.BASE_URL??"/";
  if(!entry||!row)return <p>Entry unavailable.</p>;
  return <article className="flow-evidence">
    {!(["compare","assessment","sources","dossier"].includes(view)) &&
      <p>The full {view} view is unavailable in the reviewed edition. The public comparison follows.</p>}
    <p>A candidate match leaves the identity open. Register v102 scores run in this order — R (reading), P (place), F (feature), D (date). Each runs from 0 (contradiction) to 3 (strongest support). “u” means unknown, distinct from zero.</p>
    {!row.candidates.length && <p>Location unresolved. No candidate assigned. 3D site view unavailable.</p>}
    {row.candidates.map(c=>{
      const place=data.places.find(p=>p.id===c.placeId);
      const candidate=entry.candidates.find(p=>p.placeId===c.placeId);
      const plans=candidate?.status==="eliminated"?[]:plansForPlace(c.placeId).filter(p=>permitted[entryId]?.includes(p.id));
      const status=place?.locationStatus==="historical"?"Earlier Atlas estimate":place?.locationStatus==="withheld"?"Location withheld":place?.lat==null?"Location unresolved":
        place.locationStatus==="regional"?"Regional locator":"Public anchor";
      return <section key={c.placeId}>
        <strong>{place?.shortName} {placeId===c.placeId?"· Selected":""}</strong>
        <p>{status} · {candidate?.status} · {c.label} · {c.components}</p>
        {candidate?.status!=="eliminated" && <a href={`#entry-${entryId}/2d?place=${c.placeId}`}>{placeId===c.placeId?"Return to map":"Select on map"}</a>}
        {plans.length ? plans.map(plan=><div key={plan.id}>
          <a href={modelHash(entryId,plan,c.placeId)}>{plan.supplementary?"Supplementary 3D comparison · "+plan.label:"3D view"}</a>
          <details><summary>Model source and limits</summary><p>{plan.source}</p><p>{plan.limit}</p></details>
        </div>) : <small>3D unavailable</small>}
      </section>;
    })}
    <details><summary>Entry sources</summary><p>{entry.sources}</p></details>
    <SurveyEvidence entryId={entryId} placeId={placeId??null}/>
    <a href={base+"candidate-register.html"}>Review the standalone register</a>
  </article>;
}
