// Build the Atlas interface as an overlay on the published site.
//
// The published atlas-site/ is a composite: the map and Scroll run as separate
// modules, while the story, changelog and research tools are older bundles that
// carry their own data. Some committed data is newer than those bundles, so a
// full rebuild would change what the public site says. This script leaves every
// published data, story and evidence file byte for byte as it is. It compiles
// only the interface modules that differ from the published commit, together
// with the stylesheets, and points the page at them with an import map.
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

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const options={out:join(root,'atlas/outputs/interface'),base:'d0dc2bb3',all:false};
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
  './atlas':'map','./atlas-landing':'home','./atlas-introduction':'story',
  './atlas-field-notes':'notes','./atlas-changelog':'notes','./atlas-research-route':'workbench',
};
const surfaces={map:['map','evidence'],home:['home'],story:['story'],notes:['notes'],workbench:['evidence','workbench']};
// Packages resolve to the copies already published with the map.
const packages={
  react:map+'deps/react.js','react-dom':map+'deps/react-dom.js',
  'react/jsx-runtime':map+'deps/react-jsx-runtime.js',three:map+'deps/three.js',
};

// Each surface is one stylesheet, in cascade order.
const styles={
  system:['atlas-type.css','atlas-system.css','atlas-site-nav.css','atlas-finder.css','atlas-page-turn.css'],
  home:['atlas-landing.css'],
  map:['atlas-map-surface.css','atlas-research-layers.css','atlas-site-reference.css','atlas-siloam-comparison.css',
    'atlas-library-references.css','atlas-walk-tools.css','atlas-jericho-walk.css','atlas-walk-touch.css',
    'atlas-reader.css','atlas-scroll-3d.css','atlas-landscape.css'],
  evidence:['atlas-kb.css','atlas-kb-filters.css','atlas-components.css','atlas-context-evidence.css','atlas-evidence-dossier.css','atlas-dossiers.css','atlas-context-sheet.css'],
  workbench:['atlas-workbench-shell.css','atlas-workbench.css'],
  notes:['atlas-field-notes.css'],
  story:['atlas-introduction.css','atlas-story-plates.css','atlas-story-guide.css','atlas-entry-investigation.css'],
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
// The header, home page, router and page turn are always compiled. Their
// published copies were edited by hand and no longer match any one source file.
const always=['atlas-site-nav.tsx','atlas-landing.tsx','atlas-home.tsx','atlas-page-turn.js'];
// Committed source for these is ahead of, or behind, the published modules.
const frozen=new Set(['atlas-context-evidence.tsx','atlas-workbench.tsx','atlas-landscape.tsx','atlas-survey-evidence.tsx',
  'atlas-dossiers-data.ts','atlas-ancient-ground.ts','atlas-walk-signs.ts','atlas-walk-physics.ts','atlas-model-geometry.ts']);

const compile=new Map();
function include(name){
  if(compile.has(name)||!isCode(name))return;
  if(frozen.has(name))throw Error(`${name} differs from its published module for reasons other than this build. Port the published version first.`);
  compile.set(name,null);
  // New modules arrive with whatever new modules they import.
  for(const [,spec] of read(join(app,name)).matchAll(/(?:from|import)\s*\(?\s*['"]\.\/([^'"]+)['"]/g)){
    const file=source(spec);
    if(file&&isCode(file)&&!mapModules.has(file)&&!bundles['./'+spec])include(file);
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
  if(compile.has(file))return UI+'app/'+file+'.js';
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
// The older bundles read the header through one-letter names.
files.set('app/shared-nav.js',`export {default as t,FIELD_NOTES as n,sectionRoutes as r} from "${UI}app/atlas-site-nav.tsx.js";\nexport {default as i,useSiloamNavigation as a} from "${map}app/atlas-siloam-navigation.tsx.js";\n`);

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
  askFor(!at||at==='#'||at==='#home'?'home':at==='#what-is-the-copper-scroll'?'story':at==='#changelog'?'notes':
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
// published text, takes the shared header and type, and names the tab that
// replaced the map's Explore button. The text comes from the published commit,
// because this build replaces the file.
const list=git('show',base+':atlas-site/models.html'),step='choose Explore for';
if(!list.includes(step)||!list.includes('<h1>'))throw Error('models.html has changed. Check the page this script makes from it.');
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
<a class="atlas-site-brand" href="./#home" aria-label="Copper Scroll home"><svg viewBox="0 0 34 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M16 16a2.5 2.5 0 0 1 5 0a5 5 0 0 1-10 0a7.5 7.5 0 0 1 15 0a10 10 0 0 1-20 0A12.5 12.5 0 0 1 18.5 3.5H32"/></svg><span>Copper Scroll <span>Atlas</span></span></a>
<nav aria-label="Atlas sections"><a class="atlas-intro-link" href="./#what-is-the-copper-scroll">What is the Copper Scroll?</a><a href="./#entry-21/2d">Map</a><a href="./#entry-21/scroll">Scroll</a></nav>
</header>
<main class="models">
${list.slice(list.indexOf('<h1>')).replace(step,'choose Site for').replace('</html>','')}
</main>
</body>
</html>
`;

rmSync(out,{recursive:true,force:true});
const write=(path,data)=>{mkdirSync(dirname(path),{recursive:true});writeFileSync(path,data);};
for(const [name,data] of files)write(join(out,ui.replace('/CopperScroll/',''),name),place(data));
for(const file of readdirSync(join(root,'atlas/public/licenses')))write(join(out,'atlas-site/licenses',file),readFileSync(join(root,'atlas/public/licenses',file)));
write(join(out,'index.html'),html);
write(join(out,'atlas-site/index.html'),html);
write(join(out,'atlas-site/models.html'),models);
console.log(`${compile.size} modules, ${Object.keys(styles).length} stylesheets, ${media.size} fonts and textures → ${out.replace(root+'/','')} (ui-${digest})`);
console.log('modules:',[...compile.keys()].join(' '));
// Edits this build cannot carry, because the page comes from an older bundle.
const left=[...differs].filter(name=>isCode(name)&&name!=='atlas-research-route.tsx'&&existsSync(join(app,name))&&!compile.has(name));
if(left.length)console.log('changed, but not in this build:',left.join(' '));
