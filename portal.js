"use strict";
const byId = id => document.getElementById(id);
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function button(text, fn, cls) {
  const node = el("button", text, cls);
  node.type = "button";
  node.addEventListener("click", fn);
  return node;
}
function norm(value) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
    .replace(/\b(?:numero|nro\.?|n[.\s]*[oº°])\s*(?=\d)/g," ")
    .replace(/\b(?:decreto\s+supremo|d\.?\s*s\.?)\b/g,"ds")
    .replace(/\b(?:resolucion\s+ministerial|r\.?\s*m\.?)\b/g,"rm")
    .replace(/\b(?:ordenanza\s+municipal|o\.?\s*m\.?)\b/g,"om")
    .replace(/\bpm\s*[- ]?\s*2\s*[.,]?\s*5\b/g,"pm25")
    .replace(/\bpm\s*[- ]?\s*10\b/g,"pm10")
    .replace(/[^a-z0-9]+/g," ").trim();
}
const sectors = ["Minería","Pesca","Transporte","Energía","Industria","Hidrocarburos"];
const filters = ["matter","scope","status"];
let sector = "", limit = 6;
function matches() {
  const query = norm(byId("q").value).split(/\s+/).filter(Boolean);
  return catalogo.filter(d => {
    const terms = norm([d.code,d.title,d.description,d.matter,d.scope,d.status,...d.sectors].join(" "));
    return filters.every(k => !byId(k).value || d[k] === byId(k).value)
      && (!sector || d.sectors.includes(sector)) && query.every(t => terms.includes(t));
  });
}
function related(d) {
  const selected = catalogo.filter(x => x !== d);
  const publication = x => ["Publicada","Modificatoria","Modificada parcialmente"].includes(x.status);
  return selected.map(x => ({x,score:(x.matter===d.matter?3:0)
    + (x.sectors.some(s => d.sectors.includes(s))?4:0)
    + (d.scope==="Ilo" && x.scope==="Ilo"?5:0) + (publication(x)?0.5:0)}))
    .filter(item => item.score>=3).sort((a,b)=>b.score-a.score).slice(0,3).map(item=>item.x);
}
function fichaTable(data) {
  const region = el("div", undefined, "table-region");
  region.tabIndex = 0;
  region.setAttribute("role", "region");
  region.setAttribute("aria-label", data.title);
  const table = el("table");
  table.append(el("caption", data.title));
  const head = table.createTHead().insertRow();
  for (const text of data.headers) {
    const cell = el("th", text);
    cell.scope = "col";
    head.append(cell);
  }
  const body = table.createTBody();
  for (const values of data.rows) {
    const row = body.insertRow();
    for (const value of values) row.append(el("td", value));
  }
  region.append(table);
  if (data.note) region.append(el("p", data.note, "meta"));
  return region;
}
function show(d) {
  const dialog = byId("ficha"), area = byId("detalle");
  const title = el("h2",d.title); title.id = "ftitle";
  const link = el("a","Consultar fuente oficial","source");
  link.href = d.url; link.target="_blank"; link.rel="noopener noreferrer";
  area.replaceChildren(el("p",d.matter+" · "+d.scope,"meta"),title,
    el("strong",d.code),el("p",d.description),...d.tables.map(fichaTable),el("p","Estado o tipo: "+d.status,"meta"),link);
  const extras=related(d);
  if(extras.length) area.append(el("h3","Fichas relacionadas"),...extras.map(x=>button(x.title,()=>show(x),"related")));
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0; byId("cerrar").focus();
}
function render() {
  const rows=matches(), target=byId("resultados");
  byId("cuenta").textContent=rows.length+" "+(rows.length===1?"ficha":"fichas")+(sector?" · "+sector:"");
  const typed = byId("q").value.trim();
  byId("aviso").textContent = typed ? byId("cuenta").textContent + " para «" + typed + "»" : "";
  target.replaceChildren(...rows.slice(0,limit).map(d=>{
    const row=button("",()=>show(d),"row");
    row.append(el("small",d.matter+" · "+d.scope,"meta"),el("strong",d.title),el("small",d.code+" · "+d.status,"meta"));
    return row;
  }));
  if(!rows.length) target.append(el("p","No se encontraron fichas. Prueba otro término o limpia los filtros."));
  byId("mas").hidden=limit>=rows.length;
  for(const b of byId("sectores").children) b.setAttribute("aria-pressed",String(b.dataset.sector===sector));
}
function update(){limit=6;render();}
for(const k of filters){
  byId(k).add(new Option(k==="matter"?"Todas":"Todos",""));
  [...new Set(catalogo.map(d=>d[k]))].sort((a,b)=>a.localeCompare(b,"es")).forEach(v=>byId(k).add(new Option(v,v)));
  byId(k).addEventListener("change",update);
}
for(const s of ["",...sectors]){
  const b=button(s||"Todas",()=>{sector=s;update();byId("compendio").scrollIntoView();});
  b.dataset.sector=s;byId("sectores").append(b);
}
byId("q").addEventListener("input",update);
byId("buscar").addEventListener("submit",e=>{e.preventDefault();update();byId("compendio").scrollIntoView();});
byId("mas").onclick=()=>{limit+=8;render();};
byId("limpiar").onclick=()=>{sector="";filters.forEach(k=>byId(k).value="");byId("q").value="";update();};
byId("cerrar").onclick=()=>byId("ficha").close();
byId("ficha").addEventListener("click",event=>{if(event.target===byId("ficha")){
  const box=event.target.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)event.target.close();
}});
const lookup = code => catalogo.find(d=>d.code===code);
const routes=[
  ["Evaluar el aire ambiente","Selecciona el parámetro",[
    ["PM₂,₅ · Material particulado fino","Consulta los valores de 24 horas y anual.","D. S. 003-2017-MINAM · Anexo, PM₂,₅"],
    ["PM₁₀","Compara el promedio con el ECA del mismo periodo (24 horas o anual) y revisa el criterio de evaluación.","D. S. 003-2017-MINAM"],
    ["Gases y otros parámetros","Identifica el contaminante, las unidades y el periodo de evaluación en el anexo.","D. S. 003-2017-MINAM"],
    ["Arsénico, cadmio o cromo","Selecciona el metal analizado en la fracción PM₁₀ y consulta su periodo de evaluación.","D. S. 011-2023-MINAM"]]],
  ["Medir una emisión","Selecciona la fuente",[
    ["Fundición","Consulta los límites aplicables a la unidad minero-metalúrgica.","R. M. 315-96-EM/VMM"],
    ["Planta pesquera","Revisa el proceso de secado y los límites para la fuente puntual.","D. S. 011-2009-MINAM"],
    ["Vehículo","Identifica la clase y condición del vehículo.","D. S. 010-2017-MINAM"],
    ["Termoeléctrica","Verifica potencia nominal y combustible.","D. S. 030-2021-MINAM"],
    ["Planta de cemento o cal","Verifica proceso industrial y tipo de horno.","D. S. 001-2020-MINAM"],
    ["Instalación de hidrocarburos","Identifica la fuente y consulta el anexo aplicable.","D. S. 014-2010-MINAM"]]],
  ["Planificar un monitoreo","Selecciona qué medirás",[
    ["Aire ambiente","Revisa ubicación, frecuencia, método de medición y calidad de los datos.","D. S. 010-2019-MINAM"],
    ["Emisiones continuas","Consulta los criterios para sistemas CEMS.","R. M. 201-2016-MINAM"],
    ["Emisiones de planta pesquera","Consulta el protocolo sectorial y sus modificaciones.","R. M. 194-2010-PRODUCE"]]]
];
for(const [title,label,choices] of routes){
  const b=button(title,()=>{
    for(const item of byId("rutas").children)item.setAttribute("aria-pressed",String(item===b));
    const select=el("select"), result=el("div"), caption=el("label",label);
    select.add(new Option("Elegir…",""));choices.forEach(([v],i)=>select.add(new Option(v,String(i))));
    caption.append(select);byId("paso").replaceChildren(caption,result);
    select.onchange=()=>{result.replaceChildren();if(select.value==="")return;
      const [,note,code]=choices[Number(select.value)];result.append(el("p",note),button(code,()=>show(lookup(code)),"related"));};
  },"ruta");b.setAttribute("aria-pressed","false");byId("rutas").append(b);
}
for(const d of catalogo.filter(d=>d.scope==="Ilo" && d.status!=="Proyecto"))byId("locales").append(button(d.title,()=>show(d)));
const milestones=["D. S. 074-2001-PCM","D. S. 069-2003-PCM","D. S. 003-2008-MINAM","D. S. 006-2013-MINAM","D. S. 003-2017-MINAM","D. S. 010-2019-MINAM","D. S. 011-2023-MINAM","O. M. 761-2023-MPI","D. S. 017-2025-MINAM","R. D. D000001-2026-MINAM-VMGA-DGCA"];
function timeline(){
  byId("hitos").replaceChildren();
  for(const code of milestones){const d=lookup(code), year=Number(code.match(/20\d\d/)[0]), range=byId("decada").value;
    if(range && Math.floor(year/10)*10!==Number(range.slice(0,4)))continue;
    const b=button("",()=>show(d),"hito");b.append(el("b",year),el("span",d.title));byId("hitos").append(b);}
}
byId("decada").onchange=timeline;timeline();render();
