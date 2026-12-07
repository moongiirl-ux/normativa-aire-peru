/* Tablas técnicas y cronologías del compendio. Los valores se conservan
   en las unidades y bajo las condiciones de cada fuente. */
(() => {
  "use strict";

  const sources = {
    1: "https://sinia.minam.gob.pe/normas/aprueban-estandares-calidad-ambiental-eca-aire-establecen-disposiciones",
    4: "https://www.gob.pe/institucion/minem/normas-legales/4703232-315-96-em-vmm",
    8: "https://www.gob.pe/institucion/minam/normas-legales/2305280-030-2021-minam",
    38: "https://www.digesa.minsa.gob.pe/norma_consulta/ds-074-2001-pcm.pdf#page=13",
    39: "https://www.digesa.minsa.gob.pe/norma_consulta/DS-069-2003-PCM.pdf",
    40: "https://www.minam.gob.pe/wp-content/uploads/2013/09/ds_003-2008-minam.pdf#page=4",
    53: "https://www.senace.gob.pe/wp-content/uploads/filebase/senacenormativa/NAT-3-2-8-01-DS-003-2002-PRODUCE.pdf#page=8"
  };
  const url = id => sources[id] || catalogo[id].url;
  const labels = {
    "PM₂,₅": "Material particulado fino (PM₂,₅)", "PM₁₀": "Material particulado (PM₁₀)",
    "SO₂": "Dióxido de azufre (SO₂)", "NO₂": "Dióxido de nitrógeno (NO₂)",
    "O₃": "Ozono (O₃)", "CO": "Monóxido de carbono (CO)", "H₂S": "Sulfuro de hidrógeno (H₂S)"
  };
  const byName = (a, b) => a.localeCompare(b, "es");
  const pm = "Material particulado";
  const mineral = "Unidad minero-metalúrgica";
  const secado = "Secado de harina o aceite de pescado";
  const cemento = "Fabricación de cemento o cal";
  const refino = "Procesamiento y refinación de petróleo";
  const motor = "Motor de combustión interna";
  const caldera = "Caldera de generación eléctrica";
  const turbina = "Turbina de gas";
  const circulacion = "Vehículos en circulación";
  const mass = "mg/m³";
  const normalMass = "mg/Nm³";
  const carCheck = "Comprobar además el mínimo de CO + CO₂ del ítem II.4.";
  const summary = "Consulta los anexos para las demás categorías, excepciones y métodos de ensayo.";
  const officialLink = (id, label) => '<a href="' + escapar(url(id)) + '" target="_blank" rel="noopener noreferrer">' + escapar(label || catalogo[id].code) + '</a>';

  function ecaRows() {
    const rows = catalogo[1].tables[0].rows.map(([p, period, value, criterion]) =>
      ({p, period, value, criterion, unit: "µg/m³", ref: 1}));
    for (const [metal, daily, annual] of catalogo[2].tables[0].rows) {
      const p = metal + " en PM₁₀";
      rows.push({p, period: "24 horas", value: daily, criterion: "No exceder", unit: "µg/m³", ref: 2},
        {p, period: "Anual", value: annual, criterion: "Media aritmética anual", unit: "µg/m³", ref: 2});
    }
    return rows;
  }

  function lmpRows() {
    const rows = [];
    function add(ref, source, p, value, unit, criterion) {
      rows.push({sector: catalogo[ref].sectors[0], source, p, value, unit, criterion, ref});
    }
    for (const [p, value] of [[pm, 100], ["Plomo", 25], ["Arsénico", 25]]) {
      add(4, mineral, p, String(value), mass, "Punto de control, medición en cualquier momento (arts. 3 a 5).");
    }
    for (const [p, value] of catalogo[5].tables[0].rows) {
      add(5, secado, p.includes("articulado") ? pm : p, value, mass, "Fuente puntual de secado. Medición según protocolo sectorial.");
    }
    for (const [kind, value] of [["nueva", 80], ["existente", 120]]) {
      add(7, cemento, pm, String(value), mass, "Fuente fija " + kind + ". Anexo I, tabla 1, nota 1. Para coprocesamiento, ver también tabla 2.");
    }
    const oldHydro = "En curso · 25 °C, 1 atm, base seca y 11 % de O₂.";
    for (const [source, series] of [
      [refino, [["SO₂",2500,2000],["NOₓ",550,500],["Partículas de craqueo catalítico",400,300],["Partículas de otros procesos",150,100],["CO de craqueo catalítico",2000,1500]]],
      ["Explotación de hidrocarburos", [["SO₂",1200,1000],["NOₓ",550,500],["Partículas de otros procesos",150,100]]]
    ]) {
      for (const [p, spot, annual] of series) {
        const note = p === "Partículas de craqueo catalítico" ? " Descarga promedio anual inferior a 750 kg/día." : "";
        add(6,source,p,String(spot),mass,"En cualquier momento. " + oldHydro + note);
        add(6,source,p,String(annual),mass,"Media aritmética anual. " + oldHydro + note);
      }
    }
    const newHydro = "Instalación nueva. Anexo 2, 0 °C, 1 atm, base seca y 3 % de exceso de O₂.";
    for (const [source, series] of [
      [refino, [[pm,50],["COV (incluye benceno)",20],["H₂S",10],["SOₓ · recuperación de azufre",150],["SOₓ · otras unidades",500],["NOₓ",450],["Níquel",1],["Vanadio",5]]],
      ["Explotación en tierra", [[pm,50],["COV (incluye benceno)",20],["H₂S",30],["SOₓ · producción de petróleo",1000],["NOₓ · combustible gaseoso",320],["NOₓ · combustible líquido (petróleo)",460]]]
    ]) {
      for (const [p,value] of series) add(6,source,p,String(value),normalMass,newHydro);
    }
    function thermal(source, p, fuel, small, large, oxygen) {
      const note = "Combustible " + fuel + ". Base seca, 20 °C, 760 mmHg y " + oxygen + " % de O₂.";
      add(8,source,p,String(small),normalMass,"0,5 a 20 MW inclusive. " + note);
      add(8,source,p,String(large),normalMass,"Más de 20 MW. " + note);
    }
    for (const [p,f,a,b] of [[pm,"líquido",10,30],[pm,"gaseoso distinto al gas natural",10,10],["SO₂","líquido",120,100],["SO₂","gaseoso distinto al gas natural",65,35],["NOₓ","líquido",200,120]]) {
      thermal(turbina,p,f,a,b,15);
    }
    for (const [p,f,a,b] of [[pm,"sólido",50,30],[pm,"líquido",30,30],[pm,"gaseoso distinto al gas natural",30,30],["SO₂","sólido",400,200],["SO₂","líquido",900,900],["SO₂","gaseoso distinto al gas natural",400,400],["NOₓ","sólido",650,200],["NOₓ","líquido",460,300],["NOₓ","gaseoso",400,400],["Mercurio","carbón o petcoke","0,03","0,03"]]) {
      thermal(caldera,p,f,a,b,["sólido","carbón o petcoke"].includes(f) ? 6 : 3);
    }
    for (const [p,f,a,b] of [[pm,"líquido",100,30],[pm,"gaseoso distinto al gas natural",30,30],["SO₂","líquido",1170,1170],["SO₂","gaseoso distinto al gas natural",130,40],["NOₓ","líquido",2000,2000],["NOₓ","gaseoso",1600,1600]]) {
      thermal(motor,p,f,a,b,15);
    }
    for (const [age, altitude, co, hc] of [
      ["Hasta 1995","0–1800 m","3,0",400],["Hasta 1995","más de 1800 m","3,0",450],
      ["1996–2002","0–1800 m","2,5",300],["1996–2002","más de 1800 m","2,5",350],
      ["Desde 2003","cualquier altitud","0,5",100]
    ]) {
      const note = "Categorías M y N, encendido por chispa. " + age + " (fabricación), " + altitude + ". " + carCheck;
      add(9,circulacion,"CO",co,"% vol.",note);
      add(9,circulacion,"Hidrocarburos",String(hc),"ppm",note);
    }
    const heights = ["0–1000 m", "1001–2000 m", "2001–3000 m", "más de 3000 m"];
    for (const [age,values] of [["Hasta 1995",["3,00","3,25","3,50","3,75"]],["1996–2012",["2,50","2,75","3,00","3,25"]],["2013–2017",["2,10","2,35","2,60","2,85"]],["Desde 2018",["2,10"]]]) {
      values.forEach((value,i) => add(9,circulacion,"Absorción de luz",value,"m⁻¹","M y N, motor diésel o similar de 4 tiempos. " + age + " (fabricación), " + (values.length === 1 ? "cualquier altitud" : heights[i]) + ". Ítem II.5."));
    }
    return rows.sort((a,b) => byName(a.sector,b.sector) || byName(a.p,b.p));
  }
  const historiasEca=[
    [2001,38,'Primer reglamento','Marco histórico para SO₂, NO₂, PM₁₀, CO, O₃, plomo y H₂S.', ['SO₂','NO₂','PM₁₀','CO','O₃','Plomo en PM₁₀','H₂S']],
    [2003,39,'Plomo','Se establece el estándar anual histórico para plomo.', ['Plomo en PM₁₀']],
    [2008,40,'Nuevos estándares','Se incorporan estándares y etapas de aplicación para parámetros como PM₂,₅, SO₂ y benceno.',['PM₂,₅','SO₂','Benceno','H₂S']],
    [2013,41,'Aplicación de SO₂','Disposiciones históricas sobre el estándar de dióxido de azufre.', ['SO₂']],
    [2014,40,'Etapa de aplicación','El valor de 24 horas de PM₂,₅ previsto para esta etapa fue de 25 µg/m³.', ['PM₂,₅']],
    [2017,1,'ECA para aire','El anexo reúne los valores, periodos y criterios de evaluación.',ecaRows().filter(r=>r.ref===1).map(r=>r.p)],
    [2023,2,'Metales en PM₁₀','Se incorporan estándares para arsénico, cadmio y cromo en la fracción PM₁₀.',ecaRows().filter(r=>r.ref===2).map(r=>r.p)]
  ];
  const historiasLmp=[[1996,4],[2001,62],[2002,53],[2009,5],[2010,6],[2017,9],[2020,7],[2021,8],[2021,10]].map(([year,id])=>[year,id,catalogo[id].title,catalogo[id].description,catalogo[id].sectors]);
  function timeline(parent,events,modo,rows){
    function valores(hito) {
      let muestra=rows.filter(r=>r.ref===hito[1]);
      if(hito[1]===40 && rows.some(r=>r.p==='PM₂,₅'&&r.period==='24 horas')) {
        muestra=[{p:'PM₂,₅',period:'24 horas',value:hito[0]===2014?'25':'50',unit:'µg/m³',criterion:hito[0]===2014?'Etapa aplicable desde 2014.':'Etapa aplicable desde 2010 según la norma publicada en 2008.'}];
      }
      if(!muestra.length)return '';
      return '<details><summary>Ver valores del hito ('+muestra.length+')</summary><div class="normtable"><table><thead><tr><th>Parámetro</th><th>Periodo o fuente</th><th>Valor</th><th>Condición</th></tr></thead><tbody>'+muestra.map(r=>'<tr><td>'+escapar(r.p)+'</td><td>'+escapar(r.period||r.source)+'</td><td>'+escapar(r.value+' '+r.unit)+'</td><td>'+escapar(r.criterion)+'</td></tr>').join('')+'</tbody></table></div></details>';
    }
    if(!events.length){parent.innerHTML='<p class="empty">Todavía no hay hitos documentados para estos filtros.</p>';return;}
    let pick=events.length-1;
    function detalle(x){return '<h3>'+x[0]+' · '+escapar(x[2])+'</h3><p>'+escapar(x[3])+'</p>'+officialLink(x[1])+valores(x);}
    parent.innerHTML='<h2>Evolución de los '+modo+'</h2><div class="hitos" aria-label="Seleccionar hito">'+events.map((x,i)=>'<button type="button" data-hito="'+i+'" aria-pressed="'+(i===pick)+'">'+x[0]+'<small>'+escapar(catalogo[x[1]].code)+'</small></button>').join('')+'</div><div class="hitoInfo" aria-live="polite"></div>';
    function pintar(){parent.querySelector('.hitoInfo').innerHTML=detalle(events[pick]);parent.querySelectorAll('[data-hito]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.hito)===pick)));}
    parent.querySelectorAll('[data-hito]').forEach(b=>b.onclick=()=>{pick=Number(b.dataset.hito);pintar()});pintar();
    if(events.length>1){
      const comp=document.createElement('details');comp.className='comparador';
      comp.innerHTML='<summary>Comparar dos hitos</summary><div class="compareCols">'+[0,1].map((_,i)=>'<div><label>Hito '+(i+1)+'<select>'+events.map((x,n)=>'<option value="'+n+'" '+(n===(i?events.length-1:0)?'selected':'')+'>'+x[0]+' · '+escapar(x[2])+'</option>').join('')+'</select></label><div class="comparacion"></div></div>').join('')+'</div>';parent.append(comp);
      comp.querySelectorAll('select').forEach(s=>{const update=()=>s.parentNode.nextElementSibling.innerHTML=detalle(events[Number(s.value)]);s.onchange=update;update();});
    }
  }
  window.renderNormas=function(root,type,params){
    const aire=type==='eca',data=aire?ecaRows():lmpRows();
    const keys=aire?[['p','Parámetro'],['period','Periodo de evaluación']]:[['sector','Sector'],['source','Fuente o actividad'],['p','Parámetro']];
    const state={p:params.get('p')||'',period:params.get('periodo')||'',sector:params.get('sector')||'',source:params.get('fuente')||''};
    const codes={p:'p',period:'periodo',source:'fuente',sector:'sector'};
    root.innerHTML='<div class="pagehead"><h1>'+(aire?'Estándares de calidad del aire':'Límites máximos permisibles de emisiones')+'</h1><p class="intro">'+(aire?'Consulta los valores en aire ambiente y su criterio de evaluación.':'Consulta límites documentados por sector, fuente, parámetro y condiciones de medición.')+'</p></div><div class="layout"><aside class="filters"><h2>Filtros</h2>'+keys.map(([k,label])=>'<label>'+label+'<select name="'+k+'"></select></label>').join('')+'<button type="button" class="limpiar">Limpiar filtros</button></aside><section class="panel"><h2>'+(aire?'Valores ECA por parámetro':'Valores LMP por sector')+'</h2><p class="meta" aria-live="polite"></p><div class="normtable" tabindex="0"></div><p class="normnote"></p></section></div><section class="normhist" id="evolucion"></section>';
    function actualizar(){
      for(const [k] of keys){
        const base=data.filter(r=>(k==='source'||(!aire&&k==='p')?(!state.sector||r.sector===state.sector):true)&&(!aire&&k==='p'?(!state.source||state.source===r.source):true));
        const vals=[...new Set(base.map(r=>r[k]))].sort(byName);
        if(!vals.includes(state[k]))state[k]='';
        root.querySelector('select[name="'+k+'"]').innerHTML='<option value="">Todos</option>'+vals.map(v=>'<option value="'+escapar(v)+'" '+(v===state[k]?'selected':'')+'>'+escapar(labels[v]||v)+'</option>').join('');
      }
      const rows=data.filter(r=>keys.every(([k])=>!state[k]||r[k]===state[k])).sort((a,b)=>aire?byName(a.p,b.p):0);
      const h=aire?['Parámetro','Periodo','Valor ECA','Unidad','Criterio de evaluación','Fuente']:['Sector y fuente','Parámetro','Valor LMP','Unidad','Criterio de aplicación','Fuente'];
      root.querySelector('.panel .meta').textContent=rows.length+' filas · '+(aire?'ECA para aire ambiente':'Selección de límites y categorías de los anexos');
      root.querySelector('.normtable').innerHTML='<table><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+(aire?[labels[r.p]||r.p,r.period,r.value,r.unit,r.criterion]:[r.sector+' · '+r.source,r.p,r.value,r.unit,r.criterion]).map(v=>'<td>'+escapar(v)+'</td>').join('')+'<td>'+officialLink(r.ref)+'</td></tr>').join('')+'</tbody></table>';
      root.querySelector('.normnote').textContent=aire?(rows.some(r=>r.p.startsWith('Mercurio'))?catalogo[1].tables[0].note:''):summary;
      const events=(aire?historiasEca:historiasLmp).filter(x=>!state[aire?'p':'sector']||x[4].includes(state[aire?'p':'sector']));
      timeline(root.querySelector('.normhist'),events,aire?'ECA para aire':'LMP de emisiones',rows);
    }
    function sync(){const route=new URLSearchParams();keys.forEach(([k])=>{if(state[k])route.set(codes[k],state[k]);});history.replaceState(null,'','#'+type+(route.size?'?'+route:''));}
    root.querySelectorAll('select[name]').forEach(s=>s.onchange=()=>{state[s.name]=s.value;if(s.name==='sector'){state.source='';state.p='';}actualizar();sync();});
    root.querySelector('.limpiar').onclick=()=>{keys.forEach(([k])=>state[k]='');actualizar();sync();};actualizar();
    if(params.get('evolucion')==='1')requestAnimationFrame(()=>root.querySelector('.normhist')?.scrollIntoView());
  };
})();
