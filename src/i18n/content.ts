// Hand-written translations of catalog UI terms: stat labels and the
// Sun's info card. Unknown strings fall back to English.
import { Language } from "./catalog";
import { PROSE } from "./prose";

type Translations = Partial<Record<Language, string>>;

export const TERMS: Record<string, Translations> = {
  "A wide open cluster in Hydra": { fr: "Un vaste amas ouvert dans l'Hydre", es: "Un amplio cúmulo abierto en Hidra", de: "Ein weitläufiger offener Haufen in Hydra", pt: "Um amplo enxame aberto na Hidra", ar: "عنقود مفتوح واسع في الشجاع", it: "Un ampio ammasso aperto in Idra", ja: "うみへび座の大きな散開星団" },
  "A rich cluster in Monoceros": { fr: "Un riche amas dans la Licorne", es: "Un rico cúmulo en Monoceros", de: "Ein reicher Haufen im Einhorn", pt: "Um rico enxame em Monoceros", ar: "عنقود غني في وحيد القرن", it: "Un ricco ammasso in Monoceros", ja: "いっかくじゅう座の星の多い星団" },
  "A compact cluster in Cassiopeia": { fr: "Un amas compact en Cassiopée", es: "Un cúmulo compacto en Casiopea", de: "Ein kompakter Haufen in Kassiopeia", pt: "Um enxame compacto em Cassiopeia", ar: "عنقود مضغوط في ذات الكرسي", it: "Un ammasso compatto in Cassiopea", ja: "カシオペヤ座のコンパクトな星団" },
  "One of the most remote Messier globulars": { fr: "L'un des amas globulaires Messier les plus lointains", es: "Uno de los glóbulos Messier más remotos", de: "Einer der fernsten Messier-Kugelhaufen", pt: "Um dos globulares Messier mais remotos", ar: "أحد أبعد العناقيد الكروية في مسييه", it: "Uno dei globulari Messier più remoti", ja: "メシエの最も遠い球状星団のひとつ" },
  "A globular in the winter sky": { fr: "Un amas globulaire dans le ciel d'hiver", es: "Un cúmulo globular en el cielo invernal", de: "Ein Kugelhaufen am Winterhimmel", pt: "Um enxame globular no céu de inverno", ar: "عنقود كروي في سماء الشتاء", it: "Un globulare nel cielo invernale", ja: "冬の空の球状星団" },
  "It is a large, bright cluster, visible with binoculars.": { fr: "C'est un vaste amas brillant, visible aux jumelles.", es: "Es un cúmulo grande y brillante, visible con prismáticos.", de: "Er ist ein großer, heller Haufen, sichtbar mit einem Fernglas.", pt: "É um enxame grande e brilhante, visível com binóculos.", ar: "إنه عنقود كبير لامع يُرى بالمنظار.", it: "È un ammasso grande e luminoso, visibile con un binocolo.", ja: "大型で明るい星団で、双眼鏡でも見えます。" },
  "It lies in Hydra, unusually far from the Milky Way's plane for an open cluster.": { fr: "Il se trouve dans l'Hydre, étonnamment loin du plan de la Voie lactée pour un amas ouvert.", es: "Está en Hidra, inusualmente lejos del plano de la Vía Láctea para un cúmulo abierto.", de: "Er liegt in Hydra, für einen offenen Haufen ungewöhnlich weit abseits der Milchstraßenebene.", pt: "Está na Hidra, invulgarmente longe do plano da Via Láctea para um enxame aberto.", ar: "يقع في كوكبة الشجاع، بعيدًا بشكل غير معتاد عن مستوى درب التبانة بالنسبة لعنقود مفتوح.", it: "Si trova in Idra, insolitamente lontano dal piano della Via Lattea per un ammasso aperto.", ja: "うみへび座にあり、散開星団としては天の川銀河面から異例に離れています。" },
  "It is a dense open cluster with a distinctive heart-shaped core.": { fr: "C'est un amas ouvert dense avec un cœur distinctif en forme de cœur.", es: "Es un cúmulo abierto denso con un núcleo característico en forma de corazón.", de: "Er ist ein dichter offener Haufen mit einem markanten herzförmigen Kern.", pt: "É um enxame aberto denso com um núcleo distinto em forma de coração.", ar: "إنه عنقود مفتوح كثيف بنواة مميزة على شكل قلب.", it: "È un ammasso aperto denso con un nucleo caratteristico a forma di cuore.", ja: "特徴的なハート形の中心をもつ密集した散開星団です。" },
  "It sits in the rich Monoceros star-forming region of the Milky Way.": { fr: "Il se situe dans la riche région de formation d'étoiles de la Licorne.", es: "Se encuentra en la rica región de formación estelar de Monoceros.", de: "Er liegt im sternreichen Sternentstehungsgebiet im Einhorn.", pt: "Situa-se na rica região de formação de estrelas de Monoceros.", ar: "يقع في منطقة وحيد القرن الغنية بتشكل النجوم في درب التبانة.", it: "Si trova nella ricca regione di formazione stellare del Monoceros.", ja: "いっかくじゅう座の活発な星形成領域にあります。" },
  "It is a bright, compact cluster in the Cassiopeia Milky Way band.": { fr: "C'est un amas brillant et compact dans la bande de la Voie lactée en Cassiopée.", es: "Es un cúmulo brillante y compacto en la banda de la Vía Láctea en Casiopea.", de: "Er ist ein heller, kompakter Haufen im Milchstraßenband in Kassiopeia.", pt: "É um enxame brilhante e compacto na faixa da Via Láctea em Cassiopeia.", ar: "إنه عنقود لامع ومضغوط في حزام درب التبانة في ذات الكرسي.", it: "È un ammasso luminoso e compatto nella fascia della Via Lattea in Cassiopea.", ja: "カシオペヤ座の天の川の帯にある明るくコンパクトな星団です。" },
  "It is young, with a sprinkling of blue stars and a few red giants.": { fr: "Il est jeune, avec quelques étoiles bleues et quelques géantes rouges.", es: "Es joven, con estrellas azules dispersas y algunas gigantes rojas.", de: "Er ist jung, mit einigen blauen Sternen und wenigen roten Riesen.", pt: "É jovem, com estrelas azuis dispersas e algumas gigantes vermelhas.", ar: "إنه فتٍّ، فيه نجوم زرقاء متفرقة وبعض العمالقة الحمراء.", it: "È giovane, con stelle azzurre sparse e alcune giganti rosse.", ja: "若い星団で、青い星が散らばり、赤色巨星もいくつかあります。" },
  "It is among the most distant of Messier's globular clusters, deep in the halo.": { fr: "Il fait partie des amas globulaires Messier les plus lointains, au fond du halo.", es: "Está entre los cúmulos globulares Messier más lejanos, en lo profundo del halo.", de: "Er gehört zu den fernsten Messier-Kugelhaufen, tief im Halo.", pt: "Está entre os globulares Messier mais distantes, no fundo do halo.", ar: "إنه من أبعد العناقيد الكروية في مسييه، في أعماق الهالة.", it: "È tra i globulari Messier più lontani, in fondo all'alone.", ja: "メシエの球状星団のなかでも特に遠く、ハローの奥にあります。" },
  "Its dense core and compact structure suggest it may be a remnant of a disrupted dwarf galaxy.": { fr: "Son cœur dense et sa structure compacte suggèrent qu'il pourrait être le reste d'une galaxie naine perturbée.", es: "Su núcleo denso y su estructura compacta sugieren que podría ser el resto de una galaxia enana perturbada.", de: "Sein dichter Kern und seine kompakte Struktur deuten auf den Rest einer gestörten Zwerggalaxie hin.", pt: "O seu núcleo denso e estrutura compacta sugerem que pode ser o resto de uma galáxia anã perturbada.", ar: "نواته الكثيفة وتركيبه المضغوط يوحيان بأنه قد يكون بقايا مجرة قزمة مزعزعة.", it: "Il nucleo denso e la struttura compatta suggeriscono che possa essere il resto di una galassia nana perturbata.", ja: "密集した中心核とコンパクトな構造から、破壊された矮小銀河の残骸の可能性があります。" },
  "It is oddly placed opposite the galactic center, hinting it came from a dwarf galaxy the Milky Way absorbed.": { fr: "Sa position, à l'opposé du centre galactique, laisse penser qu'il vient d'une galaxie naine absorbée par la Voie lactée.", es: "Su posición opuesta al centro galáctico sugiere que proviene de una galaxia enana absorbida por la Vía Láctea.", de: "Seine Lage gegenüber dem galaktischen Zentrum legt nahe, dass er aus einer von der Milchstraße verschluckten Zwerggalaxie stammt.", pt: "A sua posição oposta ao centro galáctico sugere que veio de uma galáxia anã absorvida pela Via Láctea.", ar: "موقعه المقابل لمركز المجرة يوحي بأنه جاء من مجرة قزمة ابتلعها درب التبانة.", it: "La sua posizione opposta al centro galattico suggerisce che provenga da una galassia nana assorbita dalla Via Lattea.", ja: "銀河中心とは反対側に位置するため、天の川銀河に取り込まれた矮小銀河由来と考えられています。" },
  "It is visible in small telescopes as a fuzzy star in Lepus.": { fr: "Il est visible aux petits télescopes comme une étoile floue dans le Lièvre.", es: "Es visible con pequeños telescopios como una estrella difusa en Lepus.", de: "Er ist in kleinen Teleskopen als verschwommener Stern im Hasen sichtbar.", pt: "É visível em pequenos telescópios como uma estrela difusa na Lebre.", ar: "يُرى بالتلسكوبات الصغيرة كنجم ضبابي في الأرنب.", it: "È visibile con piccoli telescopi come una stella sfocata nella Lepre.", ja: "小型望遠鏡ではうさぎ座のぼやけた星として見えます。" },
  "Barred spiral/starburst": { fr: "Spirale barrée à sursaut d'étoiles", es: "Espiral barrada con brote estelar", de: "Balkenspirale/Sternenausbruch", pt: "Espiral barrada com surto de estrelas", ar: "حلزونية قضيبية/انفجار نجمي", it: "Spirale barrata con starburst", ja: "棒渦巻銀河／スターバースト" },
  "Face-on spiral": { fr: "Spirale vue de face", es: "Espiral de frente", de: "Frontalspirale", pt: "Espiral de face", ar: "حلزونية أمامية", it: "Spirale frontale", ja: "正面から見た渦巻銀河" },
  "Interacting spiral": { fr: "Spirale en interaction", es: "Espiral en interacción", de: "Wechselwirkende Spirale", pt: "Espiral em interação", ar: "حلزونية متفاعلة", it: "Spirale interagente", ja: "相互作用する渦巻銀河" },
  "Lenticular/elliptical": { fr: "Lenticulaire/elliptique", es: "Lenticular/elíptica", de: "Linsenförmig/elliptisch", pt: "Lenticular/elíptica", ar: "عدسية/إهليلجية", it: "Lenticolare/ellittica", ja: "レンズ状／楕円銀河" },
  "Seyfert spiral": { fr: "Spirale de Seyfert", es: "Espiral Seyfert", de: "Seyfert-Spirale", pt: "Espiral Seyfert", ar: "حلزونية سيفرت", it: "Spirale di Seyfert", ja: "セイファート渦巻銀河" },
  "Starburst": { fr: "Sursaut d'étoiles", es: "Brote estelar", de: "Sternenausbruch", pt: "Surto de estrelas", ar: "انفجار نجمي", it: "Starburst", ja: "スターバースト" },
  "Supergiant elliptical": { fr: "Elliptique supergéante", es: "Elíptica supergigante", de: "Superriesige Elliptische", pt: "Elíptica supergigante", ar: "إهليلجية عظيمة", it: "Ellittica supergigante", ja: "超巨大楕円銀河" },
  "Supernova remnant": { fr: "Rémanent de supernova", es: "Remanente de supernova", de: "Supernova-Überrest", pt: "Remanescente de supernova", ar: "بقايا مستعر أعظم", it: "Resto di supernova", ja: "超新星残骸" },
  "Not measured": { fr: "Non mesuré", es: "No medido", de: "Nicht gemessen", pt: "Não medido", ar: "غير مقيس", it: "Non misurato", ja: "未測定" },
  "Unknown": { fr: "Inconnu", es: "Desconocido", de: "Unbekannt", pt: "Desconhecido", ar: "غير معروف", it: "Sconosciuto", ja: "不明" },
  "Globular cluster": { fr: "Amas globulaire", es: "Cúmulo globular", de: "Kugelsternhaufen", pt: "Enxame globular", ar: "عنقود كروي", it: "Ammasso globulare", ja: "球状星団" },
  "Open cluster": { fr: "Amas ouvert", es: "Cúmulo abierto", de: "Offener Haufen", pt: "Enxame aberto", ar: "عنقود مفتوح", it: "Ammasso aperto", ja: "散開星団" },
  "Spiral": { fr: "Spirale", es: "Espiral", de: "Spirale", pt: "Espiral", ar: "حلزونية", it: "Spirale", ja: "渦巻銀河" },
  "Barred spiral": { fr: "Spirale barrée", es: "Espiral barrada", de: "Balkenspirale", pt: "Espiral barrada", ar: "حلزونية قضيبية", it: "Spirale barrata", ja: "棒渦巻銀河" },
  "Elliptical": { fr: "Elliptique", es: "Elíptica", de: "Elliptisch", pt: "Elíptica", ar: "إهليلجية", it: "Ellittica", ja: "楕円銀河" },
  "Giant elliptical": { fr: "Elliptique géante", es: "Elíptica gigante", de: "Riesige Elliptische", pt: "Elíptica gigante", ar: "إهليلجية عملاقة", it: "Ellittica gigante", ja: "巨大楕円銀河" },
  "Planetary nebula": { fr: "Nébuleuse planétaire", es: "Nebulosa planetaria", de: "Planetarischer Nebel", pt: "Nebulosa planetária", ar: "سديم كوكبي", it: "Nebulosa planetaria", ja: "惑星状星雲" },
  "Emission nebula": { fr: "Nébuleuse en émission", es: "Nebulosa de emisión", de: "Emissionsnebel", pt: "Nebulosa de emissão", ar: "سديم انبعاثي", it: "Nebulosa a emissione", ja: "輝線星雲" },
  "Emission nebula + cluster": { fr: "Nébuleuse en émission + amas", es: "Nebulosa de emisión + cúmulo", de: "Emissionsnebel + Haufen", pt: "Nebulosa de emissão + enxame", ar: "سديم انبعاثي + عنقود", it: "Nebulosa a emissione + ammasso", ja: "輝線星雲＋星団" },
  "Grand-design spiral": { fr: "Spirale de grand dessein", es: "Espiral de gran diseño", de: "Grand-Design-Spirale", pt: "Espiral de grande desenho", ar: "حلزونية كبيرة التصميم", it: "Spirale grand design", ja: "グランドデザイン渦巻銀河" },
  "Dwarf irregular": { fr: "Naine irrégulière", es: "Enana irregular", de: "Irreguläre Zwerggalaxie", pt: "Anã irregular", ar: "قزمة غير منتظمة", it: "Nana irregolare", ja: "不規則矮銀河" },
  "Edge-on spiral": { fr: "Spirale vue par la tranche", es: "Espiral de canto", de: "Kantenspirale", pt: "Espiral de perfil", ar: "حلزونية جانبية", it: "Spirale di taglio", ja: "真横から見た渦巻銀河" },
  "Virgo Cluster": { fr: "Amas de la Vierge", es: "Cúmulo de Virgo", de: "Virgo-Haufen", pt: "Aglomerado de Virgem", ar: "عنقود العذراء", it: "Ammasso della Vergine", ja: "おとめ座銀河団" },
  "~54 Mly (Virgo)": { fr: "~54 Mly (Vierge)", es: "~54 Mly (Virgo)", de: "~54 Mio. Lj (Jungfrau)", pt: "~54 Mly (Virgem)", ar: "~54 مليون سنة ضوئية (العذراء)", it: "~54 Mly (Vergine)", ja: "~54 Mly（おとめ座）" },
  "~54 Mly (Virgo Cluster)": { fr: "~54 Mly (amas de la Vierge)", es: "~54 Mly (cúmulo de Virgo)", de: "~54 Mio. Lj (Virgo-Haufen)", pt: "~54 Mly (Aglomerado de Virgem)", ar: "~54 مليون سنة ضوئية (عنقود العذراء)", it: "~54 Mly (Ammasso della Vergine)", ja: "~54 Mly（おとめ座銀河団）" },
  "Added": { fr: "Ajouté", es: "Añadido", de: "Hinzugefügt", pt: "Adicionado", ar: "أُضيف", it: "Aggiunto", ja: "追加" },
  "Brightest member": { fr: "Membre le plus brillant", es: "Miembro más brillante", de: "Hellstes Mitglied", pt: "Membro mais brilhante", ar: "ألمع عضو", it: "Membro più luminoso", ja: "最も明るい天体" },
  "Cluster": { fr: "Amas", es: "Cúmulo", de: "Haufen", pt: "Enxame", ar: "العنقود", it: "Ammasso", ja: "星団" },
  "Discoverer": { fr: "Découvreur", es: "Descubridor", de: "Entdecker", pt: "Descobridor", ar: "المكتشف", it: "Scopritore", ja: "発見者" },
  "Dispute": { fr: "Controverse", es: "Debate", de: "Debatte", pt: "Controvérsia", ar: "جدل", it: "Dibattito", ja: "議論" },
  "Driver": { fr: "Moteur", es: "Motor", de: "Treiber", pt: "Motor", ar: "المحرّك", it: "Motore", ja: "駆動源" },
  "Exciting star": { fr: "Étoile excitatrice", es: "Estrella excitadora", de: "Anregender Stern", pt: "Estrela excitadora", ar: "النجم المثير", it: "Stella eccitante", ja: "励起星" },
  "Extra": { fr: "Bonus", es: "Extra", de: "Extra", pt: "Extra", ar: "إضافة", it: "Extra", ja: "その他" },
  "Famous for": { fr: "Célèbre pour", es: "Famoso por", de: "Berühmt für", pt: "Famoso por", ar: "مشهور بـ", it: "Famoso per", ja: "有名な理由" },
  "Illuminator": { fr: "Étoile éclairante", es: "Iluminador", de: "Beleuchter", pt: "Iluminador", ar: "المُضيء", it: "Illuminatore", ja: "照明星" },
  "Known since": { fr: "Connu depuis", es: "Conocido desde", de: "Bekannt seit", pt: "Conhecido desde", ar: "معروف منذ", it: "Noto dal", ja: "知られた時代" },
  "Origin": { fr: "Origine", es: "Origen", de: "Ursprung", pt: "Origem", ar: "الأصل", it: "Origine", ja: "起源" },
  "Relation": { fr: "Relation", es: "Relación", de: "Beziehung", pt: "Relação", ar: "العلاقة", it: "Relazione", ja: "関係" },
  "Shape": { fr: "Forme", es: "Forma", de: "Form", pt: "Forma", ar: "الشكل", it: "Forma", ja: "形状" },
  "Structure": { fr: "Structure", es: "Estructura", de: "Struktur", pt: "Estrutura", ar: "البنية", it: "Struttura", ja: "構造" },
  "Variables": { fr: "Variables", es: "Variables", de: "Veränderliche", pt: "Variáveis", ar: "المتغيرة", it: "Variabili", ja: "変光星" },
  "Age": { fr: "Âge", es: "Edad", de: "Alter", pt: "Idade", ar: "العمر", it: "Età", ja: "年齢" },
  "Aphelion": { fr: "Aphélie", es: "Afelio", de: "Aphel", pt: "Afélio", ar: "الأوج", it: "Afelio", ja: "遠日点" },
  "Apparent mag": { fr: "Magnitude apparente", es: "Magnitud aparente", de: "Scheinbare Helligkeit", pt: "Magnitude aparente", ar: "القدر الظاهري", it: "Magnitudine apparente", ja: "見かけの等級" },
  "Atmosphere": { fr: "Atmosphère", es: "Atmósfera", de: "Atmosphäre", pt: "Atmosfera", ar: "الغلاف الجوي", it: "Atmosfera", ja: "大気" },
  "Average temp": { fr: "Température moyenne", es: "Temperatura media", de: "Durchschnittstemperatur", pt: "Temperatura média", ar: "متوسط الحرارة", it: "Temperatura media", ja: "平均温度" },
  "Axial tilt": { fr: "Inclinaison de l'axe", es: "Inclinación axial", de: "Achsenneigung", pt: "Inclinação axial", ar: "ميل المحور", it: "Inclinazione assiale", ja: "自転軸の傾き" },
  "B-V": { fr: "B-V", es: "B-V", de: "B-V", pt: "B-V", ar: "B-V", it: "B-V", ja: "B-V" },
  "Black hole": { fr: "Trou noir", es: "Agujero negro", de: "Schwarzes Loch", pt: "Buraco negro", ar: "ثقب أسود", it: "Buco nero", ja: "ブラックホール" },
  "Catalogued": { fr: "Catalogué", es: "Catalogado", de: "Katalogisiert", pt: "Catalogado", ar: "مفهرس", it: "Catalogato", ja: "カタログ化" },
  "Central star": { fr: "Étoile centrale", es: "Estrella central", de: "Zentralstern", pt: "Estrela central", ar: "النجم المركزي", it: "Stella centrale", ja: "中心星" },
  "Central black hole": { fr: "Trou noir central", es: "Agujero negro central", de: "Zentrales Schwarzes Loch", pt: "Buraco negro central", ar: "الثقب الأسود المركزي", it: "Buco nero centrale", ja: "中心ブラックホール" },
  "Cliff": { fr: "Falaise", es: "Acantilado", de: "Klippe", pt: "Falésia", ar: "جرف", it: "Scogliera", ja: "崖" },
  "Cloud temp": { fr: "Température des nuages", es: "Temperatura de las nubes", de: "Wolkentemperatur", pt: "Temperatura das nuvens", ar: "حرارة السحب", it: "Temperatura delle nubi", ja: "雲の温度" },
  "Companion": { fr: "Compagnon", es: "Compañero", de: "Begleiter", pt: "Companheiro", ar: "رفيق", it: "Compagna", ja: "伴星" },
  "Companions": { fr: "Compagnons", es: "Compañeros", de: "Begleiter", pt: "Companheiros", ar: "رفاق", it: "Compagne", ja: "伴星群" },
  "Constellation": { fr: "Constellation", es: "Constelación", de: "Sternbild", pt: "Constelação", ar: "الكوكبة", it: "Costellazione", ja: "星座" },
  "Core": { fr: "Cœur", es: "Núcleo", de: "Kern", pt: "Núcleo", ar: "النواة", it: "Nucleo", ja: "中心核" },
  "Crater": { fr: "Cratère", es: "Cráter", de: "Krater", pt: "Cratera", ar: "فوهة", it: "Cratere", ja: "クレーター" },
  "Day": { fr: "Jour", es: "Día", de: "Tag", pt: "Dia", ar: "اليوم", it: "Giorno", ja: "自転周期" },
  "Diameter": { fr: "Diamètre", es: "Diámetro", de: "Durchmesser", pt: "Diâmetro", ar: "القطر", it: "Diametro", ja: "直径" },
  "Discovered": { fr: "Découvert", es: "Descubierto", de: "Entdeckt", pt: "Descoberto", ar: "اكتُشف", it: "Scoperto", ja: "発見" },
  "Distance": { fr: "Distance", es: "Distancia", de: "Entfernung", pt: "Distância", ar: "المسافة", it: "Distanza", ja: "距離" },
  "Distance to center": { fr: "Distance au centre", es: "Distancia al centro", de: "Entfernung zum Zentrum", pt: "Distância ao centro", ar: "المسافة إلى المركز", it: "Distanza dal centro", ja: "中心までの距離" },
  "Eccentricity": { fr: "Excentricité", es: "Excentricidad", de: "Exzentrizität", pt: "Excentricidade", ar: "الشذوذ المركزي", it: "Eccentricità", ja: "離心率" },
  "Event horizon": { fr: "Horizon des événements", es: "Horizonte de sucesos", de: "Ereignishorizont", pt: "Horizonte de eventos", ar: "أفق الحدث", it: "Orizzonte degli eventi", ja: "事象の地平面" },
  "Exciting cluster": { fr: "Amas excitateur", es: "Cúmulo excitador", de: "Anregender Haufen", pt: "Enxame excitador", ar: "العنقود المثير", it: "Ammasso eccitante", ja: "励起星団" },
  "Explosion": { fr: "Explosion", es: "Explosión", de: "Explosion", pt: "Explosão", ar: "الانفجار", it: "Esplosione", ja: "爆発" },
  "Geysers": { fr: "Geysers", es: "Géiseres", de: "Geysire", pt: "Géiseres", ar: "السخانات", it: "Geyser", ja: "間欠泉" },
  "Gravity": { fr: "Gravité", es: "Gravedad", de: "Schwerkraft", pt: "Gravidade", ar: "الجاذبية", it: "Gravità", ja: "重力" },
  "Group": { fr: "Groupe", es: "Grupo", de: "Gruppe", pt: "Grupo", ar: "المجموعة", it: "Gruppo", ja: "グループ" },
  "Host": { fr: "Hôte", es: "Anfitrión", de: "Wirtsgalaxie", pt: "Anfitriã", ar: "المضيف", it: "Ospite", ja: "母天体" },
  "Ice shell": { fr: "Croûte de glace", es: "Capa de hielo", de: "Eisschale", pt: "Camada de gelo", ar: "قشرة جليدية", it: "Crosta di ghiaccio", ja: "氷の外殻" },
  "Imaged": { fr: "Imagé", es: "Fotografiado", de: "Abgebildet", pt: "Fotografado", ar: "تم تصويره", it: "Fotografato", ja: "撮影" },
  "Inclination": { fr: "Inclinaison", es: "Inclinación", de: "Inklination", pt: "Inclinação", ar: "الميل", it: "Inclinazione", ja: "軌道傾斜角" },
  "Last seen": { fr: "Dernière observation", es: "Última observación", de: "Zuletzt gesehen", pt: "Última observação", ar: "آخر مشاهدة", it: "Ultima osservazione", ja: "最後の観測" },
  "Location": { fr: "Emplacement", es: "Ubicación", de: "Position", pt: "Localização", ar: "الموقع", it: "Posizione", ja: "位置" },
  "Luminosity": { fr: "Luminosité", es: "Luminosidad", de: "Leuchtkraft", pt: "Luminosidade", ar: "اللمعان", it: "Luminosità", ja: "光度" },
  "Makeup": { fr: "Composition", es: "Composición", de: "Zusammensetzung", pt: "Composição", ar: "التركيب", it: "Composizione", ja: "組成" },
  "Mass": { fr: "Masse", es: "Masa", de: "Masse", pt: "Massa", ar: "الكتلة", it: "Massa", ja: "質量" },
  "Metallicity": { fr: "Métallicité", es: "Metalicidad", de: "Metallizität", pt: "Metalicidade", ar: "المعدنية", it: "Metallicità", ja: "金属量" },
  "Meteor shower": { fr: "Pluie de météores", es: "Lluvia de meteoros", de: "Meteorstrom", pt: "Chuva de meteoros", ar: "زخة شهب", it: "Sciame meteorico", ja: "流星群" },
  "Moons": { fr: "Lunes", es: "Lunas", de: "Monde", pt: "Luas", ar: "الأقمار", it: "Lune", ja: "衛星" },
  "Motion": { fr: "Mouvement", es: "Movimiento", de: "Bewegung", pt: "Movimento", ar: "الحركة", it: "Movimento", ja: "運動" },
  "Neighbor": { fr: "Voisin", es: "Vecino", de: "Nachbar", pt: "Vizinho", ar: "الجار", it: "Vicino", ja: "近傍" },
  "Next return": { fr: "Prochain retour", es: "Próximo retorno", de: "Nächste Rückkehr", pt: "Próximo retorno", ar: "العودة التالية", it: "Prossimo ritorno", ja: "次回帰" },
  "Nucleus": { fr: "Noyau", es: "Núcleo", de: "Kern", pt: "Núcleo", ar: "النواة", it: "Nucleo", ja: "核" },
  "Orbit": { fr: "Orbite", es: "Órbita", de: "Umlaufbahn", pt: "Órbita", ar: "المدار", it: "Orbita", ja: "軌道" },
  "Parent": { fr: "Parent", es: "Progenitor", de: "Elternkörper", pt: "Progenitor", ar: "الأصل", it: "Corpo madre", ja: "親天体" },
  "Perihelion": { fr: "Périhélie", es: "Perihelio", de: "Perihel", pt: "Periélio", ar: "الحضيض", it: "Perielio", ja: "近日点" },
  "Planets": { fr: "Planètes", es: "Planetas", de: "Planeten", pt: "Planetas", ar: "الكواكب", it: "Pianeti", ja: "惑星" },
  "Pressure": { fr: "Pression", es: "Presión", de: "Druck", pt: "Pressão", ar: "الضغط", it: "Pressione", ja: "気圧" },
  "Proper motion": { fr: "Mouvement propre", es: "Movimiento propio", de: "Eigenbewegung", pt: "Movimento próprio", ar: "الحركة الذاتية", it: "Moto proprio", ja: "固有運動" },
  "Radiation": { fr: "Radiation", es: "Radiación", de: "Strahlung", pt: "Radiação", ar: "الإشعاع", it: "Radiazione", ja: "放射線" },
  "Radius": { fr: "Rayon", es: "Radio", de: "Radius", pt: "Raio", ar: "نصف القطر", it: "Raggio", ja: "半径" },
  "Rank": { fr: "Rang", es: "Rango", de: "Rang", pt: "Posição", ar: "الترتيب", it: "Rango", ja: "順位" },
  "Rings span": { fr: "Étendue des anneaux", es: "Extensión de los anillos", de: "Ringausdehnung", pt: "Extensão dos anéis", ar: "امتداد الحلقات", it: "Estensione degli anelli", ja: "環の広がり" },
  "Rotation": { fr: "Rotation", es: "Rotación", de: "Rotation", pt: "Rotação", ar: "الدوران", it: "Rotazione", ja: "自転" },
  "Semi-major axis": { fr: "Demi-grand axe", es: "Semieje mayor", de: "Große Halbachse", pt: "Semieixo maior", ar: "نصف المحور الأكبر", it: "Semiasse maggiore", ja: "軌道長半径" },
  "Share": { fr: "Part", es: "Proporción", de: "Anteil", pt: "Proporção", ar: "النسبة", it: "Quota", ja: "割合" },
  "Special": { fr: "Particularité", es: "Particularidad", de: "Besonderheit", pt: "Particularidade", ar: "ميزة", it: "Particolarità", ja: "特徴" },
  "Spectral type": { fr: "Type spectral", es: "Tipo espectral", de: "Spektraltyp", pt: "Tipo espectral", ar: "النوع الطيفي", it: "Tipo spettrale", ja: "スペクトル型" },
  "Stars": { fr: "Étoiles", es: "Estrellas", de: "Sterne", pt: "Estrelas", ar: "النجوم", it: "Stelle", ja: "恒星" },
  "Stars forming": { fr: "Étoiles en formation", es: "Estrellas en formación", de: "Entstehende Sterne", pt: "Estrelas em formação", ar: "نجوم تتشكل", it: "Stelle in formazione", ja: "形成中の恒星" },
  "Sun's orbit": { fr: "Orbite du Soleil", es: "Órbita del Sol", de: "Sonnenumlaufbahn", pt: "Órbita do Sol", ar: "مدار الشمس", it: "Orbita del Sole", ja: "太陽の公転周期" },
  "Supernova": { fr: "Supernova", es: "Supernova", de: "Supernova", pt: "Supernova", ar: "مستعر أعظم", it: "Supernova", ja: "超新星" },
  "Surface": { fr: "Surface", es: "Superficie", de: "Oberfläche", pt: "Superfície", ar: "السطح", it: "Superficie", ja: "表面" },
  "Temp": { fr: "Température", es: "Temperatura", de: "Temp.", pt: "Temperatura", ar: "الحرارة", it: "Temperatura", ja: "温度" },
  "Temperature": { fr: "Température", es: "Temperatura", de: "Temperatur", pt: "Temperatura", ar: "درجة الحرارة", it: "Temperatura", ja: "温度" },
  "Type": { fr: "Type", es: "Tipo", de: "Typ", pt: "Tipo", ar: "النوع", it: "Tipo", ja: "種類" },
  "Volcanoes": { fr: "Volcans", es: "Volcanes", de: "Vulkane", pt: "Vulcões", ar: "البراكين", it: "Vulcani", ja: "火山" },
  "Winds": { fr: "Vents", es: "Vientos", de: "Winde", pt: "Ventos", ar: "الرياح", it: "Venti", ja: "風" },
  "Year": { fr: "Année", es: "Año", de: "Jahr", pt: "Ano", ar: "السنة", it: "Anno", ja: "公転周期" },

  // The Sun's card, fully translated.
  "The star that anchors everything": {
    fr: "L'étoile qui ancre tout", es: "La estrella que lo ancla todo", de: "Der Stern, der alles verankert",
    pt: "A estrela que ancora tudo", ar: "النجم الذي يثبّت كل شيء", it: "La stella che ancora tutto", ja: "すべてを支える恒星",
  },
  "It holds 99.86% of the mass of the solar system.": {
    fr: "Il concentre 99,86 % de la masse du système solaire.", es: "Contiene el 99,86 % de la masa del sistema solar.",
    de: "Er enthält 99,86 % der Masse des Sonnensystems.", pt: "Concentra 99,86 % da massa do sistema solar.",
    ar: "يحتوي على 99.86٪ من كتلة المجموعة الشمسية.", it: "Contiene il 99,86% della massa del sistema solare.",
    ja: "太陽系の質量の99.86%を占めています。",
  },
  "Sunlight takes about 8 minutes 20 seconds to reach Earth.": {
    fr: "La lumière du Soleil met environ 8 minutes 20 secondes à atteindre la Terre.",
    es: "La luz del Sol tarda unos 8 minutos 20 segundos en llegar a la Tierra.",
    de: "Sonnenlicht braucht etwa 8 Minuten 20 Sekunden bis zur Erde.",
    pt: "A luz do Sol demora cerca de 8 minutos e 20 segundos a chegar à Terra.",
    ar: "يستغرق ضوء الشمس حوالي 8 دقائق و20 ثانية للوصول إلى الأرض.",
    it: "La luce del Sole impiega circa 8 minuti e 20 secondi per raggiungere la Terra.",
    ja: "太陽の光が地球に届くまで約8分20秒かかります。",
  },
  "It fuses roughly 600 million tonnes of hydrogen every second.": {
    fr: "Il fusionne environ 600 millions de tonnes d'hydrogène chaque seconde.",
    es: "Fusiona unas 600 millones de toneladas de hidrógeno cada segundo.",
    de: "Er fusioniert jede Sekunde rund 600 Millionen Tonnen Wasserstoff.",
    pt: "Funde cerca de 600 milhões de toneladas de hidrogénio por segundo.",
    ar: "يدمج نحو 600 مليون طن من الهيدروجين كل ثانية.",
    it: "Fonde circa 600 milioni di tonnellate di idrogeno ogni secondo.",
    ja: "毎秒約6億トンの水素を核融合しています。",
  },
  "You could fit about 1.3 million Earths inside it.": {
    fr: "On pourrait y loger environ 1,3 million de Terres.",
    es: "Cabrían unas 1,3 millones de Tierras en su interior.",
    de: "Etwa 1,3 Millionen Erden hätten darin Platz.",
    pt: "Cabem lá cerca de 1,3 milhões de Terras.",
    ar: "يمكن أن تتسع لنحو 1.3 مليون أرض.",
    it: "Ci starebbero circa 1,3 milioni di Terre.",
    ja: "地球約130万個が入る大きさです。",
  },
  "15 million °C": {
    fr: "15 millions de °C", es: "15 millones de °C", de: "15 Millionen °C",
    pt: "15 milhões de °C", ar: "15 مليون درجة مئوية", it: "15 milioni di °C", ja: "1500万 °C",
  },
  "4.6 billion years": {
    fr: "4,6 milliards d'années", es: "4.600 millones de años", de: "4,6 Milliarden Jahre",
    pt: "4,6 mil milhões de anos", ar: "4.6 مليار سنة", it: "4,6 miliardi di anni", ja: "46億年",
  },
  "73% hydrogen, 25% helium": {
    fr: "73 % d'hydrogène, 25 % d'hélium", es: "73 % hidrógeno, 25 % helio", de: "73 % Wasserstoff, 25 % Helium",
    pt: "73 % hidrogénio, 25 % hélio", ar: "73٪ هيدروجين، 25٪ هيليوم", it: "73% idrogeno, 25% elio", ja: "水素73%、ヘリウム25%",
  },
};

/** Unit words inside otherwise numeric values. */
const NUMERIC_UNITS: Record<string, Partial<Record<Language, string>>> = {
  days: { fr: "jours", es: "días", de: "Tage", pt: "dias", ar: "يومًا", it: "giorni", ja: "日" },
  years: { fr: "ans", es: "años", de: "Jahre", pt: "anos", ar: "سنة", it: "anni", ja: "年" },
};

export function translateTerm(language: Language, term: string): string {
  if (language === "en") return term;
  const exact = TERMS[term]?.[language] ?? PROSE[term]?.[language];
  if (exact) return exact;
  // "Giant elliptical (NGC 4649)": translate the descriptor, keep the designation.
  const composite = /^(.+) (\((?:NGC|IC|M) [^)]+\))$/.exec(term);
  if (composite) {
    const head = translateTerm(language, composite[1]);
    if (head !== composite[1]) return `${head} ${composite[2]}`;
  }
  // "1022.287 days": localize the unit only, numbers stay untouched.
  const numeric = /^([~<>]?[\d.,]+) (days|years)$/.exec(term);
  if (numeric) {
    const unit = NUMERIC_UNITS[numeric[2]]?.[language];
    if (unit) return `${numeric[1]} ${unit}`;
  }
  return term;
}
