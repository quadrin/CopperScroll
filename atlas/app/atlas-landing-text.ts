// ETCBC DSS 2.0.1, Abegg, Bowley & Cook, CC BY-NC 4.0.
// The Atlas edition supplies the readings, lexical glosses and English sentences.
// `quoted` marks a gloss taken word for word from its sentence. The others are
// dictionary senses and must not be shown as a quotation.
import type {Line, TextData, Word} from './atlas-text';

type Sentence={text:string;start:number;end:number};
// `shown` holds the letters read on the metal. `label` names the word in speech and in copies.
// `letters` is the word as the edition prints it, with lost letters in brackets, part by part
// with the kind of each. A number has none.
export type LandingWord={gloss:string;quoted:boolean;ref:string;entry:string;shown:string;label:string;letters:[string,string][];index:number;sentence:Sentence|null};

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

// A number is named by its value. A word the editors restore, supply or strike
// out keeps the signs of the edition.
const wraps:Record<string,[string,string]>={r:['[',']'],c:['⟨','⟩'],x:['{','}'],d:['{{','}}']};
const editorial:Record<string,string>={
  r:'lost here, restored by the editor',
  c:'supplied or corrected by the editor',
  x:'struck out by the editor as an engraver’s error'
};
// Letters lost from the metal stand in the same brackets as those the editors restore,
// and share a pair with their neighbours. `lost` gives their places in the word.
function letters({h}:Word,lost:number[]=[]){
  const parts:[string,string][]=[];
  let place=0;
  for(const [text,kind] of h)for(const [i,sign] of [...text].entries()){
    const as=lost.includes(place++)&&!wraps[kind]?'r':kind,last=parts.at(-1);
    if(last?.[1]===as&&(i||as==='r'))last[0]+=sign;
    else parts.push([sign,as]);
  }
  return parts.map(([part,kind]):[string,string]=>{
    const [open,close]=wraps[kind]??['',''];
    return [open+part+close,kind];
  });
}
const whole=({h}:Word)=>h.length>0&&h.every(([,kind])=>kind===h[0][1])?h[0][1]:'';
function label(word:Word){
  const shown=inscription(word);
  if(shown.trim())return shown;
  if(word.n!=null)return String(word.n);
  const [open,close]=wraps[whole(word)]??['',''];
  return open+word.h.map(([part])=>part).join('')+close;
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

// Words whose letters the printed editions read differently, by line and place in the
// line. One dictionary sense would hide the dispute. The readings are in text/readings.json.
const disputed=new Set([
  'II 3 2','III 8 1','III 11 1','V 9 2','VI 8 1','VIII 3 3','VIII 4 2','VIII 4 3','VIII 14 0',
  'IX 6 0','IX 12 0','IX 12 1','IX 15 1','IX 15 2','X 8 3','X 8 5','X 17 1','XI 5 0','XI 8 2','XI 13 1','XII 3 0','XII 4 5','XII 8 3','XII 8 5'
]);
// No edition reads the letters of the transcription here, so its sense is not given.
const rival=new Map([['IV 6 2','disputed: “cavities” (Puech), “tamarisks” (Milik) or “buildings” (Lefkovits)']]);

// The glossary entry as it stands. Its other senses and doubts are what
// reconcile a word with the translation of its line.
function meaning(word:Word,glossary:TextData['gloss'],place:string){
  if(rival.has(place))return rival.get(place)!;
  if(word.n!=null){
    const signs=word.ns?.split('+').map(Number)??[];
    // The signs for a hundred multiply, so only a plain sum is spelled out.
    return word.n+(signs.length>1&&signs.reduce((a,b)=>a+b,0)===word.n?` (${signs.join(' + ')})`:'');
  }
  const note=editorial[whole(word)],sense=senses(word,glossary);
  if(!note)return disputed.has(place)?`${sense===unavailable?'Meaning uncertain':sense}; the editions read this word differently`:sense;
  if(word.h.every(([part])=>part==='…'))return 'A gap in the text';
  return sense===unavailable?note[0].toUpperCase()+note.slice(1):`${sense}; ${note}`;
}
function senses(word:Word,glossary:TextData['gloss']){
  if(!word.m||word.greek)return unavailable;
  const parts=[];
  for(const [,lemma] of word.m){
    const entry=glossary[lemma];
    if(!entry)return unavailable;
    if(/transcriber cancels/.test(entry))continue;
    if(lemma==='צויח'){parts.push('chamber (a slip in the spelling)');continue;}
    if(lemma==='פֶּרַע_9'){parts.push('a place name(?) (meaning unclear)');continue;}
    // Two more entries quote Hebrew only in a note on abbreviations.
    const value=/[\u0590-\u05ff]/.test(entry)?entry.split(/; for the| \(the letter/)[0]:entry;
    if(/[\u0590-\u05ff]/.test(value))return unavailable;
    parts.push(value);
  }
  return parts.join(' · ')||unavailable;
}

// The Greek letters that close a line stand apart from its sentence.
function plainEnglish(text:string){
  return text.replace(/\.\s+[Α-Ω]+$/u,'.').trim();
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
export function landingText({entries,gloss:glossary}:TextData,missing=new Map<string,number[]>()){
  const unique=new Map<string,Line & {column:number;line:number}>();
  const owners=new Map<string,string[]>();
  for(const [id,entry] of Object.entries(entries))for(const line of entry)owners.set(line.ref,[...owners.get(line.ref)??[],id]);
  for(const entry of Object.values(entries))for(const line of entry){
    const [id,n]=line.ref.split(' ');
    const column=roman.indexOf(id)+1;
    if(!column||!Number.isInteger(Number(n)))throw Error('Unknown line '+line.ref);
    unique.set(line.ref,{...line,column,line:Number(n)});
  }
  const source=[...unique.values()].sort((a,b)=>a.column-b.column||a.line-b.line);
  const lines=source.map(({column,line,w})=>({column,line,words:w.map(inscription),labels:w.map(label)}));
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
      for(const [i,word] of line.w.slice(start,end).entries()){
        const shown=inscription(word);
        // Two entries can share a line. The next one starts with its second sentence.
        const entry=owners.get(ref)!;
        const token:LandingWord={gloss:meaning(word,glossary,[ref,start+i].join(' ')),quoted:false,ref,entry:entry[part]??entry[0],shown,label:label(word),letters:letters(word,missing.get([line.column,line.line,start+i].join(' '))),index:tokens.length,sentence:null};
        tokens.push(token);
        // The terminal Greek groups are not translated by the edition.
        if(!word.greek)members.push(token);
      }
      phrase.push(fragment);
      if(fragment.endsWith('.')){
        const sentence={
          text:phrase.join(' ').replace(/-\s+-?/g,''),
          start:members[0].index,end:members.at(-1)!.index
        };
        for(const token of members){
          token.sentence=sentence;
          const phrase=opening.get(token.shown);
          if(sentence.start===0&&phrase&&sentence.text.includes(phrase)){token.gloss=phrase;token.quoted=true;}
        }
        members=[];phrase=[];
      }
    }
  }
  if(phrase.length)throw Error('Unterminated translation');
  return {lines,tokens};
}
