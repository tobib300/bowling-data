const test=require('node:test'),assert=require('node:assert');const m=require('../scripts/sitemap-match.js');
const storm=['https://www.stormbowling.com/storm-iq-focus-bowling-ball','https://www.stormbowling.com/roto-grip-hustle-bowling-ball','https://www.stormbowling.com/roto-grip-hustle-vp-bowling-ball'];
test('!Q wird als IQ gelesen',()=>assert.match(m.pick(storm,'Storm','!Q Focus'),/storm-iq-focus/));
test('Farbvariante fällt auf das Grundmodell zurück, nur bei genauem Seitennamen',()=>{
  const g=m.pickGrund(storm,'Roto Grip','Hustle (SNY) Salmon/Navy/Yellow');assert.equal(g.basis,'hustle');assert.match(g.url,/roto-grip-hustle-bowling-ball$/);
  assert.equal(m.pickGrund(['https://x.com/products/hustle-vp-bowling-ball'],'Roto Grip','Hustle (SNY) Salmon'),null)});
test('Urethan/Plastik-Varianten fallen nie auf das Grundmodell zurück',()=>assert.deepEqual(m.grundKandidaten('Black Widow Purple Pearl Urethane 78D'),[]));
test('Namensteile werden nie abgeschnitten (andere Bälle)',()=>{
  assert.deepEqual(m.grundKandidaten('The One Overload'),[]);assert.deepEqual(m.grundKandidaten('Black Widow Toxin Pearl Red/Black'),[]);
  assert.deepEqual(m.grundKandidaten('Ion Max Pink/White/Blue'),['ion-max'])});
