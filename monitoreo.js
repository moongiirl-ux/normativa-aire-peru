/* Fuentes y fichas didácticas de los instrumentos de monitoreo. */
(() => {
  const documento = (titulo, url) => ({ titulo, url });
  const eca = documento('D. S. 003-2017-MINAM · Anexo', 'https://sinia.minam.gob.pe/normas/aprueban-estandares-calidad-ambiental-eca-aire-establecen-disposiciones');
  const metales = documento('D. S. 011-2023-MINAM · Anexo', 'https://www.gob.pe/institucion/minam/normas-legales/4880911-0011-2023-minam');
  const protocolo = documento('D. S. 010-2019-MINAM · Protocolo nacional', 'https://sinia.minam.gob.pe/normas/decreto-supremo-que-aprueba-protocolo-nacional-monitoreo-calidad');
  const medidas = documento('D. S. 017-2025-MINAM · Medidas de aplicación', 'https://sinia.minam.gob.pe/normas/decreto-supremo-que-establece-medidas-operativizar-gestion-calidad-aire');
  const pesquero = documento('R. M. 194-2010-PRODUCE · Anexo, apartado 4.4', 'https://spij.minjus.gob.pe/Graficos/Peru/2010/agosto/05/RM-194%202010-PRODUCE.pdf#page=10');
  const cems = documento('R. M. 201-2016-MINAM · Protocolo CEMS', 'https://www.minam.gob.pe/wp-content/uploads/2016/07/RM-N%C2%B0-201-2016-MINAM.pdf');
  const transporte = documento('D. S. 047-2001-MTC · Anexos II y III', 'https://www.gob.pe/institucion/mtc/normas-legales/308624-047-2001-mtc');
  const revision = documento('D. S. 009-2012-MINAM · Modificación de los anexos', 'https://www.minam.gob.pe/calidadambiental/wp-content/uploads/sites/22/2014/07/D.S.-N%C2%B0-009-2012-MINAM-Modifican-DS-047-2001-MTC-sobre-LMP-de-emisiones-contaminantes-para-Veh%C3%ADculos-Automotores.pdf');
  const homologacion = documento('R. D. 377-2024-MTC/16 · Homologación', 'https://www.gob.pe/institucion/mtc/normas-legales/5669758-377-2024-mtc-16');

  const particulas = tam => ({
    metodo: 'Separación por tamaño, filtración y gravimetría',
    principio: 'El cabezal selecciona la fracción de partículas. La diferencia de masa del filtro y el volumen de aire muestreado permiten calcular la concentración.',
    equipo: 'Muestreador con entrada selectiva para ' + tam + ', portafiltro, control de caudal y balanza de laboratorio.',
    control: 'Revisar el corte del cabezal, el caudal, el acondicionamiento de filtros y el registro de pesadas.'
  });
  const gases = (p, nombre, metodo, principio, equipo) => ({
    p, nombre, metodo, principio, equipo,
    control: 'Consultar en el protocolo los patrones, los controles de respuesta y el mantenimiento del analizador elegido.'
  });
  const ambiente = [
    { p: 'PM₂,₅', nombre: 'Material particulado fino', ...particulas('PM₂,₅') },
    { p: 'PM₁₀', nombre: 'Material particulado PM₁₀', ...particulas('PM₁₀') },
    gases('SO₂', 'Dióxido de azufre', 'Fluorescencia ultravioleta', 'La intensidad de la luz emitida por las moléculas excitadas se relaciona con la concentración de SO₂.', 'Analizador automático de SO₂ por fluorescencia UV.'),
    gases('NO₂', 'Dióxido de nitrógeno', 'Quimioluminiscencia', 'El analizador mide la luz producida en una reacción química y obtiene la concentración de NO₂.', 'Analizador automático de óxidos de nitrógeno.'),
    gases('CO', 'Monóxido de carbono', 'Absorción infrarroja no dispersiva', 'El CO absorbe radiación infrarroja. El instrumento relaciona esa absorción con su concentración en aire.', 'Analizador automático NDIR para CO.'),
    gases('O₃', 'Ozono', 'Fotometría ultravioleta', 'La absorción de radiación ultravioleta por el ozono permite determinar su concentración.', 'Fotómetro UV para ozono en aire ambiente.'),
    gases('H₂S', 'Sulfuro de hidrógeno', 'Fluorescencia ultravioleta', 'La determinación de H₂S requiere una configuración específica para este gas.', 'Analizador automático de H₂S por fluorescencia UV.'),
    { p: 'Benceno', nombre: 'Benceno', metodo: 'Cromatografía de gases', principio: 'La columna cromatográfica separa el benceno de los demás compuestos antes de su detección.', equipo: 'Cromatógrafo de gases y sistema de toma de muestra compatible con el método seleccionado.', control: 'Verificar identificación y cuantificación del compuesto mediante el procedimiento analítico.' },
    { p: 'Plomo en PM₁₀', nombre: 'Plomo en material particulado', metodo: 'Muestreo de PM₁₀ y absorción atómica', principio: 'Se recolecta la fracción PM₁₀ y se determina el plomo de la muestra en laboratorio.', equipo: 'Muestreador de PM₁₀ y espectrofotómetro de absorción atómica.', control: 'Documentar volumen muestreado, identificación del filtro y trazabilidad del ensayo.' },
    { p: 'Mercurio gaseoso total¹', nombre: 'Mercurio gaseoso total', metodo: 'Espectrometría atómica', principio: 'El anexo contempla absorción o fluorescencia de vapor frío y absorción atómica Zeeman.', equipo: 'Analizador automático del mercurio gaseoso total con una de las configuraciones indicadas.', control: 'Comprobar la configuración del analizador y el ámbito de aplicación indicado en la nota sobre mercurio del anexo.' },
    ...['Arsénico','Cadmio','Cromo'].map(p => ({
      p, nombre: p + ' en PM₁₀', metodo: 'Muestreo de PM₁₀ y análisis elemental',
      principio: 'Después de recolectar PM₁₀ se analiza el contenido del metal en la muestra mediante un método del anexo.',
      equipo: 'Muestreador de PM₁₀ y sistema analítico según el ensayo seleccionado en el anexo (p. ej., espectrometría ICP).',
      control: 'Identificar el metal, el método de ensayo, el volumen de aire y la preparación de la muestra.', norma: metales
    }))
  ];
  const fuente = [
    { p: 'Opacidad', nombre: 'Opacidad del escape diésel', sector: 'Transporte', metodo: 'Medición de opacidad en el escape', principio: 'Se mide cuánto se atenúa un haz de luz al atravesar la muestra de gas de escape.', equipo: 'Opacímetro de flujo parcial.', control: 'Comprobar la configuración del equipo y aplicar el procedimiento correspondiente al tipo de vehículo.', certificado: 'CARTESYKJ CTY-201. El MTC aprobó su homologación para el control oficial de emisiones vehiculares mediante la R. D. 377-2024-MTC/16.', docs: [transporte, revision, homologacion] },
    { p: 'Gases de escape', nombre: 'Gases de escape de encendido por chispa', sector: 'Transporte', metodo: 'Análisis de gases de escape', principio: 'Una sonda lleva la muestra del escape al analizador. Los resultados se interpretan según la categoría y el combustible del vehículo.', equipo: 'Analizador de gases de escape con medición por infrarrojo no dispersivo según el parámetro.', control: 'Verificar el selector de combustible y las condiciones de prueba definidas en el procedimiento.', certificado: 'CARTESYKJ CTD-511. Su homologación para el control oficial de emisiones vehiculares figura en la R. D. 377-2024-MTC/16.', docs: [transporte, revision, homologacion] },
    { p: 'Partículas en chimenea', nombre: 'Material particulado en plantas de harina y aceite de pescado', sector: 'Pesca', metodo: 'Muestreo isocinético y determinación gravimétrica', principio: 'El tren recolecta las partículas de los gases del ducto bajo las condiciones de velocidad del método. La masa recuperada se relaciona con el volumen muestreado.', equipo: 'Tren de muestreo en chimenea con boquilla, sonda, filtro y medición de volumen.', control: 'Caracterizar el flujo y verificar la calibración de los componentes del tren según el apartado 4.4.', docs: [pesquero] },
    { p: 'Flujo de chimenea', nombre: 'Velocidad del gas en ductos de plantas pesqueras', sector: 'Pesca', metodo: 'Medición de presión diferencial', principio: 'El tubo Pitot mide la diferencia de presión necesaria para estimar velocidad y caudal en la sección del ducto.', equipo: 'Tubo de Pitot y manómetro, en configuración compatible con el tamaño del ducto.', control: 'Seleccionar la sección, los puntos transversales y el procedimiento de la tabla 7 del protocolo.', docs: [pesquero] },
    { p: 'Gases y partículas', nombre: 'Monitoreo continuo de fuentes estacionarias', metodo: 'Sistema de monitoreo continuo de emisiones (CEMS)', principio: 'El sistema mide y registra emisiones de la fuente a lo largo del tiempo mediante analizadores y adquisición de datos.', equipo: 'CEMS con analizadores, adquisición de datos y elementos de muestreo correspondientes al diseño.', control: 'Identificar la disposición aplicable a la instalación. Consultar los criterios del protocolo para selección, auditoría y validación del sistema.', docs: [cems] }
  ];

  const secciones = { metodo: 'Método', equipo: 'Equipo y verificación', protocolo: 'Normas y protocolos' };
  const normal = valor => String(valor || '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const enlace = (medio, p, vista) => '#monitoreo?' + new URLSearchParams({ medio, p, vista }).toString();
  const externo = d => '<a class="mon-doc" href="' + d.url + '" target="_blank" rel="noopener noreferrer">' + d.titulo + '</a>';

  window.renderMonitoreo = function(root, params) {
    const medio = ['fuente','emisiones'].includes(params.get('medio')) ? 'fuente' : 'ambiente';
    const lista = medio === 'ambiente' ? ambiente : fuente;
    const vista = Object.hasOwn(secciones, params.get('vista')) ? params.get('vista') : 'metodo';
    const actual = lista.find(f => normal(f.p) === normal(params.get('p'))) || lista.find(f => f.sector === params.get('sector')) || lista[0];
    const docs = actual.docs || [actual.norma || eca, protocolo, medidas];
    const destino = medio === 'ambiente'
      ? '#eca?' + new URLSearchParams({p: actual.p})
      : actual.sector ? '#lmp?' + new URLSearchParams({sector: actual.sector}) : '#lmp';
    const textoDestino = medio === 'ambiente' ? 'Consultar ECA del parámetro' : 'Consultar tabla de LMP';
    const fuentes = '<div class="mon-docs">' + docs.map(externo).join('') + '</div>';
    let detalle;
    if (vista === 'equipo') {
      detalle = '<h3>Equipo de medición</h3><p>' + actual.equipo + '</p><h3>Qué verificar</h3><p>' + actual.control + '</p>'
        + (actual.certificado ? '<h3>Ejemplo de equipo homologado</h3><p>' + actual.certificado + '</p>' + externo(homologacion) : '');
    } else if (vista === 'protocolo') {
      detalle = '<h3>Documentos de consulta</h3>' + fuentes;
    } else {
      detalle = '<h3>' + actual.metodo + '</h3><p>' + actual.principio + '</p><a class="mon-doc" href="' + enlace(medio,actual.p,'equipo') + '">Consultar el equipo y sus verificaciones</a>';
    }
    root.innerHTML = '<section class="mon-page"><header class="mon-head"><div><h1>Métodos y equipos</h1><p>Elige dónde se mide el contaminante y consulta el método, el instrumento y el documento que lo sustenta.</p></div><figure><img src="medios/muestreador.webp" alt="Representación de un muestreador de aire instalado en una azotea costera"><figcaption>Equipo ilustrativo</figcaption></figure></header>'
      + '<div class="mon-grid"><aside class="mon-filters"><h2>Consulta de monitoreo</h2><label for="mon-medio">Medio de medición</label><select id="mon-medio"><option value="ambiente"' + (medio === 'ambiente'?' selected':'') + '>Aire ambiente</option><option value="fuente"' + (medio === 'fuente'?' selected':'') + '>Emisiones en fuente</option></select>'
      + '<label for="mon-p">' + (medio === 'ambiente' ? 'Parámetro' : 'Medición') + '</label><select id="mon-p">' + lista.map(f => '<option value="' + f.p + '"' + (f === actual?' selected':'') + '>' + f.p + '</option>').join('') + '</select></aside>'
      + '<article class="mon-file"><h2>' + actual.nombre + '</h2><nav aria-label="Contenido de la ficha de monitoreo" class="mon-tabs">' + Object.entries(secciones).map(([id,nom])=>'<a href="' + enlace(medio,actual.p,id) + '"' + (id === vista ? ' aria-current="page"' : '') + '>' + nom + '</a>').join('') + '</nav><div class="mon-content">' + detalle + '</div>'
      + '<div class="mon-foot"><a href="' + destino + '">' + textoDestino + '</a>' + (vista !== 'protocolo' ? externo(docs[0]) : '') + '</div></article></div></section>';
    root.querySelector('#mon-medio').addEventListener('change', e => {
      location.hash = enlace(e.target.value, e.target.value === 'ambiente' ? ambiente[0].p : fuente[0].p, vista);
    });
    root.querySelector('#mon-p').addEventListener('change', e => { location.hash = enlace(medio,e.target.value,vista); });
  };
})();
