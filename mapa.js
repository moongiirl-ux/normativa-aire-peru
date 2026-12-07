/* Cartografía local y fichas de observaciones documentadas. */
(() => {
 const mapaFuente='https://ws.mineco.gob.pe/server/rest/services/cartografia_base_limites/MapServer';
 const sen='https://www.senamhi.gob.pe/pdf/trans/informes-transparencia/informe-evaluacion-pei-poi-primer-semestre-2024.pdf#page=25';
 const oefa='https://sinia.minam.gob.pe/sites/default/files/archivos/public/docs/REAS-147-2025-STEC_Ilo%5BR%5D%5BR%5D.pdf#page=2';
 const portal='https://www.gob.pe/27431-consultar-el-portal-interactivo-de-fiscalizacion-ambiental-pifa';
 const nombres=['PM₁₀','PM₂,₅','NO₂','O₃','CO'];
 const est=[
 ['Ceres','150103',-76.92711,-12.02867,'012'],['Campo de Marte','150113',-77.04317,-12.07053,'0123'],['San Borja','150130',-77.00777,-12.10863,'0123'],['Santa Anita','150137',-76.97142,-12.04300,'012'],['Villa María del Triunfo','150143',-76.9200,-12.16639,'2'],['San Juan de Lurigancho','150132',-76.99925,-11.98164,'01'],['San Martín de Porres','150135',-77.08447,-12.00889,'01'],['Carabayllo','150106',-77.03364,-11.90219,'24'],['Puente Piedra','150125',-77.07413,-11.86325,'14'],
 ['Ilo – Bolognesi','180301',-71.33522,-17.63402,''],['Ilo – Pacocha','180303',-71.34065,-17.61076,''],['Ilo – José Pardo','180301',-71.32480,-17.64706,'']
 ];
 const vinculos=[
 ['1803',25],['1803',26],['180301',50],['180303',50],['180301',51],['1501',29],['07',29],['1208',57],['0401',57],
 ['1401','Plan de mejora de la cuenca atmosférica de Chiclayo','https://www.gob.pe/institucion/minam/normas-legales/318848-368-2015-minam'],
 ['140101','Reglamento distrital de prevención y control de la calidad del aire','https://www.gob.pe/institucion/munichiclayo/informes-publicaciones/7681766-reglamento-para-la-prevencion-y-control-de-la-calidad-del-aire-en-el-distrito-de-chiclayo'],
 ['1301','Plan de mejora de la cuenca atmosférica de Trujillo','https://www.minam.gob.pe/disposiciones/resolucion-ministerial-n-134-2010-minam/'],
 ['0218','Plan de mejora de la cuenca atmosférica de Chimbote','https://www.minam.gob.pe/disposiciones/resolucion-ministerial-n-133-2010-minam/'],
 ['1105','Plan de mejora de la cuenca atmosférica de Pisco','https://www.minam.gob.pe/disposiciones/resolucion-ministerial-308-2013-minam/']
 ];
 for(const ubigeo of ['0101','0107','0201','0301','0501','0601','0901','1001','1101','1701','1801','2101','2111','2201','220901','2301','2401','2501']) vinculos.push([ubigeo,28]);
 const keys=Object.keys(territorios).sort((a,b)=>territorios[a][0].localeCompare(territorios[b][0],'es'));
 const texto=id=>territorios[id]?.[0]||'Perú';
 const externos=(u,t)=>'<a target="_blank" rel="noopener" href="'+escapar(u)+'">'+escapar(t)+'</a>';
 window.renderMapa=function(root,p){
  const id=Object.hasOwn(territorios,p.get('zona'))?p.get('zona'):'';const vista=p.get('vista')==='estaciones'?'estaciones':'normas';
  const verEst=p.get('puntos')!=='0', param=p.get('p')||'';
  const url=(c={})=>ruta('mapa',{zona:id,vista,puntos:verEst?'':'0',p:param,...c});
  const dep=id.slice(0,2),prov=id.slice(0,4);const activeEst=est.filter(s=>s[1].startsWith(id)&&(!param||[...s[4]].some(n=>nombres[n]===param)));
  function selector(label,len,prefix,sel){const usable=len===2||prefix.length===len-2;return '<label class="field">'+label+'<select data-zona="'+prefix+'" '+(usable?'':'disabled')+'><option value="">'+(len===2?'Todo el Perú':'Todas las opciones')+'</option>'+keys.filter(k=>usable&&k.length===len&&k.startsWith(prefix)).map(k=>'<option value="'+k+'" '+(sel===k?'selected':'')+'>'+escapar(texto(k))+'</option>').join('')+'</select></label>';}
  const parent=id.length===6?id.slice(0,4):id;const children=keys.filter(k=>k.length===parent.length+2&&k.startsWith(parent));
  const bounds=id?territorios[id][2]:[60,-10,2750,3700],pad=Math.max(4,(bounds[2]-bounds[0])*.06),vb=[bounds[0]-pad,bounds[1]-pad,bounds[2]-bounds[0]+pad*2,bounds[3]-bounds[1]+pad*2];
  const shape=(k,tab=true)=>'<path d="'+territorios[k][1]+'" class="area '+(k===id?'active':'')+'" data-z="'+k+'" '+(tab?'tabindex="0" role="button" aria-label="'+escapar(texto(k))+'"':'')+'><title>'+escapar(texto(k))+'</title></path>';
  const geo=children.map(k=>shape(k)).join('');
  const pts=!verEst?'':activeEst.map(s=>'<circle class="stationdot" tabindex="0" role="button" aria-label="'+escapar(s[0])+'" data-punto="'+est.indexOf(s)+'" cx="'+((s[2]+82)*200)+'" cy="'+(-s[3]*200)+'" r="'+(Math.max(vb[2],vb[3])*.011)+'"><title>'+escapar(s[0])+'</title></circle>').join('');
  const refs=vinculos.filter(([zone])=>zone.startsWith(id)||id.startsWith(zone)).filter((x,i,a)=>a.findIndex(y=>y[1]===x[1]&&y[0]===x[0])===i);
  const local=refs.map(([k,v,u])=>'<div class="gs">'+(typeof v==='number'?'<a href="#ficha?id='+v+'">'+escapar(catalogo[v].title)+'</a>':externos(u,v))+'<small>Referencia territorial · '+escapar(texto(k))+'</small></div>').join('');
  const listStations=activeEst.map(s=>{const n=est.indexOf(s),lima=n<9,ps=[...s[4]].map(j=>nombres[j]);return '<details class="gs" id="station-'+n+'" '+(p.get('est')===String(n)?'open':'')+'><summary>'+escapar(s[0])+'</summary><p>'+texto(s[1])+' · '+(lima?'SENAMHI · junio de 2024':'OEFA · julio de 2025')+'</p><p>'+externos(lima?sen:oefa,'Registro de la estación')+'</p>'+ps.map(v=>'<a class="place-link" href="'+ruta('eca',{p:v})+'">ECA de '+v+'</a>').join('')+'</details>';}).join('');
  const country='<h3>Ámbito nacional</h3><a class="place-link" href="#eca">ECA para aire</a><a class="place-link" href="#lmp">LMP por actividad</a><a class="place-link" href="#monitoreo">Protocolos de monitoreo</a>';
  root.innerHTML=encabezado('Mapa de normativa y monitoreo','Selecciona un territorio para consultar sus documentos y estaciones registradas.')+'<div class="mapgrid"><aside class="filters"><h2>Territorio</h2>'+selector('Departamento o Callao',2,'',dep)+selector('Provincia',4,dep,prov)+selector('Distrito',6,prov,id)+'<label><input type="checkbox" id="puntos" '+(verEst?'checked':'')+'> Mostrar estaciones</label><a class="action" href="#mapa">Ver todo el Perú</a></aside><div class="atlas"><svg viewBox="'+vb.join(' ')+'" role="group" aria-label="Mapa seleccionable de '+escapar(texto(id))+'">'+geo+(id.length===6?shape(id,false):'')+pts+'</svg><div class="mapfoot">'+externos(mapaFuente,'Límites referenciales · INEI / MEF')+' · ● Estación documentada</div></div><aside class="georesults"><small>'+([dep,prov].filter((s,i,a)=>s&&s!==id&&a.indexOf(s)===i).map(texto).join(' / ')||'Consulta territorial')+'</small><h2>'+escapar(texto(id))+'</h2><nav class="tabs"><a '+(vista==='normas'?'aria-current="page"':'')+' href="'+url({vista:'normas'})+'">Normativa</a><a '+(vista==='estaciones'?'aria-current="page"':'')+' href="'+url({vista:'estaciones'})+'">Estaciones</a></nav>'+(vista==='normas'?(id?'<h3>Documentos relacionados</h3>'+(local||'<p class="meta">Aún no hay documentos territoriales incorporados para esta selección.</p>'):'')+country:'<label class="field">Parámetro registrado<select id="geo-param">'+opciones(nombres,param)+'</select></label>'+(listStations||'<p class="meta">Aún no hay estaciones documentadas para esta selección.</p>')+'<p>'+externos(portal,'Consultar la red del OEFA')+'</p>')+'</aside></div>';
  root.querySelectorAll('[data-zona]').forEach(s=>s.onchange=()=>location.hash=url({zona:s.value||s.dataset.zona}));
  root.querySelector('#puntos').onchange=e=>location.hash=url({puntos:e.target.checked?'':'0'});
  const par=root.querySelector('#geo-param');if(par)par.onchange=()=>location.hash=url({p:par.value});
  root.querySelectorAll('[data-z],[data-punto]').forEach(el=>{function abrir(){if(el.dataset.z)location.hash=url({zona:el.dataset.z});else{const n=Number(el.dataset.punto);location.hash=url({zona:est[n][1],vista:'estaciones',est:n});}}el.onclick=abrir;el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();abrir();}};});
 };
})();
