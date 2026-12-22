import catalogue from "./atlas-library-references.json";
import "./atlas-library-references.css";

type Reference = { sourceId: string; locator: string };
type LibrarySource = { driveId: string; title: string; cataloguePath: string };
const planReferences: Record<string, Reference[]> = catalogue.planReferences;
const placeReferences: Record<string, Reference[]> = catalogue.placeReferences;
const missing: Record<string, string> = catalogue.missingPlanReferences;
const sources: Record<string, LibrarySource> = catalogue.sources;

// Catalogue titles read "Author year – Title". The title alone is set in italics.
function Work({title}:{title:string}) {
 const cut=title.match(/^(.+?\d{4}(?:[-–]\d{4})?) [–-] (.+)$/);
 return cut?<>{cut[1]}, <cite>{cut[2]}</cite></>:<cite>{title}</cite>;
}

export default function LibraryReferences({planIds,placeId,compact=false}:{planIds:string[];placeId?:string|null;compact?:boolean}) {
 if(!catalogue.libraryUrl)return null;
 const refs=[...planIds.flatMap(id=>planReferences[id]??[]),...(placeId?placeReferences[placeId]??[]:[])];
 const distinct=refs.filter((ref,index)=>refs.findIndex(other=>other.sourceId===ref.sourceId&&other.locator===ref.locator)===index);
 const gaps=planIds.flatMap(id=>missing[id]?[missing[id]]:[]);
 return <section className={`library-references ${compact?"library-references-compact":""}`} aria-label="Google Drive references">
  {!compact&&<h3>Copper Scroll library references</h3>}
  {distinct.map(ref=><p className="library-reference" key={`${ref.sourceId}:${ref.locator}`}><a href={`https://drive.google.com/file/d/${sources[ref.sourceId].driveId}/view`} target="_blank" rel="noreferrer">{compact?"Google Drive reference":<Work title={sources[ref.sourceId].title}/>}</a> <span>{ref.locator}</span></p>)}
  {gaps.map(gap=><p className="library-reference-gap" key={gap}>{gap}</p>)}
  {!compact&&<p>Library copies of the cited works. Original captions, page references and source credits remain attached to the plans.</p>}
  <nav aria-label="Copper Scroll library"><a href={catalogue.libraryUrl} target="_blank" rel="noreferrer">Open Copper Scroll library</a>{!compact&&catalogue.collections.map(collection=><a key={collection.url} href={collection.url} target="_blank" rel="noreferrer">{collection.title}</a>)}</nav>
 </section>;
}
