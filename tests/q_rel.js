(()=>{const base=readP(); const pats=["grid","spokes","gyroid","squares","circles","oval","honeycomb","triangles","auxetic","auxbowtie","auxchevron","chainmail","herringbone","lamella","sbend","chevron","halfarc","funnel","tendril","solid"]; const o={};
 BUILD_PRESETS.forEach(b=>{o["p:"+b.name]=JSON.stringify(relevanceOf(Object.assign({},base,b.set)));});
 for(const pat of pats) for(const rows of [1,2,4]) for(const perRow of [false,true]) for(const tie of [false,true]) o[`${pat}${rows}${perRow}${tie}`]=JSON.stringify(relevanceOf(Object.assign({},base,{pat,rows,perRow,patInner:pat,patOuter:"grid",tie})));
 return o;})()
