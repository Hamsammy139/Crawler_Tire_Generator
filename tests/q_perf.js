(()=>{const base=readP(); const o=[];
 for(const [pat,cells,rows] of [["auxchevron",60,6],["auxbowtie",60,6],["honeycomb",60,6],["herringbone",60,6],["herringsym",60,6],["triangles",60,6]]){
  const P=Object.assign({},base,{pat,cells,rows,odD:220,wIn:60,wOut:60,boreD:120,tie:true,radN:0,lug:"sawtooth",lugN:48});
  try{ let t0=performance.now(), m; for(let i=0;i<3;i++) m=buildMesh(P); const dt=(performance.now()-t0)/3;
   o.push(`${pat}: ${m.pos.length/9} tris, ${dt.toFixed(0)} ms`);}catch(e){o.push(pat+': '+e.message);} }
 return o.join('\n');})()
