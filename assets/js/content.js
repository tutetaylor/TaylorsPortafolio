/* =========================================================
   CONTENIDO CENTRAL DEL PORTFOLIO
   Editá este archivo para cambiar proyectos, capacidades,
   recorrido y enlaces. Cada texto tiene versión en/es.
   Todo lo marcado con placeholder:true se muestra como
   "pendiente" en el sitio hasta que lo completes.
   ========================================================= */
window.CONTENT = {
  links: {
    email: "mateomarcostaylor@gmail.com",
    linkedin: "https://www.linkedin.com/in/mateo-taylor-17aa4924a/",
    github: "https://github.com/tutetaylor",
    whatsapp: "https://wa.me/541156459999",
    cv: { en: "cv/Mateo_Taylor_Resume_EN.pdf", es: "cv/Mateo_Taylor_CV.pdf" }
  },

  /* ---------- CAPACIDADES ----------
     status: "current"  = uso verificado (proyecto o curso que lo respalda)
             "learning" = lo estoy aprendiendo ahora
             "goal"     = objetivo futuro
             "confirm"  = falta que confirmes tu nivel (se muestra como pendiente) */
  capabilityGroups: [
    { id: "analysis", en: "Data analysis", es: "Análisis de datos" },
    { id: "programming", en: "Programming", es: "Programación" },
    { id: "viz", en: "Data visualization", es: "Visualización de datos" },
    { id: "db", en: "Databases", es: "Bases de datos" },
    { id: "tools", en: "Tools & technologies", es: "Herramientas y tecnologías" },
    { id: "math", en: "Mathematics & statistics", es: "Matemática y estadística" }
  ],
  capabilities: [
    { name: "pandas", group: "analysis", status: "current", ev: { en: "Used in all four data projects.", es: "Lo usé en los cuatro proyectos de datos." } },
    { name: "NumPy", group: "analysis", status: "current", ev: { en: "Used in all four data projects.", es: "Lo usé en los cuatro proyectos de datos." } },
    { name: { en: "Cohorts & RFM", es: "Cohortes y RFM" }, group: "analysis", status: "current", ev: { en: "Customer cohorts project.", es: "Proyecto de cohortes de clientes." } },
    { name: { en: "Data cleaning", es: "Limpieza de datos" }, group: "analysis", status: "current", ev: { en: "Duplicates, bots and mislabeled categories, documented in every project.", es: "Duplicados, bots y categorías mal cargadas, documentados en cada proyecto." } },
    { name: "Excel", group: "analysis", status: "confirm", ev: { en: "Level to be confirmed.", es: "Nivel a confirmar." } },
    { name: "Google Sheets", group: "analysis", status: "confirm", ev: { en: "Level to be confirmed.", es: "Nivel a confirmar." } },

    { name: "Python", group: "programming", status: "current", ev: { en: "Four data projects and the Nova voice assistant.", es: "Cuatro proyectos de datos y el asistente de voz Nova." } },
    { name: "scikit-learn", group: "programming", status: "current", ev: { en: "Fraud detection and bike demand models.", es: "Modelos de fraude y de demanda de bicis." } },
    { name: "Jupyter", group: "programming", status: "current", ev: { en: "An executed notebook per data project.", es: "Un notebook ejecutado por proyecto de datos." } },
    { name: "JavaScript", group: "programming", status: "current", ev: { en: "Websites and interactive dashboards.", es: "Sitios web y dashboards interactivos." } },
    { name: "Flask", group: "programming", status: "current", ev: { en: "Codexa Studio.", es: "Codexa Studio." } },

    { name: "Matplotlib", group: "viz", status: "current", ev: { en: "Charts in all four notebooks.", es: "Gráficos en los cuatro notebooks." } },
    { name: { en: "Interactive dashboards", es: "Dashboards interactivos" }, group: "viz", status: "current", ev: { en: "One public dashboard per data project.", es: "Un dashboard público por proyecto de datos." } },
    { name: "Seaborn", group: "viz", status: "confirm", ev: { en: "Level to be confirmed.", es: "Nivel a confirmar." } },
    { name: "Power BI", group: "viz", status: "confirm", ev: { en: "Level to be confirmed.", es: "Nivel a confirmar." } },

    { name: "SQL", group: "db", status: "current", ev: { en: "Customer cohorts project.", es: "Proyecto de cohortes de clientes." } },
    { name: "MySQL", group: "db", status: "current", ev: { en: "Part of my toolkit.", es: "Parte de mi caja de herramientas." } },
    { name: "PostgreSQL", group: "db", status: "current", ev: { en: "Part of my toolkit.", es: "Parte de mi caja de herramientas." } },
    { name: { en: "SQL + AI (DP-800)", es: "SQL + IA (DP-800)" }, group: "db", status: "goal", ev: { en: "Microsoft DP-800 certification, to be confirmed.", es: "Certificación Microsoft DP-800, a confirmar." } },

    { name: "Git & GitHub", group: "tools", status: "current", ev: { en: "All my public repositories.", es: "Todos mis repositorios públicos." } },
    { name: "SAP BASIS", group: "tools", status: "current", ev: { en: "Course completed at UTN, 2026.", es: "Curso completado en la UTN, 2026." } },
    { name: "Azure", group: "tools", status: "current", ev: { en: "Part of my toolkit.", es: "Parte de mi caja de herramientas." } },
    { name: "Android", group: "tools", status: "current", ev: { en: "Nova and Codexa HQ.", es: "Nova y Codexa HQ." } },

    { name: { en: "Hypothesis testing", es: "Pruebas de hipótesis" }, group: "math", status: "current", ev: { en: "A/B test with confidence intervals and bootstrap.", es: "Test A/B con intervalos de confianza y bootstrap." } },
    { name: { en: "Time series", es: "Series de tiempo" }, group: "math", status: "current", ev: { en: "Hourly bike demand forecast.", es: "Pronóstico horario de demanda de bicis." } },
    { name: { en: "Probability & statistics", es: "Probabilidad y estadística" }, group: "math", status: "learning", ev: { en: "Coursework in progress.", es: "Cursada en progreso." } },
    { name: { en: "Machine learning", es: "Machine learning" }, group: "math", status: "learning", ev: { en: "Data Scientist (Python) track, Talento Tech.", es: "Ruta Data Scientist (Python), Talento Tech." } }
  ],

  /* ---------- PROYECTOS ----------
     viz: id del gráfico interactivo (ver viz.js) o null.
     cover: imagen de portada si no hay gráfico. */
  projects: [
    {
      id: "fraud", viz: "fraud", simulated: true,
      name: { en: "Fraud detection", es: "Detección de fraude" },
      cat: { en: "Data science, fintech practice case", es: "Ciencia de datos, caso de práctica fintech" },
      desc: { en: "A model that replaces a fixed rule and decides when to raise an alert based on the cost of each error.", es: "Un modelo que reemplaza una regla fija y decide cuándo alertar según el costo de cada error." },
      problem: { en: "The current rule flags transactions with only 7% precision: the team reviews hundreds of false alerts and fraud still slips through.", es: "La regla actual marca transacciones con solo 7% de precisión: el equipo revisa cientos de falsas alarmas y el fraude igual se escapa." },
      approach: { en: "Gradient boosting with a time-based split. The alert threshold is chosen by cost: missed fraud versus the cost of reviewing an alert.", es: "Gradient boosting con partición temporal. El umbral de alerta se elige por costo: fraude perdido contra el costo de revisar una alerta." },
      findings: { en: "−24% total cost versus the rule, with fewer alerts (723 vs 785) and 88% of the fraudulent amount caught.", es: "−24% de costo total frente a la regla, con menos alertas (723 contra 785) y el 88% del monto fraudulento detectado." },
      tech: ["Python", "pandas", "scikit-learn", "Matplotlib"],
      demo: "data/fraude/", repo: "https://github.com/tutetaylor/TaylorsPortafolio/tree/main/data/projects/03-fintech-fraude"
    },
    {
      id: "bikes", viz: "bikes", simulated: true,
      name: { en: "Bike-share demand forecast", es: "Pronóstico de demanda de bicis" },
      cat: { en: "Data science, time series", es: "Ciencia de datos, series de tiempo" },
      desc: { en: "How many bikes will be used tomorrow, hour by hour, in Buenos Aires.", es: "Cuántas bicis se van a usar mañana, hora por hora, en Buenos Aires." },
      problem: { en: "Operations plans with “same as last week”, which fails on holidays and rainy days.", es: "La operación planifica con “igual que la semana pasada”, que falla en feriados y días de lluvia." },
      approach: { en: "Calendar and weather features, a Poisson gradient boosting model, and evaluation against simple baselines on unseen weeks.", es: "Variables de calendario y clima, un gradient boosting Poisson y evaluación contra baselines simples en semanas no vistas." },
      findings: { en: "−39% error versus the baseline (WAPE 16% vs 26%); the advantage grows on rainy days.", es: "−39% de error frente al baseline (WAPE 16% contra 26%); la ventaja crece los días de lluvia." },
      tech: ["Python", "pandas", "scikit-learn", { en: "Time series", es: "Series de tiempo" }],
      demo: "data/bicis/", repo: "https://github.com/tutetaylor/TaylorsPortafolio/tree/main/data/projects/04-transporte-bicis"
    },
    {
      id: "ab", viz: "ab", simulated: true,
      name: { en: "Conversion funnel & A/B test", es: "Embudo de conversión y test A/B" },
      cat: { en: "Data analysis, marketing", es: "Análisis de datos, marketing" },
      desc: { en: "Does a one-page checkout sell more, or is the difference just noise?", es: "¿El checkout de una página vende más, o la diferencia es ruido?" },
      problem: { en: "The team wanted to roll out a new checkout without knowing whether the uplift was real.", es: "El equipo quería lanzar un checkout nuevo sin saber si la mejora era real." },
      approach: { en: "Funnel by channel and device, sample-ratio check, two-proportion z-test, bootstrap intervals and a segment breakdown.", es: "Embudo por canal y dispositivo, control de proporción de muestra, test z de dos proporciones, intervalos bootstrap y corte por segmento." },
      findings: { en: "+5.1 conversion points (p < 0.001). Almost all the effect comes from mobile; desktop shows no significant change.", es: "+5,1 puntos de conversión (p < 0,001). Casi todo el efecto viene de mobile; en desktop no hay cambio significativo." },
      tech: ["Python", "pandas", "SciPy", "A/B testing"],
      demo: "data/marketing/", repo: "https://github.com/tutetaylor/TaylorsPortafolio/tree/main/data/projects/02-marketing-ab-test"
    },
    {
      id: "cohort", viz: "cohort", simulated: true,
      name: { en: "Customer cohorts & LTV/CAC", es: "Cohortes de clientes y LTV/CAC" },
      cat: { en: "Data analysis, e-commerce", es: "Análisis de datos, e-commerce" },
      desc: { en: "Is the store growing in a healthy way, channel by channel?", es: "¿La tienda crece de forma sana, canal por canal?" },
      problem: { en: "Sales were growing, but nobody knew whether the customers who arrived stayed, or how much each one cost.", es: "Las ventas crecían, pero nadie sabía si los clientes que llegaban se quedaban, ni cuánto costaba cada uno." },
      approach: { en: "Cohort retention, 12-month customer value by acquisition channel, CAC from marketing spend and RFM segmentation.", es: "Retención por cohorte, valor del cliente a 12 meses por canal de adquisición, CAC a partir de la inversión y segmentación RFM." },
      findings: { en: "Paid Social, the fastest-growing channel, sits right at the 3x healthy limit and has the worst repeat rate.", es: "Paid Social, el canal que más crece, queda justo en el límite sano de 3x y tiene la peor recompra." },
      tech: ["Python", "pandas", "SQL", { en: "Cohorts", es: "Cohortes" }],
      demo: "data/ecommerce/", repo: "https://github.com/tutetaylor/TaylorsPortafolio/tree/main/data/projects/01-ecommerce-cohortes"
    },
    {
      id: "nova", viz: "nova", simulated: false,
      name: { en: "Nova", es: "Nova" },
      cat: { en: "Programming, Python voice assistant", es: "Programación, asistente de voz en Python" },
      desc: { en: "A voice assistant that lives on my PC and controls my phone, also remotely. It understands Rioplatense Spanish.", es: "Un asistente de voz que vive en mi PC y controla mi celular, también a distancia. Entiende español rioplatense." },
      problem: { en: "I wanted an assistant that controls my phone and costs nothing to keep running.", es: "Quería un asistente que controlara mi celular y que mantenerlo no costara nada." },
      approach: { en: "A five-stage pipeline: offline wake word, local transcription, free-tier AI, a quota counter and a voice reply plus an Android action.", es: "Un pipeline de cinco etapas: palabra de activación offline, transcripción local, IA de capa gratuita, contador de cuota y respuesta por voz más acción en Android." },
      findings: { en: "US$0 operating cost by design and 100% offline listening. In active development.", es: "Costo de operación de US$0 por diseño y escucha 100% offline. En desarrollo activo." },
      tech: ["Python", "Vosk", { en: "Generative AI", es: "IA generativa" }, "Android"],
      demo: null, repo: "https://github.com/tutetaylor/nova"
    },
    {
      id: "codexa", viz: null, cover: "img/codexa-landing.webp", simulated: false,
      name: { en: "Codexa Studio", es: "Codexa Studio" },
      cat: { en: "Technology, my own web studio", es: "Tecnología, mi estudio web" },
      desc: { en: "The web development studio I founded and lead, for clients in Spanish and English.", es: "El estudio de desarrollo web que fundé y lidero, para clientes en español e inglés." },
      problem: { en: "A new studio has to explain what it does and what it costs without endless back-and-forth.", es: "Un estudio nuevo tiene que explicar qué hace y cuánto cuesta sin idas y vueltas." },
      approach: { en: "A bilingual landing with a live quote calculator in USD, ARS and EUR, meeting booking, and Codexa HQ, an Android app to run the studio.", es: "Una landing bilingüe con cotizador en vivo en USD, ARS y EUR, agenda de reuniones y Codexa HQ, una app Android para gestionar el estudio." },
      findings: { placeholder: true, en: "Pending: add a real result (for example, projects delivered).", es: "Pendiente: agregar un resultado real (por ejemplo, proyectos entregados)." },
      tech: ["HTML", "CSS", "JavaScript", "React", "Flask", "Android"],
      demo: "https://instagram.com/codexastudio_", demoLabel: "@codexastudio_", repo: null
    }
  ],
  moreBuilds: [
    { name: "Urban Streetwear", note: { en: "Online store, live", es: "Tienda online, en línea" }, url: "https://tutetaylor.github.io/UrbanStreetwear" },
    { name: "Mollica e Moka", note: { en: "Pre-launch landing", es: "Landing de prelanzamiento" }, url: "https://mollicaemoka.store" },
    { name: "L'Atelier Bistro", note: { en: "Design proposal, not a client", es: "Propuesta de diseño, no es cliente" }, url: null }
  ],

  /* ---------- RECORRIDO ----------
     lane: edu | cert | build | next. start/end en años decimales (2026.4 = mayo 2026).
     end:null = en curso. */
  journey: [
    { lane: "edu", start: 2016, end: 2021.9, en: "Bilingual high school, St. Trinnean's", es: "Bachillerato bilingüe, St. Trinnean's", state: { en: "Graduated", es: "Egresado" } },
    { lane: "cert", start: 2018.5, end: 2018.5, en: "Cambridge PET (B1)", es: "Cambridge PET (B1)", state: { en: "Certified", es: "Certificado" } },
    { lane: "cert", start: 2019.5, end: 2019.5, en: "Cambridge FCE (B2)", es: "Cambridge FCE (B2)", state: { en: "Certified", es: "Certificado" } },
    { lane: "cert", start: 2021.5, end: 2021.5, en: "Cambridge CAE (C1 Advanced)", es: "Cambridge CAE (C1 Advanced)", state: { en: "Certified", es: "Certificado" } },
    { lane: "edu", start: 2025.2, end: 2025.95, en: "Programming Technician, UTN", es: "Tecnicatura en Programación, UTN", state: { en: "2025", es: "2025" } },
    { lane: "edu", start: 2026, end: 2030, planned: true, en: "Systems Engineering, UTN", es: "Ingeniería en Sistemas, UTN", state: { en: "In progress, 2026 to 2030", es: "En curso, 2026 a 2030" } },
    { lane: "edu", start: 2026.8, end: null, en: "Data Science degree, UBA", es: "Licenciatura en Ciencia de Datos, UBA", state: { en: "Starting", es: "Ingresando" } },
    { lane: "cert", start: 2026.35, end: 2026.55, en: "SAP BASIS, UTN online", es: "SAP BASIS, UTN a Distancia", state: { en: "Completed, May to July 2026", es: "Completado, mayo a julio 2026" } },
    { lane: "cert", start: 2026, end: null, en: "Data Scientist (Python), Talento Tech", es: "Data Scientist (Python), Talento Tech", state: { en: "In progress", es: "En curso" } },
    { lane: "build", start: 2026, end: null, en: "Founded Codexa Studio", es: "Fundé Codexa Studio", state: { en: "Active", es: "Activo" } },
    { lane: "build", start: 2026.6, end: null, en: "Nova voice assistant", es: "Asistente de voz Nova", state: { en: "In development", es: "En desarrollo" } },
    { lane: "build", start: 2026.8, end: 2026.82, en: "Four end-to-end data projects", es: "Cuatro proyectos de datos de punta a punta", state: { en: "Published", es: "Publicados" } },
    { lane: "next", start: 2027.3, end: 2027.3, placeholder: true, en: "Next milestone, to be defined", es: "Próximo hito, a definir", state: { en: "Pending", es: "Pendiente" } },
    { lane: "next", start: 2027.8, end: 2027.8, placeholder: true, en: "Microsoft DP-800, to be confirmed", es: "Microsoft DP-800, a confirmar", state: { en: "Goal", es: "Objetivo" } }
  ]
};
