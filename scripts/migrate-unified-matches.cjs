/* One-time, non-destructive migration. Run at repository root with Node 22.
 * --write creates candidate unified data, never deletes legacy input.
 * Existing source dates, raw CSV values, metadata overlays and audit conflicts survive.
 */
const fs=require('node:fs');
const assert=require('node:assert/strict');
const store=require('../assets/match-store.js');
require('../assets/pro-data.js');
const pro=globalThis.WCRPro;
const files=['data/pro.json','data/pro-history.json','data/pro-history-france.json','data/pro-history-mlr.json'];
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
function csv(text){
 let rows=[],row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++;}else if(c==='"')quoted=false;else cell+=c;}
  else if(c==='"'&&cell==='')quoted=true;
  else if(c===','){row.push(cell);cell='';}
  else if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell='';}
  else cell+=c;
 }
 assert(!quoted,'Unclosed CSV field');
 if(row.length||cell){row.push(cell);rows.push(row);}
 const header=rows.shift().map(k=>k.replace(/^\uFEFF/,''));
 assert.equal(new Set(header).size,header.length,'Duplicate CSV headers');
 return rows.filter(r=>r.some(Boolean)).map(r=>{assert.equal(r.length,header.length,'CSV row width');return Object.fromEntries(header.map((k,i)=>[k,r[i]]));});
}
function build(){
 const published=read('data/matches.json'),source=csv(fs.readFileSync('matches.csv','utf8'));
 const byId=new Map(published.map(r=>[r.match_id,r]));
 assert.equal(byId.size,published.length);assert.equal(source.length,published.length);
 const club=source.map(raw=>{
  const r=byId.get(raw.match_id);assert(r,'Missing published match '+raw.match_id);
  const differences=Object.fromEntries(Object.keys(raw).filter(k=>String(r[k])!==raw[k]).map(k=>[k,raw[k]]));
  return {...r,rugby_category:'club_collegiate',...(Object.keys(differences).length?{source_values:differences}:{})};
 });
 const archives=files.map(read);
 let merged=pro.unpackArchive(archives[0]);for(const a of archives.slice(1))merged=pro.mergeArchive(merged,a);
 const professional=merged.matches.map(r=>({...r,rugby_category:'professional'}));
 const matches=store.validate([...club,...professional]);
 const packed=store.pack(matches),decoded=store.validate(store.unpack(packed));
 assert.deepEqual(decoded,matches,'Lossless match round trip');
 const restore=r=>Object.fromEntries(Object.keys(source[0]).map(k=>[k,r.source_values?.[k]??String(r[k])]));
 assert.deepEqual(decoded.slice(0,club.length).map(restore),source,'Restore original CSV values and order');
 const strip=({rugby_category,source_values,...r})=>r;
 assert.deepEqual(decoded.slice(club.length).map(strip),merged.matches,'Restore all professional match fields');
 assert.deepEqual(decoded.slice(0,club.length).map(strip),club.map(strip),'Restore published club matches');
 // Archive-only metadata is not match duplication. Preserve every source metadata overlay.
 const catalog={schema_version:1,competitions:merged.competitions,teams:merged.teams,archive_metadata:archives.map((a,i)=>{
  const {match_table,matches,...metadata}=a;return {source_file:files[i],...metadata};
 })};
 const report={matches:matches.length,club_collegiate:club.length,professional:professional.length,attendance:matches.filter(r=>r.attendance!=null).length,bytes:Buffer.byteLength(JSON.stringify(packed))};
 return {packed,catalog,report};
}
if(require.main===module){
 const {packed,catalog,report}=build();
 if(process.argv.includes('--write')){
  fs.writeFileSync('data/unified-matches.json',JSON.stringify(packed)+'\n');
  fs.writeFileSync('data/unified-competition-catalog.json',JSON.stringify(catalog)+'\n');
 }
 console.log(JSON.stringify(report,null,2));
}
module.exports={csv,build};
