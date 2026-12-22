"use client";

import type { Entry } from "./atlas-types";
import { modelHash, plansForPlace } from "./atlas-explorer-model";
import publicModels from "./atlas-public-models.json";

type Props = { entry: Entry; placeId: string | null; onText: () => void };

export default function SceneView({ entry, placeId, onText }: Props) {
  const approved: Record<string, string[]> = publicModels;
  const plan = plansForPlace(placeId).find(plan => approved[entry.id]?.includes(plan.id));
  return <section className="scene-view">
    <h2>Entry {entry.id} · Site view</h2>
    {plan ? <>
      <p>{plan.source}</p>
      <a className="at-key-primary" href={modelHash(entry.id,plan,placeId)}>Open {plan.label}</a>
    </> : <p>3D view unavailable for this comparison.</p>}
    <button className="at-key" onClick={onText}>Read entry</button>
  </section>;
}
