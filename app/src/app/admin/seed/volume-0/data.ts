// ============================================
// VOLUME 0 - SEED DATA
// Combined from API endpoint + admin page content
// ============================================

import { Timestamp } from 'firebase/firestore';

export const COURSE_ID = 'en';
export const ADMIN_USER_ID = 'system';

// ============================================
// VOLUME
// ============================================
export const getVolumeData = (now: Timestamp) => ({
    id: 'vol-0',
    courseId: COURSE_ID,
    volumeNumber: 0,
    title: 'VOLUMEN 0 — FUNDAMENTOS: Cómo Aprender Inglés con "The Enforcer"',
    description: 'Leer antes de empezar | Revisitar cada 4 semanas. Objetivo: Entender el SISTEMA antes de lanzarte al contenido.',
    contentMode: 'markdown' as const,
    content: `Este volumen no es "gramática". Es el manual de operación del motor.\n\n- Lee 1 capítulo por día (10–20 min).\n- Ejecuta el **entregable** de cada lección (10–30 min).\n- Si no ejecutas el entregable, no cuenta.`,
    cefrLevelStart: 'A0' as const,
    cefrLevelEnd: 'A1' as const,
    estimatedWeeks: 1,
    estimatedHoursPerDay: 1,
    objectives: [
        'Entender el sistema ACQUIRE / FORGE / PERFORM',
        'Configurar tu setup mínimo de estudio',
        'Establecer tu baseline de métricas',
        'Comprender la ciencia del aprendizaje espaciado',
        'Dominar las reglas del currículo'
    ],
    status: 'published' as const,
    order: 0,
    createdAt: now,
    updatedAt: now,
    createdBy: ADMIN_USER_ID,
});

// ============================================
// CHAPTERS (10 chapters)
// ============================================
export const CHAPTERS = [
    { id: 'ch-0-0', chapterNumber: 1, title: 'Cap. 0.0 — Onboarding', description: 'Arranque, setup mínimo y baseline para medir progreso.', order: 0 },
    { id: 'ch-0-1', chapterNumber: 2, title: 'Cap. 0.1 — Ciencia del aprendizaje', description: 'Spacing, active recall, interleaving, overlearning y NSDR.', order: 1 },
    { id: 'ch-0-2', chapterNumber: 3, title: 'Cap. 0.2 — Arquitectura del sistema', description: 'ACQUIRE / FORGE / PERFORM y el loop operativo.', order: 2 },
    { id: 'ch-0-3', chapterNumber: 4, title: 'Cap. 0.3 — Reglas del currículo', description: 'Gates, semana tipo y control de recurrencia de errores.', order: 3 },
    { id: 'ch-0-4', chapterNumber: 5, title: 'Cap. 0.4 — Recursos externos integrados', description: 'Recursos por nivel y documentos internos de apoyo.', order: 4 },
    { id: 'ch-0-5', chapterNumber: 6, title: 'Cap. 0.5 — Metacognición', description: 'SRS, Feynman y error logging para acelerar aprendizaje.', order: 5 },
    { id: 'ch-0-6', chapterNumber: 7, title: 'Cap. 0.6 — Enforcement y disciplina', description: 'Reglas no negociables, gatekeeper y focus mode.', order: 6 },
    { id: 'ch-0-7', chapterNumber: 8, title: 'Cap. 0.7 — Métricas', description: 'Qué medir siempre y cómo decidir en ciclos.', order: 7 },
    { id: 'ch-0-8', chapterNumber: 9, title: 'Cap. 0.8 — FAQs y troubleshooting', description: 'Respuestas rápidas para bloqueos comunes.', order: 8 },
    { id: 'ch-0-9', chapterNumber: 10, title: 'Cap. 0.9 — Mentalidad', description: 'Identidad, motivación y salida de plateaus.', order: 9 },
];

// ============================================
// LESSONS (32 lessons with full markdown content)
// ============================================
export const LESSONS = [
    // ========== CHAPTER 0.0 - ONBOARDING ==========
    {
        id: 'les-0-0-1',
        chapterId: 'ch-0-0',
        lessonNumber: 1,
        title: '0.0.1 Qué es The Enforcer (y por qué funciona)',
        description: 'Entender el motor: input suficiente, output forzado y feedback inmediato.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 15,
        content: `# Qué es The Enforcer (y por qué funciona)

**Objetivo:** Entender el motor: aprender inglés = memoria + automatización + presión controlada.

**Idea central:**
- El inglés sale cuando hay input suficiente, output forzado y feedback inmediato.
- El sistema reduce el autoengaño: te obliga a medir y repetir hasta consolidar.

**Qué harás en la app (alto nivel):**
- ACQUIRE: input comprensible (audio/texto) + extracción de chunks.
- FORGE: drills específicos (gramática/pronunciación) y SRS (tarjetas).
- PERFORM: speaking/writing cronometrado con corrección y repetición obligatoria.

**Entregable (10 min):**
- Escribe en 5 líneas: "Por qué estoy aprendiendo inglés" + "para qué lo usaré" + "mínimo diario".

**Checklist:**
- ☐ Entiendo la diferencia entre input y output.
- ☐ Acepto repetir (sin repetir no hay automatización).`,
    },
    {
        id: 'les-0-0-2',
        chapterId: 'ch-0-0',
        lessonNumber: 2,
        title: '0.0.2 Setup mínimo en 20 minutos',
        description: 'Configurar lo mínimo para ejecutar el sistema mañana.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 20,
        content: `# Setup mínimo en 20 minutos

**Objetivo:** Configurar lo mínimo para que el sistema sea ejecutable mañana.

**Setup mínimo recomendado:**
- Un lugar fijo de estudio (aunque sea pequeño).
- Auriculares.
- Un bloque de 55–90 minutos diarios (dividido en micro-sesiones si hace falta).

**Qué configurar:**
- SRS: usar tarjetas de producción (fill-in-the-blank) con contexto.
- Input: una fuente principal (podcast/canal) para 2 semanas.
- Output: speaking o writing diario (aunque sea corto).

**Entregable (20 min):**
- Define tu mínimo aceptable:
  - 20 min SRS + 20 min listening + 15 min output = 55 min.

**Checklist:**
- ☐ Tengo un bloque fijo diario.
- ☐ Tengo auriculares y una fuente de input.
- ☐ Tengo una rutina mínima escrita.`,
    },
    {
        id: 'les-0-0-3',
        chapterId: 'ch-0-0',
        lessonNumber: 3,
        title: '0.0.3 Cómo medir tu baseline',
        description: 'Crear métricas iniciales para comparar en 4 semanas.',
        mode: 'PERFORM',
        order: 2,
        estimatedMinutes: 15,
        content: `# Cómo medir tu baseline (para no autoengañarte)

**Objetivo:** Crear métricas iniciales para comparar en 4 semanas.

**Métricas base (tomar hoy):**
- WPM speaking: graba 2 minutos, transcribe, cuenta palabras / 2.
- Latencia: cuántos segundos tardas en empezar a hablar tras un prompt.
- Error rate: errores por 100 palabras (transcripción).
- Input: horas/semana reales (no "intención").

**Entregable (15 min):**
- Guarda 1 audio de 2 minutos y su transcripción (aunque sea imperfecta).

**Checklist:**
- ☐ Tengo un baseline de WPM.
- ☐ Tengo una transcripción para medir errores.`,
    },

    // ========== CHAPTER 0.1 - CIENCIA DEL APRENDIZAJE ==========
    {
        id: 'les-0-1-1',
        chapterId: 'ch-0-1',
        lessonNumber: 1,
        title: '0.1.1 Espaciado (spacing)',
        description: 'Por qué el cramming destruye progreso.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 10,
        content: `# Espaciado (spacing) y por qué el cramming destruye progreso

**Objetivo:** Entender por qué estudiar "mucho un día" falla frente a estudio espaciado.

**Principio:**
- La retención mejora cuando separas sesiones en el tiempo y vuelves a recuperar lo aprendido.
- El intervalo óptimo depende del tiempo que quieres retener.

**Cómo se aplica aquí:**
- El SRS agenda revisiones para que recuerdes justo antes de olvidar.
- No compites por horas seguidas, compites por días consistentes.

**Entregable (10 min):**
- Agenda 6 micro-sesiones semanales (aunque sean 15–25 min).

**Referencia:** https://pubmed.ncbi.nlm.nih.gov/16719566/`,
    },
    {
        id: 'les-0-1-2',
        chapterId: 'ch-0-1',
        lessonNumber: 2,
        title: '0.1.2 Active recall (testing effect)',
        description: 'Recordar > releer.',
        mode: 'FORGE',
        order: 1,
        estimatedMinutes: 10,
        content: `# Active recall / testing effect (recordar > releer)

**Objetivo:** Cambiar de consumo a recuperación.

**Regla:**
- Si sólo relees, tu cerebro siente familiaridad y cree que sabe. Eso no es saber.
- Recordar sin mirar fortalece memoria y transferencia.

**Cómo se aplica aquí:**
- Quizzes y drills no son examen: son herramienta de aprendizaje.
- Writing y speaking cronometrado obligan recuperación bajo presión.

**Entregable (10 min):**
- Elige 5 frases (chunks) y haz 10 repeticiones de producción (cloze).

**Referencia:** https://pmc.ncbi.nlm.nih.gov/articles/PMC3983480/`,
    },
    {
        id: 'les-0-1-3',
        chapterId: 'ch-0-1',
        lessonNumber: 3,
        title: '0.1.3 Interleaving',
        description: 'Mezclar habilidades para transfer real.',
        mode: 'ACQUIRE',
        order: 2,
        estimatedMinutes: 15,
        content: `# Interleaving (mezclar habilidades para transfer real)

**Objetivo:** Evitar la ilusión de competencia del estudio en bloque.

**Qué es:**
- Interleaving = alternar habilidades/temas relacionados en vez de hacer 2 horas de lo mismo.
- A menudo se siente más difícil, pero mejora la discriminación y transferencia.

**Cómo se aplica aquí:**
- Mezcla: pronunciación + gramática + listening + speaking en la semana.
- La app lo fuerza con modos distintos y quizzes adaptativos.

**Entregable (15 min):**
- Diseña una sesión de 45 min con 3 bloques:
  - 15 min SRS (FORGE)
  - 15 min listening (ACQUIRE)
  - 15 min speaking/writing (PERFORM)`,
    },
    {
        id: 'les-0-1-4',
        chapterId: 'ch-0-1',
        lessonNumber: 4,
        title: '0.1.4 Overlearning',
        description: 'Cuándo sirve y cuándo es ineficiente.',
        mode: 'FORGE',
        order: 3,
        estimatedMinutes: 10,
        content: `# Overlearning (cuándo sirve y cuándo es ineficiente)

**Objetivo:** Usar repetición intensa sin desperdiciar tiempo.

**Regla práctica:**
- Overlearning puede mejorar retención a corto plazo, pero para retenciones largas suele ganar el espaciado.
- Úsalo para: pronunciación, automatización de una estructura, preparación inmediata.

**Cómo se aplica aquí:**
- FORGE = drills (volumen alto) + luego SRS (espaciado).

**Entregable (10 min):**
- Escoge 1 estructura (ej.: "used to") y haz:
  - 20 repeticiones hoy + 5 repeticiones mañana + 5 en 3 días.`,
    },
    {
        id: 'les-0-1-5',
        chapterId: 'ch-0-1',
        lessonNumber: 5,
        title: '0.1.5 Sueño/NSDR y consolidación',
        description: 'Insertar recuperación para sostener volumen.',
        mode: 'ACQUIRE',
        order: 4,
        estimatedMinutes: 15,
        content: `# Sueño/NSDR y consolidación

**Objetivo:** Insertar recuperación para sostener volumen sin burnout.

**Regla práctica:**
- Sin recuperación, sube fatiga y baja calidad de output.
- NSDR/yoga nidra es una herramienta de relajación; úsala como reset.

**Entregable (10–20 min):**
- 10–20 min NSDR después de un bloque fuerte (ideal tarde/noche).

**Referencia:** https://www.hubermanlab.com/nsdr`,
    },

    // ========== CHAPTER 0.2 - ARQUITECTURA ==========
    {
        id: 'les-0-2-1',
        chapterId: 'ch-0-2',
        lessonNumber: 1,
        title: '0.2.1 Los 3 modos: ACQUIRE / FORGE / PERFORM',
        description: 'Saber qué hacer cada día sin improvisar.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 10,
        content: `# Los 3 modos: ACQUIRE / FORGE / PERFORM

**Objetivo:** Saber qué hacer cada día sin improvisar.

**🔵 ACQUIRE (Absorción):**
- Input comprensible (listening/reading).
- Meta: volumen y consistencia.
- Producto: chunks y vocab en contexto.

**🟡 FORGE (Forja):**
- Drills quirúrgicos sobre errores reales.
- Meta: automatizar puntos débiles.
- Producto: tarjetas SRS y drills de repetición.

**🔴 PERFORM (Rendimiento):**
- Output bajo presión (cronómetro).
- Meta: convertir conocimiento en habilidad ejecutable.
- Producto: evaluación, corrección y repetición obligatoria.

**Entregable (10 min):**
- Escribe tu distribución semanal:
  - ACQUIRE: __ horas/semana
  - FORGE: __ horas/semana
  - PERFORM: __ horas/semana`,
    },
    {
        id: 'les-0-2-2',
        chapterId: 'ch-0-2',
        lessonNumber: 2,
        title: '0.2.2 El loop operativo',
        description: 'Input → Errores → Drills → SRS → Retest.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 10,
        content: `# El loop: Input → Errores → Drills → SRS → Retest

**Objetivo:** Entender el circuito que evita repetir los mismos errores meses.

**Loop operativo:**
1. Input (ACQUIRE): escuchas/lees contenido real.
2. Extracción: generas chunks/flashcards desde ese input.
3. Output (PERFORM): hablas/escribes bajo presión.
4. Errores: la IA identifica y explica.
5. Drills (FORGE): repites la corrección hasta automatizar.
6. SRS: el sistema agenda revisiones.
7. Retest: vuelves a perform y confirmas que el error bajó.

**Entregable (10 min):**
- Toma 1 error típico tuyo y escribe:
  - Error → Corrección → Drill → Cómo lo medirás en 7 días.`,
    },
    {
        id: 'les-0-2-3',
        chapterId: 'ch-0-2',
        lessonNumber: 3,
        title: '0.2.3 Cómo la IA encaja sin volverte dependiente',
        description: 'Usar IA como instructor, no como muleta.',
        mode: 'ACQUIRE',
        order: 2,
        estimatedMinutes: 10,
        content: `# Cómo la IA encaja sin volverte dependiente

**Objetivo:** Usar IA como instructor y no como muleta.

**IA en este sistema sirve para:**
- Quizzes adaptativos: más práctica donde fallas.
- Flashcards desde tu input.
- Minijuegos de refuerzo.
- Corrección de speaking/writing.

**Regla de oro:**
- Si la IA te da la respuesta y tú no repites/produces: no hay aprendizaje.

**Entregable (10 min):**
- Define tu ratio mínimo:
  - Por cada 1 minuto de explicación, 3 minutos de producción.`,
    },

    // ========== CHAPTER 0.3 - REGLAS DEL CURRÍCULO ==========
    {
        id: 'les-0-3-1',
        chapterId: 'ch-0-3',
        lessonNumber: 1,
        title: '0.3.1 Cómo se avanza de volumen',
        description: 'Reglas duras para no construir sobre arena.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 5,
        content: `# Cómo se avanza de volumen (reglas duras)

**Objetivo:** No construir sobre arena.

**NO avances al siguiente volumen hasta:**
- ✅ 80% del Can-Do Checklist completado
- ✅ Test diagnóstico ≥ umbral del volumen
- ✅ Proyecto reto completado
- ✅ Banco de errores del nivel con recurrencia <15%

**Entregable (5 min):**
- Anota tu regla personal: "No salto si no cumplo X".`,
    },
    {
        id: 'les-0-3-2',
        chapterId: 'ch-0-3',
        lessonNumber: 2,
        title: '0.3.2 Semana tipo',
        description: 'Realista y Total War.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 10,
        content: `# Semana tipo (realista y Total War)

**Modo Realista (55–90 min/día):**
- 20 min SRS (FORGE)
- 20–30 min input (ACQUIRE)
- 15–30 min output (PERFORM)

**Modo Total War (2–3h/día):**
- 30–45 min SRS
- 60–90 min input
- 45–60 min output
- 10–20 min NSDR

**Entregable (10 min):**
- Diseña tu semana con 1 día heavy y 1 día light.`,
    },
    {
        id: 'les-0-3-3',
        chapterId: 'ch-0-3',
        lessonNumber: 3,
        title: '0.3.3 Checklist Can-Do',
        description: 'Progreso = evidencia, no sensación.',
        mode: 'ACQUIRE',
        order: 2,
        estimatedMinutes: 10,
        content: `# Checklist Can-Do y control de recurrencia de errores

**Objetivo:** Progreso = evidencia, no sensación.

**Regla:**
- Un error no está aprendido hasta que deja de repetirse bajo presión.

**Entregable (10 min):**
- Elige 10 items Can-Do del volumen actual y marca estado:
  - NO / EN PROCESO / SÍ bajo presión.`,
    },

    // ========== CHAPTER 0.4 - RECURSOS ==========
    {
        id: 'les-0-4-1',
        chapterId: 'ch-0-4',
        lessonNumber: 1,
        title: '0.4.1 A0–A1: input controlado',
        description: 'Recursos iniciales y documentos internos.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 10,
        content: `# A0–A1: input controlado + pronunciación base

**Documentos complementarios (internos):**
- DRILLS-MILITARES.md
- PROTOCOLO-INMERSION.md
- FONETICA-AVANZADA.md

**Recursos A0–A1:**
- YouTube: BBC Learning English, Rachel's English
- Podcasts: BBC 6 Minute English, VOA Learning English
- Libros: Penguin Readers Level 1–2
- Herramientas: Anki (SRS) + ELSA Speak

**Entregable:** elige 1 canal + 1 podcast + 1 graded reader para 14 días.`,
    },
    {
        id: 'les-0-4-2',
        chapterId: 'ch-0-4',
        lessonNumber: 2,
        title: '0.4.2 A2–B1: expansión de vocab',
        description: 'Recursos para expansión y automatización.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 10,
        content: `# A2–B1: expansión de vocab + automatización

**Recursos A2–B1:**
- YouTube: English with Lucy, Learn English with TV Series
- Podcasts: Luke's English Podcast, All Ears English
- Herramientas: Language Reactor, YouGlish
- Libros: Penguin Readers Level 3–4

**Entregable:** 30 minutos diarios de input con subtítulos en inglés (no dual).`,
    },
    {
        id: 'les-0-4-3',
        chapterId: 'ch-0-4',
        lessonNumber: 3,
        title: '0.4.3 B1–B2: fluidez',
        description: 'Recursos para fluidez y comprensión.',
        mode: 'ACQUIRE',
        order: 2,
        estimatedMinutes: 10,
        content: `# B1–B2: fluidez y comprensión de nativos lentos

**Recursos B1–B2:**
- Series: comedias con subtítulos en inglés
- Podcasts: nativos con temas que te interesen (empezar con ritmo lento)
- Libros: novelas fáciles (The Giver, Wonder)

**Entregable:** 2 sesiones semanales de speaking 5–10 min (sin guion).`,
    },
    {
        id: 'les-0-4-4',
        chapterId: 'ch-0-4',
        lessonNumber: 4,
        title: '0.4.4 C1–C2: precisión + estilo',
        description: 'Recursos para precisión y registro.',
        mode: 'ACQUIRE',
        order: 3,
        estimatedMinutes: 10,
        content: `# C1–C2: precisión + estilo + registro

**Recursos C1–C2:**
- Talks/documentales: TED, BBC Documentaries
- Podcasts: 99% Invisible, Freakonomics, In Our Time
- Escritura: ensayos cortos + edición
- Herramientas: Grammarly, Hemingway (como apoyo)

**Entregable:** 1 writing semanal con reescritura (2 drafts mínimo).`,
    },

    // ========== CHAPTER 0.5 - METACOGNICIÓN ==========
    {
        id: 'les-0-5-1',
        chapterId: 'ch-0-5',
        lessonNumber: 1,
        title: '0.5.1 Active recall vs re-reading',
        description: 'Recuperar es aprender; releer es ilusión.',
        mode: 'FORGE',
        order: 0,
        estimatedMinutes: 10,
        content: `# Active recall vs re-reading

❌ Re-reading (pasivo): familiaridad sin retención.
✅ Active recall (activo): recuperar, fallar, corregir, repetir.

**Entregable:** convierte 1 texto corto en 10 preguntas y respóndelas sin mirar.`,
    },
    {
        id: 'les-0-5-2',
        chapterId: 'ch-0-5',
        lessonNumber: 2,
        title: '0.5.2 Cómo crear tarjetas SRS',
        description: 'Reglas prácticas para SRS útil.',
        mode: 'FORGE',
        order: 1,
        estimatedMinutes: 10,
        content: `# Cómo crear tarjetas SRS que sí funcionan

**Reglas prácticas:**
1. Contexto siempre (frase completa).
2. Producción > reconocimiento (cloze, output).
3. Si una tarjeta duele demasiado, simplifícala o elimínala.

**Entregable:** crea 10 tarjetas cloze con audio (si aplica).`,
    },
    {
        id: 'les-0-5-3',
        chapterId: 'ch-0-5',
        lessonNumber: 3,
        title: '0.5.3 Técnica Feynman',
        description: 'Si no lo puedes explicar simple, no lo dominas.',
        mode: 'PERFORM',
        order: 2,
        estimatedMinutes: 10,
        content: `# Técnica Feynman aplicada a inglés

**Regla:** si no lo puedes explicar simple, no lo dominas.

**Entregable:** explica en 6 líneas una estructura (ej.: present perfect) con 2 ejemplos.`,
    },
    {
        id: 'les-0-5-4',
        chapterId: 'ch-0-5',
        lessonNumber: 4,
        title: '0.5.4 Banco de Errores',
        description: 'Sistema Error → Corrección → Drill → Retest.',
        mode: 'PERFORM',
        order: 3,
        estimatedMinutes: 10,
        content: `# Error logging (Banco de Errores) como arma central

**Sistema:**
Error → Corrección → Drill → Retest

**Entregable:** registra 5 errores reales (no inventados) de una sesión de PERFORM.`,
    },

    // ========== CHAPTER 0.6 - ENFORCEMENT ==========
    {
        id: 'les-0-6-1',
        chapterId: 'ch-0-6',
        lessonNumber: 1,
        title: '0.6.1 Reglas no negociables',
        description: 'Racha mínima, output diario y cero excusas.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 5,
        content: `# Reglas no negociables

1. Racha mínima: 7 días.
2. Output diario obligatorio (speaking o writing).
3. Prohibido solo input como excusa.`,
    },
    {
        id: 'les-0-6-2',
        chapterId: 'ch-0-6',
        lessonNumber: 2,
        title: '0.6.2 Gatekeeper',
        description: 'Ocio como recompensa, no como defecto.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 5,
        content: `# Gatekeeper (recompensa/ocio como palanca)

**Principio:** ocio como recompensa, no como defecto.

**Entregable:** define 1 cosa que sólo haces después del output.`,
    },
    {
        id: 'les-0-6-3',
        chapterId: 'ch-0-6',
        lessonNumber: 3,
        title: '0.6.3 Focus mode',
        description: 'Una interrupción te roba la sesión.',
        mode: 'ACQUIRE',
        order: 2,
        estimatedMinutes: 5,
        content: `# Focus mode y control de interrupciones

**Regla práctica:** una interrupción te roba la sesión.

**Entregable:** 1 bloque sin notificaciones (modo avión o focus).`,
    },

    // ========== CHAPTER 0.7 - MÉTRICAS ==========
    {
        id: 'les-0-7-1',
        chapterId: 'ch-0-7',
        lessonNumber: 1,
        title: '0.7.1 Qué medir siempre',
        description: 'Input, WPM, error rate, latencia y streak.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 5,
        content: `# Qué medir siempre

1. Input hours (semana).
2. WPM speaking (cada 2–4 semanas).
3. Error rate por 100 palabras.
4. Latencia al iniciar respuesta.
5. Streak.`,
    },
    {
        id: 'les-0-7-2',
        chapterId: 'ch-0-7',
        lessonNumber: 2,
        title: '0.7.2 Tests por ciclos',
        description: 'Cada 12 semanas decidir.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 5,
        content: `# Tests por ciclos y decisiones

Cada 12 semanas:
- placement test (Cambridge/IELTS style) + revisión de métricas.
- decisión: avanzar / repetir / reforzar.`,
    },

    // ========== CHAPTER 0.8 - FAQs ==========
    {
        id: 'les-0-8-1',
        chapterId: 'ch-0-8',
        lessonNumber: 1,
        title: '0.8.1 FAQs y troubleshooting',
        description: 'Respuestas rápidas a bloqueos comunes.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 5,
        content: `# FAQs y troubleshooting

- ¿Puedo saltarme volúmenes? Solo si el diagnóstico lo justifica.
- ¿Y si no tengo con quién hablar? IA + self-recording + shadowing + corrección.
- ¿Sigo fallando en básico? Normal: necesitas volumen + repetición + espaciado.`,
    },

    // ========== CHAPTER 0.9 - MENTALIDAD ==========
    {
        id: 'les-0-9-1',
        chapterId: 'ch-0-9',
        lessonNumber: 1,
        title: '0.9.1 Identidad',
        description: 'Crear versión en inglés para cortar vergüenza.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 5,
        content: `# Identidad

Crea una versión en inglés de ti para cortar vergüenza.`,
    },
    {
        id: 'les-0-9-2',
        chapterId: 'ch-0-9',
        lessonNumber: 2,
        title: '0.9.2 Motivación',
        description: 'Intrínseca > extrínseca.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 5,
        content: `# Motivación

Intrínseca (curiosidad/maestría) > extrínseca (presión externa).`,
    },
    {
        id: 'les-0-9-3',
        chapterId: 'ch-0-9',
        lessonNumber: 3,
        title: '0.9.3 Plateaus',
        description: 'Ajustes rápidos cuando te estancas.',
        mode: 'ACQUIRE',
        order: 2,
        estimatedMinutes: 5,
        content: `# Plateaus y cómo salir

Cuando te estanques:
- aumenta input
- cambia fuente
- sube output
- baja multitarea`,
    },
];
