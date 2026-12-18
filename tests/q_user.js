(()=>{const base=readP(); const o=[];
 for(const fill of [0.5,0.85,1]) for(const cells of [8,18,36]){
  const P=Object.assign({},base,{odD:111,wIn:40,wOut:40,boreD:55.5,hub:4,rows:2,cells,fill,wall:0.8,perRow:true,patInner:"auxbowtie",patOuter:"solid",pat:"auxbowtie",tie:false,radN:0,shoul:"square",boreBevel:"square",trim:false,lug:"none"});
  const parts=buildParts(P); const m=measure(P,parts);
  const a=H.auditBuild(P,{volCheck:true,only:p=>p.join==="miter"});
  o.push(`fill ${fill} cells ${cells}: loose ${m.loose} | miterRibbons ${a.miter} negVol ${a.negVol} open ${a.open} degen ${a.degen} badWind ${a.badWind} minFarRatio ${a.minFarRatio.toFixed(3)} vol/(L*w*H) ${a.volRatioMin.toFixed(3)}-${a.volRatioMax.toFixed(3)}`);}
 return o.join('\n');})()
