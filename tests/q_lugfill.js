// §71 Fill lug shapes: geometry asserts and the internal-void check.
// usage: node tests/run.js insert-designer.html tests/q_lugfill.js
// For every config, fill on vs fill off:
//  - finite vertices, loose = 0, straddle = 0
//  - the outermost vertex radius doesn't grow (fill never reaches past the outline)
//  - every lugFill ribbon is a closed shell with every vertex at exactly +-hOf(r)/2
//  - each LUGS fill polygon is convex
//  - no enclosed void in lug 0 at five Z heights: the export mesh is sliced, filled by
//    nonzero winding on a 0.02 mm grid, and the empty pixels are flood-filled from the
//    window's border. Anything left unreached is a void inside the lug.
(()=>{
  const base=readP(), fails=[], stats={configs:0,voidChecked:0,maxVoidOff:0,fillParts:0,maxMs:0};
  const fail=(k,m)=>{ if(fails.length<60) fails.push(k+": "+m); };
  // convexity of every fill polygon
  for(const [name,L] of Object.entries(LUGS)) for(const R of [1,3,8]){
    const p=L.pts(R), n=p.length; let pos=0,neg=0;
    for(let i=0;i<n;i++){ const a=p[i],b=p[(i+1)%n],c=p[(i+2)%n];
      const cr=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]); if(cr>1e-9) pos++; else if(cr<-1e-9) neg++; }
    if(pos&&neg) fail(`convex:${name}:${R}`,`${pos} left / ${neg} right turns`);
  }
  const maxR=pos=>{ let m=0; for(let i=0;i<pos.length;i+=3){ const r=Math.hypot(pos[i],pos[i+1]); if(r>m) m=r; } return m; };
  // enclosed empty area (mm²) inside lug 0's window at height z
  const voidArea=(P,pos,z)=>{
    const L=LUGS[P.lug], poly=L.pts(P.lugR); let xmax=0; for(const q of poly) xmax=Math.max(xmax,q[0]);
    const x0=P.odD/2-0.4-1, x1=P.odD/2-0.4+xmax+1.5, y0=-P.lugR*1.3-1.5, y1=-y0, G=0.02;
    const tri=[];
    for(let i=0;i<pos.length;i+=9){
      const xs=[pos[i],pos[i+3],pos[i+6]], ys=[pos[i+1],pos[i+4],pos[i+7]], zs=[pos[i+2],pos[i+5],pos[i+8]];
      if(Math.max(...xs)<x0-1||Math.min(...xs)>x1+1||Math.max(...ys)<y0-1||Math.min(...ys)>y1+1) continue;
      if(Math.max(...zs)<z||Math.min(...zs)>z) continue;
      for(let k=0;k<9;k++) tri.push(pos[i+k]);
    }
    const S=H.slice(tri,z), W=Math.ceil((x1-x0)/G), Hh=Math.ceil((y1-y0)/G), g=new Uint8Array(W*Hh);
    for(let j=0;j<Hh;j++){
      const y=y0+(j+0.5)*G, cr=[];
      for(const [ax,ay,bx,by] of S){
        if(ay<=y&&by>y) cr.push([ax+(bx-ax)*(y-ay)/(by-ay),1]);
        else if(by<=y&&ay>y) cr.push([ax+(bx-ax)*(y-ay)/(by-ay),-1]);
      }
      cr.sort((a,b)=>b[0]-a[0]); let w=0, c=0;
      for(let i=W-1;i>=0;i--){ const x=x0+(i+0.5)*G; while(c<cr.length&&cr[c][0]>x){ w+=cr[c][1]; c++; } if(w!==0) g[j*W+i]=1; }
    }
    const seen=new Uint8Array(W*Hh), st=[];
    const push=k=>{ if(!g[k]&&!seen[k]){ seen[k]=1; st.push(k); } };
    for(let i=0;i<W;i++){ push(i); push((Hh-1)*W+i); }
    for(let j=0;j<Hh;j++){ push(j*W); push(j*W+W-1); }
    while(st.length){ const k=st.pop(), i=k%W, j=(k/W)|0;
      if(i>0) push(k-1); if(i<W-1) push(k+1); if(j>0) push(k-W); if(j<Hh-1) push(k+W); }
    let v=0; for(let k=0;k<W*Hh;k++) if(!g[k]&&!seen[k]) v++;
    return v*G*G;
  };
  const confs=[];
  for(const lug of Object.keys(LUGS)) for(const lugR of [1,3,8]) for(const lugN of [3,18,48])
    for(const trim of [true,false]) for(const shoul of ["square","ogee"])
      confs.push({k:`${lug}:R${lugR}:N${lugN}:${trim?"trim":"notrim"}:${shoul}`,c:{lug,lugR,lugN,trim,shoul},vc:lugN===18});
  for(const lug of Object.keys(LUGS)) for(const lugR of [3,8]){
    confs.push({k:`${lug}:R${lugR}:grad40`,c:{lug,lugR,lugN:18,wallGrad:0.4,trim:true,shoul:"ogee"},vc:true});
    confs.push({k:`${lug}:R${lugR}:wall1.2`,c:{lug,lugR,lugN:18,wall:1.2},vc:true});
  }
  confs.push({k:"split",c:{lug:"triangle",lugR:3,lugN:24,perRow:true,rows:2,split:true,patInner:"circles",patOuter:"grid"},vc:false});
  confs.push({k:"split+outer",c:{lug:"square",lugR:3,lugN:24,perRow:true,rows:2,split:true,patInner:"circles",patOuter:"grid",outerDW:6},vc:false});
  confs.push({k:"axial",c:{lug:"halfcircle",lugR:3,lugN:24,axialFill:true,fillZones:2},vc:false});
  confs.push({k:"taper",c:{lug:"trapezoid",lugR:3,lugN:24,taper:true,wOut:28},vc:false});
  for(const {k,c,vc} of confs){
    const P0=Object.assign({},base,c,{lugFill:false}), P1=Object.assign({},base,c,{lugFill:true});
    const t0=performance.now(), r1=meshAndMeasure(P1), ms=performance.now()-t0, r0=meshAndMeasure(P0);
    stats.configs++; stats.maxMs=Math.max(stats.maxMs,ms);
    const pos=r1.pos;
    for(let i=0;i<pos.length;i++) if(!isFinite(pos[i])){ fail(k,"non-finite vertex"); break; }
    if(r1.m.loose>r0.m.loose||(!P1.split&&r1.m.loose)) fail(k,`loose ${r1.m.loose} (fill off ${r0.m.loose})`);
    if(r1.parts.straddle) fail(k,`straddle ${r1.parts.straddle}`);
    const m0=maxR(r0.pos), m1=maxR(pos);
    if(m1>m0+1e-5) fail(k,`max radius grew ${m0.toFixed(4)} -> ${m1.toFixed(4)}`);
    if(!(r1.pos.length>r0.pos.length)) fail(k,"no fill emitted");
    if(r1.m.volSolid!=null&&!(r1.m.volSolid>(r0.m.volSolid||0))) fail(k,"volSolid didn't grow");
    // per-part: closed shell, height = hOf(r)
    if(!(P1.axialFill&&P1.fillZones>=2)&&!r1.dOut){
      const parts=r1.parts, hOf=effHeightFn(P1,parts), wMax=P1.taper?Math.max(P1.wIn,P1.wOut):P1.wIn, flat=!!(P1.taper&&P1.taperStyle==="flat");
      let n=0;
      for(const p of parts) if(p.lugFill){
        n++; const t=H.partMesh(P1,parts,p,hOf), h=H.health(t);
        if(h.open||h.nonfin||h.degen) { fail(k,`fill part health ${JSON.stringify(h)}`); break; }
        if(!(H.vol(t)>0)) { fail(k,"fill part inside-out"); break; }
        let bad=0;
        for(let i=0;i<t.length;i+=3){ const r=Math.hypot(t[i],t[i+1]), hh=hOf(r), z=t[i+2];
          const lo=flat?0:wMax/2-hh/2, hi=flat?hh:wMax/2+hh/2;
          if(z<lo-1e-6||z>hi+1e-6||(Math.abs(z-lo)>1e-6&&Math.abs(z-hi)>1e-6)) bad++; }
        if(bad){ fail(k,`${bad} fill vertices off hOf`); break; }
      }
      stats.fillParts+=n;
    }
    if(vc){
      stats.voidChecked++;
      const L=LUGS[P1.lug]; let xmax=0; for(const q of L.pts(P1.lugR)) xmax=Math.max(xmax,q[0]);
      const parts=r1.parts, hOf=effHeightFn(P1,parts), wMax=P1.wIn;
      const hl=hOf(P1.odD/2-0.4+xmax*0.4);
      for(const f of [-0.9,-0.5,0,0.5,0.9]){
        const z=wMax/2+f*hl/2;
        const v1=voidArea(P1,pos,z); if(v1>0) fail(k,`void ${v1.toFixed(4)} mm² at z=${z.toFixed(2)}`);
        if(f===0){ const v0=voidArea(P0,r0.pos,z); stats.maxVoidOff=Math.max(stats.maxVoidOff,v0); if(c.lugR===3&&!(v0>0.5)) fail(k,`control: fill-off void only ${v0.toFixed(3)}`); }
      }
    }
  }
  return {fails,stats};
})()
