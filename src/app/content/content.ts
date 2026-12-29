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
  /** href con «#» = ancla de la portada; con «/» = otra página de la web; si no, enlace externo. */
  links: { label: string; href: string }[];
  note?: string;
  shots: Shot[];
  /** Repositorio («usuario/repo») del que se muestran las estrellas, pedidas en vivo a GitHub. */
  starsRepo?: string;
  /** Quién lo usa, cuando se puede contar. */
  users?: string;
  /** Lo que dice alguien que lo usa. */
  quote?: { text: string; author: string };
}

export interface Fact {
  label: string;
  value: string;
}

/** Fragmento de código de un proyecto, con su explicación. */
export interface Snippet {
  title: string;
  text: string;
  file: string;
  code: string;
}

/** Página «más información» de AION 2 Panel. */
export interface AionPage {
  meta: { title: string; description: string };
  back: string;
  kicker: string;
  title: string;
  intro: string;
  whyTitle: string;
  why: string[];
  codeTitle: string;
  codeIntro: string;
  snippets: Snippet[];
  accessTitle: string;
  accessText: string;
  accessCta: string;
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

const book = (name: string, weight: 1 | 2 | 3, icon?: StackIconKey): StackItem => ({
  name,
  weight,
  icon,
});

const STACK_FRONT: StackItem[] = [
  book('Angular 21', 3, 'angular'),
  book('TypeScript', 3, 'typescript'),
  book('Tailwind CSS', 2, 'tailwind'),
  book('PrimeNG', 2, 'primeng'),
  book('Signals', 2),
  book('RxJS', 2, 'rxjs'),
  book('Standalone', 1),
  book('Vitest', 1, 'vitest'),
  book('Playwright', 1),
  book('Transloco', 1),
  book('Keycloak', 1, 'keycloak'),
  book('Google Maps', 1, 'googlemaps'),
  book('Orval', 1),
  book('Chart.js', 1, 'chartjs'),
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
  nav: {
    /** Nombre accesible de la navegación principal. */
    label: string;
    /** Enlace para saltar al contenido con teclado. */
    skip: string;
    experience: string;
    projects: string;
    contact: string;
    theme: string;
    otherLang: string;
    otherLangHref: string;
  };
  hero: {
    kicker: string;
    title: string;
    lead: string;
    projects: string;
    contact: string;
    /** Botón del CV: solo se ve cuando hay CV_URL. */
    cv: string;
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
    /** Cómo se lee la estantería. */
    shelfHint: string;
    stack: StackGroup[];
  };
  ai: {
    title: string;
    intro: string;
    automationsTitle: string;
    automations: Feature[];
    /** Lo que aporto a las herramientas de IA del equipo, aparte de mis skills. */
    team: Feature;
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
    /** Texto tras el número de estrellas: [singular, plural]. */
    stars: [string, string];
    items: Project[];
  };
  site: {
    title: string;
    intro: string;
    items: Feature[];
    repo: string;
  };
  contact: {
    /** Cierre de la página, antes del título. */
    intro: string;
    title: string;
    text: string;
    facts: Fact[];
    footer: string;
    copied: string;
    copyHint: string;
  };
  aion: AionPage;
}

const GH = 'https://github.com/rinsdoc';

/** Fragmentos del repositorio privado de AION 2 Panel. Copiados tal cual; «// …» marca lo recortado. */
const AION_CODE = {
  port: `import type { Signal } from '@angular/core';
import type { GameSnapshot, TrackerEvent } from '../../domain/game';

/** Lo que llega del juego: el último estado conocido y los eventos según ocurren. */
export abstract class GameFeed {
  /** Último estado conocido del juego, o null si no hay (fuera de Electron). */
  abstract readonly state: Signal<GameSnapshot | null>;
  /** Avisa de cada evento. Devuelve la función que deja de escuchar. */
  abstract onEvent(callback: (event: TrackerEvent) => void): () => void;
}`,
  sync: `@Injectable({ providedIn: 'root' })
export class GameSync {
  private readonly store = inject(Store);
  private readonly feed = inject(GameFeed);
  private readonly clock = inject(Clock);
  /** Último cálculo del juego aplicado a cada tarea: entre uno y el siguiente se puede marcar a mano. */
  private readonly applied = new Map<string, string>();

  constructor() {
    const game = this.feed.state;
    effect(() => {
      const snapshot = game();
      if (snapshot) untracked(() => this.sync(snapshot));
    });
    this.feed.onEvent(event => this.apply(event));
  }

  // …

  private sync(game: GameSnapshot): void {
    // …
    for (const t of tasks) {
      const me = t.questId ? game.characters[t.character] : undefined;
      if (!me) continue;
      const since = t.kind === 'daily' ? daily : weekly;
      const result = taskProgressFromGame(t, me, since, everyone);
      if (!result) continue;
      const key = since + ':' + result.used + ':' + result.done;
      if (this.applied.get(t.id) === key) continue;
      this.applied.set(t.id, key);
      // …
    }
  }
}`,
  guard: `const { ipcMain } = require('electron');
const { isAppUrl } = require('../security.cjs');

/** El mensaje viene de una página de la app. */
const fromApp = event => isAppUrl(event.senderFrame?.url ?? '');

/** ipcMain.handle solo para la app: a cualquier otro, la promesa del renderer falla. */
function handle(channel, listener) {
  ipcMain.handle(channel, (event, ...args) => {
    if (!fromApp(event)) throw new Error(\`\${channel}: origen no permitido\`);
    return listener(event, ...args);
  });
}`,
};

export const CONTENT: Record<Lang, Content> = {
  es: {
    meta: {
      title: 'Rebeca Insua Docampo · Frontend Developer',
      description:
        'Portfolio de Rebeca Insua Docampo, frontend developer especializada en Angular, que también construye el backend con Java y Spring Boot.',
    },
    nav: {
      label: 'Principal',
      skip: 'Saltar al contenido',
      experience: 'Experiencia',
      projects: 'Proyectos',
      contact: 'Contacto',
      theme: 'Cambiar tema',
      otherLang: 'EN',
      otherLangHref: '/en/',
    },
    hero: {
      kicker: 'Frontend Developer',
      title: 'Rebeca Insua Docampo',
      lead: 'En el trabajo desarrollo el CRM del equipo de soporte de mi empresa y la app móvil que usan más de 15.000 clientes desde sus tiendas, las dos en Angular, además de los microservicios en Spring Boot y Kafka que hay detrás. Fuera de él, herramientas más pequeñas: una para que mi madre entienda su planilla de turnos, otra para mis lecturas y otra para el juego al que (por ahora) le dedico mis ratos libres.',
      projects: 'Ver proyectos',
      contact: 'Contactar',
      cv: 'Descargar CV',
      stats: [
        { value: null, label: 'desarrollando producto en producción' },
        { value: 'Angular', label: 'y el backend detrás, con Java y Spring Boot' },
        { value: '4', label: 'proyectos personales, 3 de ellos con usuarios' },
      ],
    },
    experience: {
      title: 'Experiencia',
      intro:
        'Desarrollo de producto con el frontend como base, en un equipo que aplica arquitectura hexagonal en todas las capas. La mayor parte de mi tiempo va al CRM del equipo de soporte, y el resto, sobre todo a la app móvil que usan más de 15.000 clientes desde sus tiendas.',
      company: 'Idoneea (anteriormente Disashop)',
      role: 'Software Developer',
      period: 'Abr. 2025 — actualidad',
      timeline: [
        {
          when: 'Abr. 2025',
          what: 'Entro al equipo de producto: nuevas funcionalidades y mantenimiento en las aplicaciones Angular.',
        },
        {
          when: 'Sept. 2026',
          what: 'Tras unos primeros cambios en 2025, paso a trabajar de forma continua en el backend: microservicios Java y Spring Boot, mensajería con Kafka.',
        },
      ],
      splitTitle: 'Dónde he pasado más tiempo',
      split: [
        { label: 'CRM de soporte a puntos de venta', share: 60 },
        { label: 'App móvil de paquetería', share: 25 },
        { label: 'Web de registro de clientes', share: 15 },
      ],
      featuresTitle: 'Lo que he sacado adelante',
      features: [
        {
          title: 'Mejora continua para soporte',
          text: 'Entre 50 y 100 compañeros de soporte trabajan con el CRM cada día. Mi trabajo es ver qué les frena y darles herramientas para resolver cada caso de forma más ágil y rápida.',
        },
        {
          title: 'Acciones en bloque',
          text: 'Herramientas para actuar sobre muchos registros a la vez, en lugar de repetir la misma operación uno a uno.',
        },
        {
          title: 'Estadísticas de un vistazo',
          text: 'Secciones de estadísticas para que el equipo vea sus datos de un vistazo, sin tener que ir a buscarlos.',
        },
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
          text: 'Pantallas nuevas y rediseños sobre un design system propio con PrimeNG y Tailwind, cuidando la usabilidad. También cuido la accesibilidad: navegación por teclado, gestión del foco y atributos ARIA.',
        },
        {
          title: 'Apps para +15.000 clientes',
          text: 'Evolución y corrección de errores en la app móvil de paquetería, que los clientes usan desde sus tiendas como app instalada o en el navegador, y en la web de registro de clientes. También escribo parte de su manual de usuario, hecho con Astro.',
        },
        {
          title: 'Backend Java',
          text: 'Desarrollo funcionalidades en dos microservicios Spring Boot, uno REST y otro basado en eventos. Por ejemplo, consultar y lanzar a mano los procesos programados, desde el contrato OpenAPI hasta los tests de integración.',
        },
        {
          title: 'Tests que dan confianza',
          text: 'He escrito más de 200 ficheros de test del CRM, más de la mitad de los que tiene hoy, con Vitest. También trabajo los flujos completos con Playwright.',
        },
        {
          title: 'Un producto, dos países',
          text: 'Adapto las aplicaciones a España y Portugal: idioma, documentos de identidad, avisos y pantallas propias de cada mercado. También he trabajado en la venta internacional de envíos.',
        },
        {
          title: 'Más allá del producto principal',
          text: 'También he trabajado en un comparador de tarifas de energía y en un TPV de escritorio con Angular y Electron, donde hice la gestión de categorías, con subida y recorte de imágenes.',
        },
      ],
      stackTitle: 'Stack en el trabajo',
      shelfHint: 'Cada libro es una tecnología: cuanto más gordo, más la uso.',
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
    ai: {
      title: 'Cómo trabajo con IA',
      intro:
        'Uso la IA para todo lo que puedo: programar, revisar, redactar y automatizar lo que se repite. Y no solo para hacer: también es mi forma más directa de aprender algo nuevo cada día. Le marco el camino con instrucciones por proyecto, un patrón de escritura y una checklist propia, y reviso yo cada cambio antes de la merge request.',
      automationsTitle: 'Skills que he creado para automatizar',
      automations: [
        {
          title: 'Repaso de mi trabajo',
          text: 'Revisa mis commits y mi actividad en GitLab y me prepara el resumen de lo que hice para las reuniones de seguimiento.',
        },
        {
          title: 'Imputación en Tempo',
          text: 'Prepara la imputación de horas a partir de mis commits. Si un commit no tiene tarea asignada, me propone una y, si se lo pido, la crea. Yo la reviso siempre antes de confirmarla.',
        },
        {
          title: 'Tareas disponibles en Jira',
          text: 'Revisa los tableros y detecta qué tareas están listas para que me ponga con ellas, así no tengo tiempos muertos y no se me escapa ninguna.',
        },
      ],
      team: {
        title: 'También para el equipo',
        text: 'Contribuyo al plugin interno de Claude Code que compartimos: una skill que prepara el cierre del día y la imputación de horas, y otra que genera la guía de novedades para soporte tras cada despliegue.',
      },
    },
    projects: {
      title: 'Proyectos personales',
      intro:
        'Casi todo lo que programo fuera del trabajo empieza igual: algo de mi día a día me hace perder tiempo o se podría hacer mejor. Me gusta aprender, investigar y resolver ese tipo de «problemas», aunque me lleven a terrenos que no conocía, como el tráfico de red de un juego o las tablas de un PDF. Tres de estas soluciones ya las usan otras personas, desde mis amigos hasta gente que no conozco.',
      approachLabel: 'Cómo nacen',
      approach: [
        {
          title: 'Me topo con un problema',
          text: 'Una tarea repetitiva, un Excel que no para de crecer o dos aplicaciones que no se entienden entre sí.',
        },
        {
          title: 'Investigo',
          text: 'Averiguo cómo funciona por dentro y aprendo lo que me falte, aunque nunca lo haya tocado.',
        },
        {
          title: 'Lo resuelvo y lo comparto',
          text: 'Una herramienta que me ahorra tiempo a mí y, si puede, también a otras personas.',
        },
      ],
      problemLabel: 'El problema',
      whatLabel: 'La solución',
      learnedLabel: 'Lo que tuve que investigar',
      highlightsLabel: 'Cómo está hecho',
      stars: ['estrella en GitHub', 'estrellas en GitHub'],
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
            'Publicada en GitHub Pages y usada por personas que no conozco.',
          ],
          stack: ['Angular 21', 'TypeScript', 'CSV', 'GitHub Pages'],
          starsRepo: 'rinsdoc/storygraph_to_goodreads',
          links: [
            { label: 'Abrir la app', href: 'https://rinsdoc.github.io/storygraph_to_goodreads/' },
            { label: 'Código', href: `${GH}/storygraph_to_goodreads` },
          ],
          shots: [
            { src: 'img/storygraph/es-home.webp', alt: 'Portada con las cuatro herramientas' },
            {
              src: 'img/storygraph/es-options.webp',
              alt: 'Paso de convertir con la opción de dividir en varios archivos',
            },
            {
              src: 'img/storygraph/es-result-dark.webp',
              alt: 'Resultado de dividir en modo oscuro, con la lista de archivos generados',
            },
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
          stack: [
            'Angular 22',
            'Electron',
            'TypeScript',
            'Node.js',
            'GitHub Actions',
            'electron-updater',
          ],
          links: [{ label: 'Ver código y detalles', href: '/proyectos/aion/' }],
          users: '3 jugadores la usan, yo incluida',
          shots: [
            {
              src: 'img/aion/resumen.webp',
              alt: 'Resumen con una tarjeta por personaje y sus tareas',
            },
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
          links: [{ label: 'Código', href: `${GH}/comparador-turnos` }],
          note: 'Las capturas usan datos inventados.',
          shots: [
            {
              src: 'img/turnos/mis-turnos.webp',
              alt: 'Calendario del mes con los días cambiados y el detalle de un intercambio',
            },
            {
              src: 'img/turnos/cambios.webp',
              alt: 'Lista de cambios entre planillas de todas las personas',
            },
            {
              src: 'img/turnos/informe-estadisticas.webp',
              alt: 'Informe de estadísticas con el resumen de turnos y lo más destacado',
            },
          ],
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
            { src: 'img/lume/es-dashboard.webp', alt: 'Inicio con el resumen de la peluquería' },
            { src: 'img/lume/es-appointments.webp', alt: 'Agenda de citas' },
            { src: 'img/lume/es-inventory.webp', alt: 'Inventario con avisos de stock bajo' },
            { src: 'img/lume/es-dashboard-dark.webp', alt: 'Inicio en modo oscuro' },
          ],
        },
      ],
    },
    site: {
      title: 'Esta web también es un proyecto',
      intro:
        'La he construido con el mismo cuidado que pondría en un producto real. Estas son algunas de las decisiones:',
      items: [
        {
          title: 'HTML estático, hecho con Angular',
          text: 'Cada página se prerenderiza al compilar y se hidrata en el navegador: carga rápida, buen SEO y ningún servidor que mantener.',
        },
        {
          title: 'Sin librerías de componentes',
          text: 'Todo el diseño es propio: la estantería del stack, los iconos en SVG y el modo oscuro con light-dark(), sin parpadeo al cargar.',
        },
        {
          title: 'Bilingüe de verdad',
          text: 'Una URL por idioma, con hreflang, canonical, sitemap y datos estructurados para los buscadores.',
        },
        {
          title: 'Accesible',
          text: 'Salto al contenido, navegación por teclado, textos alternativos y animaciones que se desactivan si el sistema pide menos movimiento.',
        },
        {
          title: 'Datos en vivo',
          text: 'Las estrellas de los repositorios se piden a la API de GitHub al abrir la página, y la antigüedad en la empresa se calcula sola.',
        },
        {
          title: 'CI/CD',
          text: 'GitHub Actions pasa ESLint, Prettier y el build en cada push y despliega en GitHub Pages. El día 1 de cada mes vuelve a desplegar para que la antigüedad no se quede atrás.',
        },
      ],
      repo: 'Ver el código de esta web',
    },
    contact: {
      intro: 'Y eso es más o menos todo. Si te queda alguna duda, pregúntame.',
      title: '¿Hablamos?',
      text: 'Busco puestos de frontend, o fullstack donde el frontend tenga un peso real.',
      facts: [
        { label: 'Dónde', value: 'A Coruña o en remoto' },
        { label: 'Jornada', value: 'Completa' },
        { label: 'Idiomas', value: 'Español y gallego nativos · Inglés B2' },
        {
          label: 'Formación',
          value: 'Desarrollo de Aplicaciones Multiplataforma · Grado Superior · Junio de 2025',
        },
      ],
      footer: 'Hecho con Angular y prerenderizado como HTML estático.',
      copied: '¡Email copiado!',
      copyHint: 'Copiar email',
    },
    aion: {
      meta: {
        title: 'AION 2 Panel por dentro · Rebeca Insua Docampo',
        description:
          'Por qué el código de AION 2 Panel es privado y algunos fragmentos de su arquitectura: puertos, señales e IPC aislado en Electron.',
      },
      back: 'Volver a proyectos',
      kicker: 'App de escritorio · Electron + Angular',
      title: 'AION 2 Panel, por dentro',
      intro:
        'Una app de escritorio que lee el tráfico de red del juego y marca sola las tareas diarias y semanales de cada personaje. Aquí cuento por qué su código no es público y enseño una parte.',
      whyTitle: 'Por qué el código es privado',
      why: [
        'Incluye iconos, imágenes y datos del juego que no son míos.',
        'Explica en detalle cómo leer el tráfico de red del juego, algo que puede ir contra sus condiciones de uso.',
        'La comparto con un grupo cerrado mediante un instalador que se actualiza desde la propia app: así sé quién la tiene y todos usan siempre la última versión.',
      ],
      codeTitle: 'Un vistazo al código',
      codeIntro:
        'Tres fragmentos tal y como están en el repositorio, elegidos para no enseñar nada del protocolo del juego.',
      snippets: [
        {
          title: 'Un puerto en la capa de aplicación',
          text: 'La interfaz no sabe que existe Electron: depende de este puerto, y el adaptador de Electron lo implementa. Fuera de Electron el estado es null y la app sigue funcionando a mano.',
          file: 'src/app/application/ports/game-feed.ts',
          code: AION_CODE.port,
        },
        {
          title: 'Del juego a las tareas, con Signals',
          text: 'Un servicio recalcula las tareas con lo que dice el juego. Cada cálculo se aplica una sola vez: si después marco algo a mano, se respeta hasta que cambie el dato del juego.',
          file: 'src/app/application/game-sync.ts',
          code: AION_CODE.sync,
        },
        {
          title: 'IPC solo para la app',
          text: 'En el proceso principal, cada canal IPC comprueba de dónde viene el mensaje y descarta lo que no sea una página de la app. Un test aparte vigila que el contrato IPC no se desincronice entre el preload, el proceso principal y sus tipos en TypeScript.',
          file: 'electron/ipc/guard.cjs',
          code: AION_CODE.guard,
        },
      ],
      accessTitle: '¿Quieres ver el resto?',
      accessText: 'Escríbeme y te doy acceso de lectura al repositorio.',
      accessCta: 'Pedir acceso',
    },
  },

  en: {
    meta: {
      title: 'Rebeca Insua Docampo · Frontend Developer',
      description:
        'Portfolio of Rebeca Insua Docampo, a frontend developer specialised in Angular who also builds the backend with Java and Spring Boot.',
    },
    nav: {
      label: 'Main',
      skip: 'Skip to content',
      experience: 'Experience',
      projects: 'Projects',
      contact: 'Contact',
      theme: 'Toggle theme',
      otherLang: 'ES',
      otherLangHref: '/',
    },
    hero: {
      kicker: 'Frontend Developer',
      title: 'Rebeca Insua Docampo',
      lead: 'At work I build the CRM my company’s support team works with and the mobile app more than 15,000 customers use from their shops, both in Angular, plus the Spring Boot and Kafka microservices behind them. Outside work, smaller tools: one that helps my mum make sense of her shift roster, one for my reading and one for the game I spend my free time on (for now).',
      projects: 'See projects',
      contact: 'Get in touch',
      cv: 'Download CV',
      stats: [
        { value: null, label: 'building products in production' },
        { value: 'Angular', label: 'and the backend behind it, with Java and Spring Boot' },
        { value: '4', label: 'personal projects, 3 of them with users' },
      ],
    },
    experience: {
      title: 'Experience',
      intro:
        'Product development with the frontend at its core, in a team that applies hexagonal architecture across every layer. Most of my time goes into the support team’s CRM, and the rest mainly into the mobile app more than 15,000 customers use from their shops.',
      company: 'Idoneea (formerly Disashop)',
      role: 'Software Developer',
      period: 'Apr 2025 — present',
      timeline: [
        {
          when: 'Apr 2025',
          what: 'I join the product team: new features and maintenance across the Angular applications.',
        },
        {
          when: 'Sep 2026',
          what: 'After some initial changes in 2025, I start working continuously on the backend: Java and Spring Boot microservices, messaging with Kafka.',
        },
      ],
      splitTitle: 'Where I have spent most time',
      split: [
        { label: 'Point-of-sale support CRM', share: 60 },
        { label: 'Parcel-delivery mobile app', share: 25 },
        { label: 'Customer sign-up web app', share: 15 },
      ],
      featuresTitle: 'What I have delivered',
      features: [
        {
          title: 'Continuous improvement for support',
          text: 'Between 50 and 100 support colleagues work with the CRM every day. My job is to spot what slows them down and give them tools to handle each case faster and with less friction.',
        },
        {
          title: 'Bulk actions',
          text: 'Tools to act on many records at once, instead of repeating the same operation one by one.',
        },
        {
          title: 'Statistics at a glance',
          text: 'Statistics sections so the team can see their data at a glance, without having to go looking for it.',
        },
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
          text: 'New screens and redesigns on top of an in-house design system with PrimeNG and Tailwind, with a focus on usability. I also look after accessibility: keyboard navigation, focus management and ARIA attributes.',
        },
        {
          title: 'Apps for 15,000+ customers',
          text: 'Evolving and fixing the parcel-delivery mobile app, which customers use from their shops as an installed app or in the browser, and the customer sign-up web app. I also write part of its user manual, built with Astro.',
        },
        {
          title: 'Java backend',
          text: 'I build features in two Spring Boot microservices, one REST and one event-driven. For example, viewing and manually triggering scheduled jobs, from the OpenAPI contract to the integration tests.',
        },
        {
          title: 'Tests we can rely on',
          text: 'I’ve written over 200 of the CRM’s test files, more than half of those it has today, using Vitest. I also cover end-to-end flows with Playwright.',
        },
        {
          title: 'One product, two countries',
          text: 'I adapt our applications for Spain and Portugal: language, identity documents, notifications and market-specific screens. I’ve also worked on international parcel sales.',
        },
        {
          title: 'Beyond the main product',
          text: 'I’ve also worked on an energy tariff comparison tool and an Angular and Electron desktop point-of-sale app, where I built category management, including image upload and cropping.',
        },
      ],
      stackTitle: 'Stack at work',
      shelfHint: 'Each book is a technology: the thicker it is, the more I use it.',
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
    ai: {
      title: 'How I work with AI',
      intro:
        'I use AI for everything I can: coding, reviewing, writing and automating whatever repeats. And not just to get things done: it is also my most direct way to learn something new every day. I steer it with per-project instructions, a writing pattern and a checklist of my own, and I review every change myself before the merge request.',
      automationsTitle: 'Skills I have built to automate',
      automations: [
        {
          title: 'Recap of my work',
          text: 'It goes through my commits and my GitLab activity and prepares the summary of what I did for follow-up meetings.',
        },
        {
          title: 'Time logging in Tempo',
          text: 'It prepares my time log from my commits. If a commit has no task assigned, it suggests one and, if I ask, creates it. I always review the log before confirming it.',
        },
        {
          title: 'Available tasks in Jira',
          text: 'It checks the boards and spots which tasks are ready for me to pick up, so I never sit idle and nothing slips through.',
        },
      ],
      team: {
        title: 'For the team, too',
        text: 'I contribute to our shared internal Claude Code plugin: one skill prepares the end-of-day summary and time tracking, and another generates a what’s-new guide for support after each release.',
      },
    },
    projects: {
      title: 'Personal projects',
      intro:
        'Almost everything I code outside work starts the same way: something in my everyday life wastes my time or could simply work better. I love learning, digging in and solving that kind of “problem”, even when it takes me somewhere I had never been, like a game’s network traffic or the tables inside a PDF. Three of these solutions are already used by other people, from my friends to people I have never met.',
      approachLabel: 'How they start',
      approach: [
        {
          title: 'I run into a problem',
          text: 'A repetitive task, a spreadsheet that keeps growing or two apps that just do not talk to each other.',
        },
        {
          title: 'I dig in',
          text: 'I find out how it works under the hood and learn whatever I am missing, even if I have never touched it.',
        },
        {
          title: 'I solve it and share it',
          text: 'A tool that saves me time and, whenever it can, saves other people time too.',
        },
      ],
      problemLabel: 'The problem',
      whatLabel: 'The solution',
      learnedLabel: 'What I had to figure out',
      highlightsLabel: 'How it is built',
      stars: ['star on GitHub', 'stars on GitHub'],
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
            'Published on GitHub Pages and used by people I have never met.',
          ],
          stack: ['Angular 21', 'TypeScript', 'CSV', 'GitHub Pages'],
          starsRepo: 'rinsdoc/storygraph_to_goodreads',
          links: [
            { label: 'Open the app', href: 'https://rinsdoc.github.io/storygraph_to_goodreads/' },
            { label: 'Code', href: `${GH}/storygraph_to_goodreads` },
          ],
          shots: [
            { src: 'img/storygraph/en-home.webp', alt: 'Home page with the four tools' },
            {
              src: 'img/storygraph/en-options.webp',
              alt: 'Convert step with the option to split into several files',
            },
            {
              src: 'img/storygraph/en-result-dark.webp',
              alt: 'Split result in dark mode, with the list of generated files',
            },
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
          stack: [
            'Angular 22',
            'Electron',
            'TypeScript',
            'Node.js',
            'GitHub Actions',
            'electron-updater',
          ],
          links: [{ label: 'Code and details', href: '/en/projects/aion/' }],
          users: '3 players use it, me included',
          shots: [
            {
              src: 'img/aion/resumen.webp',
              alt: 'Overview with one card per character and their tasks',
            },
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
          links: [{ label: 'Code', href: `${GH}/comparador-turnos` }],
          note: 'Screenshots use made-up data.',
          shots: [
            {
              src: 'img/turnos/mis-turnos.webp',
              alt: 'Monthly calendar with changed days and the details of a swap (in Spanish)',
            },
            {
              src: 'img/turnos/cambios.webp',
              alt: 'List of changes between rotas for everyone (in Spanish)',
            },
            {
              src: 'img/turnos/informe-estadisticas.webp',
              alt: 'Statistics report with the shift summary and highlights (in Spanish)',
            },
          ],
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
            { src: 'img/lume/en-dashboard.webp', alt: 'Dashboard with a salon overview' },
            { src: 'img/lume/en-appointments.webp', alt: 'Appointment calendar' },
            { src: 'img/lume/en-inventory.webp', alt: 'Inventory with low-stock alerts' },
            { src: 'img/lume/en-dashboard-dark.webp', alt: 'Dashboard in dark mode' },
          ],
        },
      ],
    },
    site: {
      title: 'This site is a project too',
      intro:
        'I built it with the same care I would put into a real product. Here are some of the decisions:',
      items: [
        {
          title: 'Static HTML, built with Angular',
          text: 'Every page is prerendered at build time and hydrated in the browser: fast loads, good SEO and no server to maintain.',
        },
        {
          title: 'No component libraries',
          text: 'The whole design is my own: the stack bookshelf, the SVG icons and dark mode with light-dark(), with no flash on load.',
        },
        {
          title: 'Properly bilingual',
          text: 'One URL per language, with hreflang, canonical, a sitemap and structured data for search engines.',
        },
        {
          title: 'Accessible',
          text: 'Skip link, keyboard navigation, alt text and animations that switch off when the system asks for reduced motion.',
        },
        {
          title: 'Live data',
          text: 'Repository stars are fetched from the GitHub API when the page opens, and my time at the company is worked out automatically.',
        },
        {
          title: 'CI/CD',
          text: 'GitHub Actions runs ESLint, Prettier and the build on every push and deploys to GitHub Pages. On the 1st of each month it redeploys so my time at the company stays current.',
        },
      ],
      repo: 'See this site’s code',
    },
    contact: {
      intro: 'And that’s more or less it. If you’re left wondering about anything, just ask.',
      title: 'Let’s talk',
      text: 'I’m looking for frontend roles, or fullstack roles where the frontend carries real weight.',
      facts: [
        { label: 'Where', value: 'A Coruña (Spain) or remote' },
        { label: 'Availability', value: 'Full time' },
        { label: 'Languages', value: 'Native Spanish and Galician · English B2' },
        {
          label: 'Education',
          value:
            'Cross-Platform Application Development · Higher Vocational Diploma (Spain) · June 2025',
        },
      ],
      footer: 'Built with Angular and prerendered as static HTML.',
      copied: 'Email copied!',
      copyHint: 'Copy email',
    },
    aion: {
      meta: {
        title: 'Inside AION 2 Panel · Rebeca Insua Docampo',
        description:
          'Why the AION 2 Panel code is private, plus some excerpts of its architecture: ports, signals and isolated IPC in Electron.',
      },
      back: 'Back to projects',
      kicker: 'Desktop app · Electron + Angular',
      title: 'Inside AION 2 Panel',
      intro:
        'A desktop app that reads the game’s network traffic and ticks off each character’s daily and weekly tasks on its own. Here I explain why its code is not public and show part of it.',
      whyTitle: 'Why the code is private',
      why: [
        'It includes icons, images and data from the game that are not mine.',
        'It explains in detail how to read the game’s network traffic, which may go against the game’s terms of service.',
        'I share it with a closed group through an installer that updates itself from within the app, so I know who has it and everyone is always on the latest version.',
      ],
      codeTitle: 'A look at the code',
      codeIntro:
        'Three excerpts exactly as they are in the repository (code comments in Spanish), chosen so they reveal nothing about the game’s protocol.',
      snippets: [
        {
          title: 'A port in the application layer',
          text: 'The UI does not know Electron exists: it depends on this port, which the Electron adapter implements. Outside Electron the state is null and the app still works by hand.',
          file: 'src/app/application/ports/game-feed.ts',
          code: AION_CODE.port,
        },
        {
          title: 'From the game to the tasks, with Signals',
          text: 'A service recalculates the tasks from what the game reports. Each result is applied only once: if I tick something by hand afterwards, that is respected until the game data changes.',
          file: 'src/app/application/game-sync.ts',
          code: AION_CODE.sync,
        },
        {
          title: 'IPC for the app only',
          text: 'In the main process, every IPC channel checks where a message comes from and drops anything that is not one of the app’s pages. A separate test makes sure the IPC contract does not drift between the preload, the main process and its TypeScript types.',
          file: 'electron/ipc/guard.cjs',
          code: AION_CODE.guard,
        },
      ],
      accessTitle: 'Want to see the rest?',
      accessText: 'Get in touch and I will give you read access to the repository.',
      accessCta: 'Request access',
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
  const total =
    (now.getFullYear() - JOB_START.year) * 12 + (now.getMonth() + 1 - JOB_START.month) + 1;
  const y = Math.floor(total / 12);
  const m = total % 12;
  const w =
    lang === 'es'
      ? { y: ['año', 'años'], m: ['mes', 'meses'] }
      : { y: ['yr', 'yrs'], m: ['mo', 'mos'] };
  const parts: string[] = [];
  if (y) parts.push(`${y} ${w.y[y === 1 ? 0 : 1]}`);
  if (m) parts.push(`${m} ${w.m[m === 1 ? 0 : 1]}`);
  return parts.join(' ');
}

/** Dirección pública de la web, para canonical, hreflang y Open Graph. */
export const SITE_URL = 'https://rinsdoc.github.io';

/** Ruta de la página de cada idioma. */
export const LANG_PATH: Record<Lang, string> = { es: '/', en: '/en/' };

/** Ruta de la página «más información» de AION 2 Panel en cada idioma. */
export const AION_PATH: Record<Lang, string> = { es: '/proyectos/aion/', en: '/en/projects/aion/' };

/** Repositorio de esta web. */
export const SITE_REPO = `${GH}/rinsdoc.github.io`;

/**
 * CV en PDF (en public/, p. ej. 'cv/rebeca-insua.pdf'). Mientras sea null no se enseña el botón;
 * al ponerlo aparece «Descargar CV» en el hero y en contacto.
 */
export const CV_URL: Record<Lang, string> | null = {
  es: 'cv/CV Rebeca Insua Docampo.pdf',
  en: 'cv/CV EN Rebeca Insua Docampo.pdf',
};
