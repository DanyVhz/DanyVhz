// Todos los textos de la web. Cada entrada va en español y en inglés: [es, en].
// Para añadir un proyecto: copia un bloque de `proyectos`, cambia los datos y ejecuta `npm run build`.
export const SITIO = 'https://danyvhz.github.io/DanyVhz/';
export const CORREO = 'daniihz2812@gmail.com';
export const GITHUB = 'https://github.com/DanyVhz';
export const LINKEDIN = 'https://www.linkedin.com/in/daniel-navarro-8910b6346/';

export const ui = {
  titulo: ['Daniel Navarro. Webs que se pueden tocar', 'Daniel Navarro. Sites you can touch'],
  desc: ['Daniel Navarro, desarrollador frontend en Madrid. Cuatro webs interactivas, una aplicación de taller con Node.js y SQLite y un laboratorio de tipografía.', 'Daniel Navarro, frontend developer in Madrid. Four interactive sites, a Node.js and SQLite workshop app, and a type playground.'],
  saltar: ['Saltar al contenido', 'Skip to content'],
  proyectos: ['Proyectos', 'Projects'],
  sobre: ['Sobre mí', 'About'],
  contacto: ['Contacto', 'Contact'],
  otro: ['English', 'Español'],
  // {objeto} deja el hueco donde cae cada pieza 3D
  frase: ['Daniel Navarro|{rotulo} hace webs {auriculares}|que se pueden|{lata} tocar {ramo}', 'Daniel Navarro|{rotulo} makes sites {auriculares}|that you can|{lata} touch {ramo}'],
  abrir: ['Ver web', 'Visit site'],
  caso: ['Ver caso', 'Case study'],
  codigo: ['Código', 'Code'],
  siguiente: ['Siguiente proyecto', 'Next project'],
  copiar: ['Copiar el correo', 'Copy the address'],
  copiado: ['Correo copiado', 'Address copied'],
  sobreTxt: [
    ['Soy Daniel Navarro, desarrollador frontend de Bogotá. Vivo en Madrid y curso segundo de Desarrollo de Aplicaciones Web.', 'I’m Daniel Navarro, a frontend developer from Bogotá. I live in Madrid and I’m in my second year of a vocational diploma in Web Application Development.'],
    ['Me gusta empezar por un gesto. En las busetas de Bogotá buscabas tu destino en una tabla pintada. En la web de Heyner, escribes ese destino y ves cómo queda antes de pedirla.', 'I like to start with a gesture. In Bogotá you found your bus by reading a painted sign. On Heyner’s site, you type your destination and see it on the sign before ordering.'],
    ['Trabajo con JavaScript, Three.js y Canvas. También construyo aplicaciones con Node.js y SQLite. Uso IA como apoyo de diseño y programación y documento los recursos y las pruebas en cada caso.', 'I work with JavaScript, Three.js and Canvas. I also build apps with Node.js and SQLite. I use AI to assist with design and development, and document assets and testing in my case studies.']
  ],
  escribeme: ['¿Trabajamos juntos?', 'Let’s work together.'],
  no: ['Esta página no existe', 'This page doesn’t exist'],
  noTxt: ['Puede que el enlace esté incompleto. Desde la portada llegas a todos los proyectos.', 'The link may be incomplete. You can reach every project from the home page.'],
  inicio: ['Ir a la portada', 'Go to the home page'],
  ficha: { tipo: ['Tipo', 'Type'], hecho: ['Hecho con', 'Built with'], idioma: ['Idioma de la web', 'Site language'], estado: ['Estado', 'Status'] },
  piezas: { rotulo: ['Tabla de ruta de madera', 'Wooden route sign'], auriculares: ['Auriculares N1', 'N1 headphones'], lata: ['Lata de POP! Fizz', 'POP! Fizz can'], ramo: ['Ramo de BLOOM', 'BLOOM bouquet'] },
};

// Demos por sector. Viven en el repositorio demos-webs.
export const DEMOS = 'https://danyvhz.github.io/demos-webs/';
export const negocios = {
  titulo: ['Webs para negocios', 'Sites for businesses'],
  texto: ['Seis webs por sector con negocios inventados. En todas puedes pedir, reservar o encargar para ver cómo sería la tuya.', 'Six sites by sector, for made-up businesses. You can order or book in every one of them. They are in Spanish.'],
  todas: ['Ver las seis juntas', 'See all six'],
  lista: [
    { id: 'quisquilla', nombre: 'Taberna Quisquilla', campo: '#1b3fae', tinta: '#ffffff', texto: ['Restaurante. Pides en el mantel y reservas mesa con la comanda.', 'Restaurant. Order on the tablecloth and book a table with your order.'] },
    { id: 'pua', nombre: 'Barbería Púa', campo: '#0862c4', tinta: '#ffffff', texto: ['Barbería. La agenda es un peine y cada púa es una hora.', 'Barber shop. The calendar is a comb and each tooth is a time slot.'] },
    { id: 'bisagra', nombre: 'Bisagra Fisioterapia', campo: '#ffd21f', tinta: '#201a10', texto: ['Clínica. Señalas dónde te molesta en un maniquí 3D.', 'Clinic. Point to where it hurts on a 3D mannequin.'] },
    { id: 'grena', nombre: 'Panadería Greña', campo: '#f4b041', tinta: '#140c05', texto: ['Panadería. Encargas el pan según la hora a la que sale del horno.', 'Bakery. Order bread by the time it comes out of the oven.'] },
    { id: 'remolino', nombre: 'Café Remolino', campo: '#17402f', tinta: '#f7ead2', texto: ['Cafetería. Pones la leche, remueves la taza y pides para recoger.', 'Café. Add milk, stir the cup and order to collect.'] },
    { id: 'pepita', nombre: 'Pepita Cookies', campo: '#cdb8f7', tinta: '#3b1c12', texto: ['Pastelería. Llenas la caja de cookies y escribes la tapa.', 'Cookie shop. Fill the box and write the lid.'] },
  ],
};

export const proyectos = [
  {
    id: 'heyner', obj: 'rotulo', nombre: 'Heyner Rutas', campo: '#143a6e', tinta: '#f8efd8', acento: '#f4b32e', sobre: '#1d1b1a',
    web: 'https://danyvhz.github.io/HEYNER-RUTAS/', repo: 'https://github.com/DanyVhz/HEYNER-RUTAS',
    corto: ['Durante décadas, una tabla pintada en el parabrisas decía adónde iba cada bus de Bogotá. Heyner Navarro las hacía. Esta web enseña a leerlas y te deja pedirle la tuya.', 'For decades, a painted board in the windshield told you where each Bogotá bus was going. Heyner Navarro made them. This site shows how to read one and lets you order your own.'],
    control: { tipo: 'texto', etiqueta: ['¿Para dónde vas?', 'Where are you going?'], ejemplo: ['Tu destino', 'Your destination'] },
    ficha: { tipo: ['Proyecto para Heyner Navarro', 'Project for Heyner Navarro'], hecho: ['WebGL, SVG, Canvas, Three.js, GSAP y Lenis', 'WebGL, SVG, Canvas, Three.js, GSAP and Lenis'], idioma: ['Español de Colombia', 'Colombian Spanish'], estado: ['Vista previa. Faltan precios, plazos y fotos de sus tablas', 'Preview. Prices, delivery times and photos of his signs are missing'] },
    portada: ['heyner-portada', 1425, 810, ['Portada de Heyner Rutas: una buseta verde y crema con una tabla de ruta a Usaquén', 'Heyner Rutas landing page: a green and cream minibus with a route sign to Usaquén']],
    caso: [
      { t: ['Un oficio que ya no se ve en la calle', 'A trade you no longer see on the street'], p: [['Los últimos buses tradicionales de Bogotá dejaron de circular en 2021 y con ellos se fueron las tablas. En un día fuerte, Heyner hacía entre 20 y 50. La web tenía que contar ese oficio y, a la vez, servirle para recibir encargos.', 'Bogotá’s last traditional buses left the streets in 2021 and the signs went with them. On a busy day, Heyner made between 20 and 50. The site had to tell that story and, at the same time, help him take orders.']] },
      { t: ['Escribe y ya la estás viendo', 'Type and you’re already looking at it'], p: [['La portada pregunta para dónde vas y pinta la respuesta en el parabrisas. En una tabla real cada renglón ocupa todo el ancho, así que un motor en SVG reparte el espacio y elige la letra que menos se deforma. Encima, un lienzo añade bordes irregulares, niebla de aerógrafo y desgaste.', 'The landing page asks where you’re going and paints the answer in the windshield. On a real sign every line fills the full width, so an SVG engine shares out the space and picks the lettering that needs the least stretching. A canvas layer then adds uneven edges, airbrush mist and wear.']], img: ['heyner-disena', 1425, 810, ['Diseñador de tablas con una tabla azul en 3D y los colores a la derecha', 'Sign designer with a blue 3D sign and the colours on the right']] },
      { t: ['Una tabla es un objeto', 'A sign is an object'], p: [['La ficha deja verla de frente, de canto, de cerca y colgada en una pared a escala. También puedes probarla sobre una foto de tu pared, que no sale de tu dispositivo.', 'The product view shows it from the front, from the edge, up close and on a wall at real scale. You can also try it on a photo of your own wall, which never leaves your device.']], img: ['heyner-ficha', 1425, 810, ['Ficha de una tabla girada para enseñar el canto de tríplex', 'A sign turned to show its plywood edge']] },
      { t: ['Pedir sin rellenar un formulario', 'Ordering without a form'], p: [['El encargo termina en WhatsApp con el diseño ya escrito. Hasta que no pulsas enviar, a Heyner no le llega nada.', 'The order ends in WhatsApp with the design already written. Nothing reaches Heyner until you press send.'], ['El mensaje pregunta por los detalles que dependen del encargo, como el precio y el plazo.', 'The message asks about details that depend on the order, including price and delivery time.']], img: ['heyner-movil', 1440, 931, ['Tres pantallas de móvil: portada, diseñador y encargo', 'Three phone screens: landing page, designer and order']] },
      { t: ['El acordeón suena', 'The accordion plays'], p: [['Heyner también da clases de acordeón, así que el de la página funciona: 31 botones, y cada uno da una nota al abrir y otra al cerrar. Pesa casi 1 MB y solo se descarga si te paras en él.', 'Heyner also teaches accordion, so the one on the page works: 31 buttons, each with one note opening and another closing. It weighs almost 1 MB and downloads only if you stop at it.']], img: ['heyner-costeno', 1425, 810, ['Sección de Heyner con un acordeón rojo, una tabla de ruta y un sombrero vueltiao', 'Heyner’s section with a red accordion, a route sign and a vueltiao hat']] },
      { t: ['Qué falta', 'What’s left'], p: [['Los precios, los plazos, el material y fotos reales de su trabajo. Mientras tanto, las tablas de la web están marcadas como muestras, la foto de portada como generada con IA, y la página pide a los buscadores que no la muestren.', 'Prices, delivery times, materials and real photos of his work. Until then the signs on the site are labelled as samples, the landing photo as AI-generated, and the page asks search engines not to list it.']] },
    ],
  },
  {
    id: 'nocturne', obj: 'auriculares', nombre: 'NOCTURNE N1', campo: '#c6c2cd', tinta: '#17151b', acento: '#17151b', sobre: '#ffffff',
    web: 'https://danyvhz.github.io/NOCTURNE/', repo: 'https://github.com/DanyVhz/NOCTURNE',
    corto: ['Unos auriculares de concepto para experimentar el silencio. Se abren pieza a pieza, apagan el ruido de la calle y llevan tus iniciales grabadas.', 'Concept headphones that let you experience silence. They come apart piece by piece, turn down the street and carry your initials.'],
    control: { tipo: 'alterna', etiqueta: ['Abrir los auriculares', 'Open the headphones'], cierra: ['Cerrar los auriculares', 'Close the headphones'] },
    ficha: { tipo: ['Concepto', 'Concept'], hecho: ['Three.js, Blender, GSAP, Web Audio y Vite', 'Three.js, Blender, GSAP, Web Audio and Vite'], idioma: ['Español', 'Spanish'], estado: ['Terminada. Falta medir la fluidez en móviles reales', 'Finished. Frame rate on real phones is still to be measured'] },
    portada: ['nocturne-portada', 1440, 771, ['Portada de NOCTURNE con los auriculares N1 en grafito', 'NOCTURNE landing page with the N1 headphones in graphite']],
    caso: [
      { t: ['Demostrar el silencio', 'Demonstrating silence'], p: [['Las páginas de auriculares suelen hablar del silencio a gritos. Esta intenta que lo notes: pocos grises, un solo tipo de letra y movimiento únicamente donde explica algo. El titular llega con un trazo grueso y se queda en uno fino, como si alguien bajara el volumen.', 'Headphone pages tend to shout about silence. This one tries to let you notice it: a few greys, one typeface and motion only where it explains something. The headline arrives in a heavy weight and settles into a light one, as if someone were turning it down.']] },
      { t: ['Abrir la copa', 'Opening the cup'], p: [['Al bajar por la página, la copa se separa sobre su eje. Lámina, imanes, carcasa y almohadilla se enfocan de una en una, y una línea fina une cada nombre con su pieza.', 'As you scroll, the cup separates along its axis. Diaphragm, magnets, shell and cushion come into focus one at a time, and a thin line ties each name to its part.']], video: ['nocturne-despiece', 800, 500, ['La copa separándose en capas', 'The cup separating into layers']] },
      { t: ['El modelo es código', 'The model is code'], p: [['Los auriculares son geometría paramétrica escrita en Python para Blender y pesan 638 KB. Los surcos del aluminio, el punto y las perforaciones se calculan al dibujar, sin imágenes de textura.', 'The headphones are parametric geometry written in Python for Blender and weigh 638 KB. The aluminium grooves, the knit and the perforations are computed as they are drawn, with no texture images.']], img: ['nocturne-placa', 1400, 1050, ['Detalle de la placa de aluminio torneado', 'Detail of the turned aluminium plate']] },
      { t: ['El sonido también', 'So is the sound'], p: [['No hay archivos de audio. La calle es ruido filtrado con coches que pasan, y la música se sintetiza mientras suena. Solo empieza si lo pides y se calla cuando sales de la sección.', 'There are no audio files. The street is filtered noise with passing cars, and the music is synthesised as it plays. It starts only when you ask and goes quiet when you leave the section.']] },
      { t: ['Hacerlos tuyos', 'Making them yours'], p: [['Cuatro acabados, hasta tres iniciales en la placa y un enlace que recuerda tu configuración. Si el navegador no tiene WebGL, cada acabado se ve en una imagen fija del mismo modelo.', 'Four finishes, up to three initials on the plate and a link that remembers your setup. Without WebGL, each finish appears as a still image of the same model.']], video: ['nocturne-acabado', 800, 500, ['Cambio de acabado y grabado de iniciales', 'Changing the finish and engraving initials']] },
    ],
  },
  {
    id: 'pop', obj: 'lata', nombre: 'POP! Fizz', campo: '#daf525', tinta: '#000000', acento: '#000000', sobre: '#daf525',
    web: 'https://danyvhz.github.io/POP-Fizz/', repo: 'https://github.com/DanyVhz/POP-Fizz',
    corto: ['Una marca de refresco inventada que se comporta como una lata agitada: acumula presión y la suelta. Puedes combinar cuatro sabores en una caja de doce.', 'A made-up soda brand that behaves like a shaken can: it builds pressure and lets go. Mix four flavours in a box of twelve.'],
    control: { tipo: 'boton', etiqueta: ['Agitar y soltar', 'Shake and release'] },
    ficha: { tipo: ['Concepto', 'Concept'], hecho: ['Three.js, GSAP, Lenis y Web Audio, sin framework', 'Three.js, GSAP, Lenis and Web Audio, no framework'], idioma: ['Inglés', 'English'], estado: ['Terminada. Falta una prueba con lector de pantalla', 'Finished. A screen-reader pass is still to be done'] },
    portada: ['pop-portada', 1440, 860, ['Portada de POP! Fizz con la lata Acid Lime', 'POP! Fizz landing page with the Acid Lime can']],
    caso: [
      { t: ['Un segundo de presión', 'One second of pressure'], p: [['Todo sale del momento en que se abre una lata: tensión, chasquido y descarga. La página hace lo mismo. Las letras se aplastan mientras aprietas, el titular salta cuando sueltas y cada sabor empuja al anterior fuera de la pantalla.', 'Everything comes from the moment a can opens: tension, crack, release. The page does the same. Letters squash while you hold, the headline snaps back when you let go and each flavour pushes the last one off the screen.']], video: ['pop-recorrido', 720, 450, ['Recorrido por la web: apertura, sabores, cámara de presión y caja', 'Tour of the site: opening, flavours, pressure chamber and box']] },
      { t: ['Una sola lata', 'One single can'], p: [['Apertura, portada, ficha y cámara de presión comparten la misma lata 3D. Cuerpo, tapa y anilla se generan por código, sin archivo de modelo. El primer plano del principio es otra cámara mirando esa lata, no un vídeo.', 'The opening, landing screen, product file and pressure chamber share the same 3D can. Body, lid and tab are generated in code, with no model file. The close-up at the start is another camera on that can, not a video.']], img: ['pop-camara', 1440, 900, ['La cámara de presión en el momento de soltar', 'The pressure chamber at the moment of release']] },
      { t: ['Cuatro sabores, cuatro paletas', 'Four flavours, four palettes'], p: [['Lima, naranja, negro y rosa. Al cambiar de sabor cambia la página entera, y la elección te acompaña hasta la caja de doce.', 'Lime, orange, black and pink. Changing the flavour changes the whole page, and your choice follows you to the twelve-pack.']], img: ['pop-archivo', 1440, 900, ['Las cuatro latas en fila con Sour Tonic seleccionada', 'The four cans in a row with Sour Tonic selected']] },
      { t: ['Cuando el equipo no puede con el 3D', 'When the device can’t handle 3D'], p: [['La lata solo se vuelve a dibujar si cambia de posición. Si los fotogramas van lentos baja la resolución, y si sigue sin bastar la página pasa a 2D. En ese modo, el arranque a 1366 × 768 bajó de 3,8 MB a 0,7 MB de archivos locales.', 'The can redraws only when it changes position. If frames are slow the resolution drops, and if that isn’t enough the page switches to 2D. In that mode, startup at 1366 × 768 went from 3.8 MB to 0.7 MB of local files.']], img: ['pop-caja', 1440, 780, ['Caja de doce latas con los cuatro sabores', 'Twelve-can box with all four flavours']] },
    ],
  },
  {
    id: 'bloom', obj: 'ramo', nombre: 'BLOOM', campo: '#4e1026', tinta: '#f8e6df', acento: '#f8e6df', sobre: '#4e1026',
    web: 'https://danyvhz.github.io/BLOOM/', repo: 'https://github.com/DanyVhz/BLOOM',
    corto: ['Un estudio floral ficticio para quien sabe qué quiere decir, pero no qué ramo regalar. Eliges por ocasión o lo compones tallo a tallo.', 'A fictional floral studio for people who know what they want to say but not which flowers to give. Choose by occasion or build it stem by stem.'],
    control: { tipo: 'boton', etiqueta: ['Hacer otro ramo', 'Make another bouquet'] },
    ficha: { tipo: ['Concepto', 'Concept'], hecho: ['HTML, CSS, JavaScript y Canvas 2D, sin librerías', 'HTML, CSS, JavaScript and Canvas 2D, no libraries'], idioma: ['Español', 'Spanish'], estado: ['Terminada. Falta probarla en Safari, Firefox y móviles reales', 'Finished. Safari, Firefox and real phones are still to be tested'] },
    portada: ['bloom-portada', 1280, 800, ['Portada de BLOOM con un ramo de calas burdeos', 'BLOOM landing page with a bouquet of burgundy calla lilies']],
    caso: [
      { t: ['Empezar por lo que quieres decir', 'Starting from what you want to say'], p: [['«Te quiero», «Perdóname» o «Porque sí» ordenan los doce ramos de la colección. Si ninguno encaja, el atelier te deja hacer el tuyo. Los dos caminos acaban igual, con una tarjeta que puedes guardar.', '“I love you”, “Forgive me” or “Just because” sort the twelve bouquets in the collection. If none fits, the atelier lets you make your own. Both paths end the same way, with a card you can save.']] },
      { t: ['Cinco paletas para no empezar de cero', 'Five palettes so you don’t start from nothing'], p: [['Cada paleta es una receta con especies y cantidades. Al elegirla, el editor carga exactamente esos tallos.', 'Each palette is a recipe with species and quantities. When you pick one, the editor loads exactly those stems.']], img: ['bloom-paletas', 1366, 768, ['Paleta Bruma de abril con espuelas, guisantes y eucalipto', 'The Bruma de abril palette with larkspur, sweet peas and eucalyptus']] },
      { t: ['El atelier', 'The atelier'], p: [['Quince variedades, hasta quince tallos, tres papeles y tres cintas. Cada flor se puede mover, también con el teclado, y cada cambio se puede deshacer. El ramo se dibuja por capas en Canvas 2D y se guarda en PNG.', 'Fifteen varieties, up to fifteen stems, three papers and three ribbons. Every flower can be moved, with the keyboard too, and every change can be undone. The bouquet is drawn in layers with Canvas 2D and saved as a PNG.']], img: ['bloom-atelier', 1366, 768, ['Editor del ramo con selector de tallos y vista previa', 'Bouquet editor with stem picker and preview']] },
      { t: ['La cinta guía la lectura', 'The ribbon leads the way'], p: [['Un lazo de satén sale de la portada y lleva hasta la anatomía del ramo. Su posición depende del desplazamiento, así que al volver atrás todo se recompone.', 'A satin ribbon leaves the landing screen and leads to the anatomy of the bouquet. Its position depends on the scroll, so going back puts everything together again.']] },
      { t: ['Imágenes', 'Images'], p: [['Los ramos y los tallos son imágenes generadas con IA a partir de referencias del proyecto. Las fotos del estudio y varias de las flores vienen de Unsplash, con sus autores en los créditos del repositorio.', 'The bouquets and stems are AI-generated images based on project references. The studio photo and several of the flowers come from Unsplash, credited in the repository.']] },
    ],
  },
];
