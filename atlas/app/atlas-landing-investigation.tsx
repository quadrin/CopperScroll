"use client";

import {useRef, useState, type ReactNode} from "react";
import {ArrowUpRight} from "lucide-react";
import translation from "../../text/translation_en.json";
import {sectionRoutes} from "./atlas-site-nav";
import "./atlas-landing-investigation.css";

const plan = (import.meta.env?.BASE_URL ?? "/") + "dossiers/sion2002-plan5-iv17.webp";
const routes = sectionRoutes("25");

// Entry 25 assessment and Sion 2002, pp. 62–63. The ellipses are reading aids
// on the printed figure. They supply no new survey measurements or map points.
const clues = {
  pillar: {
    title: "The pillar",
    detail: "A rock pillar divides the cave into two spaces. Allegro suggested that the word could mean “platform” or “terrace.”",
  },
  openings: {
    title: "Two entrances",
    detail: "Sion recorded two openings. A wall partly blocks the one on the left. We don’t know when the builders added it.",
  },
  east: {
    title: "Facing east",
    detail: "The north arrow points up and right. The openings appear to face southeast. The phrase may describe the cave as a whole.",
  },
  north: {
    title: "The northern entrance",
    detail: "Follow the north arrow. The opening on the right lies farther north. Sion reports a width of 0.8 metres.",
  },
  cubits: {
    title: "Three cubits",
    detail: "Assuming a cubit of 0.40–0.60 m gives 1.2–1.8 m. The ancient floor level and direction of measurement remain unknown.",
  },
};
type Clue = keyof typeof clues;
const lines: {ref: keyof typeof translation; phrases: [string, Clue][]}[] = [
  {ref: "VI 1", phrases: [["pillar", "pillar"], ["two", "openings"]]},
  {ref: "VI 2", phrases: [["[en]trances", "openings"], ["facing east", "east"]]},
  {ref: "VI 3", phrases: [["northern entrance", "north"]]},
  {ref: "VI 4", phrases: [["three [cu]bits", "cubits"]]},
  {ref: "VI 5", phrases: []},
  {ref: "VI 6", phrases: []},
];

function PlanHighlight({clue}: {clue: Clue}) {
  // Centers follow the IV/17 feature records and the existing comparison
  // diagram. Keep the printed north arrow, masonry and scale legible.
  return <svg viewBox="0 0 660 615" aria-hidden="true" data-clue={clue}>
    {clue === "pillar" && <ellipse cx="415" cy="380" rx="80" ry="82"/>}
    {clue === "openings" && <ellipse cx="262" cy="432" rx="78" ry="31" transform="rotate(-20 262 432)"/>}
    {(clue === "openings" || clue === "north") && <ellipse cx="562" cy="416" rx="34" ry="35"/>}
    {(clue === "east" || clue === "north") && <ellipse cx="133" cy="119" rx="30" ry="76" transform="rotate(40 133 119)"/>}
    {clue === "east" && <g>
      <path d="M55 196l57 48m-18-2 18 2-5-18" strokeWidth="4" fill="none"/>
      <text x="97" y="276" fontSize="25" stroke="none" fill="currentColor" fillOpacity="1">E</text>
    </g>}
    {/* The printed 0–3 m bar spans x = 416–592. Its 1.2 and 1.8 m marks
        fall at 416 + 176 × 0.4 and 416 + 176 × 0.6 respectively. */}
    {clue === "cubits" && <g>
      <path d="M416 527H486.4" strokeWidth="5"/>
      <path d="M486.4 527H521.6" strokeWidth="5" strokeDasharray="5 5"/>
      <path d="M416 518V536 M486.4 518V536 M521.6 518V536"/>
      <text x="533" y="534" stroke="none" fill="currentColor" fillOpacity="1" fontSize="21">1.2–1.8 m</text>
    </g>}
  </svg>;
}

export default function LandingInvestigation() {
  const planRef = useRef<HTMLAnchorElement>(null);
  const [selected, setSelected] = useState<Clue | null>(null);
  const [preview, setPreview] = useState<Clue | null>(null);
  const active = preview ?? selected;

  function lineText({ref, phrases}: typeof lines[number]) {
    const line = translation[ref];
    const parts: ReactNode[] = [];
    let start = 0;
    for (const [words, key] of phrases) {
      const index = line.indexOf(words, start);
      if (index < 0) continue;
      parts.push(line.slice(start, index));
      parts.push(<button type="button" className="landing-clue" key={key}
        aria-label={words === "two" ? "two entrances" : undefined}
        aria-controls="landing-reading" aria-pressed={selected === key} data-active={active === key}
        onPointerEnter={event => { if (event.pointerType === "mouse") setPreview(key); }}
        onPointerLeave={() => setPreview(null)}
        onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setPreview(key); }}
        onBlur={() => setPreview(null)}
        onClick={() => {
          if (selected !== key && window.matchMedia("(max-width: 760px)").matches) {
            planRef.current?.scrollIntoView({block: "nearest"});
          }
          setSelected(selected === key ? null : key);
          setPreview(null);
        }}>{words}</button>);
      start = index + words.length;
    }
    return <>{parts}{line.slice(start)}</>;
  }

  return <section id="landing-introduction" tabIndex={-1} className="landing-introduction"
    aria-labelledby="landing-intro-title" onKeyDown={event => {
      if (event.key === "Escape") { setPreview(null); setSelected(null); }
    }}>
    <div className="landing-passage">
      <p className="landing-source-label">Entry 25 · Column VI, lines 1–6</p>
      <h2 id="landing-intro-title">The cave of the pillar</h2>
      <blockquote>{lines.map(line => <p key={line.ref}>
        <span className="landing-line-number">{line.ref}</span>
        <span>{lineText(line)}</span>
      </p>)}</blockquote>
      <div id="landing-reading" className="landing-reading" aria-live="polite" aria-atomic="true">
        {active ? <p><strong>{clues[active].title}.</strong> {clues[active].detail}</p> :
          <p className="landing-hint">Select an underlined phrase to see what the plan shows.</p>}
      </div>
    </div>
    <div className="landing-notes">
      <p className="landing-caption">Project translation. Brackets mark restored letters. Puech (2015, pp. 59, 131) reads the final unit as silver karsh. <a href={routes.scroll}>Read in context</a></p>
      <p className="landing-comparison">Cave IV/17 is one proposed match. We don’t know whether both entrances were open when the text was written.
        <a href={routes.compare}>Compare the candidates <ArrowUpRight size={14} aria-hidden="true"/></a>
      </p>
    </div>
    <figure className="landing-source-plan">
      <a className="landing-plan-link" href={plan} ref={planRef} aria-label="Open the published IV/17 excavation plan">
        <img src={plan} width={660} height={615} alt="Complete published plan of cave IV/17, with its original caption, scale and north arrow." loading="lazy"/>
        {active && <PlanHighlight clue={active}/>}
      </a>
      <figcaption>
        <p>IV/17 · Ofer Sion, <cite>ʿAtiqot</cite> 41 (2002), Plan 5, p. 63. <a href="https://publications.iaa.org.il/atiqot/vol41/iss1/6/">Publication</a></p>
        <p>Ofer Sion / Israel Antiquities Authority · <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>. The atlas adds the highlights. The cave’s exact map location remains uncertain.</p>
      </figcaption>
    </figure>
  </section>;
}
