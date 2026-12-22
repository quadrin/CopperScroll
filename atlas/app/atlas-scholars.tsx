import type { CSSProperties } from "react";
import { scholars, type Placement } from "./atlas-scholars-data";
import { circleOf, spokenPlace, tally } from "./atlas-scholars-model";
import type { Entry } from "./atlas-types";
import "./atlas-scholars.css";

/**
 * Four small maps of one land, one scholar each. They show the disagreement that a
 * single map with every proposal on it would hide. Circles stand for areas, so no
 * spot is claimed, and no line joins the entries: the scroll gives no route.
 */
export default function FourScholars({ entry, entries, onEntry }: { entry: Entry; entries: Entry[]; onEntry: (id: string) => void }) {
  const here = entries.findIndex(e => e.id === entry.id);
  return <div className="scholars">
    <p>Where four scholars place the entries, often after reading different words. All four name the same place only for entries 20 to 23, at Qumran. A circle grows with the number of entries in its area; without a number it holds one. One with a point lies farther off, that way. The copper circle holds entry {entry.id}.</p>
    <div className="scholars-maps">
      {scholars.map(({ id, name, year, at }) => {
        const { drawn, temple, placed, rest } = tally(at), mine = at[here] as Placement | undefined;
        return <figure key={id}>
          <h3>{name} <small>{year}</small></h3>
          <div className="scholars-land" aria-hidden>
            {drawn.map(area => <span key={area.id} className="scholars-area" data-area={area.id} data-mine={circleOf(mine?.[0] ?? null) === area.id || undefined}
              data-far={area.turn !== null || undefined} style={{ "--x": area.left, "--y": area.top, "--root": Math.sqrt(area.count), "--turn": `${area.turn ?? 0}deg` } as CSSProperties}>
              <i>{area.count > 5 ? area.count : ""}</i><b>{area.name}{area.count > 1 && area.count < 6 && ` ${area.count}`}{area.id === "jerusalem" && <small>{temple} at or near<br/>the Temple</small>}</b>
            </span>)}
          </div>
          <figcaption>
            <p><strong>Entry {entry.id}</strong> {mine && spokenPlace(mine)}</p>
            <p><span className="sr-only">{placed} </span>{rest}</p>
          </figcaption>
        </figure>;
      })}
    </div>
    <details className="at-group"><summary>All {entries.length} entries</summary>
      <div className="scholars-table" role="region" aria-label="All entries in four columns" tabIndex={0}>
        <table>
          <thead><tr><th scope="col">Entry</th>{scholars.map(s => <th key={s.id} scope="col">{s.name}</th>)}</tr></thead>
          <tbody>{entries.map((e, i) => <tr key={e.id} aria-current={i === here || undefined}>
            <th scope="row"><button type="button" className="at-link" title={e.title} aria-label={`Entry ${e.id}, ${e.title}`} onClick={() => onEntry(e.id)}>{e.id}</button></th>
            {scholars.map(s => <Cell key={s.id} at={s.at[i]}/>)}
          </tr>)}</tbody>
        </table>
      </div>
    </details>
    <p className="scholars-source">Drawn from the Atlas’s own notes on Allegro 1960, Milik 1960 and 1962, Pixner 1983, and Puech 2006 and 2015. They have not been checked against the printed books for these maps. Land: Mapterhorn and OpenStreetMap.</p>
  </div>;
}

function Cell({ at }: { at: Placement }) {
  return <td data-open={!at[0] || undefined}>{spokenPlace(at)}</td>;
}
