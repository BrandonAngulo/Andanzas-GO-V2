# Andanzas GO frente a las fuentes oficiales: qué tenemos, qué falta y hacia dónde crecer

Fecha: 22-dic-2026 · Alcance: contraste de lectura (no se escribió nada en la base de datos) · Anexo: [`candidatos-sitios-oficiales.csv`](candidatos-sitios-oficiales.csv)

## 1. En una página

- **Hoy la app tiene 128 sitios publicados** (130 con 2 borradores). Más o menos **85 de ellos** tienen un equivalente en los listados oficiales de Cali; los otros ~43 son sitios que el municipio no lista (escuelas de salsa, bares, parques, experiencias, sedes privadas): ahí está el aporte propio de Andanzas.
- **En lo oficial hay mucho más de lo que mostramos.** Solo en cultura y patrimonio, el municipio publica unos 600 registros puntuales (monumentos, bibliotecas, teatros, BIC de la Nación, haciendas, ecoparques, manifestaciones) y además 9.655 lotes de BIC municipales. Nos faltan, con criterio de «sitio visitable», **unos 80 candidatos de calidad** (CSV adjunto: 38 prioridad A, 42 B, 4 C).
- **La calidad de nuestros datos es buena en lo geográfico y floja en lo que la persona necesita para decidir ir.** De 85 sitios con contraparte oficial, 69 (81 %) coinciden a menos de 50 m. En cambio: accesibilidad 0/128, «por qué ir» 1/128, dirección faltante en 47, horario y tarifa en 36, y unos 50 tipos escritos a mano sin un listado controlado.
- **La oportunidad más rentable no es agregar sitios: es completar los que ya tenemos con datos oficiales** (23 direcciones, 36 datos de accesibilidad) y **ordenar el tipo de sitio**. Después, agregar lo que más calza con la promesa: patrimonio del centro, música y salsa, memoria y barrios.
- **El mapa hoy cuenta la historia del centro y el norte** (45 % de los sitios a menos de 1,5 km de la Plaza de Cayzedo; solo 16 en el oriente y 8 en el sur). Lo oficial permite equilibrarlo, pero **con cuidado**: los recursos turísticos oficiales casi no incluyen el oriente (0 de 59), aunque ahí está el 44 % de las bibliotecas públicas. Ver la adenda en `datos-observatorio-propuesta.md`.

## 2. Qué fuentes se revisaron

| Fuente | Qué es | Estado |
|---|---|---|
| **Geovisor cultural** (Secretaría de Cultura de Cali) | Capas: infraestructura cultural (76), bibliotecas (63), estatuas/monumentos/fuentes (85), manifestaciones del patrimonio inmaterial (20), festivales (52), bienes de interés cultural (BIC) de la Nación (190 inmuebles), BIC municipales (9.655 lotes) | Leído por las mismas capas públicas que alimentan el visor (el visor mismo daba error 502 hoy) |
| **Datos abiertos de Cali** (datos.cali.gov.co) | 239 conjuntos; usé BIC, monumentos, bibliotecas, manifestaciones, turismo, escuelas de salsa, gastronomía, plazas de mercado, cementerios, escenarios deportivos | Descargado |
| **Inventario de turismo** (Secretaría de Turismo) | 59 recursos turísticos con coordenadas; matriz de 89 «íconos de turismo» con horario, precio y accesibilidad (sin coordenadas); turismo rural (42); escuelas de salsa (21); prestadores (691) | Descargado |
| **POT 2014** (IDESC) | 22 BIC de grupo urbano, 31 casas de hacienda, 11 ecoparques, 24 sitios arqueológicos | Descargado |
| **Vive Cali / VisitCali** | Portal turístico: «Imperdibles», directorio, eventos del mes | Página de Vive Cali con error 502 hoy. VisitCali.travel abre, pero es una vitrina editorial, no un listado descargable: sirve para inspirar, no para cruzar |
| **Gobernación del Valle / INCIVA** | Secretaría de Cultura publica normas, convocatorias y un documento «Elementos patrimoniales de los municipios» y los «Vigías del patrimonio»; INCIVA opera los museos departamentales | **No hay un inventario georreferenciado descargable** como el de Cali. Queda como siguiente paso: pedirlo por derecho de petición o consultar el Ministerio de Cultura (BIC y SIMCO) |

Lo que **no** cubre este contraste: Comfandi, universidades y espacios privados (solo aparecen si el municipio los inventarió), ni nada que cuelgue de redes sociales.

> **Cómo se hizo:** emparejamiento automático por cercanía (haversine) y nombre; después corregí a mano los falsos negativos que vi (por ejemplo, «Museo Libre de Arte Público» = nuestro MULI; «Fundación Zoológica de Cali» = nuestro Zoológico; «Centro Cultural Banco de la República» ≈ nuestro Museo del Oro). Los números son una **foto confiable en orden de magnitud**, no una auditoría al detalle. Algunos nombres oficiales llegan con tildes dañadas desde el origen.

## 3. Lo que tenemos y qué tan bien está

### 3.1 Inventario propio (128 publicados)

Tipos más frecuentes: espacio público 10, arte y teatro 10, museo 10, bibliotecas 9, monumento 7, música en vivo 6, centro cultural 6, teatro 6… en total **unos 50 valores distintos de «tipo»**, escritos libremente (a veces «Museo», a veces «Arte y Teatro» para algo que es un teatro).

### 3.2 Completitud de campos (sobre los 128 publicados)

| Campo | Faltan | Lectura |
|---|---|---|
| Accesibilidad (`accessibility_features`) | **128** | Es nuestra promesa de inclusión y no está en ningún sitio |
| «Por qué ir» | **127** | El campo que más se parece a la voz de Andanzas está vacío |
| Reconocimientos | 126 | Aquí caben los BIC y los reconocimientos oficiales |
| Dirección | 47 | **23 se pueden completar** con datos oficiales |
| Horario | 36 | Solo 1 se completa con lo oficial (casi todo lo oficial ya lo teníamos) |
| Tarifa | 36 | Igual: los oficiales nos dan poco más |
| Descripción en inglés | 15 | Pendiente de traducción |
| Coordenadas | 0 vacías | Pero 5 son claramente redondeadas y 3 sitios quedan **fuera de Cali** (Hacienda El Paraíso, Museo de la Caña, Museo Aéreo Fénix, en El Cerrito/Palmira) |

### 3.3 Calidad geográfica contra lo oficial

De los 85 sitios con contraparte:

| Distancia entre nuestro punto y el oficial | Sitios |
|---|---|
| ≤ 50 m | 69 |
| ≤ 150 m | 7 |
| ≤ 400 m | 6 |
| > 400 m | 3 |

Los 3 de más de 400 m **son casi seguro emparejamientos de nombre equivocados, no errores nuestros** (Ciudad Jardín vs. el centro comercial Jardín Plaza; Torre de Cali vs. la torre de la Alcaldía; El Vallado vs. la Central Didáctica). **Vale la pena revisar a mano**, porque podrían ser reales: Espacio T (368 m), Jardín Botánico (290 m), Ecoparque Río Pance (259 m), Colectivo Teatral Infinito (156 m) y Unidad Deportiva Alberto Galindo (129 m). Los sitios grandes (Zoológico, Botánico, ecoparques) pueden diferir porque el oficial marca otra entrada o el centro del predio.

Otros problemas conocidos de coordenadas: Museo La Tertulia y Cinemateca comparten coordenada; Centro Cultural de Cali, Audioteca y Archivo Histórico también (mismo edificio: está bien, pero conviene modelarlo como «sede con salas»).

## 4. Lo que falta, por fuente

(Cifras = registros oficiales del listado; «faltan» ya descuenta nuestros sitios y los falsos negativos corregidos a mano.)

| Fuente | Registros | Ya en Andanzas | Faltan | Qué es lo que falta, en concreto |
|---|---|---|---|---|
| Infraestructura cultural (geovisor) | 76 | 41 | 35 | Museos como Casa Museo de la Ciudad, Centro de Memoria Cultural, Abrakadabra, museos universitarios; teatros como El Telón, LabArCa, Sala Beethoven, Sala Julio Valencia; Centro Cultural Comfandi; ~10 cines en centros comerciales y 5 teatrinos (estos no los recomendaría: son salas de mall) |
| Recursos turísticos (inventario oficial) | 59 | 41 | 18 | Palacio Nacional, Casa Proartes, Casa Arzobispal, Santuario de Fátima, Templo San Fernando Rey, Capilla La Milagrosa, Edificio Coltabaco, Parque La Retreta, Paseo Bolívar, Casa de Hacienda Piedra Grande, Cuadriga Romana, Las Aves del Río |
| Estatuas, monumentos y fuentes | 85 | 21 | 64 | Niche y Trompeta, Efraín y María, Ciudades Confederadas, La Maceta, Homenaje a la India Elena, Árbol de la Vida, el Búho, el Águila… (muchos; elegir los de mayor sentido, ver §5) |
| BIC de grupo urbano (POT) | 22 | 11 | 11 | Bosque Municipal, Parque del Acueducto, Plazoleta del CAM, parques de Versalles, Miraflores, Santa Rosa, El Templete; el Centro Histórico y San Juan Bosco como **zonas** |
| BIC de la Nación (inmuebles) | 39 nombres únicos | ~16 | ~23 | Claustro de San Joaquín, Palacio Nacional de Justicia, Galería de Santa Elena, Estación de Tren de La Viga, Hospital Evaristo García, Plaza de Toros, edificios de Univalle, Edificio Venezolano (143 unidades en el listado: tratar como un solo sitio) |
| Casas de hacienda (POT) | 31 | 0 de 31 | 31 | Menga, Pance, Jauja, Chaparral, El Carmen… Hay que verificar cuáles son visitables: muchas son privadas o restaurantes |
| Bibliotecas de la red pública | 63 | 14 | 49 | Muchas de cabeceras rurales y barrios; útiles para una ruta barrial, no todas como destino |
| Patrimonio inmaterial | 20 reg. / 4 manifestaciones | 1 | 3 | Carnaval del Cali Viejo (17 comunas), Adoración del Niño Dios, Rogativas a la Virgen; Macetas de Alfeñique ya la tenemos |
| Ecoparques | 11 | 4 | 7 | Bataclán, Aguacatal, Cerro de la Bandera, De la Vida, Del Agua Navarro, Pisamos, Villa del Lago |
| Íconos de turismo (matriz) | 89 | 46 | 43 | Incluye **zonas y rutas**, no solo sitios: Vuelta a Occidente (Los Andes, Pichindé, La Leonera, Felidia, El Saladito, La Elvira), Ruta de la Montaña (Villacarmelo, La Buitrera), Calle Novena, Calle Quinta |
| Plazas de mercado | 6 | 2 | 4 | Santa Elena, El Porvenir, Floresta, Alfonso López (la Galería Alameda ya está) |
| Escuelas de salsa (turismo) | 21 | 5 | 16 | Todas las escuelas oficiales que no tenemos: encaja con la promesa de música y baile |
| Turismo rural | 42 | 0 | 42 | Fincas y reservas en 8 corregimientos (Villacarmelo, La Buitrera, La Leonera, La Elvira…). Es **oferta comercial** de prestadores: va a «experiencias», no a «sitios» |
| Cementerios | 10 | 1 | 9 | Solo el Central ya está; el resto son camposantos privados: no recomiendo agregarlos |
| Festivales | 4 festivales / 52 sedes | – | – | No son sitios: son **eventos** (Petronio Álvarez, Danza Folclórica Mercedes Montaño, Macetas, Sucursal Fest) |

**Una lectura útil de los BIC municipales:** los 9.655 lotes patrimoniales se concentran en San Pedro (4.339), San Cayetano (1.208), San Antonio (903), La Merced y Santa Rosa. Allí ya tenemos buena presencia de sitios. **Lo poco cubierto**: San Nicolás (185 lotes BIC, 1 sitio nuestro cerca), La Flora (143, 2) y La Viga en Pance (62, 0).

## 5. Qué sumar y qué no: criterios para el crecimiento

No todo lo oficial es un buen sitio para la app. Un sitio entra si cumple **tres de cuatro**:

1. **Visitable** hoy (hay entrada, horario o acceso público).
2. **Cuenta algo** (hay una historia que cabe en 2-3 frases de la voz de Andanzas).
3. **Conecta** con otros sitios, una ruta, un juego, el diccionario o un evento.
4. **Es seguro y vigente** (BIC en uso, no ruina ni predio privado).

Lo que **no** recomiendo agregar como sitio: cines y teatrinos de centros comerciales, camposantos privados, casas de hacienda privadas sin visita, sitios arqueológicos (hay riesgo de saqueo; son sensibles y no se georreferencian públicamente), establecimientos de comida sin criterio cultural.

Cómo modelarlo según el tipo de registro:

| Tipo de registro oficial | Cómo entra en la app |
|---|---|
| Edificios, museos, teatros, parques con historia | **Sitio** |
| Monumentos y fuentes sueltos | **Parada de ruta** o capa del mapa («arte en el espacio público»), no 64 fichas |
| Sectores urbanos, barrios, corredores (Centro Histórico, San Antonio, Calle Novena, Vuelta a Occidente) | **Ruta o zona** |
| Manifestaciones inmateriales y festivales | **Contenido** («Historias y saberes») y **eventos** |
| Escuelas de salsa, prestadores rurales, organizaciones | **Directorio de agentes** (más adelante) |

## 6. Cómo se alinea con la promesa de valor

Promesa que hoy sostiene la app: **«Descubrí Cali a tu ritmo»** y **«Tu cultura, a la carta»** (cultura, aprender, recorrer, jugar), con el pasaporte y los niveles como motor.

| Parte de la promesa | Qué tenemos | Qué nos dan las fuentes | Brecha |
|---|---|---|---|
| **Descubrir** la ciudad | 128 sitios, fuertes en centro/norte | Cobertura amplia de patrimonio y barrios | Sur y oriente flacos; faltan los BIC más reconocibles (Palacio Nacional, Casa Arzobispal, Claustro de San Joaquín) |
| **Aprender** | Historias y saberes, diccionario | Reseñas históricas, manifestaciones, fechas de declaratoria | Sin conexión sitio→historia: «por qué ir» está casi vacío |
| **Recorrer** (rutas) | 4 de 6 rutas sin paradas que resuelvan (nota del lote editorial) | Corredores, monumentos, zonas | Los monumentos y BIC del listado oficial son **paradas listas** para esas rutas |
| **Jugar** | Banco de 1.224 preguntas | Datos verificables (año, autor, ubicación) por sitio | Cada sitio con ficha oficial puede alimentar preguntas |
| **A tu ritmo / para todas las personas** | Selector de idioma, accesibilidad en la app | **Matriz oficial con accesibilidad para 37 de nuestros sitios** | Nuestro campo está en 0/128: hay que completarlo y verificarlo |
| **Música y salsa** (identidad de Cali) | 6 música en vivo, 4 escuelas | 21 escuelas de salsa, Petronio, Mercedes Montaño | Escuelas y festivales: la mayor veta propia sin explotar |
| **Memoria y barrio** | Pocos | Centro de Memoria Cultural, bibliotecas barriales, ecoparques | Es el puente natural con el oriente y las laderas |

**Dos advertencias sobre la promesa:**

- La app dice que descubre «Cali», pero el contenido oficial **también está sesgado** al centro histórico. Si solo copiamos lo oficial, replicamos ese sesgo. Para el oriente y las laderas hay que sumar **fuentes comunitarias** (bibliotecas, teatrinos, colectivos, ecoparques) y acuerdos con agentes locales.
- Un sitio sin horario o sin dirección rompe la promesa más que un sitio ausente. **Completar antes de agregar.**

## 7. Hoja de ruta propuesta

**Ola 0 · Higiene (sin riesgo, antes o durante la prueba controlada)**
1. Unificar `tipo` en un listado corto y controlado (≈12 valores) y migrar los ~50 actuales.
2. Completar 23 direcciones y 36 datos de accesibilidad con la matriz oficial (con la fuente anotada y revisión humana: el dato oficial no siempre está al día).
3. Revisar a mano las 8 coordenadas dudosas del §3.3 y las 5 redondeadas.
4. Decidir qué hacer con los 3 sitios fuera de Cali (otra región o filtro «Valle»).

**Ola 1 · Los obvios (≈ 38 sitios prioridad A del CSV)**
Patrimonio del centro (Palacio Nacional, Casa Proartes, Casa Arzobispal, Claustro de San Joaquín, Santa Elena), Bosque Municipal y Parque del Acueducto, Centro Cultural Comfandi, salas y teatros del centro y el oeste (Sala Beethoven, Sala Julio Valencia, Teatro El Telón, LabArCa), monumentos de mayor sentido (Niche y Trompeta, Efraín y María, Cuadriga Romana, Las Aves del Río), plazas de mercado. Cada uno entra como **borrador** con «por qué ir» escrito por Andanzas.

**Ola 2 · Estructura nueva**
- Campos nuevos en `sites`: `fuente_oficial`, `id_oficial` (código BIC, ID del geovisor) y `verificado_en`, para mantener el vínculo y poder actualizar.
- Rutas con paradas oficiales (Vuelta a Occidente, Centro Histórico, arte en el espacio público).
- Salsa y festivales: escuelas de salsa como directorio; Petronio, Danza Folclórica y Macetas como eventos recurrentes.

**Ola 3 · Territorio y comunidad**
Bibliotecas y teatrinos barriales, ecoparques, Carnaval del Cali Viejo por comunas, organizaciones y agentes culturales (779 organizaciones y 37 agentes caracterizados), con consentimiento de cada persona/organización.

## 8. Reglas para cuando llegue el momento de agregar

- **Entran como borrador.** Nada se publica sin que lo apruebe quien cura el contenido; no se inventan hechos históricos ni lingüísticos.
- **Cita de fuente visible** (Alcaldía de Santiago de Cali, Datos Abiertos / Geovisor cultural). **Verificar la licencia de cada conjunto** en datos.cali.gov.co antes de reutilizar contenido textual; las coordenadas y nombres son hechos, pero las reseñas históricas sí pueden tener condiciones.
- **No copiar textos oficiales:** reescribirlos en la voz de Andanzas y citar.
- **Todo cambio en la base de producción se muestra primero** con la consulta exacta y se aplica con tu aprobación, como hicimos hasta ahora.
- Los datos oficiales cambian: guardar la fecha de la descarga y revisar cada 6 meses.

## 9. Lo que quedó sin revisar (y qué haría falta)

- **Gobernación del Valle:** no encontré un listado descargable; hay que pedirlo (derecho de petición a la Secretaría de Cultura/INCIVA) o usar el Ministerio de Cultura (BIC nacionales, SIMCO).
- **Vive Cali** y el geovisor en su sitio web respondieron con error al abrirlos hoy; se trabajó con las capas de datos que los alimentan. Si cambia la presentación oficial, conviene volver a mirarlos.
- **Fuentes no oficiales** (Comfandi, universidades, colectivos, Google Places) no se cruzaron aquí. Son las que más ayudarían en el oriente y las laderas.
- Las cifras de «faltan» vienen de un cruce automático corregido a mano solo en los casos obvios; antes de agregar un sitio hay que confirmar a mano que no lo tenemos con otro nombre.
