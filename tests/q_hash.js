(()=>{
 const base=readP();
 const hash=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let h=2166136261>>>0;for(let i=0;i<u.length;i++){h^=u[i];h=Math.imul(h,16777619)>>>0;}return h.toString(16)+":"+a.length;};
 const pats=["grid","spokes","gyroid","squares","circles","oval","honeycomb","triangles","auxetic","auxbowtie","auxchevron","chainmail","herringbone","lamella","sbend","chevron","halfarc","funnel","tendril","solid"];
 const C={};
 const add=(key,over)=>{const P=Object.assign({},base,over); let r;
   try{const {pos,parts}=buildMesh(P); r={h:hash(pos),j:parts.some(p=>p.join==="miter"),bow:(P.perRow&&P.rows>1?[P.patInner,P.patOuter]:[P.pat]).includes("auxbowtie")};}
   catch(e){r={err:String(e).slice(0,120)};}
   C[key]=r;};
 BUILD_PRESETS.forEach((b,i)=>add("preset:"+b.name,b.set));
 for(const pat of pats) for(const rows of [1,2,4]) for(const sq of [true,false]) for(const tilt of [0,20]) for(const cells of [8,18]) for(const tie of [true,false])
   add(`main:${pat}:r${rows}:${sq?"sq":"ch"}:t${tilt}:c${cells}:tie${tie}`,{pat,perRow:false,rows,cells,tie,lug:"none",radN:0,
     boreBevel:sq?"square":"chamfer",boreBevelR:2,shoul:sq?"square":"chamfer",shR:3,trim:!sq,tiltRows:[tilt,-tilt,tilt,-tilt,tilt,-tilt]});
 for(const pi of pats) for(const po of ["grid","solid","halfarc",pi]) for(const rows of [2,3])
   add(`layer:${pi}/${po}:r${rows}`,{perRow:true,patInner:pi,patOuter:po,pat:pi,rows,lug:"none",radN:0});
 for(const pi of ["auxbowtie","triangles","honeycomb","herringbone","chevron","grid","halfarc"]) for(const gap of [0.6,1.0])
   add(`split:${pi}:g${gap}`,{perRow:true,patInner:pi,patOuter:"grid",pat:pi,rows:4,split:true,splitGap:gap,lug:"none",radN:0});
 for(const lug of ["halfcircle","triangle","sawtooth","square","trapezoid","stud"]) for(const lugN of [12,30])
   add(`lug:${lug}:${lugN}`,{pat:"grid",lug,lugN,radN:0});
 for(const radSpan of ["pattern","full"]) for(const radN of [6,18]) add(`rad:${radSpan}:${radN}`,{pat:"grid",radN,radSpan,lug:"none"});
 add("radgrad:auxbowtie",{perRow:true,rows:3,patInner:"auxbowtie",patOuter:"triangles",radGrad:true,lug:"none",radN:0});
 add("axial:triangles",{pat:"triangles",axialFill:true,fillZones:3,lug:"none",radN:0});
 add("taperflat:honeycomb",{pat:"honeycomb",taper:true,taperStyle:"flat",wOut:40,lug:"none",radN:0});
 add("wallgrad:auxchevron",{pat:"auxchevron",wallGrad:0.6,lug:"none",radN:0});
 return C;})()
