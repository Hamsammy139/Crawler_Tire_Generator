(()=>{const base=readP(); const o={};
 for(const pat of ["auxbowtie","triangles","honeycomb","herringbone","herringsym","chevron","auxchevron","grid","halfarc"]) for(const gap of [0.6,1.0,2.0]){
  const P=Object.assign({},base,{perRow:true,patInner:pat,patOuter:pat,pat,rows:4,split:true,splitGap:gap,radN:0,lug:"none"});
  let parts; try{parts=buildParts(P);}catch(e){continue;} if(parts.splitAt==null) continue;
  const hOf=effHeightFn(P,parts);
  const rings=parts.filter(q=>q.kind==="ribbon"&&q.closed&&q.pts.length>=100).map(q=>Math.hypot(...q.pts[0]));
  const lo=Math.max(...rings.filter(x=>x<parts.splitAt))+P.wall/2, hi=Math.min(...rings.filter(x=>x>parts.splitAt))-P.wall/2;
  let n=0, worst=0;
  for(const p of parts){ if(p.kind!=="ribbon") continue; const t=H.partMesh(P,parts,p,hOf);
    for(let i=0;i<t.length;i+=3){const r=Math.hypot(t[i],t[i+1]); if(r>lo+1e-6&&r<hi-1e-6){n++; worst=Math.max(worst,Math.min(r-lo,hi-r));}}}
  o[pat+"@"+gap]=`gap ${(hi-lo).toFixed(2)}mm: ${n} verts inside, deepest ${worst.toFixed(3)}`;}
 return o;})()
