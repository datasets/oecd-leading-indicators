# Fact check: oecd-leading-indicators

This check covers the November 2026 edition. The README now quotes the December 2026 edition; its counts use the same definitions, and the command below prints them for the current files.

Claims (README "What stands out"): in October 2026 (latest month, November 2026 edition) the amplitude adjusted CLI was above 100 and higher than in September 2026 for 8 of the 17 countries with a CLI: Brazil, Canada, France, Germany, India, Türkiye, United Kingdom, United States. October 2025 on current figures: 10 of 17. October 2025 as published in the earlier edition (November 2025 edition, `cli-editions.csv`): 14 of 17. September 2026: 9 of 17 in the October 2026 edition, 7 of 17 in the November 2026 edition. October 2026 change: US +0.026, Canada +0.025 points.

Also in README: 32,417 rows in `leading-indicators.csv`, 1,364 in `cli-editions.csv`; CLI 17 countries and 5 aggregates; business confidence 46 countries and 9 aggregates; consumer confidence 42 and 9; mean bci 99.99, mean cci 100.03 (see second command).

Definition used: "above" is `cli > 100`; "rising" is `cli` greater than the previous month's `cli` for the same area and the same edition. Only `area_type = country` rows are counted. The first two lines of output recompute the counts from the November 2026 edition at OECD's 2-decimal rounding: they match the full-precision counts.

Recompute (run from the dataset root; reads only the local CSVs, no network):

```sh
node -e '
const fs=require("fs");
const rd=f=>{const L=fs.readFileSync(f,"utf8").trim().split("\n");const h=L[0].split(",");return L.slice(1).map(l=>Object.fromEntries(l.split(",").map((v,i)=>[h[i],v])))};
const M=rd("data/leading-indicators.csv"),E=rd("data/cli-editions.csv");
const cur=new Map(M.filter(r=>r.cli!=="").map(r=>[r.area_code+"|"+r.date.slice(0,7),+r.cli]));
const ed=new Map(E.map(r=>[r.edition+"|"+r.area_code+"|"+r.date.slice(0,7),+r.cli]));
const C=[...new Set(M.filter(r=>r.cli!==""&&r.area_type==="country").map(r=>r.area_code))].sort();
const Z=[...new Set(M.filter(r=>r.cli!==""&&r.area_type==="aggregate").map(r=>r.area_code))].sort();
const ph=(get,a,t,p)=>{const v=get(a,t),w=get(a,p);return (v>100?"above":v<100?"below":"at100")+"_"+(v>w?"rising":v<w?"falling":"flat")};
const run=(label,get,t,p)=>{const P=Object.fromEntries(C.map(a=>[a,ph(get,a,t,p)]));const n={};for(const v of Object.values(P))n[v]=(n[v]||0)+1;
 return {label,month:t,countries:C.length,above_rising:C.filter(a=>P[a]==="above_rising"),counts:n,zones:Object.fromEntries(Z.map(z=>[z,ph(get,z,t,p)]))}};
const c=(a,t)=>cur.get(a+"|"+t), e=k=>(a,t)=>ed.get(k+"|"+a+"|"+t);
const out=[run("current edition 2026-11 (2 decimals)",e("2026-11"),"2025-10","2025-09"),run("current edition 2026-11 (2 decimals)",e("2026-11"),"2026-10","2026-09"),run("now",c,"2026-10","2026-09"),run("now",c,"2025-10","2025-09"),run("published in the earlier edition, 2025-11 edition",e("2025-11"),"2025-10","2025-09"),run("published in the earlier edition, 2026-10 edition",e("2026-10"),"2026-09","2026-08"),run("now",c,"2026-09","2026-08")];
for(const o of out)console.log(JSON.stringify(o));
const ch=C.map(a=>{const d=Math.round(c(a,"2026-10")*1e5)-Math.round(c(a,"2026-09")*1e5);return [a,Math.sign(d)*Math.round(Math.abs(d)/100)/1000,c(a,"2026-10")]});console.log(JSON.stringify({oct2026_change_and_level:ch}));
console.log(JSON.stringify({rows:M.length,editions_rows:E.length,cli_countries:C,cli_zones:Z}));
'
```

Output (run 2026-11-29):

```
{"label":"current edition 2026-11 (2 decimals)","month":"2025-10","countries":17,"above_rising":["AUS","BRA","DEU","ESP","FRA","IDN","IND","ITA","MEX","ZAF"],"counts":{"above_rising":10,"below_rising":5,"above_falling":2},"zones":{"A5M":"above_falling","G20":"above_rising","G4E":"above_rising","G7":"below_rising","NAFTA":"below_rising"}}
{"label":"current edition 2026-11 (2 decimals)","month":"2026-10","countries":17,"above_rising":["BRA","CAN","DEU","FRA","GBR","IND","TUR","USA"],"counts":{"below_falling":4,"above_rising":8,"above_falling":5},"zones":{"A5M":"below_falling","G20":"below_falling","G4E":"above_rising","G7":"above_rising","NAFTA":"above_rising"}}
{"label":"now","month":"2026-10","countries":17,"above_rising":["BRA","CAN","DEU","FRA","GBR","IND","TUR","USA"],"counts":{"below_falling":4,"above_rising":8,"above_falling":5},"zones":{"A5M":"below_falling","G20":"below_falling","G4E":"above_rising","G7":"above_rising","NAFTA":"above_rising"}}
{"label":"now","month":"2025-10","countries":17,"above_rising":["AUS","BRA","DEU","ESP","FRA","IDN","IND","ITA","MEX","ZAF"],"counts":{"above_rising":10,"below_rising":5,"above_falling":2},"zones":{"A5M":"above_falling","G20":"above_rising","G4E":"above_rising","G7":"below_rising","NAFTA":"below_rising"}}
{"label":"published in the earlier edition, 2025-11 edition","month":"2025-10","countries":17,"above_rising":["AUS","CAN","DEU","ESP","FRA","GBR","IDN","IND","ITA","JPN","KOR","MEX","USA","ZAF"],"counts":{"above_rising":14,"above_falling":1,"below_rising":2},"zones":{"A5M":"above_rising","G20":"above_rising","G4E":"above_rising","G7":"above_rising","NAFTA":"above_rising"}}
{"label":"published in the earlier edition, 2026-10 edition","month":"2026-09","countries":17,"above_rising":["CAN","DEU","FRA","GBR","IND","ITA","JPN","TUR","USA"],"counts":{"below_falling":4,"above_falling":4,"above_rising":9},"zones":{"A5M":"below_falling","G20":"above_falling","G4E":"above_rising","G7":"above_rising","NAFTA":"above_rising"}}
{"label":"now","month":"2026-09","countries":17,"above_rising":["CAN","DEU","FRA","GBR","IND","TUR","USA"],"counts":{"below_falling":4,"above_falling":6,"above_rising":7},"zones":{"A5M":"below_falling","G20":"above_falling","G4E":"above_rising","G7":"above_rising","NAFTA":"above_rising"}}
{"oct2026_change_and_level":[["AUS",-0.01,99.97236],["BRA",0.112,102.4283],["CAN",0.025,101.7892],["CHN",-0.253,97.13058],["DEU",0.142,101.1611],["ESP",-0.051,99.35284],["FRA",0.069,100.7311],["GBR",0.07,101.4263],["IDN",-0.149,98.48525],["IND",0.057,101.4458],["ITA",-0.006,100.0433],["JPN",-0.02,100.2095],["KOR",-0.245,101.9779],["MEX",-0.121,102.1289],["TUR",0.197,100.8727],["USA",0.026,100.9566],["ZAF",-0.047,100.0919]]}
{"rows":32417,"editions_rows":1364,"cli_countries":["AUS","BRA","CAN","CHN","DEU","ESP","FRA","GBR","IDN","IND","ITA","JPN","KOR","MEX","TUR","USA","ZAF"],"cli_zones":["A5M","G20","G4E","G7","NAFTA"]}
```

Second recompute (row and area counts, means):

```sh
node -e '
const fs=require("fs");const L=fs.readFileSync("data/leading-indicators.csv","utf8").trim().split("\n");const h=L[0].split(",");const R=L.slice(1).map(l=>{const v=l.split(",");return Object.fromEntries(h.map((k,i)=>[k,v[i]]))});
const o={rows:R.length};for(const c of ["cli","bci","cci"]){const S=R.filter(r=>r[c]!=="");o[c]={values:S.length,countries:new Set(S.filter(r=>r.area_type==="country").map(r=>r.area_code)).size,aggregates:new Set(S.filter(r=>r.area_type==="aggregate").map(r=>r.area_code)).size,mean:+(S.reduce((a,r)=>a+ +r[c],0)/S.length).toFixed(2)}}
console.log(JSON.stringify(o))'
```

Output (run 2026-11-29):

```
{"rows":32417,"cli":{"values":14307,"countries":17,"aggregates":5,"mean":100.03},"bci":{"values":27432,"countries":46,"aggregates":9,"mean":99.99},"cci":{"values":24611,"countries":42,"aggregates":9,"mean":100.03}}
```

No field in either CSV contains a comma, so the simple split parser is safe.

Things to check:

- Against the archive: `archive/cli.csv` rows with `MEASURE=LI`, `TIME_PERIOD=2026-09` and `2026-10`; `archive/cli-editions.csv` rows with `EDITION=202511`, `TIME_PERIOD=2025-09` and `2025-10`.
- Close calls: several October 2026 moves are within a few hundredths of a point (Italy -0.006, Australia -0.010, Japan -0.020, Canada +0.025, US +0.026). Australia is just below 100 (99.97) and Italy just above (100.04). The count is the same at 2 decimals.
- Which countries changed between the earlier edition and now for October 2025: Canada, the UK, Japan, Korea and the US were above 100 and rising in the earlier edition and are not now; Brazil is now and was not then.
- Revision wording: README states only that earlier months change between editions and quotes OECD's revisions dataflow description; OECD's CLI web page refused scripts, so check its wording in a browser if needed.
- Licence: CC BY 4.0 is our licensing choice based on OECD's data terms (https://www.oecd.org/en/about/terms-conditions.html, section 3); it returned 403 to scripts, so check it in a browser.
