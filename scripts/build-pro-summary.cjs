// Generate lightweight professional directory, competition coverage and rankings from the canonical archives.
const fs=require('node:fs');require('../assets/pro-data.js');
const p=globalThis.WCRPro,read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const files=['data/pro.json','data/pro-history.json','data/pro-history-france.json','data/pro-history-mlr.json'];
let data=p.unpackArchive(read(files[0]));for(const f of files.slice(1))data=p.mergeArchive(data,read(f));
data=p.applyCompetitionMetadata(p.applyMetadata(data,fs.readFileSync('pro_teams_meta.csv','utf8')),fs.readFileSync('pro_competitions_meta.csv','utf8'));
const summary=p.summarize(p.validate(p.calculate(data)));
fs.writeFileSync('data/pro-summary.json',JSON.stringify(summary)+'\n');
console.log('Professional summary: '+summary.match_count+' matches, '+summary.teams.length+' teams');
