window.__thinLen=function(parts,thr){
  let tot=0,bad=0,minW=9,twistSegs=0;
  for(const pt of parts){ if(pt.kind!=="ribbon")continue;
    const pts=pt.pts,n=pts.length,closed=pt.closed; if(n<2)continue;
    const th=i=>Array.isArray(pt.thick)?pt.thick[i]:pt.thick;
    if(Math.min(...pts.map((_,i)=>th(i)))>3) continue; // skip wide sealed bands
    const nx=[],ny=[];
    for(let i=0;i<n;i++){let ax,ay;
      if(closed){const p=pts[(i-1+n)%n],q=pts[(i+1)%n];ax=q[0]-p[0];ay=q[1]-p[1];}
      else if(i===0){ax=pts[1][0]-pts[0][0];ay=pts[1][1]-pts[0][1];}
      else if(i===n-1){ax=pts[n-1][0]-pts[n-2][0];ay=pts[n-1][1]-pts[n-2][1];}
      else{ax=pts[i+1][0]-pts[i-1][0];ay=pts[i+1][1]-pts[i-1][1];}
      const L=Math.hypot(ax,ay)||1;nx[i]=-ay/L;ny[i]=ax/L;}
    const m=closed?n:n-1;
    for(let i=0;i<m;i++){const j=(i+1)%n;const dx=pts[j][0]-pts[i][0],dy=pts[j][1]-pts[i][1],L=Math.hypot(dx,dy);if(L<1e-9)continue;
      const sx=-dy/L,sy=dx/L; const wi=th(i)*(nx[i]*sx+ny[i]*sy), wj=th(j)*(nx[j]*sx+ny[j]*sy);
      tot+=L; minW=Math.min(minW,wi,wj); if(wi<=0||wj<=0)twistSegs++;
      // length where linear w(s) < thr
      const lo=Math.min(wi,wj),hi=Math.max(wi,wj);
      if(hi<thr) bad+=L; else if(lo<thr) bad+=L*(thr-lo)/(hi-lo);
    }}
  return {tot:+tot.toFixed(0),bad:+bad.toFixed(1),pct:+(100*bad/tot).toFixed(1),minW:+minW.toFixed(2),twistSegs};
};
