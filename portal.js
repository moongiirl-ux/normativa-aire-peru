"use strict";
function escapar(v) {return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const root=document.querySelector('#contenido');
function ruta(page,values={}) {
  const p=new URLSearchParams(Object.entries(values).filter(([,v])=>v!==''&&v!=null));
  return '#'+page+(p.size?'?'+p:'');
}
function normalizar(s) {return String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/pm\s*[- ]*2\s*[.,]?\s*5/g,'pm25').replace(/pm\s*[- ]*10/g,'pm10').replace(/decreto supremo|d\.?\s*s\.(?=\s)/g,'ds').replace(/[^a-z0-9]+/g,' ').trim();}
const sectoresAire={
 'Minería':{'Fundición':[4,55,59],'Exploración minera':[59,55]},
 'Pesca':{'Secado de harina o aceite de pescado':[5,12]},
 'Transporte':{'Vehículos en circulación':[9,35,62],'Importación y ensamblaje':[9,10,62],'Transporte marítimo':[37]},
 'Energía':{'Generación termoeléctrica':[8,13,11,60]},
 'Industria':{'Fabricación de cemento o cal':[7,53,54,11],'Fabricación de ladrillos':[42,54],'Calderas industriales':[43,11]},
 'Hidrocarburos':{'Procesamiento y refinación':[6,60],'Explotación':[6,60],'Almacenamiento en grifos':[36]}
};
const nombresSectores=Object.keys(sectoresAire);
const trazos=['M3 19 13 8m-6-4c6 0 10 3 13 9l-5-2-3-4-5-3Z','M2 12q7-10 15 0-8 10-15 0Zm15 0 5-4v8Zm-10-1h.1','M4 15V6q0-2 3-2h10q3 0 3 2v11H4Zm0-5h16M7 17v3m10-3v3M7 14h1m8 0h1','m15 2-11 12h7l-2 8 12-13h-8Z','M2 21V10l7 4V8l7 5V5h4l1 16ZM6 17h2m3 0h2m3 0h2','M2 20h19M5 19l5-12 5 12M6 7l13-4 1 4L7 11Zm13 0v9m-2 1h4'];
function icono(i){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+trazos[i]+'"/></svg>';}
function rejilla(){return '<div class="tilegrid">'+nombresSectores.map((s,i)=>'<a class="tile" href="'+ruta('actividad',{sector:s})+'">'+icono(i)+s+'</a>').join('')+'</div>';}
function encabezado(t,d=''){return '<div class="pagehead"><h1>'+escapar(t)+'</h1>'+(d?'<p class="intro">'+escapar(d)+'</p>':'')+'</div>';}
function opciones(items,valor,all='Todos'){return (all?'<option value="">'+escapar(all)+'</option>':'')+items.map(x=>'<option'+(x===valor?' selected':'')+'>'+escapar(x)+'</option>').join('');}
function formBusqueda(v=''){return '<form class="query" role="search"><input type="search" name="q" aria-label="Buscar norma o contaminante" placeholder="Buscar norma o contaminante" value="'+escapar(v)+'"><button>Buscar</button></form>';}
function iniciarBusqueda(){const f=root.querySelector('form.query');f.onsubmit=e=>{e.preventDefault();location.hash=ruta('biblioteca',{q:f.elements.q.value.trim()});};}
function inicio(){
 root.innerHTML='<section class="hero"><div><h1>Normativa del aire en el Perú</h1><p>Consulta los estándares de calidad del aire, los límites de emisión y los protocolos de monitoreo.</p>'+formBusqueda()+'</div><img src="campus.jpg" alt="Pabellón de la Universidad Nacional de Moquegua"></section><section class="activities"><h2>Explorar por actividad</h2>'+rejilla()+'</section><section class="mapcall"><div><h2>Mapa de normativa y monitoreo</h2><p>Consulta los documentos y estaciones de un departamento.</p></div><a class="action" href="#mapa">Explorar el mapa del Perú</a></section>';iniciarBusqueda();
}
function filasDocs(ids){return ids.map(i=>{const d=catalogo[i];return '<a class="resultrow" href="#ficha?id='+i+'"><small>'+escapar(d.matter)+' · '+escapar(d.scope)+'</small><strong>'+escapar(d.title)+'</strong><small>'+escapar(d.code)+' · '+escapar(d.status)+'</small></a>';}).join('')||'<p class="empty">Sin fichas para esta selección.</p>';}
function biblioteca(p){
 const keys={matter:'Materia',scope:'Ámbito',status:'Estado o tipo'};const state=Object.fromEntries(p);
 root.innerHTML=encabezado('Biblioteca normativa')+'<div class="layout"><aside class="filters"><h2>Filtros</h2>'+Object.entries(keys).map(([k,label])=>'<label>'+label+'<select name="'+k+'">'+opciones([...new Set(catalogo.map(d=>d[k]))].sort(),state[k])+'</select></label>').join('')+'<a href="#biblioteca">Limpiar filtros</a></aside><section class="panel"><div class="searchTop">'+formBusqueda(state.q)+'</div><p class="subtle" id="contador" aria-live="polite"></p><div id="lista"></div></section></div>';
 const f=root.querySelector('form');const selects=[...root.querySelectorAll('aside select')];
 function buscar(){
  const q=f.elements.q.value.trim();const values=Object.fromEntries(selects.map(s=>[s.name,s.value]));if(q)values.q=q;
  history.replaceState(null,'',ruta('biblioteca',values));const terms=normalizar(q).split(' ').filter(Boolean);
  const ids=catalogo.flatMap((d,i)=>Object.keys(keys).every(k=>!values[k]||d[k]===values[k])&&terms.every(t=>indice[i].includes(t))?[i]:[]);
  root.querySelector('#contador').textContent=ids.length+' fichas'+(q?' para «'+q+'»':'');root.querySelector('#lista').innerHTML=filasDocs(ids);
 }
 f.onsubmit=e=>{e.preventDefault();buscar()};f.elements.q.oninput=buscar;selects.forEach(s=>s.onchange=buscar);buscar();
}
const indice=catalogo.map(d=>normalizar([d.title,d.code,d.matter,d.description,d.scope,...d.sectors,...d.tables.flatMap(t=>[t.title,...t.rows.flat()])].join(' ')));
function ficha(p){
 const i=Number(p.get('id'));const d=catalogo[i];if(!d){root.innerHTML=encabezado('Ficha no encontrada')+'<a href="#biblioteca">Abrir la biblioteca</a>';return;}
 root.innerHTML='<article class="docs"><div class="pagehead"><a class="crumb" href="#biblioteca">Biblioteca normativa</a><h1>'+escapar(d.title)+'</h1><strong>'+escapar(d.code)+'</strong><p>'+escapar(d.description)+'</p><p class="meta">'+escapar([d.matter,d.scope,d.status].join(' · '))+'</p></div>'+d.tables.map(t=>'<div class="tablewrap" tabindex="0"><table><caption>'+escapar(t.title)+'</caption><thead><tr>'+t.headers.map(h=>'<th scope="col">'+escapar(h)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(r=>'<tr>'+r.map(v=>'<td>'+escapar(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(t.note?'<p>'+escapar(t.note)+'</p>':'')).join('')+'<p><a class="action" target="_blank" rel="noopener" href="'+escapar(d.url)+'">Consultar fuente oficial</a></p><h2>Fichas relacionadas</h2>'+filasDocs(catalogo.map((x,n)=>[n,(x.matter===d.matter?2:0)+(x.sectors.some(v=>d.sectors.includes(v))?3:0)]).filter(([n,s])=>n!==i&&s).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]))+'</article>';
}
function actividades(){root.innerHTML=encabezado('Explorar por actividad','Selecciona el sector y el proceso que deseas consultar.')+rejilla();}
function actividad(p){
 const sector=p.get('sector');if(!Object.hasOwn(sectoresAire,sector)){actividades();return;}
 const procesos=sectoresAire[sector],proceso=Object.hasOwn(procesos,p.get('proceso'))?p.get('proceso'):Object.keys(procesos)[0];const ids=procesos[proceso];const i=nombresSectores.indexOf(sector);
 const tabs=['Documentos','ECA del entorno','Emisiones y LMP','Métodos y equipos','Evolución'];const tab=tabs.includes(p.get('tab'))?p.get('tab'):tabs[0];const link=(t,pr=proceso)=>ruta('actividad',{sector,proceso:pr,tab:t});
 root.innerHTML='<section class="sectorhead"><div><a href="#actividades" class="crumb">Actividades</a><h1>'+sector+'</h1><label class="field">Proceso o actividad<select>'+opciones(Object.keys(procesos),proceso,'')+'</select></label></div><div role="img" aria-label="Ilustración del sector '+sector+'" class="sectorpic" style="background-position:'+((i%3)*50)+'% '+(i>2?100:0)+'%"></div></section><nav class="tabs" aria-label="Consulta del sector">'+tabs.map(t=>'<a href="'+escapar(link(t))+'" '+(t===tab?'aria-current="page"':'')+'>'+t+'</a>').join('')+'</nav><section id="sectorcontenido"></section>';
 root.querySelector('select').onchange=e=>{location.hash=link(tab,e.target.value);};const panel=root.querySelector('#sectorcontenido');
 const lmp=ids.filter(n=>catalogo[n].matter==='LMP');let valor='';
 if(tab===tabs[0])valor=filasDocs(ids);
 if(tab===tabs[1])valor='<h2>Calidad del aire del entorno</h2><a class="action" href="#eca">Consultar tabla ECA por parámetro</a>'+filasDocs([0,1,2]);
 if(tab===tabs[2])valor=(lmp.length?'<a class="action" href="'+ruta('lmp',{sector,fuente:({'Secado de harina o aceite de pescado':proceso,'Vehículos en circulación':proceso,'Fabricación de cemento o cal':proceso})[proceso]||''})+'">Consultar límites y condiciones del sector</a>':'<p class="empty">Para este proceso, consulta el alcance de los documentos disponibles.</p>')+filasDocs(lmp.length?lmp:ids);
 if(tab===tabs[3])valor='<div class="tabs"><a href="#monitoreo">Medir el aire ambiente</a><a href="'+ruta('monitoreo',{medio:'fuente',sector})+'">Consultar métodos de emisión</a></div>'+filasDocs([3,...ids.filter(n=>catalogo[n].matter==='Monitoreo')]);
 if(tab===tabs[4])valor='<div class="tabs"><a href="#eca?evolucion=1">Evolución de los ECA</a><a href="'+ruta('lmp',{sector,evolucion:1})+'">Evolución de los LMP del sector</a></div>'+filasDocs(ids);
 panel.innerHTML=valor;
}
const modules={inicio,actividades,actividad,biblioteca,ficha,eca:p=>renderNormas(root,'eca',p),lmp:p=>renderNormas(root,'lmp',p),monitoreo:p=>renderMonitoreo(root,p),mapa:p=>renderMapa(root,p)};
let paginaAnterior='';
function navegar(){
 const hash=location.hash.slice(1);const [name,query='']=hash.split('?');const alias={compendio:'biblioteca',local:'mapa',historia:'eca',equipo:'inicio'};const page=Object.hasOwn(modules,name)?name:alias[name]||'inicio';const p=new URLSearchParams(query);if(name==='historia')p.set('evolucion','1');
 modules[page](p);document.querySelectorAll('.navlinks a').forEach(a=>{if(a.hash==='#'+({ficha:'biblioteca',actividad:'actividades'}[page]||page))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});document.title=(root.querySelector('h1')?.textContent||'Consulta')+' · Normativa del aire';
 if(page!==paginaAnterior)window.scrollTo(0,0);if(name==='equipo'){const d=document.querySelector('footer details');d.open=true;d.scrollIntoView();}paginaAnterior=page;
}
window.addEventListener('hashchange',navegar);navegar();
