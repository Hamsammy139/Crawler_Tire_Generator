(()=>{const base=readP(); let worst=[], n=0, flagged=0;
 const segd=(px,py,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1e-12;let t=((px-a[0])*dx+(py-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy);};
 for(const mode of ["uniform","layer"]) for(const rows of [1,2,3]) for(const cells of [6,8,12,18,24,36,60]) for(const fill of [0.3,0.5,0.7,0.85,1]) for(const tie of [false,true]) for(const bias of [0.6,1,2]){
  if(mode==="layer"&&rows<2) continue;
  const P=Object.assign({},base,{pat:"auxbowtie",perRow:mode==="layer",patInner:"auxbowtie",patOuter:"auxbowtie",rows,cells,fill,tie,rowBias:bias,radN:0,lug:"none"});
  const parts=buildParts(P); const cellsP=parts.filter(p=>p.kind==="ribbon"&&p.closed&&p.pts.length===6);
  const rHub=P.boreD/2+P.hub, rRim=P.odD/2-P.rim, span=rRim-rHub, R=k=>rHub+span*Math.pow(k/rows,P.rowBias);
  const ringR=[]; for(let k=0;k<=rows;k++) ringR.push(R(k));
  const inRing=r=>r<rHub+P.wall/2+0.05||r>rRim-P.wall/2-0.05||ringR.some(q=>Math.abs(r-q)<P.wall/2+0.05);
  n++; let cfgWorst=Infinity;
  for(let i=0;i<cellsP.length;i++){const A=cellsP[i]; const cA=A.pts.reduce((s,p)=>[s[0]+p[0]/6,s[1]+p[1]/6],[0,0]);
    for(let j=i+1;j<cellsP.length;j++){const B=cellsP[j]; const cB=B.pts.reduce((s,p)=>[s[0]+p[0]/6,s[1]+p[1]/6],[0,0]);
      if(Math.hypot(cA[0]-cB[0],cA[1]-cB[1])>30||Math.abs(Math.hypot(...cA)-Math.hypot(...cB))>0.5) continue; let pairMin=Infinity;
      for(let e=0;e<6;e++){const a=A.pts[e],b=A.pts[(e+1)%6];
        for(let s=0;s<=20;s++){const x=a[0]+(b[0]-a[0])*s/20,y=a[1]+(b[1]-a[1])*s/20; 
          let d=Infinity; for(let f=0;f<6;f++) d=Math.min(d,segd(x,y,B.pts[f],B.pts[(f+1)%6]));
          const gap=d-P.wall; if(gap<pairMin) pairMin=gap;}}
      if(pairMin>0&&pairMin<cfgWorst) cfgWorst=pairMin;}}
  if(cfgWorst<0.2){flagged++; worst.push({mode,rows,cells,fill,tie,bias,gap:+cfgWorst.toFixed(3)});}
 }
 worst.sort((a,b)=>a.gap-b.gap);
 return {configs:n,flagged,sample:worst.slice(0,12)};})()
