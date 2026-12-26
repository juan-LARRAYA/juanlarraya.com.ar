export type Lang = 'es' | 'en';

export const translations = {
  es: {
    hero: {
      tagline: 'Explorando Tecnología, Música y Economía',
      ctaPrimary: 'Ver Proyectos',
      ctaSecondary: 'Conocer más',
    },
    about: {
      heading: 'Apasionado por herramientas que resuelven problemas reales.',
      headingParts: {
        prefix: 'Apasionado por',
        word1: 'herramientas',
        mid: 'que',
        word2: 'resuelven',
        mid2: 'problemas',
        word3: 'reales',
      },
      bio1: 'Desde muy joven me formé sin saberlo en ingeniería, con un fuerte interés en la mecánica automotriz, lo que despertó mi pasión por la física y la tecnología. Trabajé en proyectos de desarrollo de software, diseño de circuitos electrónicos, sistemas de control y reconocimiento de imágenes.',
      bio2: 'Actualmente soy ingeniero electrónico graduado en la FIUBA y me dedico al desarrollo de software para automatización industrial y sistemas IIoT.',
      skills: ['Python', 'TIA Portal', 'AutoCAD', 'Power Automate', 'Next.js', 'TypeScript', 'SQL'],
    },
    projects: {
      heading: 'Proyectos.',
      tpp: 'Sistema de potencia eléctrica (EPS) para CubeSat 1U: PCB de 2 capas en KiCad, MPPT solar de 3 canales, BMS custom (BQ76905) y firmware STM32 con telemetría I2C.',
      geminiVoice: 'Asistente de escritorio open-source con voz y visión en tiempo real (Gemini Live) para Omarchy Linux: audio PipeWire con barge-in, automatización y orquestación multi-agente.',
      linda: 'App de localización en tiempo real con privacidad vía Oasis TEE y verificación humana Self Protocol. 2.º puesto en ETHGlobal Buenos Aires ($3.000 en premios).',
      roboMate: 'Robot móvil autónomo con ESP32, control PWM de motores (L298N) y detección de colisiones por visión computacional para servir mate de persona en persona.',
      senseLora: 'Firmware embebido en STM32 y prototipo de gateway LoRa + 4G para telemetría de ubicación y estado de ganado en entornos rurales.',
      votacion: 'Sistema de votación de presupuesto participativo para votar con tu NFC de ciudadano usando la blockchain, con resultados en tiempo real.',
      centralMap: 'Calcula el centro geográfico entre múltiples direcciones y lo visualiza en un mapa interactivo.',
      viewer: {
        open: 'Ver en 3D',
        close: 'Ver foto',
        loading: 'Cargando',
        error: 'Reintentar 3D',
        hint: 'Arrastrá para girar',
        alt: 'modelo 3D de la placa',
      },
    },
    contact: {
      heading: '¿Hablamos?',
    },
    footer: {
      built: 'Next.js · TypeScript · Tailwind · Framer Motion · GSAP',
    },
    cv: {
      back: '← Volver',
      spanish: 'ES',
      english: 'EN',
      download: 'Descargar',
    },
  },
  en: {
    hero: {
      tagline: 'Exploring Tech, Music & Economics',
      ctaPrimary: 'View Projects',
      ctaSecondary: 'Learn more',
    },
    about: {
      heading: 'Passionate about tools that solve real problems.',
      headingParts: {
        prefix: 'Passionate about',
        word1: 'tools',
        mid: 'that',
        word2: 'solve',
        mid2: 'real',
        word3: 'problems',
      },
      bio1: 'From an early age I unknowingly trained myself in engineering, with a strong interest in automotive mechanics, which sparked my passion for physics and technology. I have worked on software development projects, electronic circuit design, control systems, and image recognition.',
      bio2: 'I am currently an electronic engineer graduated from FIUBA, focused on software development for industrial automation and IIoT systems.',
      skills: ['Python', 'TIA Portal', 'AutoCAD', 'Power Automate', 'Next.js', 'TypeScript', 'SQL'],
    },
    projects: {
      heading: 'Projects.',
      tpp: '1U CubeSat Electrical Power System: manual 2-layer KiCad PCB, 3-channel MPPT solar harvesting, custom BMS (BQ76905), and STM32 firmware with I2C telemetry.',
      geminiVoice: 'Open-source real-time Gemini Live voice & vision desktop assistant for Omarchy Linux: native PipeWire audio with barge-in, desktop automation, and multi-agent orchestration.',
      linda: 'Private real-time location-sharing app with Oasis TEE and Self Protocol proof-of-humanity. 2nd place at ETHGlobal Buenos Aires ($3,000 in prizes).',
      roboMate: 'Autonomous mobile robot powered by ESP32, L298N PWM motor control, and computer-vision collision avoidance that navigates a room to serve mate.',
      senseLora: 'STM32 embedded firmware and LoRa + 4G gateway prototype for rural cattle location and condition telemetry.',
      votacion: 'Participatory budgeting voting system using citizen NFC verification on the blockchain, with real-time results.',
      centralMap: 'Calculates the geographic center between multiple addresses and visualizes it on an interactive map.',
      viewer: {
        open: 'View in 3D',
        close: 'View photo',
        loading: 'Loading',
        error: 'Retry 3D',
        hint: 'Drag to rotate',
        alt: '3D model of the board',
      },
    },
    contact: {
      heading: "Let's talk?",
    },
    footer: {
      built: 'Next.js · TypeScript · Tailwind · Framer Motion · GSAP',
    },
    cv: {
      back: '← Back',
      spanish: 'ES',
      english: 'EN',
      download: 'Download',
    },
  },
};

export type Translations = typeof translations.es;
