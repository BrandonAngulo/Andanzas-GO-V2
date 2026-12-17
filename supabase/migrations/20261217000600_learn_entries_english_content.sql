-- APLICADA en producción (V3) el 17-dic-2026 con el visto bueno del dueño (después de 20261217000500).
-- Versión en inglés de las 17 historias publicadas. Solo escribe columnas *_en; no toca el español.
-- Las fuentes (campo «fuentes») se dejan en su idioma original.

begin;

-- 1. ¿De dónde salió el cholado?
update public.learn_entries set
  title_en = 'Where does the cholado come from?',
  content_full_en = $t$From Jamundí, not from Cali. The cholado—that glass of shaved ice drenched in colorful syrup, loaded with fruit, condensed milk and a wafer—is the most refreshing drink in the Valle, and its homeland is Jamundí, the town just south of Cali, which even has a Cholado Park.

It was born in the Bonilla family. The story goes that doña Rosina shaved blocks of ice and sold them with lemon and honey to support her family; her son, Héctor Samuel Bonilla, kept transforming that shaved ice—first he called it "Las tres niñas" ("The Three Girls"), with pineapple, lulo and lemon; then he added the colorful syrup. Because it was perfect for the fierce thirst of a hangover (a "guayabo"), at first people called it "el mataguayabo" ("the hangover killer"). In the late 1980s, one of the sons moved to Cali, set up his stand at the Canchas Panamericanas, advertised it even in movie theaters, and made it famous.

The name has its charm: they say "cholado" comes from joining "cholos"—a tribute to the Indigenous and mestizo population—with "helado" (ice cream) or "raspado" (shaved ice). And once again, as with salsa or chontaduro, Cali took something that wasn't born here and made it so much its own that today it is impossible to picture the city without a cholado in hand under the blazing sun. Behind every glass there is a family that lives from it; so much so that in Jamundí they set up a "Cholado Makers' School" so the tradition isn't lost.$t$,
  sabias_que_en = array[
    $q$Did you know that the cholado wasn't born in Cali but in Jamundí?$q$,
    $q$Did you know that at first it was called "el mataguayabo" because it was a cure for hangovers?$q$,
    $q$Did you know that in Jamundí they made the biggest cholado in the world, weighing more than a ton?$q$
  ],
  cta_en = $t$In Cali you can find it ice-cold at the Canchas Panamericanas or on the Bulevar del Río. It is the sweet stop on the Salsa and Flavor Route.$t$
where id = '400f1c86-4614-4b0d-b09b-36c3f7f490bc';

-- 2. ¿Por qué a Cali le dicen «la sucursal del cielo»?
update public.learn_entries set
  title_en = $t$Why is Cali called "the branch of heaven"?$t$,
  content_full_en = $t$For three reasons that embrace each other: an eternal-summer climate with that breeze that comes down from the Farallones at dusk; the warmth of people who welcome a stranger as if they had known them all their lives; and a song that turned the nickname into a vow. In 1984, Grupo Niche closed "Cali Pachanguero" by calling Cali "la sucursal del cielo" (the branch of heaven), and the name never came off.

But the phrase is older than the song, and it has a birth that almost nobody knows: the Church. In 1948, Cali hosted the Bolivarian Eucharistic Congress, a gigantic event that raised El Templete, in the south of the city, and brought pilgrims from half of South America. Tradition says that on the third day—the "White Day"—25,000 children made their first communion, and everyone was asked to dress in white; seeing that white tide, someone said the line that stuck: "this looks like heaven." That is where the idea of Cali as a branch of heaven would have been born. (Careful: don't confuse it with Pope Paul VI's visit, which was something else, in 1968 and in Bogotá.)

Decades later the phrase reappeared in music, but not even about Cali: in 1970, the Venezuelan band Billo's Caracas Boys sang it to Caracas, and even today some people claim it as Caracas'. Until a man from the Chocó, Jairo Varela, picked it up, sat Cali at the same table as Barranquilla, Paris and New York, and nailed it into an anthem that the whole world dances to. He wasn't the first to say it: he was the one who said it so well that nobody can take it from him now.

And that is the beautiful part: the nickname doesn't have one origin, it has three, and everyone claims their own. The Church says it was born of faith; the music lovers say it came from salsa; and any caleño will tell you it is enough to feel the six o'clock breeze. A nickname doesn't belong to whoever says it first, but to whoever makes it their own with the most force—and Cali made it its own three times. It didn't inherit heaven: it claimed it by praying, singing and living.$t$,
  sabias_que_en = array[
    $q$Did you know that "branch of heaven" would have been born in 1948, at a religious congress, when 25,000 children dressed in white looked like heaven on earth?$q$,
    $q$Did you know that before it belonged to Cali, "the branch of heaven" was sung to Caracas?$q$,
    $q$Did you know that Jairo Varela, who made the nickname eternal, was from the Chocó, not from Cali?$q$
  ],
  cta_en = $t$El Templete, where the phrase would have been born, and the Plazoleta Jairo Varela, where it became eternal, are a short walk apart on the Historic Route. Go and stand on both ends of the story.$t$
where id = '4f226fb7-7b37-4b5a-bd92-d859c83b1937';

-- 3. ¿Por qué en Cali se dice «vos» y no «tú»?
update public.learn_entries set
  title_en = $t$Why do people in Cali say "vos" instead of "tú"?$t$,
  content_full_en = $t$Because voseo—addressing the other person as "vos" instead of "tú"—is an old inheritance of Spanish that Cali never let go of. "Vos" existed in Spain before "tú" took over; in the eighteenth century the Spanish switched to "tuteo" and pushed "vos" aside as the speech of "vulgar, ignorant" people. That idea crossed the sea and tried to erase "vos" in the Americas. But in Cali—and in the Valle, Cauca, Antioquia and Nariño—"vos" held on.

And not only "vos": a good part of the caleño accent is fossilized old Spanish. That very caleño "mirá, ve" comes from the sixteenth-century "mirad, ved"; the final "d" fell away over time. And the accent—that "s" that sounds like a "j" between vowels (the famous "vojabés" for "vos sabés"), the "n" that turns into "m" ("pam" for "pan"), the sing-song, unhurried tone—descends mostly from Andalusian, with African contributions that came in through the port of Buenaventura and Quechua words like "chuspa" (bag).

And here is the beautiful part: what was once a reason for mockery is now a reason for pride. The caleña linguist Ana María Díaz Collazos, who has devoted her life to studying it, sums it up like this: voseo became a sign of self-esteem and affirmation. In Cali everyone uses it, from any social class—which says, incidentally, that there was more mixing between classes here than elsewhere. Half a century ago an expert predicted that the caleño "vos" would soon disappear; and there it is, more alive than ever. It is a form the empire wanted to bury and Cali turned into a flag.$t$,
  sabias_que_en = array[
    $q$Did you know that "mirá, ve" comes from the "mirad, ved" of sixteenth-century Spanish?$q$,
    $q$Did you know that "vos" existed in Spain before "tú"? They discarded it there; Cali kept it.$q$,
    $q$Did you know that the caleño accent is a close cousin of Andalusian?$q$
  ],
  cta_en = $t$The whole Andanzas map is written in this voice. If you come from elsewhere, you already know: here people speak to you with "vos", and it is pure affection.$t$
where id = 'd62f7533-72e1-4b4e-a631-174d2b92a071';

-- 4. ¿Por qué la salsa es de Cali, si no nació ahí?
update public.learn_entries set
  title_en = $t$Why is salsa from Cali if it wasn't born there?$t$,
  content_full_en = $t$Because Cali adopted it like nobody else. Salsa was born in New York in the 1960s—with Cuban, Puerto Rican and African roots—and reached Cali through the port of Buenaventura, on the records the sailors brought. From there it climbed into the record shops, onto the radio and, above all, into Barrio Obrero, where neighbors put their speakers out on the sidewalk. Cali didn't invent it: it made it so much its own that it became its world capital.

And it added something that existed nowhere else: its own style of dance, with feet at a crazy speed, spins and acrobatics. Tradition says it was born from an accident: in the 1960s, the music lover Licímaco Paz accidentally played a 33 rpm record at 45, and out came a devilish rhythm; people were fascinated, and neighborhood dancers started competing over who danced fastest and with the most tangled feet. That is how "salsa caleña style" was born.

It is, deep down, the same story as "the branch of heaven": something Cali didn't give birth to, but took up with such devotion that it is now impossible to take away. The caleños didn't just dance salsa: they studied it—music lovers and collectors keep here the largest salsa record archive in the world—taught it in more than a hundred schools, turned it into an industry and even declared it heritage of the city.

Today salsa plays in taxis, in corner stores, in homes. It is celebrated at the Feria de Cali—with its Salsódromo—in the salsotecas of Barrio Obrero, at the Museo de la Salsa and at the Plazoleta Jairo Varela. In Cali, salsa is not a memory: it is a language spoken with the feet.$t$,
  sabias_que_en = array[
    $q$Did you know that salsa came into Cali by ship, through the port of Buenaventura?$q$,
    $q$Did you know that the fast caleño style would have been born from a record accidentally played at the wrong speed?$q$,
    $q$Did you know that Cali keeps the largest salsa record archive in the world?$q$
  ],
  cta_en = $t$Follow its trail on the Salsa and Flavor Route: Barrio Obrero, the Museo de la Salsa and the Plazoleta Jairo Varela.$t$
where id = '392e9075-8761-44dd-9df7-496c6d74ad6f';

-- 5. ¿Qué es el chontaduro y por qué es tan caleño?
update public.learn_entries set
  title_en = 'What is chontaduro, and why is it so caleño?',
  content_full_en = $t$It is the fruit of a Pacific palm (Bactris gasipaes): the size of a peach, orange or red, eaten boiled and served with salt and honey. In Cali you see it on every corner, in the cart or in the "platón" that the vendors carry on their heads. Even the name gives it away: it comes from the Quechua chonta (palm) and "duro" (hard), because it is so hard when raw.

But chontaduro is not a culinary fad: it is ancestral food. Indigenous communities of the Pacific and the Amazon have cultivated it since before the conquest, and Afro communities made it sustenance, symbol and resistance. When you eat a chontaduro in Cali, you are not just tasting a "caleño" fruit: you are tasting the living presence of the Pacific—Black and Indigenous—in the city. Cali is the great market that chontaduro comes down to from Cauca, Chocó and Buenaventura.

And nutritionally it is a beast: they call it "the vegetable egg" because it has so much protein, good fat and vitamins that researchers at the Universidad del Valle have said three chontaduros make a lunch. It also carries a reputation as an aphrodisiac—"the poor man's Viagra"—although science hasn't fully proven it; most likely it improves blood flow, and the rest is up to desire.

Behind every chontaduro there is, almost always, a woman of the Pacific—many from Buenaventura—heir to a tradition of centuries. Cali even built them a monument, "La negra del chontaduro," and dedicated a park to them. That is why eating one here is not just eating: it is biting into a little piece of the Pacific.$t$,
  sabias_que_en = array[
    $q$Did you know that three chontaduros make a lunch? The Universidad del Valle calls it "the vegetable egg" for its nutritional value.$q$,
    $q$Did you know that "chontaduro" comes from Quechua: chonta (palm) + duro (hard)?$q$,
    $q$Did you know that in Cali it is a custom to give chontaduros to patients in the hospital, to help them recover?$q$
  ],
  cta_en = $t$Go to the Galería Alameda and try it from the hands of the Pacific cooks. It is a must-stop on the Salsa and Flavor Route.$t$
where id = '96173669-c873-4290-8b07-55e88c00d214';

-- 6. ¿Qué es una viejoteca (y el agua'e lulo)?
update public.learn_entries set
  title_en = $t$What is a viejoteca (and the agua'e lulo)?$t$,
  content_full_en = $t$A viejoteca is a caleño party for dancing old-guard salsa—"hard salsa," boleros, pachanga—by day or in the afternoon, without staying out all night. They were born in Cali in 1993, at first meant for people over 40 who wanted to return to the music they learned to dance to, and they were so successful that they spread across the whole country.

But the viejoteca has a grandfather: the agua'e lulo (or "agüelulo"). In the sixties and seventies, young caleños threw afternoon parties in their homes without a single drop of liquor—"healthy rumba"—where instead of drinks there was juice, soda and lulo water. They danced salsa there with tremendous intensity; in fact, it was at those agüelulos that caleños began speeding up the records because the music felt slow to them. So the fast style that made Cali famous came, in large part, from the agua'e lulo.

The two things say something lovely about the city: here salsa is not just a nightclub, after-midnight party. It is a family thing, a neighborhood thing, an afternoon thing, for all ages. The agua'e lulo comes back to life every Feria de Cali in Barrio Obrero, with thousands of people dancing in broad daylight. It is proof that here you need neither liquor nor night to have a good time: a good record, a glass of agua'e lulo and the will to move your feet are enough.$t$,
  sabias_que_en = array[
    $q$Did you know that viejotecas were born in Cali, in 1993, and spread from there all over Colombia?$q$,
    $q$Did you know that at the agüelulos no liquor was served? They drank lulo water—hence the name.$q$,
    $q$Did you know that part of the fast style of caleño salsa came out of the agua'e lulo?$q$
  ],
  cta_en = $t$If you come in December, drop by the Agua'e lulo in Barrio Obrero at the Feria de Cali. The rest of the year, salsa is waiting for you on the Salsa and Flavor Route.$t$
where id = '34507db7-fe75-442e-997d-3af829130f21';

-- 7. ¿Quién es el Buziraco?
update public.learn_entries set
  title_en = $t$Who is the Buziraco, the "devil" of Las Tres Cruces?$t$,
  content_full_en = $t$He is the demon of Cali's most famous legend: a being shaped like a giant bat that, they say, tormented the city in the nineteenth century and was trapped on the summit of the Cerro de las Tres Cruces. That is why the three crosses are there: to lock him in. They say his "cell" is right between the second and the third.

The story comes from far away. They say the Buziraco was first worshipped on La Popa hill in Cartagena, until a friar banished him; then he "moved" to Cali. In 1837, when the city was suffering plagues, fires and deaths, two brother friars—the Cuestas—climbed the hill with three guadua-cane crosses to exorcise him. In 1925 an earthquake knocked those crosses down, and people said the Buziraco had broken loose. That is why, in 1937, Father Marco Tulio Collazos ordered the three concrete crosses we see today to be raised—finished in 1938—to lock him in again.

But here is the twist almost nobody tells: the Buziraco probably wasn't any devil. He was an African and Indigenous deity—some link him to Changó, an orisha—to whom enslaved people and native peoples paid homage with drums, dances and offerings. The colonial Church, to erase that spirituality, turned it into a "demon." In other words: the "devil" of the hill is, deep down, the Black and Indigenous faith that the conquest wanted to demonize. The legend is beautiful and frightening, but it is also a document of colonial racism.

Today the hill is a place for sport, faith and postcards; in Holy Week, thousands climb it to pray. And the legend lives on in a joke of the city: they say that if in a nightclub you see a Black man who dances unbelievably but asks you not to look at his feet… careful, it might be Changó.$t$,
  sabias_que_en = array[
    $q$Did you know that the three crosses were raised, according to legend, to "lock up" a demon called Buziraco?$q$,
    $q$Did you know that, according to historians, that "demon" was actually an Afro and Indigenous deity that the colonial Church demonized?$q$,
    $q$Did you know that the legend says the Buziraco came to Cali from La Popa hill, in Cartagena?$q$
  ],
  cta_en = $t$Climb the Cerro de las Tres Cruces—early and with company, it is more enjoyable that way—and look at the city from where, they say, the Buziraco sleeps. It is on the Urban Nature Route.$t$
where id = '0e7417c8-634d-4d6f-8b8e-0edadec8d00c';

-- 8. ¿Quién fue Jovita Feijóo?
update public.learn_entries set
  title_en = 'Who was Jovita Feijóo, the queen of Cali?',
  content_full_en = $t$She was a humble woman—a domestic worker, a washerwoman—who proclaimed herself queen of Cali… and the whole city went along with it. She was born in Palmira on June 6, 1910, arrived in Cali in the 1930s, and although she lived almost in poverty, she walked the streets dressed like a sovereign, in fine clothes given to her by the ladies of high society. She died in 1970 and since then she has been an icon of caleñidad.

It all began in 1937, at a live radio show in the Plaza de Caycedo where ordinary people sang, and whoever sang badly was played a recording of barking dogs as a joke. Jovita sang, they played the dogs… and she kept singing, unfazed, with the dignity of an empress. The hosts found it so funny that they crowned her "Queen of Simpatía" (Charm). That is where the legend was born.

And Jovita took the reign seriously, like a real queen. She led the Cali Viejo parade, had a permanent box at the bullring, took the ceremonial kick-off at the América–Cali classics, sat to the right of the mayors and even received President Rojas Pinilla. Men stepped off the sidewalk to let her pass. Some laughed at her, others adored her; many called her "crazy." But, as her biographer said, you never know whether the crazy one was Jovita or the whole city that accepted her madness.

She died of a heart attack on July 15, 1970, while bathing, in the El Hoyo neighborhood. Her funeral was the largest in the history of Cali: people accompanied her from the Cathedral of San Pedro to the Cementerio Central, escorted by the siren of a fire truck. Today she lives on in a novel by Javier Tafur, in the photographs of Fernell Franco, in a sculpture by Diego Pombo in the Parque de los Estudiantes—now better known as Parque de Jovita—and in the actor who plays her every year at the Feria. In Cali, saying "jovitesco" is like saying "quixotic."$t$,
  sabias_que_en = array[
    $q$Did you know that Jovita's legend began in 1937, when they played barking dogs over her singing and she calmly kept singing?$q$,
    $q$Did you know that her funeral was the largest in the history of Cali?$q$,
    $q$Did you know that Jovita rests in niche 411 of the Cementerio Central?$q$
  ],
  cta_en = $t$Look for her trail across the city: the exhibition at Teatro La Concha, her tomb at the Cementerio Central, her statue in Parque de Jovita. Andanzas will take you.$t$
where id = 'ca244e31-488a-4c89-9acd-87dc6225713c';

-- 9. Murales
update public.learn_entries set
  title_en = 'Murals that change the way you walk the neighborhood',
  content_simple_en = 'A mural can turn an everyday wall into a story, a tribute, a question or a landmark.',
  content_full_en = $t$Walking Cali with your eyes open is walking through a gallery without doors. Murals tell who we are, whom we remember and what we want to change, and behind every wall there is a craft: according to the muralists consulted by El País in 2023, a piece can take days or weeks, with acrylic paint and spray. That report visited places like calle 5 with carrera 5, in San Antonio, and calle 8 with carrera 4, downtown.

The city also supports them. Graficalia, the urban art festival of the Secretariat of Peace and Civic Culture, is presented as a tool for peace and coexistence: its sixth edition, in 2022, had reconciliation as its theme and opened at the Casa de las Memorias del Conflicto y la Reconciliación; in 2025, 15 artists chosen through an open call painted a collective mural of 1,539 square meters between Avenida Circunvalación and the Río Cali water treatment plant.

And some murals are born in the neighborhood. In Siloé, the festival Juntos por La Estrella, promoted by the Tourism Secretariat, reached its second edition in July 2023 with more than 70 graffiti artists, more than 100 houses painted, 30 murals and about 40 families with local sales. You get to the route on the MIO Cable, and the city government presents it as a way to show another face of a territory that for years appeared in the news for violence.

A mural changes over time and always has an author: so when you see one, note when you saw it and who signed it.$t$,
  cta_en = null
where id = 'af628f01-62f7-45ff-b803-661ce4b0fbcc';

-- 10. Teatros
update public.learn_entries set
  title_en = 'The downtown theaters and the habit of gathering',
  content_simple_en = 'Three theaters a few blocks apart—a gala one, a horseshoe one and a laboratory one—explain why downtown Cali is still a place to gather.',
  content_full_en = $t$In downtown Cali, theater is almost a neighborhood habit: within a few blocks, three very different ways of understanding the stage cross paths.

The Teatro Municipal Enrique Buenaventura opened in 1927, after several years of construction. Its hall, with friezes and cornices of golden garlands, made it a jewel of caleño architecture. It was declared a National Monument in 1982, and the city government announced a full restoration ahead of its centennial in 2027.

A few blocks away, the Teatro Jorge Isaacs was inaugurated in 1931 in honor of the author of María. It has a French neoclassical air: garlands, capitals, Cali's coat of arms up high and, on a frieze, the image of Isaacs. Inside, an orchestra level and three horseshoe-shaped boxes. It is a National Monument and sits next to the Bulevar del Río, the corridor that today also connects La Merced, La Ermita and the Plaza de Cayzedo.

The third stop is not a gala building but an idea. The Teatro Experimental de Cali (TEC) was born in 1955 at the Escuela Departamental de Teatro and, with Enrique Buenaventura, became a landmark of collective creation in Latin America. In 1980 it received the Casa de las Américas prize for the collective creation Historia de una bala de plata.

A gala theater, a horseshoe theater and a laboratory theater: among the three you can understand why downtown is still a place to gather around a show.$t$,
  sabias_que_en = array[
    $q$Did you know that the Teatro Municipal is named after the playwright Enrique Buenaventura?$q$,
    $q$Did you know that the façade of the Teatro Jorge Isaacs features Cali's coat of arms and, on a frieze, the image of the author of María?$q$,
    $q$Did you know that the Teatro Experimental de Cali received the Casa de las Américas prize in 1980 for Historia de una bala de plata?$q$
  ]
where id = '255a1187-2016-47dc-a778-ce0744ec336c';

-- 11. Río Cali
update public.learn_entries set
  title_en = 'The Cali River: a city that is also told through water',
  content_simple_en = 'The Cali River comes down from the Farallones and crosses the city: following it is reading Cali in layers.',
  content_full_en = $t$The Cali River rises at Alto del Buey, inside the Farallones de Cali National Natural Park, at about 4,000 meters above sea level, and runs about 50 kilometers until it flows into the Cauca River. Along the way it is fed by, among others, the Pichindé, the Felidia, the Aguacatal and the El Cabuyal micro-basin. It is one of the seven rivers that cross Cali, and the city's Río Cali water plant draws from its waters.

Downtown, the river stopped being scenery and became a place. The Bulevar del Río opened in May 2013 along Avenida Colombia and connects historic sites like La Merced, La Ermita, the Plaza de Cayzedo and the Teatro Jorge Isaacs; today it is one of the busiest meeting points for locals and visitors.

The works also stirred up memory. Between 2013 and 2014, while the boulevard was being built, five underground arches appeared about three meters deep: traces of the so-called puente del río Nuevo, an arm of the Cali River that disappeared under a paved crossing.

That is why following the river is reading the city in layers: the mountain that gives the water, the water people drink, the bridges, the churches and the theaters that look out over its bank, and what still sleeps under the pavement.$t$
where id = '84183c29-9042-4769-b22f-eaf18857b838';

-- 12. Aves
update public.learn_entries set
  title_en = 'Urban birds: another soundtrack of Cali',
  content_simple_en = 'Cali has hundreds of bird species and several places to watch and listen to them without leaving the city.',
  content_full_en = $t$Cali is known as a green city, but its other title sounds better: city of birds. In 2024 it received that recognition from American Bird Conservancy and Environment for the Americas. A 2017 environmental assessment by Dagma and the Universidad del Valle counted 604 species, spread across 21 orders and 63 families; more recent statements from the city government speak of more than 560. The number changes with the year and with the way of counting, but the order of magnitude is the same: hundreds of species live a few kilometers from downtown.

That knowledge isn't only for scientists. Every year, the Bird Census of Santiago de Cali invites people to go out one morning and count what they see; in one of its editions about 206 urban species were recorded and more than 200 people took part.

And there are places where the soundtrack stands out. At Ecoparque Lago de las Garzas more than 140 species have been identified, and at Corazón de Pance nearly 100 were recorded, almost 18% of those reported in the city. The Botanical Garden, according to tourism authorities, is also a good place to watch.

Watching birds changes the pace of a walk: it invites you to listen, wait and notice the relationship between trees, water and urban life. And it has one simple rule: observe without feeding, chasing or frightening the birds.$t$,
  sabias_que_en = array[
    $q$Did you know that a 2017 assessment by Dagma and the Universidad del Valle counted 604 bird species in Cali?$q$,
    $q$Did you know that at Corazón de Pance nearly 100 species were recorded, almost 18% of the city's total?$q$,
    $q$Did you know that more than 140 bird species have been identified at Ecoparque Lago de las Garzas?$q$
  ]
where id = '21d4b4f9-4515-48bc-a69d-bc13ea56b3e4';

-- 13. Ferrocarril
update public.learn_entries set
  title_en = 'The Pacific Railway: the train that brought Cali closer to the sea',
  content_simple_en = 'The Ferrocarril del Pacífico brought Cali closer to Buenaventura between 1878 and 1915 and left behind a station that is now a National Monument.',
  content_full_en = $t$Cali did not wake up connected to the sea. For much of the nineteenth century, the Cauca River valley looked toward Buenaventura the way one looks at a difficult promise: close on the map, far in the body. To get goods out to the Pacific you had to cross the Western Cordillera on hard trails, with mules, porters and river steamers. The Centro Virtual Isaacs of the Universidad del Valle recounts that from Cali to Buenaventura, in the best of cases, the journey could take about twenty days.

That is why the Ferrocarril del Pacífico was more than a transport project: it was a regional bet. Construction began in 1878, under the engineer Francisco Cisneros, and in 1882 the first section opened, between Buenaventura and Córdoba. Then came decades of slow progress, lack of money and civil wars; the train reached Dagua in 1909, Yumbo in 1912 and Cali in 1915. It is said that on January 1, 1915 the whistles of the train from the port were heard in the city for the first time. The complete line is about 175 kilometers long.

What that route made possible was enormous. With the opening of the Panama Canal in 1914, the Cali–Buenaventura circuit became a decisive economic unit: coffee, cattle and coal moved through it, and goods, machinery and new ideas came in. The railway kept growing toward Palmira, Buga, Tuluá, Cartago and Popayán, where it arrived in 1925, and by 1930 it was the longest in the country. In the towns, the train set schedules, brought news and made a connected region visible.

The Cali Railway Station we know today belongs to a later stage. The idea of a grand station "worthy of the city's aspirations" dated from 1927; a competition was held in 1945 and the building, begun in 1949, followed a design by the architect Hernando González, from Popayán. It has a dominant central volume, two side wings, a large lobby and a covered platform about 157 meters long facing the tracks. In the lobby, two murals by Hernando Tejada tell the history of the region, with the arrival of the railway as their high point. It was declared a National Monument in 1995.

Over time, the story changed. Roads, trucks and administrative problems gradually displaced the train; there was no single cause and no single day of rupture, but a slow replacement of habits and priorities.

Today the station lets us look at that history without easy nostalgia. In front of it opens Avenida de las Américas, and around it remain traces of the old rail corridor. Observing it is remembering that Cali grew looking toward the Pacific, and that for decades the sound of a train helped bring the city closer to the sea.$t$,
  sabias_que_en = array[
    $q$Did you know that the train reached Cali in 1915, more than three decades after its first section from Buenaventura opened?$q$,
    $q$Did you know that the Cali Railway Station is about 157 meters long on the track side?$q$,
    $q$Did you know that the station was declared a National Monument by Decree 1802 of 1995?$q$,
    $q$Did you know that in the station lobby there are two murals by Hernando Tejada about the history of the region and the arrival of the railway?$q$
  ],
  cta_en = $t$Next time you pass near the old station, look at its central volume, its covered platform and its relationship with Avenida de las Américas: you can still read a part of the Cali that wanted to move closer to the Pacific there. The station is on the Andanzas GO map.$t$
where id = '4f619916-fa81-4b6d-bea6-ffe7393de94e';

-- 14. Hacienda El Paraíso
update public.learn_entries set
  title_en = 'Hacienda El Paraíso: the house that became a novel',
  content_simple_en = 'Near El Cerrito, a nineteenth-century hacienda house is now a house museum and the setting that inspired Jorge Isaacs''s novel María.',
  content_full_en = $t$When you travel from Cali toward the north of the Valle, shortly before reaching El Cerrito, a hacienda appears with white walls, tile roofs and long corridors surrounded by samán trees. It is called El Paraíso, and it is both a real place and a fictional setting.

It is a typical house of the region's large haciendas: thick walls, high ceilings and corridors designed to cope with the heat of the Cauca River valley. In the mid-nineteenth century it belonged to the family of Jorge Isaacs, the writer born in Cali in 1837, who spent time there. That experience, together with family stories and the landscape of the valley, would later be turned into literature.

Isaacs wrote María in the 1860s, and the novel was published in 1867. It tells the story of Efraín, the son of landowners, and his cousin María, raised in the same house, whose love is interrupted by her illness and his trip to study medicine in London. It is a simple story, but written with such sensitivity to the landscape—the valley, the coffee groves, the river, the mountains—that it became one of the founding works of Spanish-American Romanticism.

The house went on with its own life. In 1953 the department of Valle del Cauca acquired it to preserve it as heritage, and on December 30, 1959 it was declared a National Monument. Today it is a house museum run by the Instituto para la Investigación y la Preservación del Patrimonio Cultural y Natural del Valle del Cauca (Inciva), which presents it as a place where the history of a landowning family and the fiction of a novel blend together.

That is why, more than a monument to a single man, El Paraíso works as a testimony to how the landscape of the Valle—its coffee groves, its rivers, its haciendas—ended up turned into one of the most widely read love stories of the continent.$t$,
  sabias_que_en = array[
    $q$Did you know that Jorge Isaacs began writing "María" while working as a road sub-inspector between Buenaventura and Cali?$q$,
    $q$Did you know that "María" was published in 1867?$q$,
    $q$Did you know that the department of Valle del Cauca acquired Hacienda El Paraíso in 1953 and that it was declared a National Monument on December 30, 1959?$q$
  ],
  cta_en = $t$If your plans take you toward El Cerrito, Hacienda El Paraíso can be visited as a house museum. Before going, confirm hours and visiting conditions with Inciva: it is a different stop for discovering the literary side of the Valle.$t$
where id = '6911b94d-e588-41fe-b257-a63220c32159';

-- 15. Cocinas de plaza
update public.learn_entries set
  title_en = 'Market kitchens: knowledge passed from hand to hand',
  content_simple_en = 'In the market squares, recipes live alongside advice, measures learned by feel and particular ways of naming the ingredients.',
  content_full_en = $t$At the Galería Alameda, the city is told through its smells. According to the city government, it began as a small market where goods were sold on the ground; today it has more than 550 stalls and, according to the merchants' association (Asoalameda), receives more than 10,000 visitors a week. The Alameda neighborhood was born in 1930 and owes its name to the abundant trees along its streets.

What makes the market special is not the numbers but the cooks. Many have spent decades at the same stall, some arrived when the market didn't even have a roof, and several learned the trade from their fathers and mothers: the recipe isn't written down, it is watched, tasted and corrected from hand to hand. In March 2026, the Empresa de Desarrollo y Renovación Urbana (EDRU) organized the gathering "Voces de la Plaza Alameda" to honor the women who give the place its life and flavor.

At the stalls you find soups, sudados, home cooking from old Cali, flavors of the Pacific and even products from Huila, such as almojábanas, achiras, bizcochuelos and quesillo. Each dish is technique, family memory and a map of origins: where the cook comes from and where the food comes from.

Eating at the market is reading the city from the kitchen.$t$,
  sabias_que_en = array[
    $q$Did you know that the Galería Alameda began as a small market where goods were sold on the ground?$q$,
    $q$Did you know that today it has more than 550 stalls?$q$,
    $q$Did you know that the Alameda neighborhood was born in 1930 and owes its name to the trees along its streets?$q$
  ]
where id = 'b8873518-cdf9-44ce-bff4-94a3fd1a8ae1';

-- 16. Carátulas
update public.learn_entries set
  title_en = 'Salsa album covers: a graphic memory to look at and listen to',
  content_simple_en = 'A salsa album cover is a small street of the city imagined by the music: colors, typefaces and neighborhood scenes.',
  content_full_en = $t$An album cover is a small street of the city imagined by the music: colors, typefaces, photos of the musicians, neighborhood scenes. In salsa, that craft has names of its own.

The Puerto Rican designer Izzy Sanabria created for Fania, the label that defined New York salsa, its logo and the covers of several of its most remembered albums, and went on to become its art director. An article from the Universidad del Valle recalls that it was Sanabria, together with Walter Vélez, Charlie Rosario and other illustrators of the sixties and seventies, who set the standard of salsa design, and that later Ron Levine kept that standard alive with many of Fania's most admired covers.

Cali keeps that memory in the homes of music lovers and collectors. The city government has told the story of a caleño historian whose house works as a record museum, with more than 50,000 LPs, and of collectors who started with just a few records. They look with the same care at the front and the back cover, where the musicians are listed.

Looking at a cover while the record plays activates two memories at once: the memory of the ear and the memory of the eyes.$t$,
  sabias_que_en = array[
    $q$Did you know that Izzy Sanabria created the Fania logo and several of its best-known covers?$q$,
    $q$Did you know that, according to the city government, in Cali there is a house turned into a record museum with more than 50,000 LPs?$q$,
    $q$Did you know that collectors value both the front and the back cover, where the musicians appear?$q$
  ]
where id = 'df229ec1-b4eb-4cf9-aa1b-ca6b77126c46';

-- 17. Andrés Caicedo
update public.learn_entries set
  title_en = 'Andrés Caicedo: the writer who filmed Cali with words',
  content_simple_en = 'Writer, film buff and founder of the Cineclub de Cali: Andrés Caicedo told the city with the rhythm of its songs and its movie theaters.',
  content_full_en = $t$Andrés Caicedo was born in Cali on September 29, 1951 and died at 25, on March 4, 1977, the same day he received the first printed copy of his novel ¡Que viva la música! He died by suicide. In little more than a decade of active life he left a deep mark on the culture of the city.

From childhood he showed an obsession with reading, theater and film, and he became involved with the Teatro Experimental de Cali (TEC), one of the groups that renewed Colombian theater in those years. But it was film that finished defining him. In 1971 he founded the Cineclub de Cali with Luis Ospina, Carlos Mayolo, Ramiro Arbeláez and Hernando Guerrero. The first screenings were held at Ciudad Solar, Guerrero's house-commune, an epicenter of Cali's bohemia, before the club moved through other venues in the city. It was a group of young film lovers who gathered to watch and discuss films that almost never reached commercial theaters.

From that fervor, in 1974, came the magazine Ojo al cine, which Caicedo directed with the same group of friends. It managed to publish five issues in his lifetime, between 1974 and 1976, and became one of the most influential film-criticism publications in the country. That circle of filmmakers and critics—Caicedo, Ospina, Mayolo—is the one later known as the Cali group or Caliwood, associated with the label "tropical gothic": cinema and literature that looked at the city's party and decay without idealizing it.

As a writer, Caicedo published little in his lifetime. His major work, ¡Que viva la música!, is a novel about a young woman from Cali who moves through the city amid salsa, rock, parties and an anguish that won't let go of her. After his death, family and friends gathered and published stories, letters, scripts and film criticism he had left unpublished. In 1986, Luis Ospina directed the documentary Andrés Caicedo: unos pocos buenos amigos, whose title takes up a phrase Caicedo had put as an epigraph in his novel.

Beyond the myth of the young genius, what remains of Caicedo in Cali is the idea of a city that can be narrated with the rhythm of its songs, its movie theaters and its Saturday afternoons. That way of looking at Cali—cinephile, musical, a little overflowing—is still one of the best-known ways of telling it.

If you or someone close to you is going through a very difficult time, you are not alone: in Colombia you can call Línea 106, free, confidential and available 24 hours a day.$t$,
  sabias_que_en = array[
    $q$Did you know that Andrés Caicedo founded the Cineclub de Cali in 1971, together with Luis Ospina, Carlos Mayolo, Ramiro Arbeláez and Hernando Guerrero?$q$,
    $q$Did you know that his magazine Ojo al cine, published between 1974 and 1976, reached five issues in Caicedo's lifetime and is one of the most influential film-criticism publications in the country?$q$,
    $q$Did you know that the documentary Andrés Caicedo: unos pocos buenos amigos (1986), by Luis Ospina, takes its title from a phrase Caicedo put as an epigraph in his novel?$q$
  ]
where id = '391432ef-4120-4ffb-8357-eb29c057a34c';

-- 18. Datos curiosos y cierres que faltaban en las 9 historias nuevas
update public.learn_entries set
  sabias_que_en = array[
    $q$Did you know that in 2025 Graficalia left a collective mural of 1,539 square meters?$q$,
    $q$Did you know that at the Juntos por La Estrella festival (2023) 30 murals were painted and more than 100 houses were painted over in Siloé?$q$,
    $q$Did you know that you get to Siloé on the MIO Cable?$q$
  ],
  cta_en = $t$Walk San Antonio and downtown with your eyes on the walls, note which murals you see and who signed them, and ask about the Siloé tourist route. Murals are the thread of the Street Brushes route.$t$
where id = 'af628f01-62f7-45ff-b803-661ce4b0fbcc';

update public.learn_entries set
  cta_en = $t$Walk the Bulevar del Río to the Teatro Jorge Isaacs and ask about the guided tours of the Teatro Municipal. The Municipal is a stop on the Historic and Colonial Route.$t$
where id = '255a1187-2016-47dc-a778-ce0744ec336c';

update public.learn_entries set
  sabias_que_en = array[
    $q$Did you know that the Cali River rises at about 4,000 meters above sea level, in the Farallones de Cali?$q$,
    $q$Did you know that during the works on the Bulevar del Río five underground arches appeared about three meters deep?$q$,
    $q$Did you know that Cali is crossed by seven rivers?$q$
  ],
  cta_en = $t$Walk the Bulevar del Río from La Ermita to the Teatro Jorge Isaacs and notice the bridges and churches that look out over the bank. The boulevard is a stop on the Historic and Colonial Route.$t$
where id = '84183c29-9042-4769-b22f-eaf18857b838';

update public.learn_entries set
  cta_en = $t$Head out early to Ecoparque Lago de las Garzas or the Botanical Garden, bring binoculars if you have them and remember the rule: look and listen, without feeding or chasing. Ecoparque Río Pance is part of the Urban Nature Route.$t$
where id = '21d4b4f9-4515-48bc-a69d-bc13ea56b3e4';

update public.learn_entries set
  cta_en = $t$Have lunch at the Galería Alameda (Carrera 26 #8-37) and ask about the Pacific dishes. It is a stop on the Fogones de la Memoria route.$t$
where id = 'b8873518-cdf9-44ce-bff4-94a3fd1a8ae1';

update public.learn_entries set
  cta_en = $t$Take a salsa record from your home or a relative's and read it like a map: front cover, back cover and credits. Then walk to the Museo de la Salsa and the Plazoleta Jairo Varela, stops on La Clave del Barrio.$t$
where id = 'df229ec1-b4eb-4cf9-aa1b-ca6b77126c46';

update public.learn_entries set
  cta_en = $t$Look for his books in Cali's bookstores and libraries, or try reading ¡Que viva la música! with the city as a backdrop: its streets, its salsa and its neighborhood movie theaters are still, in large part, the ones he walked.$t$
where id = '391432ef-4120-4ffb-8357-eb29c057a34c';

-- Comprobación: las 17 historias publicadas tienen título y cuerpo en inglés
do $check$
declare n int;
begin
  select count(*) into n from public.learn_entries
   where status::text = 'published'
     and (title_en is null or content_full_en is null
          or (sabias_que is not null and sabias_que_en is null)
          or (cta is not null and cta_en is null));
  if n > 0 then raise exception 'Faltan datos en inglés en % historias', n; end if;
end $check$;

commit;
