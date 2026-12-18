(()=>{
 const base=readP(); const pats=["grid","spokes","gyroid","squares","circles","oval","honeycomb","triangles","auxetic","auxbowtie","auxchevron","chainmail","herringbone","herringsym","lamella","sbend","chevron","halfarc","funnel","tendril","solid"];
 const agg={}; let nconf=0, errs=[];
 const tot={negVol:0,open:0,degen:0,nonfin:0,badWind:0,outR:0,overH:0,splitIntr:0,loose:0};
 const worstBy={};
 const run=(key,P,group)=>{
   let parts; try{parts=buildParts(P);}catch(e){errs.push(key+':'+e.message);return;}
   nconf++;
   const hOf=effHeightFn(P,parts), rIn=P.boreD/2, rOut=P.odD/2, wMax=P.taper?Math.max(P.wIn,P.wOut):P.wIn;
   const A=agg[group]||(agg[group]={cfg:0,miterRibbons:0,minFarRatio:Infinity,minAll:Infinity,badWind:0,negVol:0,open:0,degen:0,outR:0,overH:0});
   A.cfg++;
   let gapLo=null,gapHi=null;
   if(P.split&&parts.splitAt!=null){ const rings=parts.filter(q=>q.kind==="ribbon"&&q.closed&&q.pts.length>=100).map(q=>Math.hypot(...q.pts[0]));
     const lo=Math.max(...rings.filter(x=>x<parts.splitAt)), hi=Math.min(...rings.filter(x=>x>parts.splitAt)); gapLo=lo+P.wall/2; gapHi=hi-P.wall/2; }
   for(const p of parts){ if(p.kind!=="ribbon"||p.join!=="miter") continue; A.miterRibbons++;
     const t=H.partMesh(P,parts,p,hOf);
     const v=H.vol(t); if(!(v>0)){A.negVol++;tot.negVol++;}
     const h=H.health(t); A.open+=h.open; A.degen+=h.degen; tot.open+=h.open; tot.degen+=h.degen; tot.nonfin+=h.nonfin;
     const isLug=!p.tilt&&p.pts.some(q=>Math.hypot(q[0],q[1])>rOut-0.5);
     const rMax=rOut+(isLug?maxProtrusion(P):0)+1e-6;
     for(let i=0;i<t.length;i+=3){const r=Math.hypot(t[i],t[i+1]);
       if(r<rIn-1e-6||r>rMax){A.outR++;tot.outR++;}
       if(!p.tilt&&!(P.taper)&&(P.wallGrad==null||P.wallGrad===1)){ if(Math.abs(t[i+2]-wMax/2)>hOf(r)/2+1e-6){A.overH++;tot.overH++;} }
       if(gapLo!=null&&!p.tilt&&r>gapLo+1e-6&&r<gapHi-1e-6){tot.splitIntr++;}
     }
     if(!p.tilt&&!P.taper){
       const S=H.slice(t,wMax/2); const a=H.auditRibbon(p,S,1);
       A.badWind+=a.badWind; tot.badWind+=a.badWind;
       if(a.minFarRatio<A.minFarRatio){A.minFarRatio=a.minFarRatio; worstBy[group]={key,minFar:+a.minFar.toFixed(3),n:p.pts.length,closed:p.closed};}
       A.minAll=Math.min(A.minAll,a.minAll/(Array.isArray(p.thick)?Math.min(...p.thick):p.thick));
     }
   }
   const m=measure(P,parts); if(m.loose>0&&group.startsWith("auxbowtie")) tot.loose++;
 };
 for(const mode of ["uniform","layer"]) for(const pat of pats) for(const rows of [1,2,3]) for(const cells of [8,18,36]) for(const fill of [0.5,0.85,1]) for(const tie of [false,true]) for(const wall of [0.8,1.6]){
   if(mode==="layer"&&rows<2) continue;
   const P=Object.assign({},base,{rows,cells,fill,tie,wall,radN:0,lug:"none"});
   if(mode==="uniform"){P.pat=pat;P.perRow=false;} else {P.perRow=true;P.pat=pat;P.patInner=pat;P.patOuter="solid";}
   run(`${mode}:${pat}:r${rows}c${cells}f${fill}t${tie}w${wall}`,P,pat);
 }
 // bevelled/trimmed bore+shoulder, deep hubs, split
 for(const pat of ["auxbowtie","triangles","auxetic","auxchevron","herringbone","herringsym","chevron","honeycomb"]) for(const hub of [1,2.6,6]) for(const bev of ["square","chamfer","round"]) for(const rootMode of ["deep","walldepth"])
   run(`bore:${pat}:${hub}:${bev}:${rootMode}`,Object.assign({},base,{pat,perRow:false,hub,boreBevel:bev,boreBevelR:Math.min(2,hub),shoul:"chamfer",shR:3,trim:true,rootMode,radN:0,lug:"none"}),pat+"(bore/trim)");
 for(const pat of ["auxbowtie","triangles","honeycomb","herringbone","herringsym","chevron","auxchevron"]) for(const gap of [0.6,1.0,2.0])
   run(`split:${pat}:${gap}`,Object.assign({},base,{perRow:true,patInner:pat,patOuter:pat,pat,rows:4,split:true,splitGap:gap,radN:0,lug:"none"}),pat+"(split)");
 for(const lug of ["triangle","sawtooth","square","trapezoid"]) for(const lugN of [12,30]) for(const lugR of [1,2,3])
   run(`lug:${lug}:${lugN}:${lugR}`,Object.assign({},base,{pat:"grid",lug,lugN,lugR,radN:0}),"lug:"+lug);
 // tilt
 const tiltRes={cfg:0,negVol:0,open:0,degen:0,nonfin:0};
 for(const pat of ["auxbowtie","triangles","auxetic","auxchevron","herringbone","herringsym","honeycomb","chevron"]) for(const tilt of [-30,30]) for(const mode of ["uniform","layer"]){
   const P=Object.assign({},base,{pat,perRow:mode==="layer",patInner:pat,patOuter:"grid",rows:2,tiltRows:[tilt,tilt,0,0,0,0],radN:0,lug:"none"});
   const parts=buildParts(P), hOf=effHeightFn(P,parts); tiltRes.cfg++;
   for(const p of parts){ if(p.kind!=="ribbon"||p.join!=="miter") continue; const t=H.partMesh(P,parts,p,hOf);
     if(!(H.vol(t)>0)) tiltRes.negVol++; const h=H.health(t); tiltRes.open+=h.open; tiltRes.degen+=h.degen; tiltRes.nonfin+=h.nonfin; }
 }
 const out={nconf,errs:errs.slice(0,5),tot,tiltRes,groups:{}};
 for(const [g,A] of Object.entries(agg)) if(A.miterRibbons) out.groups[g]=Object.assign({},A,{minFarRatio:+A.minFarRatio.toFixed(3),minAll:+A.minAll.toFixed(3),worst:worstBy[g]});
 return out;})()
