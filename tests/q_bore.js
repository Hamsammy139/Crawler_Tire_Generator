(()=>{const base=readP(); const o={}; const isNew=typeof sweepMiter!=="undefined";
 for(const pat of ["triangles","auxetic","auxchevron","auxbowtie","honeycomb","herringbone","herringsym","chevron"]){ let wIn=Infinity,wOut=-Infinity;
  if(pat==="herringsym"&&!isNew){continue;}
  for(const hub of [0,0.3,1]) for(const rim of [0,0.4,1.2]) for(const rows of [1,2]) for(const cells of [8,18,36]) for(const wall of [0.8,1.6]) for(const mode of ["uniform","layer"]){
   if(mode==="layer"&&rows<2) continue;
   const P=Object.assign({},base,{pat,perRow:mode==="layer",patInner:pat,patOuter:"grid",hub,rim,rows,cells,wall,radN:0,lug:"none",boreBevel:"square",shoul:"square",trim:false});
   let parts; try{parts=buildParts(P);}catch(e){continue;} const hOf=effHeightFn(P,parts);
   for(const p of parts){ if(p.kind!=="ribbon") continue; const t=H.partMesh(P,parts,p,hOf);
     for(let i=0;i<t.length;i+=3){const r=Math.hypot(t[i],t[i+1]); wIn=Math.min(wIn,r-P.boreD/2); wOut=Math.max(wOut,r-P.odD/2);}}}
  o[pat]=`deepest into bore ${(-wIn).toFixed(3)} mm, furthest past OD ${wOut.toFixed(3)} mm`;}
 return o;})()
