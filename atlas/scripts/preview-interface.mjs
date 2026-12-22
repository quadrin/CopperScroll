// Preview the interface build on this computer only.
//
// Serves the repository the way GitHub Pages does, at /CopperScroll/, with the
// output of build-interface.mjs laid over it. Nothing is written or published.
//
//   node atlas/scripts/preview-interface.mjs [--port 4182] [--overlay atlas/outputs/interface]
import {createReadStream,existsSync,readFileSync,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {dirname,extname,join,relative,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createGzip} from 'node:zlib';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const option=(name,fallback)=>{const i=process.argv.indexOf('--'+name);return i<0?fallback:process.argv[i+1];};
const port=Number(option('port','4182')),overlay=resolve(option('overlay',join(root,'atlas/outputs/interface')));
if(!existsSync(join(overlay,'index.html')))throw Error(`Nothing is built in ${overlay}. Run build-interface.mjs first.`);

const text='; charset=utf-8',types={html:'text/html'+text,js:'text/javascript'+text,mjs:'text/javascript'+text,css:'text/css'+text,
  json:'application/json'+text,svg:'image/svg+xml',txt:'text/plain'+text,md:'text/markdown'+text,csv:'text/csv'+text,
  webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2'};
// The paths that _config.yml keeps off the site are not served here either.
const kept=[...readFileSync(join(root,'_config.yml'),'utf8').matchAll(/^ *- +(\S+)$/gm)].map(([,glob])=>
  new RegExp('^'+glob.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*\*\/?|\*/g,star=>star==='*'?'[^/]*':'.*')+'$'));
const inside=(folder,path)=>{
  const file=resolve(folder,'.'+sep+path),name=relative(folder,file);
  return file.startsWith(folder+sep)&&!kept.some(rule=>rule.test(name))&&existsSync(file)&&statSync(file).isFile()?file:null;
};

const server=createServer((request,response)=>{
  let pathname='';
  try{pathname=new URL(request.url,'http://localhost').pathname;}catch{} // For example “//”.
  if(pathname==='/'||pathname==='/CopperScroll'){response.writeHead(302,{location:'/CopperScroll/'});response.end();return;}
  let path='';
  try{path=decodeURIComponent(pathname);}catch{}
  path=path.startsWith('/CopperScroll/')?path.slice(14)+(path.endsWith('/')?'index.html':''):'';
  const file=path&&(inside(overlay,path)||inside(root,path));
  if(!file){response.writeHead(404,{'content-type':types.txt});response.end('Not found');return;}
  const kind=types[extname(file).slice(1)]||'application/octet-stream';
  const headers={'content-type':kind,'cache-control':'no-store'};
  if((kind.endsWith(text)||kind.includes('svg'))&&/gzip/.test(request.headers['accept-encoding']||'')){
    response.writeHead(200,{...headers,'content-encoding':'gzip'});
    createReadStream(file).pipe(createGzip({level:4})).pipe(response);
  }else{
    response.writeHead(200,{...headers,'content-length':statSync(file).size});
    createReadStream(file).pipe(response);
  }
});
server.on('error',error=>{
  console.error(error.code==='EADDRINUSE'?`Port ${port} is in use. Choose another with --port.`:error.message);
  process.exit(1);
});
server.listen(port,'127.0.0.1',()=>console.log(`http://localhost:${port}/CopperScroll/`));
