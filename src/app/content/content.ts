import { StackIconKey } from './stack-icons';

export type Lang = 'es' | 'en';

export interface Shot {
  src: string;
  alt: string;
}

export interface Project {
  id: string;
  name: string;
  tagline: string;
  /** Por qué existe: la parte personal. */
  story: string;
  summary: string;
  /** Lo que tuve que investigar o aprender para resolverlo. */
  learned: string;
  highlights: string[];
  stack: string[];
  links: { label: string; href: string }[];
  note?: string;
  shots: Shot[];
  /** Muestra la maqueta del calendario en lugar de capturas. */
  mock?: boolean;
}

export interface MinorProject {
  name: string;
  summary: string;
  stack: string[];
  href: string;
}

export interface Step {
  title: string;
  text: string;
}

export interface Feature {
  title: string;
  text: string;
}

export interface StackItem {
  /** Sin icono si la tecnología no tiene logo oficial. */
  icon?: StackIconKey;
  name: string;
  /** Importancia en el día a día: grosor del libro (1 fino, 3 gordo). */
  weight: 1 | 2 | 3;
}

export interface StackGroup {
  title: string;
  /** El primero queda abajo de la pila. */
  items: StackItem[];
}

const book = (name: string, weight: 1 | 2 | 3, icon?: StackIconKey): StackItem => ({ name, weight, icon });

const STACK_FRONT: StackItem[] = [
  book('Angular 21', 3, 'angular'),
  book('TypeScript', 3, 'typescript'),
  book('Tailwind CSS', 2, 'tailwind'),
  book('PrimeNG', 2, 'primeng'),
  book('Signals', 2),
  book('RxJS', 2, 'rxjs'),
  book('Standalone', 1),
  book('Vitest', 1, 'vitest'),
  book('Transloco', 1),
  book('Keycloak', 1, 'keycloak'),
  book('Google Maps', 1, 'googlemaps'),
];
const STACK_BACK = (maven: string): StackItem[] => [
  book('Java 21', 3, 'java'),
  book('Spring Boot', 3, 'springboot'),
  book('Kafka + Avro', 2, 'kafka'),
  book('PostgreSQL', 2, 'postgresql'),
  book(maven, 1, 'maven'),
  book('Flyway', 1, 'flyway'),
  book('OpenAPI', 1, 'openapi'),
  book('Testcontainers', 1),
];
const STACK_TOOLS: StackItem[] = [
  book('GitLab', 2, 'gitlab'),
  book('Docker', 2, 'docker'),
  book('Claude Code', 2, 'claude'),
  book('Jira', 1, 'jira'),
  book('Argo CD', 1, 'argocd'),
  book('Grafana', 1, 'grafana'),
  book('Confluence', 1, 'confluence'),
];

export interface Content {
  meta: { title: string; description: string };
  nav: { experience: string; projects: string; contact: string; theme: string; otherLang: string; otherLangHref: string };
  hero: {
    kicker: string;
    title: string;
    /** Trozo del título que se resalta. */
    highlight: string;
    lead: string;
    cv: string;
    contact: string;
    /** value null = duración en la empresa, calculada. */
    stats: { value: string | null; label: string }[];
  };
  experience: {
    title: string;
    intro: string;
    company: string;
    role: string;
    period: string;
    timeline: { when: string; what: string }[];
    split: { label: string; share: number }[];
    splitTitle: string;
    featuresTitle: string;
    features: Feature[];
    stackTitle: string;
    stack: StackGroup[];
  };
  projects: {
    title: string;
    intro: string;
    approachLabel: string;
    approach: Step[];
    problemLabel: string;
    whatLabel: string;
    learnedLabel: string;
    highlightsLabel: string;
    otherTitle: string;
    items: Project[];
    other: MinorProject[];
    mock: { month: string; legend: string; changed: string; swap: string; detail: string };
  };
  contact: { title: string; text: string; footer: string; copied: string; copyHint: string };
}

const GH = 'https://github.com/rinsdoc';
const LUME_IMG = 'https://raw.githubusercontent.com/rinsdoc/App-Peluqueria/main/docs/screenshots';

export const CONTENT: Record<Lang, Content> = {
  es: {
    meta: {
      title: 'Rebeca Insua · Frontend Developer',
      description:
        'Portfolio de Rebeca Insua, frontend developer especializada en Angular, que también construye el backend con Java y Spring Boot.',
    },
    nav: {
      experience: 'Experiencia',
      projects: 'Proyectos',
      contact: 'Contacto',
      theme: 'Cambiar tema',
      otherLang: 'EN',
      otherLangHref: '/en',
    },
    hero: {
      kicker: 'Frontend Developer',
      title: 'Construyo interfaces que la gente usa a diario, y también lo que hay detrás.',
      highlight: 'interfaces que la gente usa a diario',
      lead:
        'Desde abril de 2025 desarrollo y mantengo tres aplicaciones en producción: un CRM interno, una app móvil de paquetería y una app de registro de clientes. Mi base es Angular: formularios complejos, mapas y un design system propio. También desarrollo los microservicios en Spring Boot y Kafka que hay detrás, así que diseño la API pensando en la pantalla que la va a usar.',
      cv: 'Ver proyectos',
      contact: 'Contactar',
      stats: [
        { value: null, label: 'desarrollando producto en producción' },
        { value: 'Angular', label: 'y el backend detrás, con Java y Spring Boot' },
        { value: '4', label: 'proyectos personales, 3 de ellos con usuarios' },
      ],
    },
    experience: {
      title: 'Experiencia',
      intro: 'Desarrollo de producto con el frontend como base, en un equipo que aplica arquitectura hexagonal en todas las capas.',
      company: 'Idoneea (anteriormente Disashop)',
      role: 'Software Developer',
      period: 'Abr. 2025 — actualidad',
      timeline: [
        { when: 'Abr. 2025', what: 'Entro al equipo de producto: nuevas funcionalidades y mantenimiento en las aplicaciones Angular.' },
        { when: 'Sept. 2026', what: 'Amplío al backend: microservicios Java y Spring Boot, mensajería con Kafka.' },
      ],
      splitTitle: 'Dónde he pasado más tiempo',
      split: [
        { label: 'CRM interno', share: 60 },
        { label: 'App móvil de paquetería', share: 25 },
        { label: 'Web de registro de clientes', share: 15 },
      ],
      featuresTitle: 'Lo que he sacado adelante',
      features: [
        {
          title: 'Formularios dinámicos',
          text: 'Formularios reactivos complejos, con validaciones y campos que aparecen o cambian según lo que se va rellenando. Por ejemplo, un buscador avanzado que muestra unos filtros u otros según el tipo de búsqueda elegido.',
        },
        {
          title: 'Integraciones con mapas',
          text: 'Vistas con Google Maps para localizar y filtrar elementos sobre el mapa, integradas con el resto de la aplicación.',
        },
        {
          title: 'Diseño de interfaces',
          text: 'Pantallas nuevas y rediseños sobre un design system propio con PrimeNG y Tailwind, cuidando la usabilidad.',
        },
        {
          title: 'Mantenimiento de producto',
          text: 'Evolución y corrección de errores en las aplicaciones principales: sobre todo el CRM interno y, en menor medida, la app móvil de paquetería y la web de registro de clientes.',
        },
        {
          title: 'Backend Java',
          text: 'Mantenimiento y nuevas funcionalidades en dos microservicios Spring Boot: uno síncrono (REST) y otro asíncrono basado en eventos.',
        },
      ],
      stackTitle: 'Stack en el trabajo',
      stack: [
        {
          title: 'Frontend',
          items: STACK_FRONT,
        },
        {
          title: 'Herramientas',
          items: STACK_TOOLS,
        },
        {
          title: 'Backend',
          items: STACK_BACK('Maven multimódulo'),
        },
      ],
    },
    projects: {
      title: 'Proyectos personales',
      intro: 'Casi todo lo que programo fuera del trabajo empieza igual: algo de mi día a día me hace perder tiempo o se podría hacer mejor. Me gusta aprender, investigar y resolver ese tipo de «problemas», aunque me lleven a terrenos que no conocía, como el tráfico de red de un juego o las tablas de un PDF. Tres de estas soluciones ya las usan otras personas, desde mis amigos hasta gente que no conozco.',
      approachLabel: 'Cómo nacen',
      approach: [
        { title: 'Me topo con un problema', text: 'Una tarea repetitiva, un Excel que no para de crecer o dos aplicaciones que no se entienden entre sí.' },
        { title: 'Investigo', text: 'Averiguo cómo funciona por dentro y aprendo lo que me falte, aunque nunca lo haya tocado.' },
        { title: 'Lo resuelvo y lo comparto', text: 'Una herramienta que me ahorra tiempo a mí y, si puede, también a otras personas.' },
      ],
      problemLabel: 'El problema',
      whatLabel: 'La solución',
      learnedLabel: 'Lo que tuve que investigar',
      highlightsLabel: 'Cómo está hecho',
      otherTitle: 'Otros proyectos',
      items: [
        {
          id: 'storygraph',
          name: 'StoryGraph → Goodreads',
          tagline: 'App web · Angular',
          story:
            'Me flipa leer: dos o tres libros al mes, a veces más. Me gusta tener mis lecturas al día en varias aplicaciones sin meter nada a mano, pero lo que exporta una no encaja con el formato de la otra. Primero lo resolví con un script en Python para usarlo en local. Después quise que cualquiera que lo necesitase pudiera usarlo, así que apliqué lo que había aprendido en el trabajo y lo convertí en una web.',
          summary:
            'Convierte la exportación de StoryGraph en un archivo que Goodreads puede importar, y suma herramientas para comparar bibliotecas, dividir archivos grandes y ordenar lecturas por año.',
          learned:
            'Cómo estructura cada aplicación sus exportaciones y qué espera Goodreads al importar. Y, al pasar del script a la web, cómo procesarlo todo en el navegador para no tener que montar un servidor ni guardar datos de nadie.',
          highlights: [
            'Todo se procesa en el navegador: sin servidor, sin cuentas, ningún archivo sale del ordenador.',
            'Bilingüe (español e inglés), con modo oscuro y diseño adaptado a móvil.',
            'Publicada en GitHub Pages y usada por otras personas (el repo tiene estrellas de desconocidos).',
          ],
          stack: ['Angular 21', 'TypeScript', 'CSV', 'GitHub Pages'],
          links: [
            { label: 'Abrir la app', href: 'https://rinsdoc.github.io/storygraph_to_goodreads/' },
            { label: 'Código', href: `${GH}/storygraph_to_goodreads` },
          ],
          shots: [
            { src: 'img/storygraph/es-home.png', alt: 'Portada con las cuatro herramientas' },
            { src: 'img/storygraph/es-result-dark.png', alt: 'Resultado de la conversión en modo oscuro' },
          ],
        },
        {
          id: 'aion',
          name: 'AION 2 Panel',
          tagline: 'App de escritorio · Electron + Angular',
          story:
            'Me encantan los MMORPG y llevaba las tareas diarias y semanales de mis personajes en un Excel. Quería automatizarlo de una forma sencilla: que la app se enterase sola de lo que hago en el juego y lo marcase por mí.',
          summary:
            'Sustituye a aquel Excel: una tarjeta por personaje con sus diarias, semanales y contadores. Lee el tráfico de red del juego y lo marca todo solo mientras juego.',
          learned:
            'Nunca había trabajado con tráfico de red. Tuve que aprender a capturar paquetes con Npcap, a llamar a librerías nativas desde Node y a descifrar, paquete a paquete, cómo se comunica el juego.',
          highlights: [
            'Arquitectura de puertos y adaptadores en el proceso principal y en la interfaz, con canales IPC tipados y aislados.',
            'Captura de paquetes con Npcap mediante FFI (koffi) y decodificación del protocolo del juego.',
            'CI en GitHub Actions (tests, typecheck estricto y build) y publicación automática con actualizaciones en la propia app.',
            'Interfaz adaptable que se reorganiza en ventanas pequeñas.',
          ],
          stack: ['Angular 22', 'Electron', 'TypeScript', 'Node.js', 'GitHub Actions', 'electron-updater'],
          links: [
            { label: 'Pedir acceso', href: '#contacto' },
          ],
          note: 'Código privado. Incluye iconos, imágenes y datos del juego que no son míos, y explica en detalle cómo leer su tráfico de red, algo que puede ir contra las condiciones de uso del juego. Por eso prefiero no publicarlo. Lo comparto con un grupo cerrado mediante un instalador que se actualiza desde la propia app: así sé quién lo tiene y todos usan siempre la última versión. Si quieres ver el código, escríbeme y te doy acceso al repositorio. Las capturas usan datos inventados.',
          shots: [
            { src: 'img/aion/resumen.webp', alt: 'Resumen con una tarjeta por personaje y sus tareas' },
            { src: 'img/aion/historial.webp', alt: 'Historial de intentos y energía' },
            { src: 'img/aion/avisos.webp', alt: 'Avisos de bosses y eventos' },
          ],
        },
        {
          id: 'turnos',
          name: 'Comparador de Turnos',
          tagline: 'App de escritorio · Python',
          story:
            'La hice para mi madre. Cada mes le llega la planilla de turnos en PDF, y para saber en qué unidades y en qué turnos había trabajado, o qué le habían cambiado, tenía que ir mirando PDF por PDF. Ahora importa la planilla y la app se lo cuenta.',
          summary:
            'Guarda cada versión de la planilla mensual, enseña sus turnos en un calendario, avisa de los días que le han cambiado o intercambiado y genera estadísticas frente al resto del equipo.',
          learned:
            'Cómo sacar tablas fiables de un PDF, guardar cada versión de la planilla para poder compararlas y empaquetarlo todo en un único .exe que mi madre pudiera abrir con doble clic.',
          highlights: [
            'Extracción de tablas desde PDF y versionado de cada planilla en SQLite.',
            'Detecta cambios e intercambios de turno entre compañeros y avisa de los que te afectan.',
            'Informes HTML con comparativas frente a la media del equipo: noches, fines de semana, rachas y descansos.',
            'Un único .exe para Windows con interfaz web embebida (WebView2).',
          ],
          stack: ['Python', 'pdfplumber', 'SQLite', 'pywebview', 'PyInstaller'],
          links: [{ label: 'Pedir acceso', href: '#contacto' }],
          note: 'Código privado. La hice rápido para mi madre y todavía no he revisado si el repositorio contiene datos personales suyos o de sus compañeros, así que prefiero no publicarlo hasta asegurarme. Si quieres ver el código, escríbeme y te doy acceso al repositorio. La maqueta usa nombres inventados.',
          shots: [],
          mock: true,
        },
        {
          id: 'lume',
          name: 'Lume',
          tagline: 'Fullstack · NestJS + Angular',
          story:
            'Fue mi proyecto de fin de curso. Con la experiencia del trabajo, cada vez que lo abría veía cosas que ahora haría distinto, así que me puse el reto de rehacerlo entero con todo lo aprendido.',
          summary:
            'Gestión de una peluquería: clientes, citas, catálogo de servicios, empleados con estadísticas e inventario con avisos de stock bajo.',
          learned:
            'Llevar la arquitectura hexagonal de punta a punta, montar autenticación con roles y probar las APIs más nuevas de Angular, como Signal Forms.',
          highlights: [
            'Backend y frontend con arquitectura hexagonal (dominio, aplicación, infraestructura).',
            'API REST en NestJS con TypeORM y PostgreSQL; autenticación JWT con roles y contraseñas con argon2.',
            'Frontend con Signals y Signal Forms, tema claro/oscuro con tokens semánticos e i18n.',
            'Monorepo con pnpm workspaces y base de datos en Docker.',
          ],
          stack: ['NestJS', 'TypeORM', 'PostgreSQL', 'Angular 21', 'Tailwind v4', 'Docker'],
          links: [{ label: 'Código', href: `${GH}/App-Peluqueria` }],
          shots: [
            { src: `${LUME_IMG}/es/dashboard.png`, alt: 'Panel principal con el resumen del negocio' },
            { src: `${LUME_IMG}/es/appointments.png`, alt: 'Agenda de citas' },
          ],
        },
      ],
      other: [
        {
          name: 'BookTracker',
          summary: 'Gestor de lecturas con estadísticas y tema claro/oscuro, sin librerías de componentes ni de gráficas.',
          stack: ['Angular 21', 'Zoneless', 'Tailwind'],
          href: `${GH}/angular-book-app`,
        },
        {
          name: 'Board game',
          summary: 'Juego de tablero con interfaz de escritorio, hecho para la asignatura de Diseño de Interfaces.',
          stack: ['Python', 'tkinter'],
          href: `${GH}/board-game`,
        },
        {
          name: 'My Recipes',
          summary: 'App Android para guardar y organizar recetas, proyecto final de Diseño de Interfaces.',
          stack: ['Java', 'Android'],
          href: `${GH}/my-recipes-app`,
        },
      ],
      mock: {
        month: 'Octubre',
        legend: 'M mañana · T tarde · N noche · L libre',
        changed: 'Cambió',
        swap: 'Intercambio',
        detail: 'Día 14: T21 → N3 · intercambio con Lucía Pardo',
      },
    },
    contact: {
      title: '¿Hablamos?',
      text: 'Busco puestos de frontend, o fullstack donde el frontend tenga un peso real.',
      footer: 'Hecho con Angular y prerenderizado como HTML estático.',
      copied: '¡Email copiado!',
      copyHint: 'Copiar email',
    },
  },

  en: {
    meta: {
      title: 'Rebeca Insua · Frontend Developer',
      description:
        'Portfolio of Rebeca Insua, a frontend developer specialised in Angular who also builds the backend with Java and Spring Boot.',
    },
    nav: {
      experience: 'Experience',
      projects: 'Projects',
      contact: 'Contact',
      theme: 'Toggle theme',
      otherLang: 'ES',
      otherLangHref: '/',
    },
    hero: {
      kicker: 'Frontend Developer',
      title: 'I build interfaces people use every day, and what sits behind them too.',
      highlight: 'interfaces people use every day',
      lead:
        'Since April 2025 I have been building and maintaining three applications in production: an internal CRM, a parcel-delivery mobile app and a customer sign-up app. Angular is my core: complex forms, maps and an in-house design system. I also build the Spring Boot and Kafka microservices behind it, so I design the API with the screen that will use it in mind.',
      cv: 'See projects',
      contact: 'Get in touch',
      stats: [
        { value: null, label: 'building products in production' },
        { value: 'Angular', label: 'and the backend behind it, with Java and Spring Boot' },
        { value: '4', label: 'personal projects, 3 of them with users' },
      ],
    },
    experience: {
      title: 'Experience',
      intro: 'Product development with the frontend at its core, in a team that applies hexagonal architecture across every layer.',
      company: 'Idoneea (formerly Disashop)',
      role: 'Software Developer',
      period: 'Apr 2025 — present',
      timeline: [
        { when: 'Apr 2025', what: 'I join the product team: new features and maintenance across the Angular applications.' },
        { when: 'Sep 2026', what: 'I expand into the backend: Java and Spring Boot microservices, messaging with Kafka.' },
      ],
      splitTitle: 'Where I have spent most time',
      split: [
        { label: 'Internal CRM', share: 60 },
        { label: 'Parcel-delivery mobile app', share: 25 },
        { label: 'Customer sign-up web app', share: 15 },
      ],
      featuresTitle: 'What I have delivered',
      features: [
        {
          title: 'Dynamic forms',
          text: 'Complex reactive forms with validation and fields that appear or change as you fill them in. For example, an advanced search that shows different filters depending on the type of search chosen.',
        },
        {
          title: 'Map integrations',
          text: 'Google Maps views to locate and filter items on a map, wired into the rest of the application.',
        },
        {
          title: 'Interface design',
          text: 'New screens and redesigns on top of an in-house design system with PrimeNG and Tailwind, with a focus on usability.',
        },
        {
          title: 'Product maintenance',
          text: 'Evolving and fixing the main applications: mostly the internal CRM and, to a lesser extent, the parcel-delivery mobile app and the customer sign-up web app.',
        },
        {
          title: 'Java backend',
          text: 'Maintenance and new features in two Spring Boot microservices: a synchronous REST one and an asynchronous event-driven one.',
        },
      ],
      stackTitle: 'Stack at work',
      stack: [
        {
          title: 'Frontend',
          items: STACK_FRONT,
        },
        {
          title: 'Tools',
          items: STACK_TOOLS,
        },
        {
          title: 'Backend',
          items: STACK_BACK('Maven multi-module'),
        },
      ],
    },
    projects: {
      title: 'Personal projects',
      intro: 'Almost everything I code outside work starts the same way: something in my everyday life wastes my time or could simply work better. I love learning, digging in and solving that kind of “problem”, even when it takes me somewhere I had never been, like a game’s network traffic or the tables inside a PDF. Three of these solutions are already used by other people, from my friends to people I have never met.',
      approachLabel: 'How they start',
      approach: [
        { title: 'I run into a problem', text: 'A repetitive task, a spreadsheet that keeps growing or two apps that just do not talk to each other.' },
        { title: 'I dig in', text: 'I find out how it works under the hood and learn whatever I am missing, even if I have never touched it.' },
        { title: 'I solve it and share it', text: 'A tool that saves me time and, whenever it can, saves other people time too.' },
      ],
      problemLabel: 'The problem',
      whatLabel: 'The solution',
      learnedLabel: 'What I had to figure out',
      highlightsLabel: 'How it is built',
      otherTitle: 'Other projects',
      items: [
        {
          id: 'storygraph',
          name: 'StoryGraph → Goodreads',
          tagline: 'Web app · Angular',
          story:
            'I am a big reader: two or three books a month, often more. I like keeping my reading up to date in several apps without typing anything by hand, but what one app exports does not match what the other expects. I first solved it with a Python script I ran locally. Then I wanted anyone who needed it to be able to use it, so I applied what I had learnt at work and turned it into a website.',
          summary:
            'Turns a StoryGraph export into a file Goodreads can import, plus tools to compare libraries, split large files and sort reads by year.',
          learned:
            'How each app structures its exports and what Goodreads expects on import. And, when moving from the script to the web, how to process everything in the browser so there is no server to run and nobody’s data to store.',
          highlights: [
            'Everything runs in the browser: no server, no accounts, no file ever leaves the computer.',
            'Bilingual (Spanish and English), with dark mode and a mobile-friendly layout.',
            'Published on GitHub Pages and used by other people (the repo has stars from strangers).',
          ],
          stack: ['Angular 21', 'TypeScript', 'CSV', 'GitHub Pages'],
          links: [
            { label: 'Open the app', href: 'https://rinsdoc.github.io/storygraph_to_goodreads/' },
            { label: 'Code', href: `${GH}/storygraph_to_goodreads` },
          ],
          shots: [
            { src: 'img/storygraph/en-home.png', alt: 'Home page with the four tools' },
            { src: 'img/storygraph/es-result-dark.png', alt: 'Conversion result in dark mode' },
          ],
        },
        {
          id: 'aion',
          name: 'AION 2 Panel',
          tagline: 'Desktop app · Electron + Angular',
          story:
            'I love MMORPGs and I used to track my characters’ daily and weekly tasks in a spreadsheet. I wanted a simple way to automate it: an app that notices what I do in the game and ticks it off for me.',
          summary:
            'It replaces that spreadsheet: one card per character with their dailies, weeklies and counters. It reads the game’s network traffic and ticks everything off while I play.',
          learned:
            'I had never worked with network traffic. I had to learn how to capture packets with Npcap, call native libraries from Node and work out, packet by packet, how the game talks.',
          highlights: [
            'Ports-and-adapters architecture in both the main process and the UI, with typed, isolated IPC channels.',
            'Packet capture with Npcap through FFI (koffi) and decoding of the game protocol.',
            'CI on GitHub Actions (tests, strict typecheck and build) and automated releases with in-app updates.',
            'Responsive layout that rearranges itself in small windows.',
          ],
          stack: ['Angular 22', 'Electron', 'TypeScript', 'Node.js', 'GitHub Actions', 'electron-updater'],
          links: [
            { label: 'Request access', href: '#contacto' },
          ],
          note: 'Private code. It includes icons, images and data from the game that are not mine, and it explains in detail how to read the game’s network traffic, which may go against the game’s terms of service. That is why I would rather not publish it. I share it with a closed group through an installer that updates itself from within the app, so I know who has it and everyone is always on the latest version. If you would like to see the code, get in touch and I will give you access to the repository. Screenshots use made-up data.',
          shots: [
            { src: 'img/aion/resumen.webp', alt: 'Overview with one card per character and their tasks' },
            { src: 'img/aion/historial.webp', alt: 'History of attempts and energy' },
            { src: 'img/aion/avisos.webp', alt: 'Boss and event alerts' },
          ],
        },
        {
          id: 'turnos',
          name: 'Shift Comparator',
          tagline: 'Desktop app · Python',
          story:
            'I built it for my mum. Every month she gets her shift roster as a PDF, and to know which units and shifts she had worked, or what had been changed, she had to go through PDF after PDF. Now she imports the roster and the app tells her.',
          summary:
            'It stores every version of the monthly roster, shows her shifts on a calendar, flags the days that were changed or swapped and produces statistics compared with the rest of the team.',
          learned:
            'How to pull reliable tables out of a PDF, keep every version of the roster so they can be compared, and package it all as a single .exe my mum could open with a double click.',
          highlights: [
            'Table extraction from PDF and versioning of every roster in SQLite.',
            'Detects shift changes and swaps between colleagues and flags the ones that affect you.',
            'HTML reports compared with the team average: nights, weekends, streaks and rest days.',
            'A single Windows .exe with an embedded web UI (WebView2).',
          ],
          stack: ['Python', 'pdfplumber', 'SQLite', 'pywebview', 'PyInstaller'],
          links: [{ label: 'Request access', href: '#contacto' }],
          note: 'Private code. I built it quickly for my mum and have not yet checked whether the repository contains personal data about her or her colleagues, so I would rather not publish it until I am sure. If you would like to see the code, get in touch and I will give you access to the repository. The mock-up uses made-up names.',
          shots: [],
          mock: true,
        },
        {
          id: 'lume',
          name: 'Lume',
          tagline: 'Full stack · NestJS + Angular',
          story:
            'It was my final project for my course. With my experience from work, every time I opened it I saw things I would now do differently, so I set myself the challenge of rebuilding it from scratch with everything I had learnt.',
          summary:
            'Hair salon management: clients, appointments, service catalogue, employees with statistics and inventory with low-stock alerts.',
          learned:
            'Taking hexagonal architecture end to end, building role-based auth and trying out Angular’s newest APIs, such as Signal Forms.',
          highlights: [
            'Hexagonal architecture on both backend and frontend (domain, application, infrastructure).',
            'NestJS REST API with TypeORM and PostgreSQL; JWT auth with roles and argon2 password hashing.',
            'Frontend with Signals and Signal Forms, light/dark theme with semantic tokens and i18n.',
            'pnpm workspaces monorepo with the database running in Docker.',
          ],
          stack: ['NestJS', 'TypeORM', 'PostgreSQL', 'Angular 21', 'Tailwind v4', 'Docker'],
          links: [{ label: 'Code', href: `${GH}/App-Peluqueria` }],
          shots: [
            { src: `${LUME_IMG}/en/dashboard.png`, alt: 'Dashboard with a business overview' },
            { src: `${LUME_IMG}/en/appointments.png`, alt: 'Appointment calendar' },
          ],
        },
      ],
      other: [
        {
          name: 'BookTracker',
          summary: 'Reading tracker with statistics and light/dark theme, built without component or chart libraries.',
          stack: ['Angular 21', 'Zoneless', 'Tailwind'],
          href: `${GH}/angular-book-app`,
        },
        {
          name: 'Board game',
          summary: 'Board game with a desktop interface, built for an Interface Design course.',
          stack: ['Python', 'tkinter'],
          href: `${GH}/board-game`,
        },
        {
          name: 'My Recipes',
          summary: 'Android app to save and organise recipes, final project for an Interface Design course.',
          stack: ['Java', 'Android'],
          href: `${GH}/my-recipes-app`,
        },
      ],
      mock: {
        month: 'October',
        legend: 'M morning · T afternoon · N night · L off',
        changed: 'Changed',
        swap: 'Swap',
        detail: 'Day 14: T21 → N3 · swapped with Lucía Pardo',
      },
    },
    contact: {
      title: 'Let’s talk',
      text: 'I’m looking for frontend roles, or fullstack roles where the frontend carries real weight.',
      footer: 'Built with Angular and prerendered as static HTML.',
      copied: 'Email copied!',
      copyHint: 'Copy email',
    },
  },
};

/** Foto del hero (en public/). null mientras no haya foto. */
export const PHOTO: string | null = 'img/rebeca.webp';

export const CONTACT_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/rebeca-insua-docampo/' },
  { label: 'reinsuadocampo@gmail.com', href: 'mailto:reinsuadocampo@gmail.com' },
];

/** Inicio en la empresa (mes 1-12). */
const JOB_START = { year: 2025, month: 4 };

/** Duración al estilo LinkedIn (cuenta el mes en curso): «1 año 9 meses». */
export function jobLength(lang: Lang, now = new Date()): string {
  const total = (now.getFullYear() - JOB_START.year) * 12 + (now.getMonth() + 1 - JOB_START.month) + 1;
  const y = Math.floor(total / 12);
  const m = total % 12;
  const w = lang === 'es'
    ? { y: ['año', 'años'], m: ['mes', 'meses'] }
    : { y: ['yr', 'yrs'], m: ['mo', 'mos'] };
  const parts: string[] = [];
  if (y) parts.push(`${y} ${w.y[y === 1 ? 0 : 1]}`);
  if (m) parts.push(`${m} ${w.m[m === 1 ? 0 : 1]}`);
  return parts.join(' ');
}
