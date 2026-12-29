import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const require=createRequire(import.meta.url);
function compile(file,deps={},env={}){const exports={};const code=ts.transpileModule(readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText.replaceAll("import.meta.env", "("+JSON.stringify(env)+")");vm.runInNewContext(code,{exports,URLSearchParams,require:n=>n.endsWith('.css')?{}:deps[n]??require(n)});return exports;}
const routing=compile('../app/atlas-navigation.ts');
const contextRoutes=compile('../app/atlas-context-routes.ts');
const siloam=compile('../app/atlas-siloam-navigation.tsx',{'./atlas-siloam-reading':compile('../app/atlas-siloam-reading.ts')});
const options=JSON.parse(readFileSync(new URL('../app/atlas-view-options.json',import.meta.url),'utf8'));
const navigation=(flags,env)=>compile('../app/atlas-site-nav.tsx',{
 './atlas-view-options.json':flags,'./atlas-siloam-navigation':siloam,
 './atlas-navigation':routing,'./atlas-context-routes':contextRoutes,
 './atlas-boundary':compile('../app/atlas-boundary.tsx')
},env);
const nav=navigation(options);
const protectedNav=navigation(options,{VITE_PROTECTED_BUILD:'1',BASE_URL:'/'});
assert.equal(protectedNav.sectionRoutes('25').notes,'#field-notes');
const protectedHeader=renderToStaticMarkup(React.createElement(protectedNav.default,{entry:'25',active:'scroll'}));
assert.match(protectedHeader,/href="#field-notes"/);
assert.match(protectedHeader,/Connection graph/);
assert(!protectedHeader.includes('inventory.html'));
// Every page has the same header: the sections, one search button and one menu
// of research tools. No edition links the candidate register or the inventory.
const limited=navigation({...options,limitedTools:true});
const labels={home:'Copper Scroll',introduction:'What is it?',map:'Map',scroll:'Scroll',notes:'Field notes'};
for(const edition of [nav,protectedNav,limited])for(const active of Object.keys(labels)){
 const header=renderToStaticMarkup(React.createElement(edition.default,{entry:'25',active}));
 assert.equal((header.match(/aria-label="Search entries and places"/g)??[]).length,1);
 assert.equal((header.match(/aria-label="Menu and research tools"/g)??[]).length,1);
 assert.equal((header.match(/<nav aria-label="Atlas sections">/g)??[]).length,1);
 // All primary destinations must remain available with the menu closed.
 assert.match(header,/<a class="atlas-site-brand" href="#home"[^>]*>Copper Scroll<\/a>/);
 assert.match(header,/<\/details>\s*<nav aria-label="Atlas sections">/);
 const sections=header.match(/<nav aria-label="Atlas sections">(.*?)<\/nav>/)[1];
 assert.deepEqual([...sections.matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map(match=>match[1]),Object.values(labels).slice(1));
 assert.equal((header.match(/aria-current="page"/g)??[]).length,1);
 assert.equal(header.match(/aria-current="page"[^>]*>([^<]+)/)[1],labels[active]);
 assert.doesNotMatch(header,/(candidate-register|inventory|reviewed-map)\.html/);
 const tools=edition===limited?['Compare candidates','Candidate assessment','Survey evidence and sources']:
  ['Connection graph','Saved tests','Change impact','Source catalogue','Names &amp; attestations','Feature workbench','Changelog'];
 for(const label of tools)assert(header.includes(label),label);
 assert.equal(header.includes('Connection graph'),edition!==limited);
}
const html=renderToStaticMarkup(React.createElement(nav.default,{entry:'21',active:'map'}));
const primary=html.match(/<nav aria-label="Atlas sections">(.*?)<\/nav>/)?.[1];
assert(primary);assert.equal((primary.match(/<a /g)??[]).length,4);assert(primary.includes('Field notes'));assert(!primary.includes('Evidence')&&primary.includes('Map')&&primary.includes('Scroll'));
assert(primary.includes('What is the Copper Scroll?'));assert.equal(nav.sectionRoutes('25').introduction,'#what-is-the-copper-scroll');assert(html.includes('Research tools'));assert(html.includes('Connection graph'));
assert(!html.includes('More sections'));assert(html.includes('<details'));assert(!html.includes('Sites &amp; 3D'));assert(!html.includes('Eye-level simulation'));
assert.equal(nav.sectionRoutes('25').map,'#entry-25/2d');
assert.equal(nav.sectionRoutes('25').scroll,'#entry-25/scroll');
const map=readFileSync(new URL('../app/atlas-map.tsx',import.meta.url),'utf8');
// The field sheet: its tabs open and fold it, and so does a click on open ground.
assert(map.includes('aria-label={tab?"Site reference panel":undefined}'));
assert(map.includes('const tabs=[["overview","Site"],["plan","Plan"],["photos","Photos"],["sources","Sources"]] as const;'));
assert(!map.includes('map-place-details'));assert(!map.includes('Show selected site details'));
assert(map.includes('className={id==="overview"?"flow-explore":undefined}'));assert(map.includes('onClick={()=>tab===id?closePanel():setPanel(id)}'));
assert(map.includes('aria-label="Close site reference panel"'));assert(!map.includes('onDetails'));assert(map.includes('onClickCapture={foldFromMap}'));
assert(map.includes('window.addEventListener("keydown",close)'));
assert(map.includes('window.removeEventListener("keydown",close)'));
assert(map.includes('event.key!=="Escape"'));
// Focus returns to the control that opened a sheet.
assert(map.includes('opener.current=openPanel==="layers"||spread?[".flow-layers"]:[`[data-tab=${openPanel}]`];'));
assert(map.includes('if(handBack.current||lost)focusFirst(opener.current);'));
for(const label of ['Zoom in','Zoom out','Return to map overview','Map layers'])assert(map.includes(`aria-label="${label}"`),label);
assert(readFileSync(new URL('../app/atlas-light.tsx',import.meta.url),'utf8').includes('aria-label="Reset north"'),'Reset north');
// The map has one main stylesheet.
assert(map.includes('import "./atlas-map-surface.css";'));
for(const name of ['mobile','clean','workflow','revamp','unified','map-cartography','map-unified','terrain','explore'])
 for(const file of ['atlas.tsx','atlas-map.tsx','atlas-site-nav.tsx'])
  assert(!readFileSync(new URL('../app/'+file,import.meta.url),'utf8').includes(`atlas-${name}.css`),`${file} still loads atlas-${name}.css`);
assert(!map.includes('className="map-selection-note"'));assert(!map.includes('className="terrain-controls"'));assert(!map.includes('className="map-legend"'));
assert(map.includes('startMapWalk'));assert(map.includes('createMapSiteLayer'));assert.equal((map.match(/className="flow-dock"/g)??[]).length,1);
assert(map.includes('<SiteReference '));assert(!map.includes('SiteExplorer'));
console.log('Interface checks passed: map/scroll plus the explainer and contextual research tools, source-plan defaults, one place panel, one map surface with inline references, dismissal handlers and no legacy floating cards.');

const reader=compile('../app/atlas-reader-branches.tsx',{'./atlas-siloam-navigation':siloam,'./atlas-siloam-reading':compile('../app/atlas-siloam-reading.ts')});
const siloamDetails=compile('../app/atlas-siloam-comparison.tsx',{
 './atlas-siloam-navigation':siloam,'./atlas-siloam-reading':compile('../app/atlas-siloam-reading.ts'),
 './atlas-dossiers-data':compile('../app/atlas-dossiers-data.ts'),
 './atlas-site-gallery.json':JSON.parse(readFileSync(new URL('../app/atlas-site-gallery.json',import.meta.url),'utf8')),
});
const state={entryId:'49',mode:'site',placeId:'jer_siloam',planId:'siloam-receiver',siloamReading:'displayed-baths',siloamSubject:'conduit',featureId:'L103'};
function renderAt(component,props) {
 return renderToStaticMarkup(React.createElement(siloam.default,{state,navigate:()=>{}},React.createElement(component,props)));
}
assert.match(renderAt(reader.default,{entryId:'49'}), /aria-pressed="true"><strong>Base text · baths/);
assert.match(renderAt(siloamDetails.default,{}), /0.75 m above the small receiver floor/);
const contextualHeader=renderAt(nav.default,{entry:'49',active:'map',place:'jer_siloam'});
assert.match(contextualHeader, /site\/siloam-receiver\/L103\/source\?reading=displayed-baths&amp;subject=conduit/);
assert.match(contextualHeader, /scroll\?reading=displayed-baths&amp;subject=conduit&amp;feature=L103/);
console.log('Siloam passage, map panel and section links share the selected reading and feature.');
