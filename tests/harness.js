window.H={};
H.partMesh=function(P,parts,p,hOf,opts){ // opts.noLimit: sweep without the §66 tilt bounds
  const wMax=P.taper?Math.max(P.wIn,P.wOut):P.wIn, out=[];
  const flat=!!(P.taper&&P.taperStyle==="flat"), topRatio=(P.wallGrad==null)?1:P.wallGrad;
  sweep(p.pts,p.thick,p.closed,hOf,wMax,out,flat,p.lugFill?1:topRatio,p.tilt,p.join,p.miterLimit,opts&&opts.noLimit?undefined:p.tb);
  return out;
};
H.vol=function(t){let v=0;for(let i=0;i<t.length;i+=9){const ax=t[i],ay=t[i+1],az=t[i+2],bx=t[i+3],by=t[i+4],bz=t[i+5],cx=t[i+6],cy=t[i+7],cz=t[i+8];
  v+=ax*(by*cz-bz*cy)-ay*(bx*cz-bz*cx)+az*(bx*cy-by*cx);}return v/6;};
H.health=function(t){ // watertight + consistently oriented + degenerate count + finiteness
  const key=(i)=>t[i].toFixed(5)+","+t[i+1].toFixed(5)+","+t[i+2].toFixed(5);
  const E=new Map(); let degen=0, nonfin=0;
  for(let i=0;i<t.length;i+=9){
    for(let k=0;k<9;k++) if(!isFinite(t[i+k])) nonfin++;
    const a=[t[i],t[i+1],t[i+2]],b=[t[i+3],t[i+4],t[i+5]],c=[t[i+6],t[i+7],t[i+8]];
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    const ar=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2; if(ar<1e-10) degen++;
    const K=[key(i),key(i+3),key(i+6)];
    for(let e=0;e<3;e++){const d=K[e]+"|"+K[(e+1)%3]; E.set(d,(E.get(d)||0)+1);}
  }
  let open=0, dup=0;
  for(const [d,c] of E){ if(c>1) dup++; const [u,v]=d.split("|"); if(!E.has(v+"|"+u)) open++; }
  return {degen,open,dup,nonfin};
};
H.slice=function(t,z){ // oriented segments, interior on the left
  const S=[];
  for(let i=0;i<t.length;i+=9){
    const P3=[[t[i],t[i+1],t[i+2]],[t[i+3],t[i+4],t[i+5]],[t[i+6],t[i+7],t[i+8]]];
    const ux=P3[1][0]-P3[0][0],uy=P3[1][1]-P3[0][1],uz=P3[1][2]-P3[0][2],vx=P3[2][0]-P3[0][0],vy=P3[2][1]-P3[0][1],vz=P3[2][2]-P3[0][2];
    const Nx=uy*vz-uz*vy, Ny=uz*vx-ux*vz;
    const pts=[];
    for(let e=0;e<3;e++){const A=P3[e],B=P3[(e+1)%3],da=A[2]-z,db=B[2]-z;
      if((da<0)!==(db<0)){const u=da/(da-db); pts.push([A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u]);}}
    if(pts.length!==2) continue;
    let [p,q]=pts; const dx=q[0]-p[0], dy=q[1]-p[1];
    if((-dy)*Nx+dx*Ny>0){const tmp=p;p=q;q=tmp;}
    S.push([p[0],p[1],q[0],q[1]]);
  }
  return S;
};
H.winding=function(S,x,y){let w=0;for(const [ax,ay,bx,by] of S){
  if(ay<=y){ if(by>y && (bx-ax)*(y-ay)-(x-ax)*(by-ay)>0) w++; }
  else { if(by<=y && (bx-ax)*(y-ay)-(x-ax)*(by-ay)<0) w--; } } return w;};
H.rayHit=function(S,x,y,dx,dy){let best=Infinity;for(const [ax,ay,bx,by] of S){
  const ex=bx-ax, ey=by-ay, den=dx*ey-dy*ex; if(Math.abs(den)<1e-14) continue;
  const tt=((ax-x)*ey-(ay-y)*ex)/den, uu=((ax-x)*dy-(ay-y)*dx)/den;
  if(tt>1e-9&&uu>=0&&uu<=1&&tt<best) best=tt;} return best;};
// audit one ribbon's slice: sample the centerline, check winding>=1 and perpendicular width
H.auditRibbon=function(p,S,farFrom){
  const pts=p.pts,n=pts.length,m=p.closed?n:n-1; let minFar=Infinity,minAll=Infinity,badWind=0,samples=0,minFarRatio=Infinity;
  const th=i=>Array.isArray(p.thick)?p.thick[i]:p.thick;
  // arc-length position of every vertex, and which vertices are "sharp" (turn > 20 deg, or an open end)
  const sharp=[]; for(let i=0;i<n;i++){ if(!p.closed&&(i===0||i===n-1)){sharp.push(true);continue;}
    const a=pts[(i-1+n)%n],b=pts[i],c=pts[(i+1)%n]; const e1=[b[0]-a[0],b[1]-a[1]],e2=[c[0]-b[0],c[1]-b[1]];
    const l1=Math.hypot(...e1),l2=Math.hypot(...e2); const cs=(l1&&l2)?(e1[0]*e2[0]+e1[1]*e2[1])/(l1*l2):1; sharp.push(cs<Math.cos(20*Math.PI/180)); }
  const sArr=[0]; for(let i=0;i<m;i++){const A=pts[i],B=pts[(i+1)%n]; sArr.push(sArr[i]+Math.hypot(B[0]-A[0],B[1]-A[1]));}
  const total=sArr[m]; const sharpS=[]; for(let i=0;i<n;i++) if(sharp[i]){sharpS.push(sArr[i]); if(p.closed&&i===0) sharpS.push(total);}
  const distSharp=s=>{let d=Infinity; for(const q of sharpS) d=Math.min(d,Math.abs(s-q), p.closed?Math.abs(total-Math.abs(s-q)):Infinity); return d;};
  for(let i=0;i<m;i++){const A=pts[i],B=pts[(i+1)%n];const dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);if(L<1e-9)continue;
    const nx=-dy/L,ny=dx/L; const K=Math.max(3,Math.ceil(L/0.25));
    for(let s=1;s<K;s++){const u=s/K,x=A[0]+dx*u,y=A[1]+dy*u; samples++;
      if(H.winding(S,x,y)<1) badWind++;
      const wl=H.rayExit(S,x,y,nx,ny), wr=H.rayExit(S,x,y,-nx,-ny), W=wl+wr;
      const wt=th(i)+(th((i+1)%n)-th(i))*u;
      minAll=Math.min(minAll,W);
      const dEnd=distSharp(sArr[i]+u*L);
      if(dEnd>=farFrom*wt){minFar=Math.min(minFar,W);minFarRatio=Math.min(minFarRatio,W/wt);}
    }}
  return {minFar,minAll,badWind,samples,minFarRatio};
};
H.auditBuild=function(P,opts){
  opts=opts||{}; const parts=buildParts(P), hOf=effHeightFn(P,parts);
  const wMax=P.taper?Math.max(P.wIn,P.wOut):P.wIn, zc=(P.taper&&P.taperStyle==="flat")?0.15:wMax/2;
  const res={ribbons:0,miter:0,negVol:0,open:0,degen:0,dup:0,nonfin:0,badWind:0,minFarRatio:Infinity,minFarRatioMiter:Infinity,worst:null,volRatioMin:Infinity,volRatioMax:0};
  for(const p of parts){ if(p.kind!=="ribbon") continue; res.ribbons++; const isM=p.join==="miter"; if(isM) res.miter++;
    if(opts.only&&!opts.only(p)) continue;
    const t=H.partMesh(P,parts,p,hOf); const v=H.vol(t); if(!(v>0)) res.negVol++;
    const h=H.health(t); res.open+=h.open; res.degen+=h.degen; res.dup+=h.dup; res.nonfin+=h.nonfin;
    if(opts.noWidth) continue;
    if(Math.max(...(Array.isArray(p.thick)?p.thick:[p.thick]))>3) continue;
    const S=H.slice(t,zc); const a=H.auditRibbon(p,S,opts.farFrom==null?1:opts.farFrom);
    res.badWind+=a.badWind;
    if(a.minFarRatio<res.minFarRatio){res.minFarRatio=a.minFarRatio;res.worst={join:p.join||null,n:p.pts.length,closed:p.closed,minFar:a.minFar,minAll:a.minAll,at:p.pts[0]};}
    if(isM) res.minFarRatioMiter=Math.min(res.minFarRatioMiter,a.minFarRatio);
    if(opts.volCheck&&!p.tilt){ // expected volume = centerline length * thick * height (untrimmed only)
      let Ltot=0; const m=p.closed?p.pts.length:p.pts.length-1; for(let i=0;i<m;i++){const A=p.pts[i],B=p.pts[(i+1)%p.pts.length];Ltot+=Math.hypot(B[0]-A[0],B[1]-A[1]);}
      const r=v/(Ltot*p.thick*wMax); res.volRatioMin=Math.min(res.volRatioMin,r); res.volRatioMax=Math.max(res.volRatioMax,r);}
  }
  return res;
};

// distance along a ray until the point leaves the union (winding drops to 0)
H.rayExit=function(S,x,y,dx,dy){const hits=[];for(const [ax,ay,bx,by] of S){
  const ex=bx-ax, ey=by-ay, den=dx*ey-dy*ex; if(Math.abs(den)<1e-14) continue;
  const tt=((ax-x)*ey-(ay-y)*ex)/den, uu=((ax-x)*dy-(ay-y)*dx)/den;
  if(tt>1e-9&&uu>=0&&uu<=1) hits.push(tt);}
  hits.sort((a,b)=>a-b);
  for(const t of hits){ if(H.winding(S,x+dx*(t+1e-4),y+dy*(t+1e-4))<1) return t; }
  return hits.length?hits[hits.length-1]:Infinity;};
