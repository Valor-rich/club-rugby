/* WCR: lossless columnar match storage, independent of rugby category. */
(function(root){
 'use strict';
 const own=(o,k)=>Object.hasOwn(o,k);
 function pack(records){
  if(!Array.isArray(records))throw Error('Expected match records');
  const keys=[...new Set(records.flatMap(Object.keys))],columns={};
  for(const key of keys){
   const present=[],values=[];
   records.forEach((r,i)=>{if(own(r,key)){present.push(i);values.push(r[key]);}});
   let dictionary, encoded=values;
   const strings=values.filter(v=>v!==null);
   if(strings.length&&strings.every(v=>typeof v==='string')){
    const unique=[...new Set(strings)],lookup=new Map(unique.map((v,i)=>[v,i]));
    const indices=values.map(v=>v===null?null:lookup.get(v));
    if(JSON.stringify(unique).length+JSON.stringify(indices).length+20<JSON.stringify(values).length){dictionary=unique;encoded=indices;}
   }
   const dense=present.length===records.length;
   const sparse={indices:present,values:encoded,...(dictionary?{dictionary}:{})};
   if(dense)columns[key]={values:encoded,...(dictionary?{dictionary}:{})};
   else columns[key]=sparse;
  }
  return {schema_version:1,format:'wcr-columnar-v1',count:records.length,columns};
 }
 function unpack(table){
  if(!table||table.schema_version!==1||table.format!=='wcr-columnar-v1'||!Number.isSafeInteger(table.count)||table.count<0||!table.columns||Array.isArray(table.columns))throw Error('Invalid WCR match database');
  const records=Array.from({length:table.count},()=>({}));
  for(const [key,col] of Object.entries(table.columns)){
   if(!col||!Array.isArray(col.values)||col.dictionary&&!Array.isArray(col.dictionary))throw Error('Invalid match column '+key);
   const ids=col.indices;
   if(ids!==undefined&&(!Array.isArray(ids)||ids.length!==col.values.length))throw Error('Invalid sparse match column '+key);
   if(ids===undefined&&col.values.length!==table.count)throw Error('Invalid dense match column '+key);
   let previous=-1;
   col.values.forEach((v,i)=>{
    const index=ids===undefined?i:ids[i];
    if(!Number.isSafeInteger(index)||index<=previous||index>=table.count)throw Error('Invalid row index '+key);
    previous=index;
    if(col.dictionary&&v!==null){
     if(!Number.isInteger(v)||v<0||v>=col.dictionary.length)throw Error('Invalid dictionary index '+key);
     v=col.dictionary[v];
    }
    Object.defineProperty(records[index],key,{value:v,enumerable:true,writable:true,configurable:true});
   });
  }
  return records;
 }
 function validate(records){
  const ids=new Set();
  for(const r of records){
   if(typeof r.match_id!=='string'||!r.match_id.trim()||ids.has(r.match_id))throw Error('Missing or duplicate match ID '+r.match_id);
   ids.add(r.match_id);
   if(!['club_collegiate','professional'].includes(r.rugby_category)||!r.home_team_id||!r.away_team_id||r.home_team_id===r.away_team_id||!/^\d{4}-\d{2}-\d{2}$/.test(r.date_utc)||!Number.isInteger(r.home_score)||r.home_score<0||!Number.isInteger(r.away_score)||r.away_score<0)throw Error('Invalid match '+r.match_id);
  }
  return records;
 }
 root.WCRMatchStore={pack,unpack,validate};
 if(typeof module!=='undefined'&&module.exports)module.exports=root.WCRMatchStore;
})(typeof window==='undefined'?globalThis:window);
