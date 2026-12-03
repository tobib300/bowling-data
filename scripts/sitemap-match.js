// Findet in einer Liste von Sitemap-Adressen die Produktseite eines Balls (reine Funktion, ohne Netz).
const alias=n=>String(n).replace(/(^|\s)!q\b/i,'$1IQ'); // USBC schreibt Storm IQ als "!Q"
const slug=s=>alias(s).toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const MERCH=new Set(['bag','bags','tote','polish','jersey','shirt','apparel','towel','glove','gloves','hat','cleaner','sticker','video','videos','blog','read','tape','insert','inserts','headwear']);
const istMerch=(path,s)=>path.replace(s,' ').split(/[^a-z0-9]+/).some(t=>MERCH.has(t));
const GENERIC=/-(hybrid|pearl|solid|urethane|overseas|clear|black|navy|ruby|teal|purple|red|blue|green|gold)$/;
function kandidaten(name){
  const a=slug(name),b=slug(name.replace(/\([^)]*\)/g,' ').replace(/\b\d+\s*lbs?\.?/gi,' '));
  let c=b;while(GENERIC.test(c)&&c.split('-').length>2)c=c.replace(GENERIC,'');
  return [...new Set([a,b,c])].filter(s=>s.length>=3)}
// Farbvarianten ohne eigene Herstellerseite: Grundmodell suchen (nur Seiten, deren Name genau passt)
const FARBE=new Set(['red','blue','green','black','navy','ruby','teal','purple','gold','salmon','yellow','magenta','copper','scarlet','orange','pink','silver','white','gray','grey','dark','out','label','clear','hybrid','pearl','solid','urethane','overseas','all','colors','under','lbs','lb','78d','72d']);
function grundKandidaten(name){
  if(/urethane|polyester|plastic|spare|\b\d{2}d\b/i.test(name))return []; // andere Hülle = anderer Ball, kein Rückgriff auf das Grundmodell
  const t=slug(name.replace(/\([^)]*\)/g,' ').replace(/\b\d+\s*lbs?\.?/gi,' ')).split('-').filter(Boolean),out=[];
  let c=t.slice();while(c.length>1&&FARBE.has(c[c.length-1]))c.pop();
  if(c.length&&c.length<t.length)out.push(c.join('-'));
  // nur Farb-/Hüllenendungen entfernen, nie Namensteile ("Black Widow Toxin" ist nicht "Black Widow", "The One Overload" nicht "The One")
  const voll=kandidaten(name);return out.filter(x=>x.length>=3&&!voll.includes(x))}
function pickGrund(locs,brand,name){
  const bs=slug(brand);
  for(const s of grundKandidaten(name)){
    const hit=locs.map(u=>{try{const p=new URL(u).pathname.replace(/\.html?$/,'').split('/').filter(Boolean);return{u,seg:p[p.length-1]||'',path:p.join('/')}}catch{return null}}).filter(Boolean)
      .filter(x=>(x.seg===s||x.seg===s+'-bowling-ball'||x.seg===bs+'-'+s||x.seg===bs+'-'+s+'-bowling-ball')&&!istMerch(x.path,s)&&!/archive|retired/.test(x.path));
    if(hit.length){hit.sort((x,y)=>x.seg.length-y.seg.length);return{url:hit[0].u,basis:s}}}
  return null}
function pick(locs,brand,name){
  const bs=slug(brand);
  for(const s of kandidaten(name)){
    const hit=locs.map(u=>{try{const p=new URL(u).pathname.replace(/\.html?$/,'').split('/').filter(Boolean);return{u,seg:p[p.length-1]||'',path:p.join('/')}}catch{return null}}).filter(Boolean)
      .filter(x=>('-'+x.seg+'-').includes('-'+s+'-')&&!istMerch(x.path,s)&&!/archive|retired/.test(x.path));
    const score=x=>(x.path.includes(bs)?2:0)+(/bowling-ball$/.test(x.seg)||x.seg===s?2:0);
    if(hit.length){hit.sort((x,y)=>(score(y)-score(x))||(x.seg.length-y.seg.length));return hit[0].u}}
  return null}
module.exports={pick,pickGrund,kandidaten,grundKandidaten,slug};
