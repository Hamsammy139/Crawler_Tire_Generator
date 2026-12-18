(()=>{const base=readP(); const pats=["honeycomb","herringsym","herringbone","auxbowtie","triangles"]; const o={};
 const isNew=typeof sweepMiter!=="undefined";
 for(const pat of pats){ let worstIn=Infinity, worstOut=-Infinity, keyIn="", keyOut="";
  for(const mode of ["uniform","layer"]) for(const rows of [1,2,3]) for(const cells of [8,18,36]) for(const fill of [0.5,0.85,1]) for(const wall of [0.8,1.6]){
   if(mode==="layer"&&rows<2) continue; if(pat==="herringsym"&&!isNew) continue;
   const P=Object.assign({},base,{rows,cells,fill,tie:false,wall,radN:0,lug:"none",pat,perRow:mode==="layer",patInner:pat,patOuter:"solid"});
   const {pos}=buildMesh(P); const rIn=P.boreD/2, rOut=P.odD/2;
   for(let i=0;i<pos.length;i+=3){const r=Math.hypot(pos[i],pos[i+1]); if(r-rIn<worstIn){worstIn=r-rIn;keyIn=`${mode} r${rows} c${cells} f${fill} w${wall}`;} if(r-rOut>worstOut){worstOut=r-rOut;keyOut=`${mode} r${rows} c${cells} f${fill} w${wall}`;}}
  }
  o[pat]={minMarginFromBore:+worstIn.toFixed(4),keyIn,maxPastOD:+worstOut.toFixed(4),keyOut};}
 for(const lug of ["triangle","sawtooth","square","trapezoid"]){ let worst=-Infinity;
  for(const lugN of [12,30]) for(const lugR of [1,2,3]){const P=Object.assign({},base,{pat:"grid",lug,lugN,lugR,radN:0}); const {pos}=buildMesh(P);
   const lim=P.odD/2+maxProtrusion(P); for(let i=0;i<pos.length;i+=3) worst=Math.max(worst,Math.hypot(pos[i],pos[i+1])-lim);}
  o["lug:"+lug]={maxPastProtrusionEstimate:+worst.toFixed(4)};}
 return o;})()
