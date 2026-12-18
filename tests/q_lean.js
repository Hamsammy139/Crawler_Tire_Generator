/* §66 visible-lean check (the §41 lesson): Row 1 tilt 30° on the default build
   (and a few other shapes). Sideways swing of mid-row strut vertices, clamped
   vs unclamped (H.partMesh noLimit). Mid-row = untilted radius in the middle
   half of row 1's span. */
(()=>{ applyConfig(Object.assign(serializeConfig(),{hubR:"2.6"})); const base=readP(); const o={};
 for(const pat of ["grid","circles","honeycomb","halfarc","triangles","auxbowtie","herringbone"]){
  const P=Object.assign({},base,{pat,radN:0,lug:"none",tiltRows:[30,0,0,0,0,0]}), parts=buildParts(P), hOf=effHeightFn(P,parts);
  const rib=parts.filter(p=>p.tilt&&p.row===0); if(!rib.length){ o[pat]="no tilted row-1 ribbons"; continue; }
  let lo=Infinity,hi=-Infinity; for(const p of rib) for(const q of p.pts){ const r=Math.hypot(q[0],q[1]); lo=Math.min(lo,r); hi=Math.max(hi,r); }
  const a=lo+(hi-lo)*0.25, b=lo+(hi-lo)*0.75; let sc=0,su=0;
  for(const p of rib){ const t0=H.partMesh(P,parts,Object.assign({},p,{tilt:0}),hOf), tc=H.partMesh(P,parts,p,hOf), tu=H.partMesh(P,parts,p,hOf,{noLimit:true});
    for(let i=0;i<t0.length;i+=3){ const r0=Math.hypot(t0[i],t0[i+1]); if(r0<a||r0>b) continue;
      sc+=Math.hypot(tc[i]-t0[i],tc[i+1]-t0[i+1]); su+=Math.hypot(tu[i]-t0[i],tu[i+1]-t0[i+1]); } }
  const lim=rib.filter(p=>p.tb&&p.tb.cut>0.05).length;
  o[pat]=`mid-row swing ${(su?sc/su*100:100).toFixed(0)}% of unclamped, ${lim}/${rib.length} ribbons limited`;
 }
 return o; })()
