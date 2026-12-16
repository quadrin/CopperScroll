// ETCBC DSS 2.0.1, Abegg, Bowley & Cook, CC BY-NC 4.0.
// The Atlas edition supplies the readings, lexical glosses and English sentences.
import type {Line, TextData, Word} from './atlas-text';

type Sentence={text:string;start:number;end:number};
export type LandingWord={gloss:string;ref:string;shown:string;index:number;sentence:Sentence|null};

function inscription({h,n}:Word){
  // Leave a space for signs whose value alone is recorded. A facsimile of
  // their strokes cannot be inferred from a decimal transcription.
  let text=n==null?'':'\u2003';
  for(const [part,kind] of h){
    if(kind==='x'||kind==='d')continue;
    if(kind==='r'||kind==='c')text+='\u2002'.repeat([...part].length);
    else text+=part.replace(/[◦…]/gu,'\u2002');
  }
  return text;
}

// Translation follows the Atlas English punctuation, including sentences
// crossing column breaks. These are the only intra-line English stops.
// The zero-based index includes every token, even omitted numerals. Check
// the first word of the next sentence before assigning either piece.
const breaks: Record<string,[number,string,string]>={
  'I 6':[2,'בבור','In the great cistern'],
  'I 11':[2,'פתחו','Its opening'],
  'III 9':[3,'ביאתא','Its entrance'],
  'XII 1':[5,'ביאתו','Its entrance'],
  'XII 2':[4,'תחת','Under the threshold']
};
const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const unavailable='Translation unavailable';

// Keep lexical meanings separate from the edition's usage notes.
function meaning(word:Word,glossary:TextData['gloss']){
  if(!word.m||word.greek)return unavailable;
  const parts=[];
  for(const [,lemma] of word.m){
    const entry=glossary[lemma];
    if(!entry||/^(?:illegible|a stray|a partly|a word the editors|meaning unclear)/.test(entry))return unavailable;
    if(/transcriber cancels/.test(entry))continue;
    if(lemma==='צויח'){parts.push('chamber?');continue;}
    if(lemma==='פֶּרַע_9'){parts.push('a valley name?');continue;}
    let value=entry.split(';')[0].split(' (')[0];
    if(/meaning (unclear|debated)|\?/.test(entry)||lemma==='דֹּוק')value+='?';
    if(!value||/[\u0590-\u05ff]/.test(value))return unavailable;
    parts.push(value);
  }
  return parts.join(' · ')||unavailable;
}

function plainEnglish(text:string){
  return text.replace(/\.\s+[Α-Ω]+$/u,'.')
    .replace(/ \((?:an unclear word|the line is corrupt)\)/g,'')
    .replace(/◦+/g,'…').trim();
}

// The opening line group has several inflections and a split number.
// These short, contextual readings are verbatim spans of its Atlas sentence.
// Match the token AND the English phrase before using a span.
const opening=new Map([
  ['בחרובא','In the ruin'],['שבעמק','that is in the Valley'],['עכור','Achor'],['תחת','under'],
  ['המעלות','the steps'],['הביאה','that go in'],['למזרח','toward the east'],['אמות','cubits'],
  ['ארבעין','forty'],['שדת','a chest'],['כסף','silver'],['וכליה','and its vessels'],
  ['משקל','weighing'],['ככרין','talents'],['שבעשרה','seventeen']
]);

// Entry order differs from manuscript order. A shared line such as I 6
// appears twice, with the complete wording in each entry.
export function landingText({entries,gloss:glossary}:TextData){
  const unique=new Map<string,Line & {column:number;line:number}>();
  for(const entry of Object.values(entries))for(const line of entry){
    const [id,n]=line.ref.split(' ');
    const column=roman.indexOf(id)+1;
    if(!column||!Number.isInteger(Number(n)))throw Error('Unknown line '+line.ref);
    unique.set(line.ref,{...line,column,line:Number(n)});
  }
  const source=[...unique.values()].sort((a,b)=>a.column-b.column||a.line-b.line);
  const lines=source.map(({column,line,w})=>({column,line,words:w.map(inscription).filter(Boolean)}));
  const tokens:LandingWord[]=[];
  let phrase:string[]=[],members:LandingWord[]=[];
  for(const line of source){
    const ref=line.ref;
    const text=plainEnglish(line.tr.map(s=>typeof s==='string'?s:s[0]).join(''));
    const split=breaks[ref];
    const pieces=text.split(/(?<=\.)\s+/);
    if(pieces.length!==(split?2:1)||split&&(
      line.w[split[0]].h.map(([s])=>s).join('')!==split[1]||!pieces[1].startsWith(split[2])
    ))throw Error('Unverified sentence break at '+ref);
    for(const [part,fragment] of pieces.entries()){
      const start=part?split[0]:0,end=split&&!part?split[0]:line.w.length;
      for(const word of line.w.slice(start,end)){
        const shown=inscription(word);
        if(!shown.trim())continue;
        const token:LandingWord={gloss:meaning(word,glossary),ref,shown,index:tokens.length,sentence:null};
        tokens.push(token);
        // The terminal Greek groups are not translated by the edition.
        if(!word.greek)members.push(token);
      }
      phrase.push(fragment);
      if(fragment.endsWith('.')){
        const sentence={
          text:phrase.join(' ').replace(/-\s+-?/g,''),
          start:members[0].index,end:members.at(-1).index
        };
        for(const token of members){
          token.sentence=sentence;
          const phrase=opening.get(token.shown);
          if(sentence.start===0&&phrase&&sentence.text.includes(phrase))token.gloss=phrase;
        }
        members=[];phrase=[];
      }
    }
  }
  if(phrase.length)throw Error('Unterminated translation');
  return {lines,tokens};
}
