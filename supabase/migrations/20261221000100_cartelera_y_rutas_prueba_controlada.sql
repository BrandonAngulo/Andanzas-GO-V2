-- 21-dic-2026 — Contenido para la prueba controlada: cartelera de fin de año y rutas.
-- APLICADA el 21-dic-2026 en V3, con la aprobación del dueño.
--
-- Agenda: cada evento se contrastó con al menos dos medios o con su ficha (ViveCali, Semana,
-- Cablenoticias, El País, Occidente, boleterías). Los datos que las fuentes contradicen se dejan
-- en términos prudentes. Hora siempre en hora de Colombia (UTC-5) convertida a UTC.
-- Rutas: solo se usan datos que ya están en la tabla `sites` y en las propias rutas.

begin;

-- ───────────────────────── AGENDA: eventos existentes ─────────────────────────

-- Alumbrado navideño: va hasta el 11 de enero (si no, desaparece de la agenda).
update public.events set
  ends_at = '2027-01-12 04:59+00',
  source_url = 'https://www.vivecali.com/navidad-en-cali/',
  verified_at = now()
where id = 41;

update public.events set
  resumen = 'Del 25 al 30 de diciembre: Salsódromo, Carnaval de Cali Viejo, Súper Concierto, Festival de Orquestas y más.',
  resumen_en = 'December 25–30: Salsódromo, Cali Viejo Carnival, the Super Concert, the Orchestra Festival and more.',
  ends_at = '2026-12-31 04:59+00',
  source_url = 'https://www.cablenoticias.com/noticias/feria-cali-2026-fechas-programacion-oficial-conciertos-eventos-gratuitos',
  verified_at = now()
where id = 42;

update public.events set
  ends_at = '2026-12-25 23:00+00',
  is_free = true,
  source_url = 'https://www.cablenoticias.com/noticias/feria-cali-2026-fechas-programacion-oficial-conciertos-eventos-gratuitos',
  verified_at = now()
where id = 58;

update public.events set
  source_url = 'https://www.vivecali.com/feria-de-cali-2026/',
  verified_at = now()
where id = 57;

update public.events set
  ends_at = '2026-12-27 03:00+00',
  is_free = true,
  source_url = 'https://www.cablenoticias.com/noticias/feria-cali-2026-fechas-programacion-oficial-conciertos-eventos-gratuitos',
  verified_at = now()
where id = 59;

-- Súper Concierto: las fuentes no coinciden en el precio; se quita la cifra y se deja la boletería oficial.
update public.events set
  resumen = 'Oscar D''León, Bobby Cruz, Henry Fiol, Los Van Van, Guayacán Orquesta (40 años), Tito Nieves, Fonseca, Silvestre Dangond y homenaje a Celia Cruz. Con boletería.',
  resumen_en = 'Oscar D''León, Bobby Cruz, Henry Fiol, Los Van Van, Guayacán Orquesta (40 years), Tito Nieves, Fonseca, Silvestre Dangond and a tribute to Celia Cruz. Ticketed.',
  price_min = null,
  is_free = false,
  source_url = 'https://www.cablenoticias.com/noticias/feria-cali-2026-fechas-programacion-oficial-conciertos-eventos-gratuitos',
  verified_at = now()
where id = 60;

-- Cali Viejo: dos medios dicen carrera 8 y uno la calle 25; se deja carrera 8 y se avisa.
update public.events set
  resumen = 'Comparsas, carrozas y personajes tradicionales por la tarde. Gratis. Corfecali confirma el recorrido exacto.',
  resumen_en = 'Parade floats, comparsas and traditional characters in the afternoon. Free. Corfecali confirms the exact route.',
  source_url = 'https://www.cablenoticias.com/noticias/feria-cali-2026-fechas-programacion-oficial-conciertos-eventos-gratuitos',
  verified_at = now()
where id = 61;

update public.events set
  ends_at = '2026-12-31 04:59+00',
  site_id = 's120',
  source_url = 'https://www.cablenoticias.com/noticias/feria-cali-2026-fechas-programacion-oficial-conciertos-eventos-gratuitos',
  verified_at = now()
where id = 62;

update public.events set
  source_url = 'https://www.vivecali.com/event/candlelight-las-cuatro-estaciones-de-vivaldi-en-el-museo-la-tertulia-16-de-enero/',
  verified_at = now()
where id = 63;

update public.events set
  source_url = 'https://www.vivecali.com/event/candlelight-exitos-de-la-salsa-en-el-museo-la-tertulia-30-de-enero/',
  verified_at = now()
where id = 64;

-- ───────────────────────── AGENDA: eventos nuevos ─────────────────────────

insert into public.events
  (titulo, titulo_en, fecha, ends_at, lugar, lugar_en, resumen, resumen_en, site_id, is_free, price_min, price_max,
   organizer, min_age, source_url, verified_at, tags)
values
('Salsódromo 2026: el show de la noche', 'Salsódromo 2026: the night show',
  '2026-12-26 00:00+00', '2026-12-26 03:00+00',
  'Estadio Olímpico Pascual Guerrero', 'Pascual Guerrero Olympic Stadium',
  'Show coreográfico y musical que cierra la jornada del Salsódromo, de 7 a 10 p. m. Con boletería (de $40.000 a $150.000, según los medios).',
  'Choreographic and musical show closing the Salsódromo day, 7 to 10 p.m. Ticketed (about COP 40,000 to 150,000, per local media).',
  's137', false, 40000, 150000, null, null,
  'https://www.cablenoticias.com/noticias/feria-cali-2026-fechas-programacion-oficial-conciertos-eventos-gratuitos', now(), array['feria','salsa']),
('Noche Romántica de Feria: Víctor Manuelle y Anddy Caicedo', 'Feria Romantic Night: Víctor Manuelle and Anddy Caicedo',
  '2026-12-29 01:00+00', null,
  'Arena USC', 'Arena USC',
  'Concierto de salsa romántica con Víctor Manuelle y Anddy Caicedo. Entradas desde $330.400.',
  'Romantic salsa concert with Víctor Manuelle and Anddy Caicedo. Tickets from COP 330,400.',
  null, false, 330400, null, null, null,
  'https://www.vivecali.com/feria-de-cali-2026/', now(), array['feria','salsa']),
('Cali Vive el Flow 2026: Wisin, Gilberto Santa Rosa y De La Ghetto', 'Cali Vive el Flow 2026: Wisin, Gilberto Santa Rosa and De La Ghetto',
  '2026-12-30 02:00+00', null,
  'Estadio Olímpico Pascual Guerrero', 'Pascual Guerrero Olympic Stadium',
  'Noche de música urbana y salsa en el Pascual Guerrero con Wisin, Gilberto Santa Rosa, De La Ghetto y más. Entradas desde $105.000.',
  'A night of urban music and salsa at Pascual Guerrero with Wisin, Gilberto Santa Rosa, De La Ghetto and more. Tickets from COP 105,000.',
  's137', false, 105000, null, null, null,
  'https://www.vivecali.com/feria-de-cali-2026/', now(), array['feria','música']),
('Filarmónica de Cali: concierto de música de plancha', 'Cali Philharmonic: classic ballads concert',
  '2026-12-27 00:00+00', null,
  'Teatro Jorge Isaacs', 'Jorge Isaacs Theater',
  'La Orquesta Filarmónica de Cali interpreta baladas y música de plancha de los años 60, 70 y 80. Regresa por petición del público.',
  'The Cali Philharmonic Orchestra plays 1960s, 70s and 80s ballads. Back by popular demand.',
  's22', null, null, null, null, null,
  'https://www.elpais.com.co/entretenimiento/diciembre-sinfonico-con-la-orquesta-filarmonica-de-cali-agendese-para-los-conciertos-de-navidad-salsa-y-plancha-0156.html', now(), array['música','sinfónico']),
('Homenaje a Enrique Buenaventura: 23 años de su ausencia', 'Tribute to Enrique Buenaventura: 23 years since his passing',
  '2026-12-31 15:00+00', null,
  'Teatro Experimental de Cali, calle 7 #8-63', 'Teatro Experimental de Cali, Calle 7 #8-63',
  'El Teatro Experimental de Cali convoca a celebrar la obra y la memoria de Enrique Buenaventura con poesía, música, baile y teatro. Entrada libre.',
  'The Teatro Experimental de Cali invites you to celebrate the work and memory of Enrique Buenaventura with poetry, music, dance and theater. Free admission.',
  's96', true, null, null, null, null,
  'https://www.tuzonaelite.co/eventos/homenaje-enrique-buenaventura-tec-cali-2026-12-31/enrique-buenaventura-xxiii-aniversario-de-ausencia-fisica', null, array['teatro','memoria']),
('Candlelight: Coldplay y Ed Sheeran', 'Candlelight: Coldplay and Ed Sheeran',
  '2027-01-17 01:15+00', '2027-01-17 02:15+00',
  'Cinemateca del Museo La Tertulia', 'La Tertulia Museum Cinematheque',
  'Canciones de Coldplay y Ed Sheeran interpretadas por el Cuarteto Farallones a la luz de las velas. Edad mínima: 8 años.',
  'Songs by Coldplay and Ed Sheeran played by the Farallones Quartet by candlelight. Minimum age: 8.',
  's45', false, 107000, null, null, 8,
  'https://www.vivecali.com/event/candlelight-coldplay-ed-sheeran-en-la-cinemateca-la-tertulia/', now(), array['música']),
('Candlelight: tributo a Juan Gabriel', 'Candlelight: Juan Gabriel tribute',
  '2027-01-30 23:00+00', '2027-01-31 00:00+00',
  'Cinemateca del Museo La Tertulia', 'La Tertulia Museum Cinematheque',
  'Canciones de Juan Gabriel en versión instrumental, a la luz de las velas. Concierto tributo, no vinculado al artista original.',
  'Juan Gabriel songs in instrumental versions, by candlelight. A tribute concert, not affiliated with the original artist.',
  's45', false, 90000, null, null, null,
  'https://www.vivecali.com/event/candlelight-tributo-a-juan-gabriel-museo-la-tertulia/', now(), array['música']),
('Los Reyes del Humor Cali 2027', 'Los Reyes del Humor Cali 2027',
  '2027-01-31 01:00+00', '2027-01-31 02:00+00',
  'Teatro Calima', 'Calima Theater',
  'Comedia con La Bruja Dioselina, Lucumí, Mono Sánchez y Piroberta. Entradas de $50.000 a $100.000 (más servicio); preventa hasta el 4 de enero.',
  'Comedy night with La Bruja Dioselina, Lucumí, Mono Sánchez and Piroberta. Tickets COP 50,000 to 100,000 (plus service fee); presale until January 4.',
  's41', false, 50000, 100000, null, null,
  'https://boletaenlinea.co/los-eventos/los-reyes-del-humor-cali-2027/', now(), array['humor','teatro']);

-- ───────────────────────── RUTAS ─────────────────────────

-- La Clave del Barrio: las justificaciones estaban corridas respecto a las paradas.
update public.routes set
  justificaciones = array[
    'El Museo de la Salsa guarda más de 40.000 fotografías de la salsa en Cali, tomadas por Carlos Molina padre desde 1968.',
    'La Plazoleta Jairo Varela vuelve espacio público la memoria salsera: una escultura sonora de ocho metros forma la palabra NICHE con trompetas y trombones, y por sus campanas suena música del Grupo Niche.',
    'La Audioteca Municipal, creada en 1996, custodia y divulga material sonoro organizado por géneros.'],
  justificaciones_en = array[
    'The Salsa Museum holds more than 40,000 photographs of salsa in Cali, taken by Carlos Molina Sr. since 1968.',
    'Plazoleta Jairo Varela turns salsa memory into public space: an eight-meter sound sculpture spells NICHE with trumpets and trombones, and Grupo Niche''s music plays through its bells.',
    'The Municipal Audioteca, created in 1996, preserves and shares sound material organized by genre.']
where id = 'ruta1';

-- Fogones de la Memoria: tiene 2 sitios; el tercer reto (panadería) no tenía sitio. Se pasa a recomendación.
update public.routes set
  gamificacion = gamificacion - 2,
  justificaciones = justificaciones[1:2],
  justificaciones_en = justificaciones_en[1:2],
  recomendaciones = recomendaciones || jsonb_build_array(jsonb_build_object(
    'tipo', 'Sabores',
    'titulo', 'Cierra con pandebono',
    'titulo_en', 'Finish with pandebono',
    'descripcion', 'Camino a casa, entra a una panadería tradicional del centro y pide un pandebono recién salido del horno. Su origen está documentado en 1904, en el Convento de la Sagrada Familia, en El Peñón.',
    'descripcion_en', 'On your way home, step into a traditional bakery downtown and ask for a freshly baked pandebono. Its origin is documented in 1904, at the Sagrada Familia Convent in El Peñón.'))
where id = 'ruta6';

-- Naturaleza Urbana: de 5 horas y 4 sitios dispersos (con retos de relleno) a 3 paradas cercanas, con historia.
update public.routes set
  puntos = array['s18','s13','s5'],
  duracion_min = 210,
  completion_status = 'map_ready',
  descripcion = 'Cali no se acaba donde termina el pavimento. En el oeste de la ciudad, el río Cali baja de los Farallones y deja a pocos minutos del centro un bosque seco tropical hecho jardín, un zoológico dentro del cañón del río y un mirador con una de las panorámicas más amplias de la ciudad. Tres paradas, un solo hilo: el agua.',
  descripcion_en = 'Cali does not end where the pavement does. In the west of the city, the Cali River comes down from the Farallones and leaves, minutes from downtown, a tropical dry forest turned garden, a zoo inside the river canyon and a lookout with one of the widest views of the city. Three stops, one thread: water.',
  intro_story = 'El río Cali nace en los Farallones y cruza la ciudad de oeste a este. Hoy lo seguís cuenca arriba: primero el bosque seco que lo acompaña, luego los animales que viven en su cañón, y al final la colina desde donde se ve todo el valle. No hace falta salir de Cali para sentir que se respira distinto.',
  intro_story_en = 'The Cali River is born in the Farallones and crosses the city from west to east. Today you follow it upstream: first the dry forest that borders it, then the animals that live in its canyon, and finally the hill from which the whole valley can be seen. You do not have to leave Cali to feel the air change.',
  justificaciones = array[
    'El Jardín Botánico protege uno de los últimos relictos de bosque seco tropical, un ecosistema muy amenazado, y ayuda a cuidar la cuenca de la que Cali toma buena parte de su agua.',
    'El Zoológico de Cali, fundado en 1969, ocupa más de 25 hectáreas dentro del cañón del río Cali, que lo atraviesa y crea un microclima fresco.',
    'El Monumento a Sebastián de Belalcázar es mirador clásico de la ciudad y también un lugar donde hoy se debate la memoria de la conquista.'],
  justificaciones_en = array[
    'The Botanical Garden protects one of the last remnants of tropical dry forest, a highly threatened ecosystem, and helps protect the watershed that supplies much of Cali''s water.',
    'Cali Zoo, founded in 1969, covers more than 25 hectares inside the Cali River canyon; the river runs through it and creates a cool microclimate.',
    'The Sebastián de Belalcázar Monument is a classic lookout over the city and also a place where the memory of the conquest is debated today.'],
  recomendaciones = jsonb_build_array(
    jsonb_build_object('tipo','Mejor Hora','titulo','Elegí un jueves a domingo','titulo_en','Pick a Thursday to Sunday',
      'descripcion','El Jardín Botánico abre de jueves a domingo, de 9:00 a. m. a 3:00 p. m. (último ingreso hacia las 2:00 p. m.). El Zoológico abre todos los días de 9:00 a. m. a 4:30 p. m. Empezá temprano por el Jardín.',
      'descripcion_en','The Botanical Garden is open Thursday to Sunday, 9:00 a.m. to 3:00 p.m. (last entry around 2:00 p.m.). The Zoo is open daily, 9:00 a.m. to 4:30 p.m. Start early at the Garden.'),
    jsonb_build_object('tipo','Experiencia','titulo','Combo de entradas','titulo_en','Combined tickets',
      'descripcion','Según la información de los sitios, hay un combo Jardín Botánico + Zoológico ($40.000 adultos, $30.000 niños). Confirmá precios y horarios antes de ir: pueden cambiar.',
      'descripcion_en','According to the sites'' information there is a Botanical Garden + Zoo combo (COP 40,000 adults, 30,000 children). Confirm prices and hours before going: they may change.'),
    jsonb_build_object('tipo','Vestuario','titulo','Ropa fresca y tenis','titulo_en','Light clothes and sneakers',
      'descripcion','Hay caminos con pendiente y sombra. Llevá agua, gorra y calzado cómodo; el mirador de Belalcázar es mejor de día.',
      'descripcion_en','There are sloped, shaded paths. Bring water, a hat and comfortable shoes; the Belalcázar lookout is best in daylight.')),
  gamificacion = jsonb_build_array(
    jsonb_build_object('id','chal-ruta4-1','type','TRIVIA','title','El bosque que sobrevive','title_en','The forest that survives',
      'instruction','Recorré el jardín y buscá un samán, un guayacán o una orquídea. Fotografiá su copa y contá cuántas mariposas o aves ves en cinco minutos. Luego respondé.',
      'instruction_en','Walk through the garden and find a samán, a guayacán or an orchid. Photograph its canopy and count how many butterflies or birds you see in five minutes. Then answer.',
      'points_reward',150,
      'connection_story','Estás en el Jardín Botánico de Cali, en la cuenca media del río Cali. Aquí sobrevive uno de los últimos relictos del bosque seco tropical, donde crecen samanes, guayacanes y orquídeas.',
      'connection_story_en','You are at the Cali Botanical Garden, in the middle basin of the Cali River. One of the last remnants of tropical dry forest survives here, with samán trees, guayacanes and orchids.',
      'completed_message','¡Has reconocido un bosque que casi no queda!','completed_message_en','You have recognized a forest that is almost gone!',
      'quiz_data', jsonb_build_object(
        'question','¿Qué ecosistema amenazado protege el Jardín Botánico de Cali?',
        'question_en','Which threatened ecosystem does the Cali Botanical Garden protect?',
        'options', jsonb_build_array('Bosque seco tropical','Páramo','Manglar','Selva húmeda del Pacífico'),
        'options_en', jsonb_build_array('Tropical dry forest','Páramo','Mangrove','Pacific rainforest'),
        'correct_answer','Bosque seco tropical','correct_answer_en','Tropical dry forest',
        'fun_fact','Alberga más de 190 especies de plantas, cerca de cien de mariposas y unas 120 de aves.',
        'fun_fact_en','It is home to more than 190 plant species, about a hundred butterflies and some 120 birds.')),
    jsonb_build_object('id','chal-ruta4-2','type','TRIVIA','title','El río dentro del zoológico','title_en','The river inside the zoo',
      'instruction','Buscá el cauce del río Cali dentro del zoológico y notá cómo cambia la temperatura bajo los árboles. Luego respondé.',
      'instruction_en','Find the Cali River channel inside the zoo and notice how the temperature changes under the trees. Then answer.',
      'points_reward',150,
      'connection_story','Del Jardín Botánico pasás al Zoológico de Cali, fundado en 1969, dentro del cañón del río Cali: más de 25 hectáreas de selva tropical recreada con fauna colombiana y sudamericana.',
      'connection_story_en','From the Botanical Garden you move on to Cali Zoo, founded in 1969, inside the Cali River canyon: more than 25 hectares of recreated tropical forest with Colombian and South American fauna.',
      'completed_message','¡Has seguido el río hasta su cañón!','completed_message_en','You have followed the river into its canyon!',
      'quiz_data', jsonb_build_object(
        'question','¿Qué río atraviesa el Zoológico de Cali y crea un microclima fresco?',
        'question_en','Which river runs through Cali Zoo and creates a cool microclimate?',
        'options', jsonb_build_array('Río Cali','Río Pance','Río Cauca','Río Meléndez'),
        'options_en', jsonb_build_array('Cali River','Pance River','Cauca River','Meléndez River'),
        'correct_answer','Río Cali','correct_answer_en','Cali River',
        'fun_fact','El zoológico tiene un programa exitoso de reproducción de nutrias gigantes.',
        'fun_fact_en','The zoo runs a successful giant otter breeding program.')),
    jsonb_build_object('id','chal-ruta4-3','type','TRIVIA','title','La estatua que señala al Pacífico','title_en','The statue pointing to the Pacific',
      'instruction','Desde el mirador, ubicá en el horizonte la dirección hacia la que señala la estatua y leé la placa que reconoce a los pueblos indígenas. Luego respondé.',
      'instruction_en','From the lookout, find on the horizon the direction the statue points to and read the plaque that recognizes Indigenous peoples. Then answer.',
      'points_reward',150,
      'connection_story','Terminás en una colina del oeste, con una de las panorámicas más amplias de Cali. La estatua de Belalcázar, inaugurada en 1937 por los 400 años de la ciudad, también es hoy un lugar donde se debate cómo recordamos la conquista.',
      'connection_story_en','You end on a hill in the west, with one of the widest views of Cali. The Belalcázar statue, unveiled in 1937 for the city''s 400th anniversary, is also today a place where we debate how the conquest is remembered.',
      'completed_message','¡Has visto Cali desde arriba y con memoria!','completed_message_en','You have seen Cali from above, with memory!',
      'quiz_data', jsonb_build_object(
        'question','¿En qué año se inauguró la estatua de Belalcázar?',
        'question_en','In what year was the Belalcázar statue unveiled?',
        'options', jsonb_build_array('1910','1937','1956','1971'),
        'options_en', jsonb_build_array('1910','1937','1956','1971'),
        'correct_answer','1937','correct_answer_en','1937',
        'fun_fact','La escultura se hizo en España y llegó a Cali a lomo de mula desde Buenaventura.',
        'fun_fact_en','The sculpture was made in Spain and reached Cali on muleback from Buenaventura.')))
where id = 'ruta4';

commit;
