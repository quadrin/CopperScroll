// Build the Atlas interface as an overlay on the published site.
//
// The published atlas-site/ is a composite: the map and Scroll run as separate
// modules, while the story, changelog and research tools are older bundles that
// carry their own data. Some committed data is newer than those bundles, so a
// full rebuild would change what the public site says. This script leaves every
// published data, story and evidence file byte for byte as it is. It compiles
// only the interface modules that differ from the published commit, together
// with the stylesheets, and points the page at them with an import map. The place
// records and the site plans it adds to travel as new copies beside them.
//
//   ATLAS_ESBUILD=/path/to/node_modules/esbuild node atlas/scripts/build-interface.mjs
//     --out DIR     where to write (default: atlas/outputs/interface, git-ignored)
//     --base REF    commit whose source matches the published modules
//     --all         compile every map module, to check this script against the live files
//
// Copy the contents of the output directory over the repository root to publish.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {basename,dirname,extname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const options={out:join(root,'atlas/outputs/interface'),base:'037181cc',all:false};
for(let words=process.argv.slice(2);words.length;){
  const word=words.shift(),name=word.slice(2);
  if(!word.startsWith('--')||!(name in options))throw Error(`Unknown option ${word}. Use --out DIR, --base REF or --all.`);
  if(name==='all')options.all=true;
  else if(!words.length||words[0].startsWith('--'))throw Error(`${word} needs a value.`);
  else options[name]=words.shift();
}
const out=resolve(options.out),{base,all:everything}=options;
// The folder is emptied first, so it may hold nothing but an earlier build.
if(existsSync(out)&&readdirSync(out).some(name=>!['index.html','atlas-site','.DS_Store'].includes(name)))
  throw Error(`${out} holds other files. Choose an empty folder.`);
const esbuild=createRequire(import.meta.url)(process.env.ATLAS_ESBUILD||'esbuild');

const app=join(root,'atlas/app');
const site='/CopperScroll/atlas-site/';
const assets=site+'assets/';
const map=assets+'map-b4ea43828850/';
const published=url=>join(root,url.replace('/CopperScroll/',''));
const read=path=>readFileSync(path,'utf8');
const hash=text=>createHash('sha256').update(text).digest('hex').slice(0,12);

// Published files the overlay replaces by name.
const chunk={
  router:assets+'atlas-home-DNvvkSfh.js',
  nav:assets+'atlas-site-nav-B8eGlxbr.js',
  landing:assets+'atlas-landing-DY4BgMum.js',
};
// Older bundles the router opens unchanged, with the stylesheets each needs.
const bundles={
  './atlas-introduction':'atlas-introduction-C6Ge_G5b.js',
  './atlas-field-notes':'atlas-field-notes-C1P0cTa4.js',
  './atlas-changelog':'atlas-changelog-B6iuoUOS.js',
  './atlas-legacy-evidence':'atlas-legacy-evidence-B5IjC4Pa.js',
  './atlas-research-route':'atlas-B3uib6px.js',
  './atlas-text.json':'atlas-text-Ds3uYHYC.js',
};
// The page each route opens, and the stylesheets that must arrive before it appears.
const routes={
  './atlas':'map','./atlas-landing':'home','./atlas-film':'film',
  './atlas-field-notes':'notes','./atlas-changelog':'notes','./atlas-research-route':'workbench',
};
const surfaces={map:['map','evidence'],home:['home'],film:['film'],notes:['notes'],workbench:['evidence','workbench']};
// Packages resolve to the copies already published with the map.
const packages={
  react:map+'deps/react.js','react-dom':map+'deps/react-dom.js',
  'react/jsx-runtime':map+'deps/react-jsx-runtime.js',three:map+'deps/three.js',
};

// Each surface is one stylesheet, in cascade order.
const styles={
  system:['atlas-type.css','atlas-system.css','atlas-site-nav.css','atlas-finder.css','atlas-page-loading.css'],
  home:['atlas-landing.css'],
  map:['atlas-map-surface.css','atlas-research-layers.css','atlas-site-reference.css','atlas-siloam-comparison.css',
    'atlas-library-references.css','atlas-walk-tools.css','atlas-jericho-walk.css','atlas-walk-touch.css','atlas-ink.css',
    'atlas-reader.css','atlas-entry-page.css','atlas-strip.css','atlas-light.css','atlas-scholars.css','atlas-scroll-3d.css','atlas-landscape.css'],
  evidence:['atlas-kb.css','atlas-kb-filters.css','atlas-components.css','atlas-context-evidence.css','atlas-evidence-dossier.css','atlas-dossiers.css','atlas-context-sheet.css'],
  workbench:['atlas-workbench-shell.css','atlas-workbench.css'],
  notes:['atlas-field-notes.css'],
  film:['atlas-film.css'],
  models:['atlas-models-page.css'],
};
// Rule sets the old loader would otherwise append after ours. A disabled link
// tells it they are present; the browser never fetches or applies them.
const retired=['atlas-site-nav-DgfUtOk0.css','atlas-finder-B6elacRD.css','atlas-scroll-3d-r2_rCLmx.css','atlas-landscape-4kfsWp90.css',
  'atlas-components-DVN2yHSJ.css','atlas-context-evidence-C20dPWVS.css','atlas-evidence-dossier-b5EtPPn0.css',
  'atlas-workbench-jbScrSbq.css','atlas-intro-inventory-art-BgOLm7qE.css','dist-DsQmTA99.css'];
// Opens a page once its stylesheets are in. A failed stylesheet must not hold it back.
const opener=`const sheets=new Map();
const surfaces=${JSON.stringify(surfaces)};
function openPage(page,load){
  if(typeof askFor==="function")askFor(page==="map"&&location.hash.includes("/scroll")?"scroll":page);
  const pending=surfaces[page].map(name=>{
    if(!sheets.has(name))sheets.set(name,new Promise(done=>{
      const link=document.createElement("link");
      link.rel="stylesheet";link.href="${'__UI__/'}"+name+".css";
      link.onload=link.onerror=done;document.head.append(link);
    }));
    return sheets.get(name);
  });
  return Promise.all([load(),...pending]).then(([module])=>module);
}
`;

const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:1<<28});
const source=name=>{for(const ext of ['','.tsx','.ts','.js','.json'])if(extname(name+ext)&&existsSync(join(app,name+ext)))return name+ext;return null;};
const isCode=name=>/\.(tsx?|js)$/.test(name)&&!/\.test\./.test(name);
const mapModules=new Set(readdirSync(published(map+'app')).filter(f=>/\.(tsx?|js|json)\.js$/.test(f)).map(f=>f.slice(0,-3)));

const differs=new Set([
  ...git('diff','--name-only',base,'--','atlas/app').split('\n'),
  ...git('ls-files','--others','--exclude-standard','--','atlas/app').split('\n'),
].filter(Boolean).map(f=>basename(f)));
// The header, home page, router and loading slip are always compiled. Their
// published copies were edited by hand and no longer match any one source file.
const always=['atlas-site-nav.tsx','atlas-landing.tsx','atlas-home.tsx','atlas-page-loading.js'];
// Committed source for these is ahead of, or behind, the published modules.
const frozen=new Set(['atlas-context-evidence.tsx','atlas-workbench.tsx','atlas-landscape.tsx','atlas-survey-evidence.tsx',
  'atlas-dossiers-data.ts','atlas-ancient-ground.ts','atlas-walk-signs.ts','atlas-walk-physics.ts','atlas-model-geometry.ts']);

// The line that left the survey notes on 22 December 2026 was never in their published
// copy. This one version of the source needs no new build; any other still stops here.
const settled={'atlas-survey-evidence.tsx':'a074bed584ab3f2b1538134d07173d3bdabe22b2',
  // The Gerizim link that changed that week is not in the published map's copy, which holds only Siloam.
  'atlas-dossiers-data.ts':'e67d745993bf3f0c25428ddad8a49c07a474af95'};
for(const [name,blob] of Object.entries(settled))if(differs.has(name)&&git('hash-object',join(app,name)).trim()===blob)differs.delete(name);

const compile=new Map();
// JSON that only new modules read. It travels as a module of its own.
const data=new Set();
function include(name){
  if(compile.has(name)||!isCode(name))return;
  if(frozen.has(name))throw Error(`${name} differs from its published module for reasons other than this build. Port the published version first.`);
  compile.set(name,null);
  // New modules arrive with whatever new modules they import.
  for(const [,spec] of read(join(app,name)).matchAll(/(?:from|import)\s*\(?\s*['"]\.\/([^'"]+)['"]/g)){
    const file=source(spec);
    if(!file||mapModules.has(file)||bundles['./'+spec])continue;
    if(isCode(file))include(file);
    else if(file.endsWith('.json'))data.add(file);
  }
}
for(const name of always)include(name);
for(const name of differs)if(isCode(name)&&mapModules.has(name)&&existsSync(join(app,name)))include(name);
if(everything)for(const name of mapModules)if(isCode(name)&&!frozen.has(name)&&existsSync(join(app,name))&&name!=='atlas-bookshelf.js')include(name);

const UI='__UI__/';
function address(spec,importer){
  if(packages[spec])return packages[spec];
  if(spec==='lucide-react')return map+'deps/icons.js';
  if(spec==='maplibre-gl')return assets+'maplibre-gl-CCHJmEuA.js';
  if(spec.startsWith('three/'))return map+'deps/'+basename(spec);
  if(!spec.startsWith('./'))throw Error(`${importer} imports ${spec}, which the published site does not carry`);
  const file=source(spec.slice(2));
  // The map keeps its own passage text. The home page reads the full edition.
  if(bundles[spec]&&!(spec==='./atlas-text.json'&&importer!=='atlas-landing.tsx'))return assets+bundles[spec];
  if(!file)throw Error(`${importer} imports ${spec}, which does not exist`);
  if(compile.has(file)||data.has(file))return UI+'app/'+file+'.js';
  if(mapModules.has(file))return map+'app/'+file+'.js';
  throw Error(`${importer} imports ${spec}, which is neither published nor compiled here`);
}
const env=JSON.stringify({BASE_URL:site,PROD:true,VITE_WSRP_PHOTO_SITE:''});
const published_icons=new Set([...read(published(map+'deps/icons.js')).matchAll(/export const (\w+)=/g)].map(m=>m[1]));
for(const name of compile.keys()){
  const text=read(join(app,name));
  const loader=name.endsWith('.tsx')?'tsx':name.endsWith('.ts')?'ts':'js';
  let code=esbuild.transformSync(text,{loader,jsx:'automatic',target:'es2020',charset:'utf8',sourcefile:name,define:{'import.meta.env':env}}).code;
  code=code.replace(/^import\s*["'][^"']+\.css["'];?\n/gm,'');
  if(name==='atlas-home.tsx')code=opener+code.replace(/\bimport\s*\(\s*(["'])([^"']+)\1\s*\)/g,(call,q,spec)=>routes[spec]?`openPage("${routes[spec]}",()=>${call})`:call);
  code=code.replace(/(\bfrom\s*|\bimport\s*\(\s*|^import\s*)(["'])([^"']+)\2/gm,(_,lead,q,spec)=>lead+q+address(spec,name)+q)
    // Workers are published files too.
    .replace(/(\bnew URL\(\s*)(["'])(\.\/[^"']+)\2(?=\s*,\s*import\.meta\.url)/g,(_,lead,q,spec)=>lead+q+address(spec,name)+q);
  for(const [,names] of code.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*deps\/icons\.js["']/g))
    for(const item of names.split(',')){const icon=item.trim().split(/\s+as\s+/)[0];if(icon&&!published_icons.has(icon))throw Error(`${name} uses the icon ${icon}, which is not published`);}
  compile.set(name,`/* ${name} */\n${code}`);
}

const files=new Map();
for(const [name,code] of compile)files.set(`app/${name}.js`,code);
for(const name of data)files.set(`app/${name}.js`,`export default ${JSON.stringify(JSON.parse(read(join(app,name))))};\n`);
// The older bundles read the header through one-letter names.
files.set('app/shared-nav.js',`export {default as t,FIELD_NOTES as n,sectionRoutes as r} from "${UI}app/atlas-site-nav.tsx.js";\nexport {default as i,useSiloamNavigation as a} from "${map}app/atlas-siloam-navigation.tsx.js";\n`);

// The map reads one copy of the place list; the story, the compare sheet and the
// site records read another. Both follow the reviewed register, so that every page
// shows the same places with the same doubt. Only the place records change. The
// entries keep their published text, but for the ones that gain a candidate
// or whose text was corrected.
const records='app/atlas-data.json.js',older='atlas-data-BvKWs1zx.js';
const notes={
  'atlas-components-Cn4PPv7V.js':[],'dist-DikcUaA4.js':[],
  // The site record names a place once, and promises a look at the map only where there is one.
  'atlas-evidence-dossier-JrQE7nI3.js':[[/\(0,k\.jsx\)\(`p`,\{children:p\?\.subtitle\?\?t\?\.name\?\?/g,'(p?.subtitle??t?.name??0)!==(p?.name??t?.shortName)&&$&',1],
    [/children:(`View this site on the map`)/g,'children:i.lat===null&&!/^regional/.test(i.precision)?`Go to the map`:$1',1]],
};
// What the site records report about a place stays. Only the words that place it are
// cut, where the Atlas shows only an area, and the register's own instructions.
const placing=[
  ['jer_se_corner',/^Identifications at the corner/,'Identifications at the south-east corner'],
  ['jordan_ford',/^Label only, on/,'On'],
  ['tekoa_herodium',/^Label only, between/,'Between'],
  ['jer_shaveh',/^Drawn as a label only, between (.*); the label position is schematic$/,'Between $1'],
  ['asla',/; the Nabi Musa shrine .*$/,''],
];
// Places the register gained after these copies were published: the entry, and the place.
const added=[['3','machaerus']];
// Candidates whose elimination was lifted after these copies were published: the entry, and the place.
const lifted=[['16','tell_es_sultan'],['40','natuf']];
// Entry texts the register corrected after these copies were published.
const corrected=[['43','caution'],['45','evidence'],['47','caution'],['50','description'],['50','caution'],['56','caution'],['59','caution']];
const hidden='The Atlas does not show where this place is.';
const instruction=/^(?:The old anchor|Use|Display|Suppress|Only a coarse)\b/;
const sentences=(...texts)=>texts.map(text=>text?.trim()).filter(Boolean).map(text=>/[.”]$/.test(text)?text:text+'.').join(' ');
// A bundle that moves to the new folder must still find its neighbours.
const moved=code=>code.replace(/((?:from|import)\s*"|import\(`)\.\//g,'$1'+assets);
{
  const register=JSON.parse(read(join(app,'atlas-data.json')));
  const reviewed=new Map(register.places.map(place=>[place.id,place]));
  const extend=(copy,words)=>{
    for(const [entryId,placeId] of added){
      const place=reviewed.get(placeId),find=list=>list.entries.find(entry=>entry.id===entryId);
      const entry=find(copy),source=find(register),candidate=source.candidates.find(item=>item.placeId===placeId);
      if(!place||!candidate||copy.places.some(item=>item.id===placeId))throw Error(`${placeId} cannot be added to entry ${entryId}. Check the records before building.`);
      copy.places.push({...place});
      entry.candidates.push({...candidate});
      for(const key of words)entry[key]=source[key];
    }
  };
  // They are possible again, and come after the candidate that leads, as in the register.
  const restore=copy=>{
    for(const [entryId,placeId] of lifted){
      const [entry,source]=[copy,register].map(list=>list.entries.find(item=>item.id===entryId));
      const [candidate,reviewedCandidate]=[entry,source].map(item=>item?.candidates.find(row=>row.placeId===placeId));
      if(!candidate||reviewedCandidate?.status!=='possible')throw Error(`${placeId} is not a possible place for entry ${entryId}. Check the records before building.`);
      candidate.status=reviewedCandidate.status;
      const order=source.candidates.map(row=>row.placeId);
      entry.candidates.sort((a,b)=>order.indexOf(a.placeId)-order.indexOf(b.placeId));
    }
  };
  const prefix='export default ',shown=read(published(map+records));
  const data=JSON.parse(shown.slice(shown.indexOf(prefix)+prefix.length).trim().replace(/;$/,''));
  const earlier=data.places.filter(place=>place.locationStatus==='historical');
  // The published copies hold no position for a place the register withholds.
  const withheld=register.places.filter(place=>place.locationStatus==='withheld').map(place=>place.id);
  const unplaced=place=>withheld.includes(place.id)&&place.lat===null&&place.lon===null;
  for(const place of earlier){
    const {lat,lon,precision,locationStatus,note}=reviewed.get(place.id);
    if(locationStatus!=='regional')throw Error(`${place.id} has no reviewed position`);
    Object.assign(place,{lat,lon,precision,locationStatus,note});
  }
  if(earlier.length!==9||withheld.length!==17||data.places.filter(unplaced).length!==17)throw Error('The place records have changed. Check them before building.');
  // This copy leaves the evidence and the cautions to the other one.
  extend(data,[]);
  restore(data);
  for(const [entryId,key] of corrected.filter(([,key])=>key==='description')){
    const [entry,source]=[data,register].map(list=>list.entries.find(item=>item.id===entryId));
    if(!entry?.[key]||!source?.[key])throw Error(`The ${key} of entry ${entryId} is missing. Check the records before building.`);
    entry[key]=source[key];
  }
  files.set(records,prefix+JSON.stringify(data)+';\n');

  // The older copy sits in a bundle with two icons. Its map can only draw pins,
  // so there an area has no position.
  const bundle=read(published(assets+older)),from=bundle.indexOf('{snapshot:'),to=bundle.lastIndexOf('};export{')+1;
  const archive=vm.runInNewContext('('+bundle.slice(from,to)+')');
  for(const place of archive.places){
    const {name,shortName,precision}=data.places.find(shown=>shown.id===place.id),{locationStatus,note:reason}=reviewed.get(place.id);
    for(const [,words,rest] of placing.filter(([id])=>id===place.id)){
      if(!words.test(place.note))throw Error(`The note of ${place.id} has changed. Check it before building.`);
      place.note=place.note.replace(words,rest);
    }
    const source={regional:'none, because the place is given as an area.',unresolved:place.source}[locationStatus];
    if(!source)continue;
    const why=locationStatus==='regional'?reason.split(/(?<=\.) /).filter(text=>!instruction.test(text)).join(' '):undefined;
    Object.assign(place,{name,shortName,lat:null,lon:null,precision,note:sentences(place.note,why),source});
  }
  extend(archive,['evidence','caution']);
  restore(archive);
  for(const [entryId,key] of corrected){
    const [entry,source]=[archive,register].map(list=>list.entries.find(item=>item.id===entryId));
    if(!entry?.[key]||!source?.[key])throw Error(`The ${key} of entry ${entryId} is missing. Check the records before building.`);
    entry[key]=source[key];
  }
  if(archive.places.filter(place=>place.lat!==null).length!==20||archive.places.filter(unplaced).length!==17)throw Error('The older place list has changed. Check it before building.');
  files.set('app/'+older,moved(bundle.slice(0,from)+JSON.stringify(archive)+bundle.slice(to)));

  // A few research notes follow the same register. They keep the site numbers.
  for(const [name,cuts] of Object.entries(notes)){
    let code=read(published(assets+name));
    for(const [grid,rest,times] of cuts){
      if(code.match(grid)?.length!==times)throw Error(`${name} has changed. Check its notes before building.`);
      code=code.replace(grid,rest);
    }
    files.set('app/'+name,moved(code));
  }
}

// Site plans drawn after the map was published. The published plans stay as they
// are, and the new ones follow them, so a place that had a plan still opens on it.
const sitePlans='app/atlas-site-plans.json.js',pictures=new Set();
const newPlans=['tell-es-sultan-1909','choziba-swp-1883','beisan-swp-1882','herodium-swp-1883','haram-south-wall-warren',
  'tyropoeon-warren','herodian-jericho-1909','ain-duk-mosaic-1919','machaerus-court','ramat-rahel-garden','givati-building',
  'gethsemane-grotto','kidron-reservoir-116','tombs-kings-schick-1897','silwan-chapels-schick-1890','tell-el-ful-swp-1883',
  'bir-ayyub-warren-1884','drain-cisterns-warren-1884','natuf-cave-swp-1883','abu-saraj-iv17','xii53-cave-2002','x35-cave-2002',
  'el-masiya-cave','horvat-geres-bath','jericho-tomb-h'];
{
  const prefix='export default ',shown=read(published(map+sitePlans));
  const plans=JSON.parse(shown.slice(shown.indexOf(prefix)+prefix.length).trim().replace(/;$/,''));
  const drawn=new Map(JSON.parse(read(join(app,'atlas-site-plans.json'))).map(plan=>[plan.id,plan]));
  const models=new Set(Object.values(JSON.parse(read(join(app,'atlas-public-models.json')))).flat());
  for(const id of newPlans){
    const plan=drawn.get(id);
    if(!plan||plans.some(item=>item.id===id))throw Error(`The plan ${id} cannot be added. Check the plans before building.`);
    plans.push({...plan,supplementary:!models.has(id)});
    if(plan.image)pictures.add(plan.image);
  }
  files.set(sitePlans,prefix+JSON.stringify(plans)+';\n');
}

const media=new Set();
for(const [name,list] of Object.entries(styles)){
  const css=list.map(file=>`/* ${file} */\n`+read(join(app,file)).replace(/url\((['"]?)\.\/(fonts|textures)\/([^'")]+)\1\)/g,(_,q,dir,file)=>{
   // As in the Vite build, the smallest pictures travel inside the stylesheet.
   const bytes=readFileSync(join(app,dir,file));
   if(dir==='textures'&&bytes.length<=4096)return `url("data:image/${file.endsWith('.svg')?'svg+xml':'webp'};base64,${bytes.toString('base64')}")`;
   media.add(dir+'/'+file);return `url("${UI}${dir}/${file}")`;
  })).join('\n');
  // Expand nesting and check the syntax, but keep the rules readable for review.
  const {code,warnings}=esbuild.transformSync(css,{loader:'css',target:['chrome111','safari16.4','firefox114'],charset:'utf8'});
  if(warnings.length)throw Error(warnings.map(({text,location})=>`${name}.css: ${text}${location?`, near “${location.lineText.trim().slice(0,80)}”`:''}`).join('\n'));
  files.set(name+'.css',code);
}
for(const file of media)files.set(file,readFileSync(join(app,file)));

const redirects={[chunk.router]:UI+'app/atlas-home.tsx.js',[chunk.nav]:UI+'app/shared-nav.js',[chunk.landing]:UI+'app/atlas-landing.tsx.js'};
for(const name of compile.keys())if(mapModules.has(name))redirects[`${map}app/${name}.js`]=`${UI}app/${name}.js`;
redirects[map+records]=UI+records;
redirects[map+sitePlans]=UI+sitePlans;
for(const name of [older,...Object.keys(notes)])redirects[assets+name]=UI+'app/'+name;

// Everything a module imports, at any depth. Asking for the whole list at once
// saves the browser from finding one level of imports after another.
function graph(...entries){
  const found=new Set(),queue=[...entries];
  while(queue.length){
    const next=queue.pop(),url=redirects[next]??next;
    if(found.has(url))continue;
    found.add(url);
    const code=url.startsWith(UI)?files.get(url.slice(UI.length)):read(published(url));
    for(const [,spec] of code.matchAll(/(?:^|[;}\n])\s*(?:import|export)\s*(?:[\w$*{}\s,]+?\bfrom\s*)?["']((?:\.\.?|\/CopperScroll|__UI__)\/[^"'\n]+\.m?js)["']/g))
      queue.push(spec.startsWith('.')?new URL(spec,'http://localhost'+url).pathname:spec);
  }
  return found;
}
const shell=graph(assets+'index-C7DXu8sk.js',chunk.router),needs={shell:[...shell]};
for(const [route,page] of Object.entries(routes))
  needs[page]=[...new Set([...(needs[page]??[]),...graph(address(route,'atlas-home.tsx'))])].filter(url=>!shell.has(url));
// The two halves of the main page each start one more file as they open.
needs.scroll=[...new Set([...needs.map,...graph(map+'app/atlas-text.json.js')])];
needs.map=[...new Set([...needs.map,...graph(address('maplibre-gl'))])];

const digest=hash([...files].map(([name,data])=>name+'\0'+(typeof data==='string'?data:data.toString('base64'))).sort().join('\0'));
const ui=assets+'ui-'+digest+'/';
const place=text=>typeof text==='string'?text.replaceAll(UI,ui):text;

const head=read(join(root,'index.html'));
const keep=[...head.matchAll(/<(?:meta|title|link rel="(?:license|icon)")[^>]*>(?:[^<]*<\/title>)?/g)].map(m=>m[0]);
const html=`<!doctype html>
<html lang="en">
<head>
${keep.join('\n')}
<link rel="preload" href="${ui}fonts/frank-ruhl-libre-latin.woff2" as="font" type="font/woff2" crossorigin>
<script>
// The home page opens on copper. Fetch its letters with the shell.
if(!location.hash||location.hash==='#home'){
  document.documentElement.classList.add('opening-home');
  for(const name of ['frank-ruhl-libre-hebrew','stix-two-text-greek'])
    document.head.append(Object.assign(document.createElement('link'),{rel:'preload',as:'font',type:'font/woff2',crossOrigin:'',href:'${ui}fonts/'+name+'.woff2'}));
}
</script>
<link rel="stylesheet" crossorigin href="${assets}index-CXd1UGBj.css">
<link rel="stylesheet" href="${ui}system.css">
${retired.map(file=>`<link rel="stylesheet" href="${assets}${file}" disabled>`).join('\n')}
<script type="importmap">
${JSON.stringify({imports:Object.fromEntries(Object.entries(redirects).map(([from,to])=>[from,place(to)]))},null,1)}
</script>
<script>
// Ask for everything a page needs at once, not one level of imports after another.
const atlasPages=${place(JSON.stringify(needs))};
const atlasSheets=${JSON.stringify({...surfaces,scroll:surfaces.map})};
function askFor(page){
  const ask=link=>document.head.append(Object.assign(document.createElement('link'),link));
  for(const href of atlasPages[page]??[])ask({rel:'modulepreload',href});
  for(const name of atlasSheets[page]??[])ask({rel:'preload',as:'style',href:'${ui}'+name+'.css'});
  delete atlasPages[page];delete atlasSheets[page];
}
askFor('shell');
{
  const at=location.hash;
  askFor(!at||at==='#'||at==='#home'?'home':at==='#what-is-the-copper-scroll'?'film':at==='#changelog'?'notes':
    at.startsWith('#workbench/')?'workbench':at.includes('/scroll')?'scroll':'map');
}
</script>
<script type="module" crossorigin src="${assets}index-C7DXu8sk.js"></script>
</head>
<body>
<div id="root"><main class="atlas-startup" role="status"><p>Opening the atlas…</p></main></div>
</body>
</html>
`;

// The list of site models is a page of its own, outside the app. It keeps its
// published text but for two sentences: one names the tab that replaced the
// map's Explore button, the other says what the map shows of the places. It
// takes the shared header and type. The text comes from the published commit,
// because this build replaces the file.
const list=git('show',base+':atlas-site/models.html'),step='choose Explore for';
const estimates='The map retains 41 older estimates. Thirteen have no confirmed pin and nine have only regional precision.';
const reviewed='The map marks 29 of the 49 places, nine of them only as areas about 10 km around. It withholds seventeen, and three have no agreed location. The models for entries 16, 31 and 51 open as plans, because the map does not mark those places exactly.';
if(!list.includes(step)||!list.includes(estimates)||!list.includes('<h1>'))throw Error('models.html has changed. Check the page this script makes from it.');
const models=`<!doctype html>
<html lang="en">
<head>
${[...list.matchAll(/<(?:meta|title)[^>]*>(?:[^<]*<\/title>)?/g)].map(m=>m[0]).join('\n')}
<link rel="icon" href="${site}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${assets}index-CXd1UGBj.css">
<link rel="stylesheet" href="${ui}system.css">
<link rel="stylesheet" href="${ui}models.css">
</head>
<body>
<header class="atlas-site-nav">
<a class="atlas-site-brand" href="./#home" aria-label="Copper Scroll home">Copper Scroll</a>
<nav aria-label="Atlas sections">
<a class="atlas-intro-link" href="./#what-is-the-copper-scroll" title="What is the Copper Scroll?">What is it?</a>
<a href="./#entry-21/2d">Map</a>
<a class="atlas-scroll-link" href="./#entry-21/scroll">Scroll</a>
<a class="atlas-notes-link" href="https://copper-scroll-photos.pages.dev/#field-notes" title="Field notes require sign-in">Field notes</a>
</nav>
</header>
<main class="models">
${list.slice(list.indexOf('<h1>')).replace(step,'choose Site for').replace(estimates,reviewed).replace('</html>','')}
</main>
</body>
</html>
`;

rmSync(out,{recursive:true,force:true});
const write=(path,data)=>{mkdirSync(dirname(path),{recursive:true});writeFileSync(path,data);};
for(const [name,data] of files)write(join(out,ui.replace('/CopperScroll/',''),name),place(data));
for(const file of readdirSync(join(root,'atlas/public/licenses')))write(join(out,'atlas-site/licenses',file),readFileSync(join(root,'atlas/public/licenses',file)));
for(const file of pictures)write(join(out,'atlas-site',file),readFileSync(join(root,'atlas/public',file)));
write(join(out,'index.html'),html);
write(join(out,'atlas-site/index.html'),html);
write(join(out,'atlas-site/models.html'),models);
console.log(`${compile.size} modules, ${Object.keys(styles).length} stylesheets, ${media.size} fonts and textures → ${out.replace(root+'/','')} (ui-${digest})`);
console.log('modules:',[...compile.keys()].join(' '));
// Edits this build cannot carry, because the page comes from an older bundle.
const left=[...differs].filter(name=>isCode(name)&&name!=='atlas-research-route.tsx'&&existsSync(join(app,name))&&!compile.has(name));
if(left.length)console.log('changed, but not in this build:',left.join(' '));
