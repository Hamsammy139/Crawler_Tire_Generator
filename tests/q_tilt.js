/* §66 tilt clamp checks: every shape, uniform and layered, tilt 0/15/30/45 on
   every row (alternating sign), Split off/on. Per tilted ribbon:
   - vertices past the bore or OD, and (Split) vertices inside the gap;
   - height: vertices above/below the trim envelope at their FINAL radius
     (beyond TILT_Z_TOL), plus the worst overshoot;
   - watertight, finite, positive volume (H.health / H.vol).
   tilt 0 rows give the untilted reference for the same configs. */
(()=>{
 applyConfig(Object.assign(serializeConfig(),{hubR:"2.6"}));
 const base=readP();
 const pats=["grid","spokes","gyroid","squares","circles","oval","honeycomb","triangles","auxetic","auxbowtie","auxchevron","chainmail","herringbone","herringsym","lamella","sbend","chevron","halfarc","funnel","tendril","solid"];
 const res={}, tolZ=(typeof TILT_Z_TOL!=="undefined")?TILT_Z_TOL:0;
 for(const tilt of [0,15,30,45]){
  const A={configs:0,ribbons:0,pastBore:0,pastOD:0,inGap:0,overZ:0,worstZ:0,open:0,degen:0,nonfin:0,negVol:0,limitedConfigs:0};
  for(const pat of pats) for(const mode of ["uniform","layer"]) for(const split of [false,true]){
   if(split&&mode!=="layer") continue;
   const P=Object.assign({},base,{pat,rows:4,perRow:mode==="layer",patInner:pat,patOuter:mode==="layer"?"grid":base.patOuter,
     split,splitGap:0.6,radN:0,lug:"none",tiltRows:[tilt,-tilt,tilt,-tilt,tilt,-tilt]});
   let parts; try{ parts=buildParts(P); }catch(e){ A.err=(A.err||0)+1; continue; }
   A.configs++;
   const hOf=effHeightFn(P,parts), rIn=P.boreD/2, rOut=P.odD/2, wMax=P.wIn, flat=false;
   let gLo=null,gHi=null;
   if(parts.splitR!=null){ const hg=parts.splitR-parts.bIn-P.wall/2; gLo=parts.splitR-hg; gHi=parts.splitR+hg; }
   let lim=false;
   for(const p of parts){
     if(p.kind!=="ribbon") continue;
     const t=H.partMesh(P,parts,p,hOf);
     if(p.tb&&p.tb.cut>0.05) lim=true;
     if(gLo!=null) for(let i=0;i<t.length;i+=3){ const r=Math.hypot(t[i],t[i+1]); if(r>gLo+1e-6&&r<gHi-1e-6) A.inGap++; }
     if(!p.tilt) continue;
     A.ribbons++;
     for(let i=0;i<t.length;i+=3){
       const r=Math.hypot(t[i],t[i+1]), z=t[i+2];
       if(r<rIn-1e-6) A.pastBore++; if(r>rOut+1e-6) A.pastOD++;
       const h=hOf(r), over=Math.max(z-(wMax/2+h/2),(wMax/2-h/2)-z);
       if(over>tolZ+1e-6) A.overZ++; if(over>A.worstZ) A.worstZ=over;
     }
     const hl=H.health(t); A.open+=hl.open; A.degen+=hl.degen; A.nonfin+=hl.nonfin; if(!(H.vol(t)>0)) A.negVol++;
   }
   if(lim) A.limitedConfigs++;
  }
  A.worstZ=+A.worstZ.toFixed(4);
  res["tilt "+tilt]=A;
 }
 return res;})()
