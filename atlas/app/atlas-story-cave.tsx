"use client";

import {useId} from 'react';

const base=import.meta.env?.BASE_URL??'/';
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
function ramp(value:number,start:number,end:number){
 const t=Math.max(0,Math.min(1,(value-start)/(end-start)));
 return t*t*(3-2*t);
}

type JarProps={x?:number;y?:number;width?:number;height?:number;manuscript?:number;opacity?:number};

// The mouth is built in two halves. A roll can rise inside the lip while its
// lower end stays concealed by the near wall of the vessel.
export function StoryJar({x=0,y=0,width=200,height=260,manuscript=0,opacity=1}:JarProps){
 const id=useId();
 const paint=(name:string)=>'url(#'+id+name+')';
 const scale=Math.min(width/200,height/260);
 const body='M60 14Q62 45 51 53C15 75 15 108 24 152Q33 205 64 243L63 251Q99 263 137 251L136 243Q169 201 178 143C185 96 177 73 151 55Q138 49 141 13Z';
 return <g data-glyph="jar" opacity={opacity} transform={'translate('+(x+(width-200*scale)/2)+' '+(y+height-260*scale)+') scale('+scale+')'}>
  <defs>
   <linearGradient id={id+'clay'}>
    <stop stopColor="#61321f"/><stop offset=".1" stopColor="#88462b"/><stop offset=".28" stopColor="#af6037"/>
    <stop offset=".56" stopColor="#da8e53"/><stop offset=".77" stopColor="#efa968"/><stop offset=".92" stopColor="#c07040"/><stop offset="1" stopColor="#8b462c"/>
   </linearGradient>
   <linearGradient id={id+'firing'} x2=".17" y2="1">
    <stop stopColor="#663720"/><stop offset=".22" stopColor="#d58951" stopOpacity=".05"/>
    <stop offset=".55" stopColor="#9c572e" stopOpacity="0"/><stop offset=".91" stopColor="#552a18" stopOpacity=".69"/><stop offset="1" stopColor="#542819" stopOpacity=".9"/>
   </linearGradient>
   <linearGradient id={id+'skin'}>
    <stop stopColor="#856031"/><stop offset=".16" stopColor="#c59455"/><stop offset=".48" stopColor="#f3d59b"/><stop offset=".7" stopColor="#ffe7b6"/><stop offset=".84" stopColor="#c69a61"/><stop offset="1" stopColor="#906337"/>
   </linearGradient>
   <clipPath id={id+'pot'}><path d={body}/></clipPath>
  </defs>
  {[false,true].map(reverse=><g key={String(reverse)} transform={reverse?'translate(200 0) scale(-1 1)':undefined}>
   <path d="M65 51C-3 15 -18 97 33 133L42 112C10 83 14 46 53 67Z" fill="#733821"/>
   <path d="M61 47C12 20 -20 71 30 123L34 111C4 76 13 38 56 61Z" fill={reverse?'#cb7842':'#a75931'}/>
   <path d="M58 47Q1 24 6 83C7 45 27 39 53 53Z" fill="#f4be7e"/>
   <path d="M12 57L8 82L17 99L14 80L19 60L36 48L24 49Z" fill="#733f28" opacity=".45"/>
  </g>)}
  <g clipPath={paint('pot')}>
   <path d={body} fill={paint('clay')}/>
   <path d={body} fill={paint('firing')}/>
   <path d="M24 86L41 71L38 97L45 114L39 127L48 178L61 188L63 205L88 242L68 239L26 196L12 127Z" fill="#532618" opacity=".3"/>
   <path d="M132 23L134 50L147 65L157 72L140 72L126 55L128 46L123 40ZM164 81L170 101L162 96L156 106L150 101L147 82ZM145 127L155 121L150 162L142 181L139 169L142 151L138 143Z" fill="#ffd28b" opacity=".34"/>
   <path d="M113 203L144 181L163 154L151 200L125 227L84 231L112 219L109 209Z" fill="#9a4e2e" opacity=".25"/>
   {[28,34,49,73,79,84,111,120,124,130,159,171,190,197,217,238,247].map((v,i)=>
    <path key={v} d={'M16 '+v+'Q96 '+(v+23)+' 184 '+(v-1)} fill="none" stroke={i%2?'#ffd493':'#602c1b'} strokeWidth={i%3?1.7:3} opacity={i%4?.23:.43}/>)}
   {Array.from({length:96},(_,i)=><path key={i} d={'M'+(18+i*79%164)+' '+(14+i*i*13%237)+'l'+(2+i%6)+' 1 -3 '+(1+i%2)+'Z'} fill={i%2?'#67371e':'#ffcb86'} opacity=".25"/>)}
  </g>
  <path d="M64 247Q100 256 136 247" stroke="#ce8246" strokeWidth="3.5" fill="none"/>
  <path d="M54 11L54 21C58 34 140 33 146 20V11Z" fill={paint('clay')}/>
  <ellipse cx="100" cy="12" rx="46" ry="11" fill="#edaf6b"/>
  <ellipse cx="100" cy="12" rx="38" ry="8" fill="#472518"/>
  <path d="M65 12Q90 1 134 10Q112 8 99 15L65 16Z" fill="#71381f"/>
  {manuscript>0&&<g opacity={ramp(manuscript,0,.3)}>
   <path d="M74 13Q99 19 125 13Q104 23 74 13Z" fill="#321a10"/>
   <g transform={'rotate(6 100 14) translate(0 '+(90*(1-manuscript))+')'}>
    <path d={'M80 -94Q100 -101 122 -94L120 '+(16-90*(1-manuscript))+'q-17 6 -39 1Z'} fill={paint('skin')}/>
    <path d="M115 -93L111 -79L112 -59L109 -53L111 -14M102 -88L101 -42M88 -80L89 -30" fill="none" stroke="#84582c" opacity=".56"/>
    <ellipse cx="101" cy="-94" rx="21" ry="8" fill="#ffe6af" stroke="#ad7a3e" strokeWidth="1.7"/>
    <path d="M121 -94C120 -102 83 -102 84 -94C84 -87 119 -87 116 -94C114 -99 91 -98 91 -94C90 -91 109 -91 109 -94Q106 -96 100 -94" fill="none" stroke="#885d2c" strokeWidth="2"/>
    <g opacity={ramp(manuscript,.55,.75)}>
     <path d="M80 -47Q100 -39 121 -47M80 -42Q97 -36 121 -45" fill="none" stroke="#754127" strokeWidth="3"/>
     <path d="M104 -44Q101 -36 94 -23M103 -44Q111 -34 112 -29" fill="none" stroke="#955630" strokeWidth="2.6"/>
    </g>
   </g>
   <path d="M55 14Q98 31 145 14L143 23Q97 36 57 23Z" fill={paint('clay')}/>
   <path d="M55 14Q98 31 145 14" fill="none" stroke="#f9c883" strokeWidth="3"/>
  </g>}
 </g>;
}

// All poses use the same limestone coordinates. A single interpolated action
// drives camera, light and cutaway in either direction, including a skipped cue.
const poses=[
 [487,396,857,572], [600,400,1260,840], [318,430,626,442],
 [318,651,684,696], [323,732,572,516], [324,744,514,492], [325,765,502,478],
];
type CaveProps={action:number;previousAction?:number;progress:number;surface?:boolean;alteration?:boolean;datum?:boolean;testOpenings?:boolean};

export function CaveArt({action,previousAction=action,progress,surface=false,alteration=false,datum=false,testOpenings=false}:CaveProps){
 const id=useId();
 const paint=(name:string)=>'url(#'+id+name+')';
 const t=surface||alteration?1:mix(previousAction,action,progress);
 const step=Math.floor(t);
 const [cx,cy,w,h]=poses[step].map((v,i)=>mix(v,poses[Math.min(6,step+1)][i],t-step));
 const east=ramp(t,0,1),north=ramp(t,1,2),cut=ramp(t,2,3);
 const pillar=(previousAction===0&&action===0?progress:1)*(1-east);
 const focus=1-east+north*(1-cut);
 const transition=4*focus*(1-focus);
 const fade=8*cut+13*transition;
 const side=5*cut+9*transition;
 const edge='linear-gradient(transparent,black '+fade+'%,black '+(100-fade)+'%,transparent)';
 const sides='linear-gradient(to right,transparent,black '+side+'%,black '+(100-side)+'%,transparent)';
 const description=surface?'Illustrative cave section with two possible ground levels; the ancient surface is unknown.':
  'Illustrative two-entrance cave. Pillar, orientation, measurement and listed contents appear in sequence; no particular archaeological site is reconstructed.';
 return <div className="investigation-cave-wrap" data-cave-action={surface?'surface':action}>
  <svg width="100%" height="100%" role="img" aria-label={description} viewBox={surface?'0 0 1200 930':[cx-w/2,cy-h/2,w,h].join(' ')}
   style={{width:'min(100%,1120px,'+(100*(surface?1200/930:w/h))+'cqh)',maskImage:edge+', '+sides,maskComposite:'intersect',overflow:'hidden'}}>
   <defs>
    <image id={id+'rock'} href={base+'introduction/entry-investigation/limestone-cave.svg'} width="1200" height="800"/>
    <clipPath id={id+'floor'}><rect width="1200" height={800-208*ramp(cut,.45,1)}/></clipPath>
    {/* Fade along a broken rock contour instead of the camera rectangle.
        At the wide stop, only the original limestone silhouette remains. */}
    {focus>0&&<>
     <filter id={id+'soft'}><feGaussianBlur stdDeviation="16"/></filter>
     <mask id={id+'focus'} maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="800" style={{maskType:'alpha'}}>
      <rect width="1200" height="800" fill="white" opacity={1-focus}/>
      <g transform={'translate('+(cx-w/2)+' '+(cy-h/2)+') scale('+(w/1000)+' '+(h/700)+')'}>
       <path fill="white" filter={paint('soft')} d="M38 443L56 388L56 339L100 248L131 227L150 190L196 178L219 151L274 142L338 99L389 87L411 69L474 56L546 42L615 49L661 35L699 46L748 50L777 73L849 78L866 116L917 161L916 218L941 247L929 305L962 370L938 421L946 473L904 503L887 556L833 570L769 619L727 611L678 635L609 639L566 664L493 653L450 661L381 641L330 651L300 635L231 632L174 603L112 604L94 571L53 548L61 507Z"/>
      </g>
     </mask>
    </>}
    <mask id={id+'cut'} maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="800" style={{maskType:'alpha'}}><use href={'#'+id+'rock'}/></mask>
    <linearGradient id={id+'dawn'} x1="1" y1=".22" x2="0" y2=".58">
     <stop stopColor="#fff2c5" stopOpacity=".91"/><stop offset=".56" stopColor="#ffd791" stopOpacity=".32"/><stop offset="1" stopColor="#f3c98a" stopOpacity="0"/>
    </linearGradient>
    <radialGradient id={id+'sun'}><stop stopColor="#fff2cb" stopOpacity=".82"/><stop offset="1" stopColor="#ffe699" stopOpacity="0"/></radialGradient>
    <linearGradient id={id+'shade'} x2=".1" y2="1"><stop stopColor="#755038" stopOpacity=".03"/><stop offset="1" stopColor="#281a11" stopOpacity=".77"/></linearGradient>
    <linearGradient id={id+'wall'}><stop stopColor="#ffdb94" stopOpacity=".64"/><stop offset="1" stopColor="#ffedb0" stopOpacity=".08"/></linearGradient>
    <linearGradient id={id+'rim'}><stop stopColor="#d5ae6a" stopOpacity="0"/><stop offset=".55" stopColor="#fff2b9" stopOpacity=".9"/><stop offset="1" stopColor="#dfbb7c" stopOpacity="0"/></linearGradient>
   </defs>
   <g clipPath={paint('floor')} mask={focus>0?paint('focus'):undefined}>
   <use href={'#'+id+'rock'}/>
   <g mask={paint('cut')}>
    <rect width="1200" height="800" fill={paint('shade')} opacity={.68*(1-east)+.4*north}/>
    <g opacity={pillar}>
     <ellipse cx={655-187*pillar} cy="408" rx="140" ry="332" fill={paint('sun')} transform="rotate(16 468 408)" opacity=".62"/>
     <path d="M457 278L569 233 608 255 586 319 559 349 550 373 555 402 535 461 526 540 490 573 457 598 366 601 414 505 428 409 435 318Z" fill={paint('wall')} opacity=".5"/>
    </g>
    <g opacity={.87*ramp(t,.12,.8)*(1-.9*north)} transform={'translate('+(320*(1-east))+' 0)'}>
     <path d="M1210 60L1200 595 615 608 590 550 1091 167Z" fill={paint('dawn')} opacity=".65"/>
     <path d="M1005 345L998 503 934 528 762 541 649 551 670 501Z" fill={paint('dawn')} opacity=".38"/>
     <path d="M396 421L356 532 221 523 192 511Z" fill={paint('dawn')} opacity=".42"/>
     <path d="M185 622L744 548 1112 523 1097 546 676 589 289 648Z" fill={paint('rim')} opacity=".62"/>
     <ellipse cx="792" cy="550" rx="610" ry="122" fill={paint('sun')} transform="rotate(-8 792 550)"/>
    </g>
    <g opacity={north}>
     <path d="M415 313L395 478L286 527L154 549Z" fill={paint('dawn')} opacity=".72"/>
     <ellipse cx="312" cy="542" rx="224" ry="68" fill={paint('sun')} transform="rotate(-8 312 542)"/>
     <path d="M190 560L287 528L419 511L367 546Z" fill={paint('rim')}/>
    </g>
   </g>
   </g>
   {cut>0&&<Cutaway t={t} reveal={cut}/>}
   {alteration&&<Alteration progress={progress}/>}
   {surface&&<GroundLevels datum={datum} progress={progress}/>}
   {testOpenings&&<g opacity={ramp(progress,.5,1)} fill="none" stroke="#98603a" strokeWidth="3" strokeDasharray="7 8"><ellipse cx="284" cy="460" rx="86" ry="95"/><ellipse cx="790" cy="434" rx="172" ry="133"/></g>}
  </svg>
 </div>;
}

function Cutaway({t,reveal}:{t:number;reveal:number}){
 const id=useId();
 const jar=ramp(t,3.03,3.92),scroll=ramp(t,4,5),silver=ramp(t,5,6);
 const depth=313*ramp(t,2.48,2.99);
 return <g>
  <defs>
   <clipPath id={id+'reveal'}><rect x="0" y="558" width="720" height={438*reveal}/></clipPath>
   <linearGradient id={id+'earth'} x2=".1" y2="1">
    <stop stopColor="#e0b884"/><stop offset=".2" stopColor="#b07e50"/><stop offset=".65" stopColor="#805133"/><stop offset="1" stopColor="#5f3b28"/>
   </linearGradient>
   <radialGradient id={id+'hollow'} cx=".57" cy=".86" r=".9"><stop stopColor="#98603c"/><stop offset=".6" stopColor="#4b2d1c"/><stop offset="1" stopColor="#261912"/></radialGradient>
   <linearGradient id={id+'silver'} x1="0" y1=".6" x2="1" y2=".4">
    <stop stopColor="#98998d"/><stop offset=".33" stopColor="#f4ecd7"/>
    <stop offset=".48" stopColor="#bebead"/><stop offset=".82" stopColor="#eee9db"/><stop offset="1" stopColor="#a3a69c"/>
   </linearGradient>
   <clipPath id={id+'section'}><path d="M18 588L62 582L116 585L167 576L222 580L268 568L325 571L372 565L428 578L510 574L550 585L602 579L655 604L644 668L651 719L615 791L621 848L587 880L558 941L481 958L394 952L358 965L244 957L199 964L169 943L131 949L88 913L71 843L46 817L55 762L21 692L35 635Z"/></clipPath>
  </defs>
  <g clipPath={'url(#'+id+'reveal)'}>
   <g clipPath={'url(#'+id+'section)'}>
    <rect x="0" y="560" width="670" height="420" fill={'url(#'+id+'earth)'}/>
    <path d="M0 571L669 554L655 590L542 601L487 592L389 596L309 586L223 595L191 589L74 604L16 598Z" fill="#efce99"/>
    <path d="M19 599L117 606L151 597L248 600L308 592L391 599L550 608L659 590L621 618L560 616L533 632L442 613L330 613L244 608L167 617L131 613L69 624Z" fill="#805132" opacity=".6"/>
    <path d="M2 690L96 675L148 684L219 668L343 683L440 690L540 659L609 675L660 667V745L580 716L423 725L365 713L229 721L145 701L30 727Z" fill="#d7a367" opacity=".62"/>
    <path d="M18 800L96 753L190 763L306 733L496 760L555 731L680 752V778L546 760L505 802L402 808L300 783L253 803L94 788Z" fill="#623920" opacity=".39"/>
    <path d="M59 831L144 813L174 829L275 819L430 847L539 821L618 837L536 857L239 856L144 853Z" fill="#c3905e" opacity=".64"/>
    <path d="M71 884L191 908L407 899L613 891L485 941L395 938L167 930Z" fill="#482817" opacity=".66"/>
    {Array.from({length:118},(_,i)=>{
     const s=.42+(i*11%23)/20;
     return <path key={i} d="M0 0L9 -6L24 -5L29 -1L13 4Z" transform={'translate('+(31+i*89%603)+' '+(587+(i*47+i*i)%375)+') scale('+s+') rotate('+(i*17%38-19)+')'} fill={['#efc48e','#5c3823','#cd9259','#e9ba83','#472715'][i%5]} opacity={i%3?.43:.7}/>;
    })}
    <path d="M195 882L201 793L224 733L220 666L253 630L331 622L390 647L421 677L425 723L451 771L442 865L424 909L379 928L305 924L249 936Z" fill="#3e2415" opacity={.8*jar}/>
    <path d="M204 876L223 796L230 739L240 676L271 648L334 641L377 655L404 698L409 734L437 787L424 862L412 893L366 915L287 919L230 906Z" fill={'url(#'+id+'hollow)'} opacity={jar}/>
    <g opacity={jar}>
     <path d="M203 880L285 863L396 871L453 893L386 922L244 918Z" fill="#7c4a2b"/>
     <ellipse cx="304" cy="885" rx="81" ry="11" fill="#421f10" opacity=".58"/>
     <ellipse cx="319" cy="883" rx="42" ry="6" fill="#321b11"/>
     <StoryJar x={238} y={668} width={168} height={219} manuscript={scroll}/>
    </g>
    <g opacity={silver}>
     <ellipse cx="322" cy="926" rx="103" ry="15" fill="#2a190f" opacity=".75"/>
     {[[277,903,-7,1],[365,900,10,.97],[309,919,6,.82],[369,922,-5,1.06]].map(([x,y,a,s],i)=>
      <g key={x} opacity={ramp(silver,i*.1,.7+i*.1)} transform={'translate('+x+' '+y+') rotate('+a+') scale('+s+')'}>
       <path d="M-43 -1L-25 -13L-16 -15L30 -12L38 -10L31 -3L-17 9L-39 6Z" fill={'url(#'+id+'silver)'}/>
       <path d="M-43 -1L-18 5L38 -10L36 1L31 5L3 10L-16 16L-40 10Z" fill="#62645f"/>
       <path d="M-43 -1L-18 5L-16 16L-40 10Z" fill="#464641"/>
       <path d="M-17 6L35 -9L29 -2L15 0L10 6L-15 14Z" fill="#9caaa8"/>
       <path d="M-32 -4L-20 -11L28 -9L9 -8L2 -4L-12 -5L-22 1Z" fill="#fff5de" opacity={i%2?.55:.9}/>
       <path d="M-18 5L38 -10L8 2ZM-35 -4L-29 -9L-21 -10ZM-12 9L4 4L-8 9Z" fill="#fffce8"/>
       <path d="M-17 -8L-11 -7L-13 -6L-18 -7ZM-38 3L-32 4L-34 7ZM20 -1L25 -3L21 1Z" fill="#403d34" opacity=".49"/>
      </g>)}
    </g>
   </g>
  </g>
  {depth>0&&<g opacity={ramp(depth,0,55)}>
   <path d={'M184 578H208M196 578v'+depth+'m-12 0h24'} stroke="#ffe5b0" strokeWidth="2.6" fill="none"/>
   {[1,2].map(i=><path key={i} d={'M190 '+(578+i*313/3)+'h12'} stroke="#ffe5b0" strokeWidth="2" opacity={ramp(depth,i*313/3,i*313/3+4)}/>)}
   <text x="184" y="744" fill="#fff5da" textAnchor="end" fontSize="27" stroke="#693e28" strokeWidth="4" paintOrder="stroke" opacity={ramp(depth,170,278)}>3 cubits</text>
  </g>}
 </g>;
}

function Alteration({progress}:{progress:number}){
 const clamp=(v:number)=>Math.max(0,Math.min(1,v));
 return <g opacity={progress}>
    <g transform={'translate(0 '+(-100*(1-progress))+')'}>
     <path d="M225 430L270 398L312 425L300 481L248 492L205 465Z" fill="#bc9e75" stroke="#987d59" strokeWidth="2"/>
     <path d="M270 398L281 443L248 492L300 481L312 425Z" fill="#9c805d"/>
     <path d="M180 502L230 467L283 493L305 531L251 556L188 548Z" fill="#d7bd96" stroke="#987d59" strokeWidth="2"/>
    </g>
    {[0,1,2].map(row=>[0,1,2].map(col=><path key={row+'-'+col} d={'M'+(642+col*65+(row%2)*20)+' '+(535-row*28)+'h60v25h-60Z'} fill={row%2?'#c2ab88':'#b59a74'} stroke="#8b7659" strokeWidth="1.5" opacity={clamp(progress*3-row*.6)}/>))}
   </g>;
}

function GroundLevels({progress,datum}:{progress:number;datum:boolean}){
 const rise=datum?1:progress;
 const y=618-112*rise;
 return <g>
  <path d={'M58 '+y+'Q600 '+(y-28)+' 1146 '+(y+23)+'L1100 732L984 792L866 824L642 869L387 864L184 806L82 745Z'} fill="#b17d4e" opacity=".92"/>
  <path d={'M58 '+y+'Q600 '+(y-28)+' 1146 '+(y+23)+'L1133 648Q600 590 64 624Z'} fill="#eed3a3" opacity={.9*rise}/>
  <path d="M80 700L193 714L355 695L512 719L789 701L978 724L1111 702L982 744L554 759L395 738L193 748Z" fill="#784627" opacity=".4"/>
  <path d="M176 792L379 765L657 805L933 774L841 822L432 846Z" fill="#ebc68a" opacity=".5"/>
  <path d="M64 624Q600 590 1133 648" stroke="#583823" strokeWidth="4" strokeDasharray="10 10" fill="none"/>
  <path d={'M58 '+y+'Q600 '+(y-28)+' 1146 '+(y+23)} stroke="#8d4a28" strokeWidth="5" fill="none"/>
  <g fontSize="43" stroke="#f7f5ef" strokeWidth="6" paintOrder="stroke" fill="#693e28">
   <text x="1093" y={y-7} textAnchor="end" opacity={rise}>later ground</text>
   <text x="1093" y="690" textAnchor="end">earlier surface?</text>
   {datum&&[0,1].map(i=>{
    const p=ramp(progress,i*.35,.65+i*.35);
    return <g key={i} transform={'translate('+(281+260*i)+' '+(500+114*i)+')'} opacity={ramp(p,0,.25)}>
     <path d={'M-16 0H16M0 0v'+(208*p)+'m-16 0h32'} stroke="#6b351e" strokeWidth="5" fill="none"/>
     <text x="20" y="88" opacity={ramp(p,.4,1)}>3 cubits</text>
    </g>;
   })}
  </g>
 </g>;
}
