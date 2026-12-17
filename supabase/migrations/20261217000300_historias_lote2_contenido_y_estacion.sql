-- APLICADA en producción (V3) el 16-dic-2026 con el visto bueno del dueño.
-- Lote editorial 2 (17-dic-2026): deja listos para publicar los 9 borradores de «Historias y saberes»
-- y agrega la Estación del Ferrocarril de Cali como sitio (s141).
--
-- Qué hace este archivo (los textos siguen en estado «draft»; publicar va en el archivo 20261217000400):
--  · Reescribe content_full / content_simple / sabias_que / trivia / fuentes de los 9 borradores.
--  · Saca de «fuentes» las notas internas «POR VERIFICAR» (el campo es público); van a docs/editorial/.
--  · Quita lo que no se pudo confirmar con fuente y las frases con tono de nota de investigación.
--  · Crea el sitio «Estación del Ferrocarril de Cali» y lo enlaza a la historia del Ferrocarril.
-- Datos de la estación verificados en la ficha oficial BIC N-14 (Plan Especial de Protección del Patrimonio
-- Inmueble de Cali): Av. 2B – Calle 2N, barrio Prados del Norte; obra iniciada en 1949; Monumento Nacional
-- (Decreto 1802 del 19-10-1995); 157 m de largo; murales de Hernando Tejada. Coordenadas: OpenStreetMap.

begin;

-- ---------------------------------------------------------------------------
-- 0. Sitio: Estación del Ferrocarril de Cali
-- ---------------------------------------------------------------------------
insert into public.sites (
  id, nombre, nombre_en, tipo, tipo_en, lat, lng, rating, visitas, descripcion, descripcion_en,
  importancia, importancia_en, datos_historicos, datos_historicos_en, datos_curiosos, datos_curiosos_en,
  reconocimientos, reconocimientos_en, direccion, is_published, status
) values (
  's141',
  'Estación del Ferrocarril de Cali',
  'Cali Railway Station',
  'Arquitectura',
  'Architecture',
  3.4657184, -76.5224268, null, 0,
  $d$Al final de la Avenida de las Américas, la antigua Estación del Ferrocarril es uno de los edificios modernos más reconocibles de Cali. Se levantó para recibir los trenes del Ferrocarril del Pacífico, la línea que unió a la ciudad con Buenaventura, y su fachada principal se lee como un gran cubo central flanqueado por dos alas largas, con una simetría muy marcada.

Por el lado de la vía, el edificio se extiende unos 157 metros con un andén cubierto y una columnata. Adentro, en el vestíbulo, hay dos murales de Hernando Tejada sobre la historia de la región, con la llegada del ferrocarril como punto culminante. Fue declarada Monumento Nacional y hoy funciona como sede de oficinas públicas: es un lugar para mirar desde afuera y para entender cómo Cali quiso verse moderna a mediados del siglo XX.$d$,
  $d$At the end of Avenida de las Américas, the former Railway Station is one of Cali's most recognizable modern buildings. It was built to receive the trains of the Ferrocarril del Pacífico, the line that connected the city with Buenaventura, and its main façade reads as a large central cube flanked by two long wings in a strongly symmetrical composition.

On the track side, the building runs for about 157 meters with a covered platform and a colonnade. Inside the lobby there are two murals by Hernando Tejada about the history of the region, with the arrival of the railway as their culminating point. It was declared a National Monument and today houses public offices: a place to look at from the outside and to understand how Cali wanted to look modern in the mid-twentieth century.$d$,
  'Monumento Nacional y testimonio de la época ferroviaria: la estación que cerró el ciclo del Ferrocarril del Pacífico en Cali.',
  'National Monument and witness of the railway era: the station that closed the Ferrocarril del Pacífico cycle in Cali.',
  $d$La idea de una gran estación para Cali se remonta a 1927. En 1945 se hizo un concurso, pero la obra que se construyó, iniciada en 1949, fue un proyecto distinto, diseñado por el arquitecto payanés Hernando González, a medio camino entre el clasicismo y el racionalismo moderno. La Estación se conectó con la ciudad por la Avenida de las Américas, el gran eje proyectado por Karl Brunner.$d$,
  $d$The idea of a grand station for Cali goes back to 1927. A competition was held in 1945, but the building that was finally constructed, begun in 1949, was a different project designed by the architect Hernando González from Popayán, halfway between classicism and modern rationalism. The station was connected to the city by Avenida de las Américas, the great axis planned by Karl Brunner.$d$,
  array[
    'El edificio mide unos 157 metros de largo por el lado de la vía férrea.',
    'En el vestíbulo hay dos murales de Hernando Tejada sobre la historia de la región.',
    'Bajo la estación pasa un túnel que lleva a la Terminal de Transportes.'
  ],
  array[
    'The building is about 157 meters long on the railway side.',
    'In the lobby there are two murals by Hernando Tejada about the history of the region.',
    'A tunnel under the station leads to the bus terminal.'
  ],
  array['Monumento Nacional (Decreto 1802 de 1995)'],
  array['National Monument (Decree 1802 of 1995)'],
  'Avenida 2B Norte, barrio Prados del Norte (sobre la Avenida de las Américas).',
  true,
  'published'
);

-- ---------------------------------------------------------------------------
-- 1. Murales que cambian la forma de caminar el barrio
-- ---------------------------------------------------------------------------
update public.learn_entries set
  content_simple = 'Un mural puede convertir una pared cotidiana en relato, homenaje, pregunta o punto de orientación.',
  content_full = $t$Caminar Cali con los ojos abiertos es recorrer una galería sin puertas. Los murales cuentan quiénes somos, a quiénes recordamos y qué queremos cambiar, y detrás de cada pared hay un oficio: según los muralistas que consultó El País en 2023, una obra puede tomar días o semanas, con pintura acrílica y aerosol. Ese reportaje recorrió puntos como la calle 5 con carrera 5, en San Antonio, y la calle 8 con carrera 4, en el centro.

La ciudad también los impulsa. Graficalia, el festival de arte urbano de la Secretaría de Paz y Cultura Ciudadana, se plantea como una herramienta de paz y convivencia: su sexta versión, en 2022, tuvo como tema la reconciliación y se inauguró en la Casa de las Memorias del Conflicto y la Reconciliación; en 2025, 15 artistas elegidos por convocatoria pintaron un mural colectivo de 1.539 metros cuadrados entre la avenida Circunvalación y la planta de tratamiento de agua Río Cali.

Y hay murales que nacen desde el barrio. En Siloé, el festival Juntos por La Estrella, impulsado por la Secretaría de Turismo, llegó en julio de 2023 a su segunda edición con más de 70 artistas del grafiti, más de 100 casas enlucidas, 30 murales y unas 40 familias con ventas locales. A la ruta se llega por el MIO Cable, y la Alcaldía la presenta como una manera de mostrar otra cara de un territorio que durante años apareció en las noticias por la violencia.

Un mural cambia con el tiempo y siempre tiene autoría: por eso, cuando veas uno, anotá cuándo lo viste y quién lo firma.$t$,
  fuentes = $t$El País Cali, «Cali, un museo de arte urbano al aire libre» (04/07/2023).
Alcaldía de Cali, «Con éxito culminó el Festival Juntos por La Estrella en Siloé» (cali.gov.co/publicaciones/177332, 31/07/2023).
Alcaldía de Cali, «Graficalia 2025: el arte como carta de amor a Cali» (cali.gov.co/publicaciones/189050, 22/09/2025).
Alcaldía de Cali, «Inaugurado el Festival Graficalia para llenar de colores la ciudad» (cali.gov.co/pazycultura/publicaciones/173080, 29/11/2022).$t$
where id = 'af628f01-62f7-45ff-b803-661ce4b0fbcc';

-- ---------------------------------------------------------------------------
-- 2. Los teatros del centro y la costumbre de encontrarse
-- ---------------------------------------------------------------------------
update public.learn_entries set
  content_simple = 'Tres teatros a pocas cuadras —de gala, de herradura y de laboratorio— explican por qué el centro de Cali sigue siendo un lugar para encontrarse.',
  content_full = $t$En el centro de Cali el teatro es casi una costumbre de barrio: en pocas cuadras se cruzan tres maneras muy distintas de entender el escenario.

El Teatro Municipal Enrique Buenaventura abrió en 1927, después de varios años de obra. Su sala, con frisos y cornisas de guirnaldas doradas, lo volvió una joya de la arquitectura caleña. Fue declarado Monumento Nacional en 1982 y la Alcaldía anunció una restauración integral antes de su centenario, en 2027.

A pocas cuadras, el Teatro Jorge Isaacs se inauguró en 1931 en homenaje al autor de María. Tiene aire de neoclásico francés: guirnaldas, capiteles, el escudo de Cali en lo alto y, en un friso, la imagen de Isaacs. Por dentro, una platea y tres palcos en forma de herradura. Es Monumento Nacional y queda junto al Bulevar del Río, el corredor que hoy conecta también La Merced, La Ermita y la Plaza de Cayzedo.

La tercera parada no es un edificio de gala sino una idea. El Teatro Experimental de Cali (TEC) nació en 1955 en la Escuela Departamental de Teatro y, con Enrique Buenaventura, se volvió referente de la creación colectiva en América Latina. En 1980 recibió el premio Casa de las Américas por la creación colectiva Historia de una bala de plata.

Un teatro de gala, uno de herradura y uno de laboratorio: entre los tres se entiende por qué el centro sigue siendo un lugar para encontrarse alrededor de una función.$t$,
  sabias_que = array[
    '¿Sabías que el Teatro Municipal lleva el nombre del dramaturgo Enrique Buenaventura?',
    '¿Sabías que en la fachada del Teatro Jorge Isaacs están el escudo de Cali y, en un friso, la imagen del autor de María?',
    '¿Sabías que el Teatro Experimental de Cali recibió en 1980 el premio Casa de las Américas por Historia de una bala de plata?'
  ],
  trivia = $t${"question": "¿En qué año abrió sus puertas el Teatro Municipal de Cali?", "options": ["1927", "1931", "1955", "1982"], "correctIndex": 0, "feedback": "En 1927. El Teatro Jorge Isaacs llegó en 1931 y el TEC nació en 1955."}$t$::jsonb,
  fuentes = $t$Alcaldía de Cali, «Teatro Municipal Enrique Buenaventura: 97 años de historia y un futuro renovado con su restauración integral» (cali.gov.co/publicaciones/183986).
Alcaldía de Cali, «Alcalde Eder confirma restauración del Teatro Municipal Enrique Buenaventura previo a sus 100 años en 2027» (cali.gov.co/publicaciones/191788).
Alcaldía de Cali (IDESC), ficha turística RT-18 (idesc.cali.gov.co/download/turismo/recursos_zonas/RT-18-C03p.pdf).
Alcaldía de Cali (IDESC), ficha de Bien de Interés Cultural BICN-07-1 (idesc.cali.gov.co/download/bic_2014/BICN-07-1.pdf).
Colombia Travel, «Teatro Jorge Isaacs».
Portal Latinoamericano USP, «Teatro Experimental de Cali» (sites.usp.br/portalatinoamericano).
Latin American Theatre Review (University of Kansas), reseña del IV Festival del Nuevo Teatro Colombiano, 1980.$t$
where id = '255a1187-2016-47dc-a778-ce0744ec336c';

-- ---------------------------------------------------------------------------
-- 3. El río Cali
-- ---------------------------------------------------------------------------
update public.learn_entries set
  content_simple = 'El río Cali baja de los Farallones y cruza la ciudad: seguirlo es leer Cali por capas.',
  content_full = $t$El río Cali nace en el Alto del Buey, dentro del Parque Nacional Natural Farallones de Cali, a unos 4.000 metros de altura, y recorre unos 50 kilómetros hasta desembocar en el río Cauca. Por el camino lo alimentan, entre otros, el Pichindé, el Felidia, el Aguacatal y la microcuenca El Cabuyal. Es uno de los siete ríos que atraviesan Cali y de sus aguas se abastece la Planta Río Cali del acueducto de la ciudad.

En el centro, el río dejó de ser paisaje y se volvió lugar. El Bulevar del Río se inauguró en mayo de 2013 sobre la Avenida Colombia y conecta sitios históricos como La Merced, La Ermita, la Plaza de Cayzedo y el Teatro Jorge Isaacs; hoy es uno de los puntos de encuentro más concurridos para caleños y visitantes.

Las obras también removieron la memoria. Entre 2013 y 2014, mientras se trabajaba en el bulevar, aparecieron cinco arcos subterráneos a unos tres metros de profundidad: huellas del llamado puente del río Nuevo, un brazo del río Cali que desapareció bajo un cruce pavimentado.

Por eso seguir el río es leer la ciudad por capas: la montaña que da el agua, el agua que se bebe, los puentes, las iglesias y los teatros que se asoman a la orilla, y lo que todavía duerme bajo el pavimento.$t$,
  fuentes = $t$Alcaldía de Cali, «Bulevar del Río, sitio de encuentro favorito para propios y visitantes» (cali.gov.co/gobierno/publicaciones/169009).
Alcaldía de Cali (IDESC), ficha turística RT-12 (idesc.cali.gov.co/download/turismo/recursos_zonas/RT-12-C03p.pdf).
Alcaldía de Cali, «A Cali la atraviesan 7 ríos, ¿conocés cuáles son?» (cali.gov.co/gobierno/publicaciones/150131).
Alcaldía de Cali (Dagma), «Buscan salvar el río Cali» (cali.gov.co/dagma/publicaciones/44945).$t$
where id = '84183c29-9042-4769-b22f-eaf18857b838';

-- ---------------------------------------------------------------------------
-- 4. Las aves urbanas
-- ---------------------------------------------------------------------------
update public.learn_entries set
  content_simple = 'Cali tiene cientos de especies de aves y varios lugares para mirarlas y escucharlas sin salir de la ciudad.',
  content_full = $t$Cali tiene fama de ciudad verde, pero su otro título suena mejor: ciudad de las aves. En 2024 recibió ese reconocimiento de American Bird Conservancy y Environment for the Americas. Un diagnóstico ambiental de 2017 del Dagma y la Universidad del Valle contó 604 especies, repartidas en 21 órdenes y 63 familias; comunicados más recientes de la Alcaldía hablan de más de 560. El número cambia con el año y con la forma de contar, pero el orden de magnitud es el mismo: cientos de especies viven a pocos kilómetros del centro.

Ese conocimiento no es solo de científicos. Cada año, el Censo de Aves de Santiago de Cali invita a salir una mañana a contar lo que se ve; en una de sus ediciones se registraron unas 206 especies urbanas y participaron más de 200 personas.

Y hay sitios donde la banda sonora se nota. En el Ecoparque Lago de las Garzas se han identificado más de 140 especies, y en el Corazón de Pance se registraron cerca de 100, casi el 18 % de las que se reportan en la ciudad. El Jardín Botánico, según las autoridades de turismo, también es un buen lugar para observar.

Mirar aves cambia el ritmo del recorrido: invita a escuchar, esperar y notar la relación entre árboles, agua y vida urbana. Y tiene una regla simple: observar sin alimentar, perseguir ni asustar a las aves.$t$,
  sabias_que = array[
    '¿Sabías que un diagnóstico de 2017 del Dagma y la Universidad del Valle contó 604 especies de aves en Cali?',
    '¿Sabías que en el Corazón de Pance se registraron cerca de 100 especies, casi el 18 % de las de la ciudad?',
    '¿Sabías que en el Ecoparque Lago de las Garzas se han identificado más de 140 especies de aves?'
  ],
  fuentes = $t$Alcaldía de Cali, «Cali actualiza su censo urbano de aves» (cali.gov.co/dagma/publicaciones/164667).
Alcaldía de Cali, «Corazón de Pance alberga casi el 20% de las especies de aves que habitan en Cali» (cali.gov.co/dagma/publicaciones/174082).
Alcaldía de Cali, «Cali se sigue consolidando como paraíso mundial de avistamiento de aves» (cali.gov.co/boletines/publicaciones/189558).
Alcaldía de Cali, «En el Parque de la Biodiversidad COP16 se abrió el XI Censo de Aves de Santiago de Cali» (cali.gov.co/publicaciones/189188).
Alcaldía de Cali, «‘Cali, Ciudad de las Aves’: un reconocimiento a la biodiversidad y conservación ambiental» (cali.gov.co/turismo/publicaciones/183559).
Diagnóstico ambiental Dagma–Universidad del Valle (2017), citado por la Alcaldía.$t$
where id = '21d4b4f9-4515-48bc-a69d-bc13ea56b3e4';

-- ---------------------------------------------------------------------------
-- 5. El Ferrocarril del Pacífico (enlazado al nuevo sitio s141)
-- ---------------------------------------------------------------------------
update public.learn_entries set
  site_ids = array['s141'],
  content_simple = 'El Ferrocarril del Pacífico acercó a Cali con Buenaventura entre 1878 y 1915 y dejó una estación que hoy es Monumento Nacional.',
  content_full = $t$Cali no amaneció conectada al mar. Durante buena parte del siglo XIX, el valle del río Cauca miraba hacia Buenaventura como quien mira una promesa difícil: cerca en el mapa, lejana en el cuerpo. Para sacar productos al Pacífico había que cruzar la cordillera Occidental por caminos duros, con mulas, cargueros y vapores por el río. El Centro Virtual Isaacs, de la Universidad del Valle, cuenta que de Cali a Buenaventura, en el mejor de los casos, el trayecto podía tardar unos veinte días.

Por eso el Ferrocarril del Pacífico fue más que una obra de transporte: fue una apuesta de región. La construcción comenzó en 1878, bajo la dirección del ingeniero Francisco Cisneros, y en 1882 se inauguró el primer tramo, entre Buenaventura y Córdoba. Después vinieron décadas de avance lento, falta de dinero y guerras civiles; el tren llegó a Dagua en 1909, a Yumbo en 1912 y a Cali en 1915. Se cuenta que el 1 de enero de 1915 se oyeron por primera vez en la ciudad los pitos del tren que venía del puerto. La vía completa mide cerca de 175 kilómetros.

Lo que ese trazado hizo posible fue enorme. Con la apertura del Canal de Panamá en 1914, el circuito Cali–Buenaventura se volvió una unidad económica decisiva: por allí circularon café, ganado y carbón, y entraron mercancías, maquinaria e ideas nuevas. El ferrocarril siguió creciendo hacia Palmira, Buga, Tuluá, Cartago y Popayán, adonde llegó en 1925, y para 1930 era el más extenso del país. En los pueblos, el tren marcaba horarios, traía noticias y hacía visible una región conectada.

La Estación del Ferrocarril de Cali que hoy conocemos es de una etapa posterior. La idea de una gran estación «acorde con las aspiraciones de la ciudad» venía de 1927; se hizo un concurso en 1945 y la obra, iniciada en 1949, siguió un diseño del arquitecto payanés Hernando González. Tiene un cuerpo central dominante, dos alas laterales, un gran vestíbulo y un andén cubierto de unos 157 metros hacia la vía. En el vestíbulo, dos murales de Hernando Tejada cuentan la historia de la región con la llegada del ferrocarril como punto culminante. Fue declarada Monumento Nacional en 1995.

Con el tiempo, el relato cambió. Las carreteras, los camiones y los problemas administrativos fueron desplazando al tren; no hubo una sola causa ni un día de quiebre, sino una sustitución lenta de hábitos y prioridades.

Hoy la estación permite mirar esa historia sin nostalgia fácil. Frente a ella se abre la Avenida de las Américas, y alrededor quedan los rastros del antiguo corredor férreo. Observarla es recordar que Cali creció mirando hacia el Pacífico, y que durante décadas el sonido de un tren ayudó a acercar la ciudad al mar.$t$,
  sabias_que = array[
    '¿Sabías que el tren llegó a Cali en 1915, más de tres décadas después de inaugurado su primer tramo desde Buenaventura?',
    '¿Sabías que la Estación del Ferrocarril de Cali mide unos 157 metros de largo por el lado de la vía?',
    '¿Sabías que la estación fue declarada Monumento Nacional mediante el Decreto 1802 de 1995?',
    '¿Sabías que en el vestíbulo de la estación hay dos murales de Hernando Tejada sobre la historia de la región y la llegada del ferrocarril?'
  ],
  trivia = $t${"question": "¿En qué año llegó el Ferrocarril del Pacífico a Cali?", "options": ["1915", "1882", "1925", "1930"], "correctIndex": 0, "feedback": "Llegó a Cali en 1915. Antes hubo tramos parciales, como Buenaventura–Córdoba en 1882, y después la red se extendió hacia otros municipios del Valle y hacia Popayán."}$t$::jsonb,
  cta = $t$La próxima vez que pases cerca de la antigua estación, mirá su volumen central, el andén cubierto y la relación con la Avenida de las Américas: ahí todavía se puede leer una parte de la Cali que quiso acercarse al Pacífico. La estación queda en el mapa de Andanzas GO.$t$,
  fuentes = $t$Alberto Isaza Gil, «El Ferrocarril del Pacífico», Centro Virtual Isaacs, Universidad del Valle: https://cvisaacs.univalle.edu.co/historia-del-valle-del-cauca/el-ferrocarril-del-pacifico/
«Ferrocarril del Pacífico (1872-1927)», Banrepcultural / Banco de la República: https://www.banrepcultural.org/ferrocarriles/secciones/ferrocarril_pacifico.htm
«Ferrocarriles en Colombia 1836-1930», Credencial Historia, Banrepcultural: https://www.banrepcultural.org/biblioteca-virtual/credencial-historia/numero-257/ferrocarriles-en-colombia-1836-1930
«BIC N-14 Estación del Ferrocarril», Departamento Administrativo de Planeación Municipal de Cali, Plan Especial de Protección del Patrimonio Inmueble: https://idesc.cali.gov.co/download/bic/BICN-14.pdf
Jaime Andrés Collazos-Rodríguez y Arley Barandica-Villegas, «Historia del Banco de la República en Cali y el establecimiento de los principales pilares bancarios de la ciudad a finales…», Banco de la República: https://www.banrep.gov.co/es/historia-del-banco-republica-cali-y-el-establecimiento-principales-pilares-bancarios-ciudad-finales$t$
where id = '4f619916-fa81-4b6d-bea6-ffe7393de94e';

-- ---------------------------------------------------------------------------
-- 6. La Hacienda El Paraíso
-- ---------------------------------------------------------------------------
update public.learn_entries set
  content_simple = 'Cerca de El Cerrito, una casa de hacienda del siglo XIX es hoy casa museo y el escenario que inspiró la novela María, de Jorge Isaacs.',
  content_full = $t$Cuando se viaja de Cali hacia el norte del Valle, poco antes de llegar a El Cerrito, aparece una hacienda de paredes blancas, techos de teja y corredores largos rodeados de samanes. Se llama El Paraíso y es, a la vez, un lugar real y un escenario de ficción.

Es una casa típica de las haciendas grandes de la región: muros gruesos, techos altos y corredores pensados para sobrellevar el calor del valle del río Cauca. A mediados del siglo XIX perteneció a la familia de Jorge Isaacs, el escritor nacido en Cali en 1837, que pasó temporadas allí. Esa experiencia, sumada a los relatos familiares y al paisaje del valle, quedaría después convertida en literatura.

Isaacs escribió María en la década de 1860, y la novela se publicó en 1867. Cuenta la historia de Efraín, hijo de hacendados, y de su prima María, criada en la misma casa, cuyo amor se ve interrumpido por la enfermedad de ella y el viaje de él a estudiar medicina en Londres. Es una historia sencilla, pero escrita con tal sensibilidad por el paisaje —el valle, los cafetales, el río, las montañas— que la convirtió en una de las obras fundacionales del romanticismo hispanoamericano.

La casa siguió su propia vida. En 1953 el departamento del Valle del Cauca la adquirió para conservarla como patrimonio, y el 30 de diciembre de 1959 fue declarada Monumento Nacional. Hoy es casa museo y la administra el Instituto para la Investigación y la Preservación del Patrimonio Cultural y Natural del Valle del Cauca (Inciva), que la presenta como un lugar donde la historia de una familia de hacendados y la ficción de una novela se mezclan.

Por eso, más que un monumento a un solo hombre, El Paraíso funciona como testimonio de cómo el paisaje del Valle —sus cafetales, sus ríos, sus haciendas— terminó convertido en una de las historias de amor más leídas del continente.$t$,
  sabias_que = array[
    '¿Sabías que Jorge Isaacs empezó a escribir "María" mientras trabajaba como subinspector de caminos entre Buenaventura y Cali?',
    '¿Sabías que "María" se publicó en 1867?',
    '¿Sabías que el departamento del Valle del Cauca adquirió la Hacienda El Paraíso en 1953 y que fue declarada Monumento Nacional el 30 de diciembre de 1959?'
  ],
  trivia = $t${"question": "¿En qué año se publicó por primera vez la novela \"María\", de Jorge Isaacs?", "options": ["1867", "1854", "1895", "1959"], "correctIndex": 0, "feedback": "En 1867. La Hacienda El Paraíso, en El Cerrito, está asociada a esa historia."}$t$::jsonb,
  cta = $t$Si tu plan te lleva hacia El Cerrito, la Hacienda El Paraíso se visita como casa museo. Antes de ir, confirmá horarios y condiciones de visita con el Inciva: son una parada distinta para conocer el lado literario del Valle.$t$,
  fuentes = $t$Gobernación del Valle del Cauca, «Hacienda El Paraíso»: https://www.valledelcauca.gov.co/jorge_isaacs/publicaciones/64546/hacienda-el-paraiso/
INCIVA, «Hacienda El Paraíso - El Cerrito»: https://www.inciva.gov.co/patrimonios-turisticos---v2/hacienda-el-paraiso---el-cerrito
Universidad del Valle, «Biografía de Jorge Isaacs»: https://jorgeisaacs.univalle.edu.co/biografia/
WMagazín, «La novela María, de Jorge Isaacs, 150 años del clásico del Romanticismo hispanoamericano»: https://wmagazin.com/maria-150-anos-del-clasico-del-romanticismo-hispanoamericano/$t$
where title = 'La Hacienda El Paraíso: la casa que se volvió novela';

-- ---------------------------------------------------------------------------
-- 7. Cocinas de plaza (sin nombres de personas: no hay consentimiento)
-- ---------------------------------------------------------------------------
update public.learn_entries set
  content_simple = 'En las plazas de mercado, las recetas conviven con consejos, medidas aprendidas y maneras particulares de nombrar los ingredientes.',
  content_full = $t$En la Galería Alameda la ciudad se cuenta por los olores. Según la Alcaldía, empezó como una pequeña plaza donde los productos se vendían en el piso; hoy tiene más de 550 locales y, según la asociación de comerciantes (Asoalameda), recibe más de 10.000 visitantes por semana. El barrio Alameda nació en 1930 y debe su nombre a la abundante arborización de sus calles.

Lo que hace especial a la plaza no son las cifras sino las cocineras. Muchas llevan décadas en el mismo puesto, algunas llegaron cuando la plaza ni siquiera tenía techo y varias aprendieron el oficio de sus padres y madres: la receta no se escribe, se mira, se prueba y se corrige de mano en mano. En marzo de 2026, la Empresa de Desarrollo y Renovación Urbana (EDRU) organizó el encuentro «Voces de la Plaza Alameda» para rendir homenaje a las mujeres que le dan vida y sabor al lugar.

En los puestos conviven sopas, sudados, cocina casera del Cali viejo, sabores del Pacífico y hasta productos del Huila, como almojábanas, achiras, bizcochuelos y quesillo. Cada preparación es técnica, recuerdo familiar y mapa de procedencias: de dónde viene quien cocina y de dónde viene lo que se come.

Comer en la plaza es leer la ciudad desde la cocina.$t$,
  sabias_que = array[
    '¿Sabías que la Galería Alameda empezó como una pequeña plaza donde los productos se vendían en el piso?',
    '¿Sabías que hoy tiene más de 550 locales?',
    '¿Sabías que el barrio Alameda nació en 1930 y debe su nombre a los árboles de sus calles?'
  ],
  fuentes = $t$Alcaldía de Cali, «Los sabores de la icónica galería Alameda» (cali.gov.co/publicaciones/180019, 19/12/2023).
Alcaldía de Cali, «Voces de la Plaza Alameda: homenaje a las mujeres que le dan vida y sabor a Cali» (cali.gov.co/publicaciones/191811, 19/03/2026).
Alcaldía de Cali, «Hace 90 años fue inaugurado uno de los barrios más tradicionales de Cali: Alameda» (cali.gov.co/gobierno/publicaciones/155793, 31/08/2020).$t$
where id = 'b8873518-cdf9-44ce-bff4-94a3fd1a8ae1';

-- ---------------------------------------------------------------------------
-- 8. Las carátulas de salsa (versión corta, sin personas privadas ni cifras sin confirmar)
-- ---------------------------------------------------------------------------
update public.learn_entries set
  content_simple = 'Una carátula de salsa es una pequeña calle de la ciudad que imaginó la música: colores, tipografías y escenas de barrio.',
  content_full = $t$Una carátula de disco es una pequeña calle de la ciudad que imaginó la música: colores, tipografías, fotos de los músicos, escenas de barrio. En la salsa, ese oficio tiene nombres propios.

El diseñador puertorriqueño Izzy Sanabria hizo para la Fania, el sello que marcó la salsa de Nueva York, su logo y las carátulas de varios de los álbumes más recordados, y llegó a ser su director de arte. Un artículo de la Universidad del Valle recuerda que fue Sanabria, junto con Walter Vélez, Charlie Rosario y otros ilustradores de los años sesenta y setenta, quien marcó el nivel del diseño en la salsa, y que después Ron Levine mantuvo ese estándar con muchas de las portadas más apreciadas de la Fania.

Cali guarda esa memoria en casas de melómanos y coleccionistas. La Alcaldía ha contado el caso de un historiador caleño cuya casa funciona como museo discográfico, con más de 50.000 elepés, y de coleccionistas que empezaron con unos pocos discos. Ellos miran con el mismo cuidado la portada y la contraportada, donde figuran los músicos.

Mirar una carátula mientras suena el disco activa dos memorias a la vez: la del oído y la de los ojos.$t$,
  sabias_que = array[
    '¿Sabías que Izzy Sanabria creó el logo de la Fania y varias de sus carátulas más conocidas?',
    '¿Sabías que, según la Alcaldía, en Cali hay una casa convertida en museo discográfico con más de 50.000 elepés?',
    '¿Sabías que los coleccionistas valoran tanto la portada como la contraportada, donde aparecen los músicos?'
  ],
  trivia = $t${"question": "¿Quién creó el logo y varias carátulas famosas de la Fania?", "options": ["Izzy Sanabria", "Ron Levine", "Johnny Pacheco", "Richie Ray"], "correctIndex": 0, "feedback": "Izzy Sanabria. Después Ron Levine mantuvo el nivel de diseño que Sanabria, Walter Vélez y Charlie Rosario ayudaron a marcar."}$t$::jsonb,
  fuentes = $t$Alcaldía de Cali, «Melómanos y coleccionistas preservan la memoria de la salsa en la Sucursal del Cielo» (cali.gov.co/publicaciones/170276, 21/07/2022).
El País Cali, «Izzy Sanabria, la memoria de la Fania»: https://www.elpais.com.co/entretenimiento/cultura/izzy-sanabria-la-memoria-de-la-fania.html
Universidad del Valle, revista Nexus, artículo sobre el diseño de carátulas de salsa: https://nexus.univalle.edu.co/index.php/nexus/article/download/747/870/1782$t$
where id = 'df229ec1-b4eb-4cf9-aa1b-ca6b77126c46';

-- ---------------------------------------------------------------------------
-- 9. Andrés Caicedo (tratamiento sensible: sin método, sin explicaciones y con línea de ayuda)
-- ---------------------------------------------------------------------------
update public.learn_entries set
  content_simple = 'Escritor, cinéfilo y fundador del Cineclub de Cali: Andrés Caicedo contó la ciudad con el ritmo de sus canciones y sus salas de cine.',
  content_full = $t$Andrés Caicedo nació en Cali el 29 de septiembre de 1951 y murió a los 25 años, el 4 de marzo de 1977, el mismo día en que recibió el primer ejemplar impreso de su novela ¡Que viva la música!. Murió por suicidio. En poco más de una década de vida activa dejó una huella honda en la cultura de la ciudad.

Desde niño mostró una obsesión por la lectura, el teatro y el cine, y se vinculó al Teatro Experimental de Cali (TEC), uno de los grupos que renovó el teatro colombiano en esos años. Pero fue el cine el que terminó de definirlo. En 1971 fundó el Cineclub de Cali junto con Luis Ospina, Carlos Mayolo, Ramiro Arbeláez y Hernando Guerrero. Las primeras funciones se hicieron en Ciudad Solar, la casa-comuna de Guerrero, epicentro de la bohemia caleña, antes de que el club pasara por otras salas de la ciudad. Era un grupo de jóvenes cinéfilos que se reunía a ver y discutir películas que casi nunca llegaban a las salas comerciales.

De ese fervor nació, en 1974, la revista Ojo al cine, que Caicedo dirigió con el mismo grupo de amigos. Alcanzó a publicar cinco números en vida, entre 1974 y 1976, y se convirtió en una de las publicaciones de crítica cinematográfica más influyentes del país. Ese círculo de cineastas y críticos —Caicedo, Ospina, Mayolo— es el que después se conoció como el grupo de Cali o Caliwood, asociado a la etiqueta de «gótico tropical»: un cine y una literatura que miraban la fiesta y la decadencia de la ciudad sin idealizarla.

Como escritor, Caicedo publicó poco en vida. Su obra mayor, ¡Que viva la música!, es una novela sobre una joven caleña que recorre la ciudad entre la salsa, el rock, las fiestas y una angustia que no la suelta. Después de su muerte, familiares y amigos reunieron y publicaron cuentos, cartas, guiones y crítica de cine que había dejado inéditos. En 1986, Luis Ospina dirigió el documental Andrés Caicedo: unos pocos buenos amigos, cuyo título retoma una frase que Caicedo había puesto como epígrafe en su novela.

Más allá del mito del joven genio, lo que queda de Caicedo en Cali es la idea de una ciudad que se puede narrar con el ritmo de sus canciones, sus salas de cine y sus tardes de sábado. Esa manera de mirar a Cali —cinéfila, musical, un poco desbordada— sigue siendo una de las formas más reconocidas de contarla.

Si vos o alguien cercano está pasando por un momento muy difícil, no estás solo: en Colombia podés llamar a la Línea 106, gratuita, confidencial y disponible las 24 horas.$t$,
  sabias_que = array[
    '¿Sabías que Andrés Caicedo fundó el Cineclub de Cali en 1971, junto con Luis Ospina, Carlos Mayolo, Ramiro Arbeláez y Hernando Guerrero?',
    '¿Sabías que su revista Ojo al cine, publicada entre 1974 y 1976, alcanzó cinco números en vida de Caicedo y es una de las publicaciones de crítica de cine más influyentes del país?',
    '¿Sabías que el documental Andrés Caicedo: unos pocos buenos amigos (1986), de Luis Ospina, toma su título de una frase que Caicedo puso como epígrafe en su novela?'
  ],
  trivia = $t${"question": "¿Qué fundó Andrés Caicedo en 1971 junto a Luis Ospina, Carlos Mayolo y otros amigos?", "options": ["El Cineclub de Cali", "El Teatro Experimental de Cali", "La revista Ojo al cine", "El Museo Caliwood"], "correctIndex": 0, "feedback": "El Cineclub de Cali, en 1971. La revista Ojo al cine llegó después, en 1974."}$t$::jsonb,
  fuentes = $t$Banco de la República, Enciclopedia Banrepcultural, «Andrés Caicedo Estela»: https://enciclopedia.banrepcultural.org/index.php?title=Andrés_Caicedo_Estela
El Tiempo, «El suicidio de Andrés Caicedo y su obra ¡Que viva la música! cumplen 40 años»: https://www.eltiempo.com/cultura/musica-y-libros/el-suicidio-de-andres-caicedo-y-su-obra-que-viva-la-musica-cumplen-40-anos-64082
Infobae, «Andrés Caicedo: unos pocos buenos amigos, el documental del artista tras 45 años de su muerte»: https://www.infobae.com/america/colombia/2022/03/16/andres-caicedo-unos-pocos-buenos-en-la-cinemateca-por-los-45-anos-de-su-muerte/
Alcaldía de Cali, «A conmemorar los 50 años de la creación del Cine Club de Cali Andrés Caicedo»: https://www.cali.gov.co/cultura/publicaciones/161840/a-conmemorar-los-50-anos-de-la-creacion-del-cine-club-de-cali-andres-caicedo/
Ministerio de Salud y Protección Social, Línea 106: https://minsalud.gov.co/salud/publica/salud-mental/Paginas/linea-106.aspx$t$
where id = '391432ef-4120-4ffb-8357-eb29c057a34c';

-- Comprobación: 9 borradores reescritos, ninguno con notas internas en «fuentes»
do $check$
declare n_rest int; n_borr int;
begin
  select count(*) into n_rest from public.learn_entries where fuentes ilike '%POR VERIFICAR%';
  select count(*) into n_borr from public.learn_entries where status::text = 'draft';
  if n_rest > 0 then raise exception 'Quedan % entradas con notas internas en fuentes', n_rest; end if;
  if n_borr <> 9 then raise exception 'Se esperaban 9 borradores y hay %', n_borr; end if;
end $check$;

commit;
