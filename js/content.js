/* =====================================================================
   CONTENIDO DE LA PÁGINA PÚBLICA
   ---------------------------------------------------------------------
   Este es el ÚNICO archivo que necesitas editar para cambiar el texto.
   - Cada texto traducible es { es: "...", en: "..." }.
   - `todo: true` muestra una etiqueta "Por completar" (bórralo al terminar).
   - Para agregar un proyecto/experiencia, copia un bloque y edítalo.
   ===================================================================== */
window.CONTENT = {
  name: "Fernando Zela",
  initials: "FZ",
  role: { es: "Ingeniería Biomédica", en: "Biomedical Engineering" },
  location: "Lima, Perú",
  photo: "assets/foto.jpg",            // coloca tu foto en assets/foto.jpg
  // true = foto SIN fondo (PNG transparente, ej. assets/foto.png) que "sale" del círculo amarillo.
  // false = foto normal recortada dentro del círculo.
  photoCutout: false,
  cv: { es: "assets/cv-es.pdf", en: "assets/cv-en.pdf" },

  tagline: {
    es: "Ingeniería clínica: que los equipos médicos de cada hospital estén disponibles, seguros y bien mantenidos.",
    en: "Clinical engineering: keeping every hospital's medical equipment available, safe and well maintained."
  },

  about: {
    es: [
      "Soy estudiante de último año de Ingeniería Biomédica en la Pontificia Universidad Católica del Perú (PUCP). Antes de la universidad trabajé como técnico mecánico en Ferreyros, y desde 2022 he dado soporte técnico a equipos audiovisuales y electrónicos en las aulas de la PUCP.",
      "Mi meta es desarrollarme en Ingeniería Clínica: que la tecnología médica de un hospital esté siempre disponible, segura y bien gestionada, porque detrás de cada equipo hay un paciente que depende de él. Mi experiencia laboral me enseñó la disciplina del mantenimiento preventivo y correctivo; la ingeniería biomédica me da las bases para aplicarla a dispositivos médicos. Busco prácticas en ingeniería clínica: en departamentos de ingeniería clínica de hospitales y clínicas, o en empresas de venta y mantenimiento de equipos médicos."
    ],
    en: [
      "I am a final-year Biomedical Engineering student at Pontificia Universidad Católica del Perú (PUCP). Before university I worked as a mechanical technician at Ferreyros, and since 2022 I have provided technical support for audiovisual and electronic classroom equipment at PUCP.",
      "My goal is to grow in Clinical Engineering: making sure a hospital's medical technology is always available, safe and well managed, because behind every device there is a patient who depends on it. My work experience taught me the discipline of preventive and corrective maintenance; biomedical engineering gives me the foundation to apply it to medical devices. I am looking for clinical engineering internships: in the clinical engineering departments of hospitals and clinics, or at medical equipment sales and service companies."
    ]
  },

  facts: [
    { k: { es: "Universidad", en: "University" }, v: "Pontificia Universidad Católica del Perú (PUCP)" },
    { k: { es: "Ciclo", en: "Year" }, v: { es: "Último año", en: "Final year" } },
    { k: { es: "Ubicación", en: "Location" }, v: "Lima, Perú" },
    { k: { es: "Idiomas", en: "Languages" }, v: { es: "Español (nativo), Inglés (intermedio)", en: "Spanish (native), English (intermediate)" } },
    { k: { es: "Estado", en: "Status" }, v: { es: "Disponible para prácticas en ingeniería clínica", en: "Available for clinical engineering internships" } }
  ],

  interests: [
    { ico: "✚", t: { es: "Ingeniería clínica", en: "Clinical engineering" }, d: { es: "Tecnología médica segura y disponible en hospitales y centros de salud.", en: "Safe, available medical technology in hospitals and health centers." } },
    { ico: "⚙", t: { es: "Mantenimiento de equipos médicos", en: "Medical equipment maintenance" }, d: { es: "Mantenimiento preventivo y correctivo, diagnóstico de fallas y verificación del funcionamiento.", en: "Preventive and corrective maintenance, fault diagnosis and performance verification." } },
    { ico: "♥", t: { es: "Seguridad de equipos médicos", en: "Medical equipment safety" }, d: { es: "Uso seguro de equipos de diagnóstico y terapia para pacientes y personal de salud.", en: "Safe use of diagnostic and therapy equipment for patients and healthcare staff." } },
    { ico: "▦", t: { es: "Gestión de tecnología sanitaria", en: "Healthcare technology management" }, d: { es: "Inventario, planificación del mantenimiento y ciclo de vida de los equipos.", en: "Inventory, maintenance planning and equipment life cycle." } }
  ],

  projects: [
    {
      title: { es: "AmblyoKids — App de terapia para la ambliopía infantil", en: "AmblyoKids — Therapy app for childhood amblyopia" },
      period: "2026",
      category: "software",
      image: "assets/proyectos/amblyokids-premio.webp",
      imagePosition: "50% 78%",        // qué parte de la foto se ve en la miniatura
      // Imagen referencial del post donde mencionan al equipo (con enlace a la fuente)
      imageSource: { source: "Instagram · Ciencias e Ingeniería PUCP", url: "https://www.instagram.com/p/DduwpNXFV5u/?img_index=2" },
      link: "https://www.instagram.com/p/DduwpNXFV5u/?img_index=2",
      problem: {
        es: "La ambliopía (\"ojo vago\") debe tratarse en la infancia, pero el tratamiento es poco atractivo para los niños y es difícil saber si lo cumplen en casa.",
        en: "Amblyopia (\"lazy eye\") must be treated in childhood, but treatment is unappealing to children and it is hard to know whether they follow it at home."
      },
      solution: {
        es: "App Android para niños de 4 a 7 años con ambliopía: test de agudeza visual con optotipos E (escala logMAR/Snellen) y control de distancia con la cámara; juegos y terapias dicópticas con lentes anaglifos y filtros rojo/verde ajustables; monitoreo con la cámara frontal (ML Kit y un modelo de IA entrenable en el propio celular) del rostro, el uso de los lentes y la atención; y un reporte de sesiones con la evolución del logMAR y la adherencia para el profesional de salud.",
        en: "Android app for children aged 4 to 7 with amblyopia: visual acuity test with E optotypes (logMAR/Snellen scale) and camera-based distance control; dichoptic games and therapies with anaglyph glasses and adjustable red/green filters; front-camera monitoring (ML Kit and an on-device trainable AI model) of the face, glasses use and attention; and a session report with logMAR progress and adherence for the eye-care professional."
      },
      role: {
        es: "Desarrollador del aplicativo y de la base de datos: programé la app en Kotlin con Jetpack Compose, la base de datos local (Room) y su sincronización con la nube (Supabase), además de la página web del proyecto. Equipo: Sebastian Norabuena, Mariel Sánchez, Xiomara Apaza, Alessia Cerna, Fernando Zela y David Aguilar.",
        en: "App and database developer: I built the app in Kotlin with Jetpack Compose, the local database (Room) and its cloud sync (Supabase), as well as the project website. Team: Sebastian Norabuena, Mariel Sánchez, Xiomara Apaza, Alessia Cerna, Fernando Zela and David Aguilar."
      },
      result: {
        es: "Primer puesto en la categoría Desarrollo de Innovación Tecnológica en Oftalmología del II Congreso, Curso y Jornada Oftalmociencia Innova 2026 LATAM (Lima), organizado por el Instituto Nacional de Oftalmología (INO) junto con APEC, IMO, Fundación Visión e IAPB.",
        en: "First place in the Technological Innovation Development in Ophthalmology category at the II Oftalmociencia Innova 2026 LATAM Congress (Lima), organized by Peru's National Institute of Ophthalmology (INO) with APEC, IMO, Fundación Visión and IAPB."
      },
      tags: ["Kotlin", "Jetpack Compose", "Room", "Supabase", "CameraX", "ML Kit", "Unity"]
    }
  ],

  // Categorías para el filtro de proyectos
  categories: {
    software: { es: "Software de salud", en: "Health software" },
    devices: { es: "Dispositivos", en: "Devices" },
    modeling: { es: "Modelado", en: "Modeling" },
    signals: { es: "Señales", en: "Signals" },
    research: { es: "Investigación", en: "Research" }
  },

  experience: [
    {
      type: "work",
      period: { es: "Sep 2022 — Ago 2026 · Medio tiempo", en: "Sep 2022 — Aug 2026 · Part-time" },
      title: { es: "Auxiliar de Intendencia de Aulas", en: "Classroom Services Assistant" },
      org: "PUCP",
      points: [
        { es: "Verificación del correcto funcionamiento de equipos electrónicos y sistemas audiovisuales en aulas.", en: "Checked that electronic equipment and audiovisual systems in classrooms worked properly." },
        { es: "Soporte técnico y atención de incidencias durante las clases.", en: "Provided technical support and handled incidents during classes." },
        { es: "Elaboración de reportes de incidencias técnicas y seguimiento hasta su atención.", en: "Wrote technical incident reports and followed them up until resolved." },
        { es: "Coordinación de incidencias técnicas y atención directa a usuarios (docentes).", en: "Coordinated technical incidents and supported users (faculty) directly." }
      ],
      // Imagen referencial tomada de PuntoEdu PUCP (se muestra desde su servidor, con enlace a la fuente)
      image: {
        src: "https://files.pucp.education/puntoedu/wp-content/uploads/2023/12/11161019/cicloverano2024servicios.jpg",
        source: "PuntoEdu PUCP",
        url: "https://puntoedu.pucp.edu.pe/vida-universitaria/institucional/servicios-pucp-este-ciclo-de-verano-2024/"
      }
    },
    {
      type: "edu",
      period: { es: "Último año", en: "Final year" },
      title: { es: "Ingeniería Biomédica", en: "Biomedical Engineering" },
      org: "PUCP",
      points: [
        { es: "Estudiante de último año.", en: "Final-year student." },
        { es: "Facultad de Ciencias e Ingeniería.", en: "Faculty of Science and Engineering." },
        { es: "Carrera de 10 semestres: Bachiller en Ciencias con mención en Ingeniería Biomédica y título de Ingeniero Biomédico.", en: "10-semester program: Bachelor of Science in Biomedical Engineering and professional degree as Biomedical Engineer." }
      ],
      image: {
        src: "https://files.pucp.education/puntoedu/wp-content/uploads/2022/09/21173540/1-laboratorio-de-ingenieria-medica_096-1920x1080-1-1024x576.jpg",
        source: "PuntoEdu PUCP",
        url: "https://puntoedu.pucp.edu.pe/investigaciones/investigacion/pucp-tiene-primer-laboratorio-peruano-que-desarrollara-equipos-medicos/"
      }
    },
    {
      type: "work",
      period: { es: "Nov 2014 — Ago 2016 · 4 periodos", en: "Nov 2014 — Aug 2016 · 4 terms" },
      title: { es: "Técnico Mecánico Nivel 4", en: "Level 4 Mechanical Technician" },
      org: "Ferreyros S.A.",
      points: [
        { es: "Reparación y mantenimiento preventivo y correctivo de maquinaria pesada Caterpillar (CAT) en taller.", en: "Preventive and corrective repair and maintenance of Caterpillar (CAT) heavy machinery in the workshop." },
        { es: "Diagnóstico de fallas.", en: "Fault diagnosis." },
        { es: "Desmontaje, inspección y montaje de componentes: motores, transmisiones y sistemas hidráulicos.", en: "Disassembly, inspection and reassembly of components: engines, transmissions and hydraulic systems." },
        { es: "Trabajo según los manuales y procedimientos del fabricante.", en: "Work following the manufacturer's manuals and procedures." },
        { es: "Cumplimiento de normas de seguridad y registro de los trabajos realizados.", en: "Compliance with safety standards and records of the work performed." }
      ],
      image: {
        src: "https://static.ferreyros.com.pe/fcsaprdferreyros01/2018/03/poster.jpg",
        source: "Ferreyros",
        url: "https://www.ferreyros.com.pe/servicios/talleres/"
      }
    }
  ],

  // Solo habilidades que puedes demostrar (CV, experiencia, certificados o proyectos).
  skills: [
    {
      ico: "⚙",
      g: { es: "Mantenimiento y diagnóstico", en: "Maintenance & diagnostics" },
      items: [
        { es: "Mantenimiento preventivo y correctivo", en: "Preventive and corrective maintenance" },
        { es: "Diagnóstico de fallas eléctricas con lectura de planos", en: "Electrical fault diagnosis using schematics" },
        { es: "Verificación del funcionamiento de equipos electrónicos", en: "Performance checks of electronic equipment" },
        { es: "Interpretación de manuales técnicos y especificaciones", en: "Reading technical manuals and specifications" }
      ]
    },
    {
      ico: "〰",
      g: { es: "Electrónica e instrumentación", en: "Electronics & instrumentation" },
      items: [
        { es: "Instrumentación electrónica", en: "Electronic instrumentation" },
        { es: "Electrónica analógica y digital", en: "Analog and digital electronics" }
      ]
    },
    {
      ico: "▣",
      g: { es: "Soporte técnico", en: "Technical support" },
      items: [
        { es: "Equipos audiovisuales y electrónicos", en: "Audiovisual and electronic equipment" },
        { es: "Reportes y seguimiento de incidencias", en: "Incident reporting and follow-up" },
        { es: "Atención a usuarios", en: "User support" }
      ]
    },
    {
      ico: "⌘",
      g: { es: "Desarrollo de software", en: "Software development" },
      items: [
        { es: "Kotlin y Android (Jetpack Compose)", en: "Kotlin and Android (Jetpack Compose)" },
        { es: "Bases de datos: Room y Supabase", en: "Databases: Room and Supabase" },
        { es: "Python y MATLAB (básico)", en: "Python and MATLAB (basic)" }
      ]
    },
    {
      ico: "✚",
      g: { es: "Ofimática y seguridad", en: "Office tools & safety" },
      items: [
        { es: "Excel (intermedio): fórmulas, tablas y dashboards", en: "Excel (intermediate): formulas, tables and dashboards" },
        { es: "Word (intermedio)", en: "Word (intermediate)" },
        { es: "Prevención de riesgos laborales", en: "Occupational risk prevention" }
      ]
    }
  ],


  certifications: [
    {
      ico: "◈",
      title: { es: "Excel Intermedio", en: "Intermediate Excel" },
      meta: { es: "UPC · Becas Grupo Romero · 20 horas · Nov 2026", en: "UPC · Becas Grupo Romero · 20 hours · Nov 2026" },
      link: "assets/certificados/excel-intermedio.pdf"
    },
    {
      ico: "◈",
      title: { es: "Word Intermedio", en: "Intermediate Word" },
      meta: { es: "UPC · Becas Grupo Romero · 15 horas · Nov 2026", en: "UPC · Becas Grupo Romero · 15 hours · Nov 2026" },
      link: "assets/certificados/word-intermedio.pdf"
    },
    {
      ico: "◈",
      title: { es: "Prevención de Riesgos Laborales", en: "Occupational Risk Prevention" },
      meta: { es: "Ministerio de Trabajo y Promoción del Empleo · 16 horas · Nota 20/20 · Oct 2026", en: "Peru's Ministry of Labor · 16 hours · Grade 20/20 · Oct 2026" },
      link: "assets/certificados/prevencion-riesgos-laborales.pdf"
    },
    {
      ico: "◈",
      title: { es: "Salud y seguridad para ambientes de trabajo moderno", en: "Health and Safety for Modern Workplaces" },
      meta: { es: "Fundación Romero · Becas Grupo Romero · 16 horas · Oct 2026", en: "Fundación Romero · Becas Grupo Romero · 16 hours · Oct 2026" },
      link: "assets/certificados/salud-y-seguridad.pdf"
    }
  ],

  links: {
    email: "fernando.zela@pucp.edu.pe",
    linkedin: "https://www.linkedin.com/in/fernando-zela",
    github: "https://github.com/fernando-fzg",
    orcid: "",          // https://orcid.org/...
    scholar: "",        // Google Scholar
    researchgate: ""
  },

  // Formulario de contacto: crea uno gratis en https://formspree.io y pega aquí la URL
  formEndpoint: "https://formspree.io/f/mwlljgke"
};
