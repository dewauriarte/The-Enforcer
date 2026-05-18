// ============================================
// SEED SCRIPT: VOLUMEN 0 - Fundamentos
// Run with: npx ts-node --project tsconfig.json scripts/seed-volume-0.ts
// ============================================

// Load environment variables from .env.local
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, Timestamp } from 'firebase/firestore';

// Firebase config - use environment variables or hardcode for testing
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyAYqaa_kCDdDbxrAd_bdx2RcxNz-E4U0Ic',
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'theenforcer-482216.firebaseapp.com',
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'theenforcer-482216',
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'theenforcer-482216.firebasestorage.app',
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '923139653714',
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:923139653714:web:8ebbb320cd515a942a9f8b',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ============================================
// VOLUME 0 DATA
// ============================================

const COURSE_ID = 'en'; // English course
const ADMIN_USER_ID = 'system'; // System-generated content
const now = Timestamp.now();

const volume0Data = {
    id: 'vol-0',
    courseId: COURSE_ID,
    volumeNumber: 0,
    title: 'VOLUMEN 0 — FUNDAMENTOS: Cómo Aprender Inglés con "The Enforcer"',
    description: 'Manual de operación del motor. Entender el SISTEMA antes de lanzarte al contenido.',
    contentMode: 'markdown' as const,
    content: `Este volumen no es "gramática". Es el manual de operación del motor.

- Lee 1 capítulo por día (10–20 min).
- Ejecuta el **entregable** de cada lección (10–30 min).
- Si no ejecutas el entregable, no cuenta.`,
    cefrLevelStart: 'A0' as const,
    cefrLevelEnd: 'A0' as const,
    estimatedWeeks: 2,
    estimatedHoursPerDay: 0.5,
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
};

// Chapters data
const chaptersData = [
    {
        id: 'ch-0-0',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        chapterNumber: 0,
        title: 'Cap. 0.0 — Onboarding',
        description: 'Configuración inicial y comprensión del sistema The Enforcer.',
        content: '',
        contentMode: 'markdown' as const,
        objectives: [
            'Entender qué es The Enforcer y por qué funciona',
            'Configurar tu setup mínimo en 20 minutos',
            'Medir tu baseline para evitar autoengañarte'
        ],
        estimatedMinutes: 45,
        status: 'published' as const,
        order: 0,
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'ch-0-1',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        chapterNumber: 1,
        title: 'Cap. 0.1 — Ciencia del aprendizaje',
        description: 'Principios científicos que hacen efectivo el aprendizaje.',
        content: '',
        contentMode: 'markdown' as const,
        objectives: [
            'Comprender el espaciado (spacing) y su importancia',
            'Dominar active recall vs re-reading',
            'Entender interleaving para transferencia real',
            'Conocer cuándo usar overlearning',
            'Integrar sueño/NSDR para consolidación'
        ],
        estimatedMinutes: 75,
        status: 'published' as const,
        order: 1,
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'ch-0-2',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        chapterNumber: 2,
        title: 'Cap. 0.2 — Arquitectura del sistema',
        description: 'Los 3 modos del sistema y cómo funcionan juntos.',
        content: '',
        contentMode: 'markdown' as const,
        objectives: [
            'Dominar los 3 modos: ACQUIRE / FORGE / PERFORM',
            'Entender el loop de aprendizaje',
            'Saber cómo usar la IA sin dependencia'
        ],
        estimatedMinutes: 45,
        status: 'published' as const,
        order: 2,
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'ch-0-3',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        chapterNumber: 3,
        title: 'Cap. 0.3 — Reglas del currículo',
        description: 'Cómo se avanza de volumen y reglas de progresión.',
        content: '',
        contentMode: 'markdown' as const,
        objectives: [
            'Conocer las reglas duras de avance',
            'Diseñar tu semana tipo',
            'Entender el checklist Can-Do y control de errores'
        ],
        estimatedMinutes: 45,
        status: 'published' as const,
        order: 3,
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'ch-0-4',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        chapterNumber: 4,
        title: 'Cap. 0.4 — Recursos externos integrados',
        description: 'Recursos recomendados por nivel CEFR.',
        content: '',
        contentMode: 'markdown' as const,
        objectives: [
            'Conocer recursos para A0-A1',
            'Conocer recursos para A2-B1',
            'Conocer recursos para B1-B2',
            'Conocer recursos para C1-C2'
        ],
        estimatedMinutes: 60,
        status: 'published' as const,
        order: 4,
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'ch-0-5',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        chapterNumber: 5,
        title: 'Cap. 0.5 — Metacognición',
        description: 'Cómo aprender más rápido con técnicas avanzadas.',
        content: '',
        contentMode: 'markdown' as const,
        objectives: [
            'Dominar active recall vs re-reading',
            'Crear tarjetas SRS efectivas',
            'Aplicar técnica Feynman',
            'Usar el Banco de Errores como arma central'
        ],
        estimatedMinutes: 60,
        status: 'published' as const,
        order: 5,
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'ch-0-6',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        chapterNumber: 6,
        title: 'Cap. 0.6 — Enforcement y disciplina',
        description: 'Reglas no negociables y control de distracciones.',
        content: '',
        contentMode: 'markdown' as const,
        objectives: [
            'Establecer reglas no negociables',
            'Configurar sistema gatekeeper',
            'Implementar focus mode'
        ],
        estimatedMinutes: 30,
        status: 'published' as const,
        order: 6,
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'ch-0-7',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        chapterNumber: 7,
        title: 'Cap. 0.7 — Métricas',
        description: 'Qué medir siempre y cómo tomar decisiones.',
        content: '',
        contentMode: 'markdown' as const,
        objectives: [
            'Saber qué métricas medir siempre',
            'Entender tests por ciclos y decisiones'
        ],
        estimatedMinutes: 20,
        status: 'published' as const,
        order: 7,
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'ch-0-8',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        chapterNumber: 8,
        title: 'Cap. 0.8 — FAQs y troubleshooting',
        description: 'Preguntas frecuentes y solución de problemas.',
        content: `- **¿Puedo saltarme volúmenes?** Solo si el diagnóstico lo justifica.
- **¿Y si no tengo con quién hablar?** IA + self-recording + shadowing + corrección.
- **¿Sigo fallando en básico?** Normal: necesitas volumen + repetición + espaciado.`,
        contentMode: 'markdown' as const,
        objectives: ['Resolver dudas comunes'],
        estimatedMinutes: 10,
        status: 'published' as const,
        order: 8,
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'ch-0-9',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        chapterNumber: 9,
        title: 'Cap. 0.9 — Mentalidad',
        description: 'Identidad, motivación y cómo superar plateaus.',
        content: '',
        contentMode: 'markdown' as const,
        objectives: [
            'Crear tu identidad en inglés',
            'Entender motivación intrínseca vs extrínseca',
            'Saber cómo superar plateaus'
        ],
        estimatedMinutes: 20,
        status: 'published' as const,
        order: 9,
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
];

// Lessons data
const lessonsData = [
    // Cap. 0.0 - Onboarding
    {
        id: 'les-0-0-1',
        chapterId: 'ch-0-0',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 1,
        title: '0.0.1 Qué es The Enforcer (y por qué funciona)',
        description: 'Entender el motor: aprender inglés = memoria + automatización + presión controlada.',
        content: `**Objetivo:** Entender el motor: aprender inglés = memoria + automatización + presión controlada.

**Idea central:**
- El inglés "sale" cuando hay **input suficiente**, **output forzado** y **feedback inmediato**.
- El sistema reduce el autoengaño: te obliga a medir y repetir hasta consolidar.

**Qué harás en la app (alto nivel):**
- **ACQUIRE:** input comprensible (audio/texto) + extracción de chunks.
- **FORGE:** drills específicos (gramática/pronunciación) y SRS (tarjetas).
- **PERFORM:** speaking/writing cronometrado con corrección y repetición obligatoria.

**Entregable (10 min):**
- Escribe en 5 líneas: "Por qué estoy aprendiendo inglés" + "para qué lo usaré" + "mínimo diario".

**Checklist:**
- ☐ Entiendo la diferencia entre input y output.
- ☐ Acepto repetir (sin repetir no hay automatización).`,
        contentMode: 'markdown' as const,
        objectives: ['Comprender el sistema ACQUIRE/FORGE/PERFORM', 'Aceptar la importancia de la repetición'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 0,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-0-2',
        chapterId: 'ch-0-0',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 2,
        title: '0.0.2 Setup mínimo en 20 minutos',
        description: 'Configurar lo mínimo para que el sistema sea ejecutable mañana.',
        content: `**Objetivo:** Configurar lo mínimo para que el sistema sea ejecutable mañana.

**Setup mínimo recomendado:**
- Un lugar fijo de estudio (aunque sea pequeño).
- Auriculares.
- Un bloque de 55–90 minutos diarios (dividido en micro-sesiones si hace falta).

**Qué configurar:**
- **SRS:** usar tarjetas de producción (fill-in-the-blank) con contexto.
- **Input:** una fuente principal (podcast/canal) para 2 semanas.
- **Output:** speaking o writing diario (aunque sea corto).

**Entregable (20 min):**
- Define tu "mínimo aceptable":
  - 20 min SRS + 20 min listening + 15 min output = 55 min.

**Checklist:**
- ☐ Tengo un bloque fijo diario.
- ☐ Tengo auriculares y una fuente de input.
- ☐ Tengo una rutina mínima escrita.`,
        contentMode: 'markdown' as const,
        objectives: ['Configurar espacio de estudio', 'Definir rutina mínima diaria'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 20,
        status: 'published' as const,
        order: 1,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-0-3',
        chapterId: 'ch-0-0',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 3,
        title: '0.0.3 Cómo medir tu baseline (para no autoengañarte)',
        description: 'Crear métricas iniciales para comparar en 4 semanas.',
        content: `**Objetivo:** Crear métricas iniciales para comparar en 4 semanas.

**Métricas base (tomar hoy):**
- **WPM speaking:** graba 2 minutos, transcribe, cuenta palabras / 2.
- **Latencia:** cuántos segundos tardas en empezar a hablar tras un prompt.
- **Error rate:** errores por 100 palabras (transcripción).
- **Input:** horas/semana reales (no "intención").

**Entregable (15 min):**
- Guarda 1 audio de 2 minutos y su transcripción (aunque sea imperfecta).

**Checklist:**
- ☐ Tengo un baseline de WPM.
- ☐ Tengo una transcripción para medir errores.`,
        contentMode: 'markdown' as const,
        objectives: ['Medir WPM speaking inicial', 'Establecer baseline de errores'],
        mode: 'PERFORM' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 2,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },

    // Cap. 0.1 - Ciencia del aprendizaje
    {
        id: 'les-0-1-1',
        chapterId: 'ch-0-1',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 1,
        title: '0.1.1 Espaciado (spacing) y por qué el cramming destruye progreso',
        description: 'Entender por qué estudiar "mucho un día" falla frente a estudio espaciado.',
        content: `**Objetivo:** Entender por qué estudiar "mucho un día" falla frente a estudio espaciado.

**Principio:**
- La retención mejora cuando separas sesiones en el tiempo y vuelves a recuperar lo aprendido.
- El "intervalo óptimo" depende del tiempo que quieres retener (no es el mismo para 1 día que para 1 mes).

**Cómo se aplica aquí:**
- El SRS agenda revisiones para que recuerdes "justo antes de olvidar".
- No compites por "horas seguidas", compites por "días consistentes".

**Entregable (10 min):**
- Agenda 6 micro-sesiones semanales (aunque sean 15–25 min).

**Referencia:** meta-análisis clásico de práctica distribuida (Cepeda et al., 2006)`,
        contentMode: 'markdown' as const,
        objectives: ['Comprender el espaciado', 'Planificar micro-sesiones semanales'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 0,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-1-2',
        chapterId: 'ch-0-1',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 2,
        title: '0.1.2 Active recall / testing effect (recordar > releer)',
        description: 'Cambiar de "consumo" a "recuperación".',
        content: `**Objetivo:** Cambiar de "consumo" a "recuperación".

**Regla:**
- Si sólo relees, tu cerebro siente familiaridad y cree que sabe. Eso no es saber.
- Recordar sin mirar (aunque cueste) fortalece memoria y transferencia.

**Cómo se aplica aquí:**
- Quizzes y drills no son examen: son herramienta de aprendizaje.
- Writing y speaking cronometrado obligan recuperación bajo presión (transfer real).

**Entregable (10 min):**
- Elige 5 frases (chunks) y haz 10 repeticiones de producción (cloze).`,
        contentMode: 'markdown' as const,
        objectives: ['Comprender active recall', 'Practicar producción con cloze'],
        mode: 'FORGE' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 1,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-1-3',
        chapterId: 'ch-0-1',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 3,
        title: '0.1.3 Interleaving (mezclar habilidades para transfer real)',
        description: 'Evitar la "ilusión de competencia" del estudio en bloque.',
        content: `**Objetivo:** Evitar la "ilusión de competencia" del estudio en bloque.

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
        contentMode: 'markdown' as const,
        objectives: ['Comprender interleaving', 'Diseñar sesión mixta'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 20,
        status: 'published' as const,
        order: 2,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-1-4',
        chapterId: 'ch-0-1',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 4,
        title: '0.1.4 Overlearning (cuándo sirve y cuándo es ineficiente)',
        description: 'Usar repetición intensa sin desperdiciar tiempo.',
        content: `**Objetivo:** Usar repetición intensa sin desperdiciar tiempo.

**Regla práctica:**
- Overlearning puede mejorar retención a corto plazo, pero para retenciones largas suele ganar el espaciado.
- Úsalo para: pronunciación, automatización de una estructura, preparación inmediata.

**Cómo se aplica aquí:**
- FORGE = drills (volumen alto) + luego SRS (espaciado).

**Entregable (10 min):**
- Escoge 1 estructura (ej.: "used to") y haz:
  - 20 repeticiones hoy + 5 repeticiones mañana + 5 en 3 días (espaciado).`,
        contentMode: 'markdown' as const,
        objectives: ['Saber cuándo usar overlearning', 'Practicar estructura con repetición espaciada'],
        mode: 'FORGE' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 3,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-1-5',
        chapterId: 'ch-0-1',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 5,
        title: '0.1.5 Sueño/NSDR y consolidación',
        description: 'Insertar recuperación para sostener volumen sin burnout.',
        content: `**Objetivo:** Insertar recuperación para sostener volumen sin burnout.

**Regla práctica:**
- Sin recuperación, sube fatiga y baja calidad de output.
- NSDR/yoga nidra es una herramienta de relajación; úsala como "reset" (no como excusa).

**Entregable (10–20 min):**
- 10–20 min NSDR después de un bloque fuerte (ideal tarde/noche).

**Referencia:** explicación y protocolos de NSDR/yoga nidra: hubermanlab.com/nsdr`,
        contentMode: 'markdown' as const,
        objectives: ['Integrar NSDR en rutina', 'Comprender consolidación de memoria'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 4,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },

    // Cap. 0.2 - Arquitectura del sistema
    {
        id: 'les-0-2-1',
        chapterId: 'ch-0-2',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 1,
        title: '0.2.1 Los 3 modos: ACQUIRE / FORGE / PERFORM',
        description: 'Saber qué hacer cada día sin improvisar.',
        content: `**Objetivo:** Saber qué hacer cada día sin improvisar.

**🔵 ACQUIRE (Absorción):**
- Input comprensible (listening/reading).
- Meta: volumen y consistencia.
- Producto: chunks y vocab "en contexto".

**🟡 FORGE (Forja):**
- Drills quirúrgicos sobre errores reales.
- Meta: automatizar puntos débiles (no "estudiar por estudiar").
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
        contentMode: 'markdown' as const,
        objectives: ['Dominar los 3 modos', 'Planificar distribución semanal'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 0,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-2-2',
        chapterId: 'ch-0-2',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 2,
        title: '0.2.2 El loop: Input → Errores → Drills → SRS → Retest',
        description: 'Entender el circuito que evita repetir los mismos errores meses.',
        content: `**Objetivo:** Entender el circuito que evita repetir los mismos errores meses.

**Loop operativo:**
1. **Input** (ACQUIRE): escuchas/lees contenido real.
2. **Extracción**: generas chunks/flashcards desde ese input.
3. **Output** (PERFORM): hablas/escribes bajo presión.
4. **Errores**: la IA identifica y explica.
5. **Drills** (FORGE): repites la corrección hasta automatizar.
6. **SRS**: el sistema agenda revisiones.
7. **Retest**: vuelves a perform y confirmas que el error bajó.

**Entregable (10 min):**
- Toma 1 error típico tuyo y escribe:
  - Error → Corrección → Drill → Cómo lo medirás en 7 días.`,
        contentMode: 'markdown' as const,
        objectives: ['Comprender el loop de aprendizaje', 'Aplicar loop a un error real'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 1,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-2-3',
        chapterId: 'ch-0-2',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 3,
        title: '0.2.3 Cómo la IA encaja sin volverte dependiente',
        description: 'Usar IA como "instructor" y no como "muleta".',
        content: `**Objetivo:** Usar IA como "instructor" y no como "muleta".

**IA en este sistema sirve para:**
- Quizzes adaptativos: más práctica donde fallas.
- Flashcards desde tu input.
- Minijuegos de refuerzo.
- Corrección de speaking/writing (transcribe → errores → explicación → repetición obligatoria).

**Regla de oro:**
- Si la IA te da la respuesta y tú no repites/produces: no hay aprendizaje.

**Entregable (10 min):**
- Define tu "ratio" mínimo:
  - Por cada 1 minuto de explicación, 3 minutos de producción (hablar/escribir/repetir).`,
        contentMode: 'markdown' as const,
        objectives: ['Usar IA sin dependencia', 'Establecer ratio explicación/producción'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 2,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },

    // Cap. 0.3 - Reglas del currículo
    {
        id: 'les-0-3-1',
        chapterId: 'ch-0-3',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 1,
        title: '0.3.1 Cómo se avanza de volumen (reglas duras)',
        description: 'No construir sobre arena.',
        content: `**Objetivo:** No construir sobre arena.

**NO avances al siguiente volumen hasta:**
- ✅ 80% del Can-Do Checklist completado
- ✅ Test diagnóstico ≥ umbral del volumen
- ✅ Proyecto reto completado
- ✅ Banco de errores del nivel con recurrencia <15%

**Entregable (5 min):**
- Anota tu regla personal: "No salto si no cumplo X".`,
        contentMode: 'markdown' as const,
        objectives: ['Conocer reglas duras de avance', 'Establecer regla personal'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 10,
        status: 'published' as const,
        order: 0,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-3-2',
        chapterId: 'ch-0-3',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 2,
        title: '0.3.2 Semana tipo (realista y "Total War")',
        description: 'Diseñar tu semana de estudio.',
        content: `**Modo Realista (55–90 min/día):**
- 20 min SRS (FORGE)
- 20–30 min input (ACQUIRE)
- 15–30 min output (PERFORM)

**Modo Total War (2–3h/día):**
- 30–45 min SRS
- 60–90 min input
- 45–60 min output
- 10–20 min NSDR

**Entregable (10 min):**
- Diseña tu semana con 1 día "heavy" y 1 día "light".`,
        contentMode: 'markdown' as const,
        objectives: ['Diseñar semana tipo', 'Balancear días heavy y light'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 1,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-3-3',
        chapterId: 'ch-0-3',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 3,
        title: '0.3.3 Checklist Can-Do y control de recurrencia de errores',
        description: 'Progreso = evidencia, no sensación.',
        content: `**Objetivo:** Progreso = evidencia, no sensación.

**Regla:**
- Un error no está "aprendido" hasta que deja de repetirse bajo presión.

**Entregable (10 min):**
- Elige 10 items Can-Do del volumen actual y marca estado:
  - NO / EN PROCESO / SÍ bajo presión.`,
        contentMode: 'markdown' as const,
        objectives: ['Usar checklist Can-Do', 'Medir recurrencia de errores'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 2,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },

    // Cap. 0.5 - Metacognición
    {
        id: 'les-0-5-1',
        chapterId: 'ch-0-5',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 1,
        title: '0.5.1 Active recall vs re-reading',
        description: 'Entender la diferencia fundamental.',
        content: `❌ Re-reading (pasivo): familiaridad sin retención.
✅ Active recall (activo): recuperar, fallar, corregir, repetir.

**Entregable:** convierte 1 texto corto en 10 preguntas (y respóndelas sin mirar).`,
        contentMode: 'markdown' as const,
        objectives: ['Practicar active recall'],
        mode: 'FORGE' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 0,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-5-2',
        chapterId: 'ch-0-5',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 2,
        title: '0.5.2 Cómo crear tarjetas SRS que sí funcionan',
        description: 'Reglas prácticas para tarjetas efectivas.',
        content: `**Reglas prácticas:**
1. Contexto siempre (frase completa).
2. Producción > reconocimiento (cloze, output).
3. Si una tarjeta duele demasiado, simplifícala o elimínala.

**Entregable:** crea 10 tarjetas cloze con audio (si aplica).`,
        contentMode: 'markdown' as const,
        objectives: ['Crear tarjetas SRS efectivas'],
        mode: 'FORGE' as const,
        estimatedMinutes: 20,
        status: 'published' as const,
        order: 1,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-5-3',
        chapterId: 'ch-0-5',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 3,
        title: '0.5.3 Técnica Feynman aplicada a inglés',
        description: 'Si no lo puedes explicar simple, no lo dominas.',
        content: `**Regla:** si no lo puedes explicar simple, no lo dominas.

**Entregable:** explica en 6 líneas una estructura (ej.: present perfect) con 2 ejemplos.`,
        contentMode: 'markdown' as const,
        objectives: ['Aplicar técnica Feynman'],
        mode: 'PERFORM' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 2,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-5-4',
        chapterId: 'ch-0-5',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 4,
        title: '0.5.4 Error logging (Banco de Errores) como arma central',
        description: 'Sistema de seguimiento de errores.',
        content: `**Sistema:**
Error → Corrección → Drill → Retest

**Entregable:** registra 5 errores reales (no inventados) de una sesión de PERFORM.`,
        contentMode: 'markdown' as const,
        objectives: ['Usar el Banco de Errores'],
        mode: 'PERFORM' as const,
        estimatedMinutes: 15,
        status: 'published' as const,
        order: 3,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },

    // Cap. 0.6 - Enforcement
    {
        id: 'les-0-6-1',
        chapterId: 'ch-0-6',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 1,
        title: '0.6.1 Reglas no negociables',
        description: 'Establece tus líneas rojas.',
        content: `1. Racha mínima: 7 días.
2. Output diario obligatorio (speaking o writing).
3. Prohibido "solo input" como excusa.`,
        contentMode: 'markdown' as const,
        objectives: ['Establecer reglas no negociables'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 10,
        status: 'published' as const,
        order: 0,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-6-2',
        chapterId: 'ch-0-6',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 2,
        title: '0.6.2 Gatekeeper (recompensa/ocio como palanca)',
        description: 'Ocio como recompensa, no como defecto.',
        content: `**Principio:** ocio como recompensa, no como defecto.

**Entregable:** define 1 cosa que sólo haces después del output.`,
        contentMode: 'markdown' as const,
        objectives: ['Configurar sistema gatekeeper'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 10,
        status: 'published' as const,
        order: 1,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-6-3',
        chapterId: 'ch-0-6',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 3,
        title: '0.6.3 Focus mode y control de interrupciones',
        description: 'Una interrupción te roba la sesión.',
        content: `**Regla práctica:** una interrupción te roba la sesión.

**Entregable:** 1 bloque sin notificaciones (modo avión o focus).`,
        contentMode: 'markdown' as const,
        objectives: ['Implementar focus mode'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 10,
        status: 'published' as const,
        order: 2,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },

    // Cap. 0.7 - Métricas
    {
        id: 'les-0-7-1',
        chapterId: 'ch-0-7',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 1,
        title: '0.7.1 Qué medir siempre',
        description: 'Métricas esenciales de seguimiento.',
        content: `1. Input hours (semana).
2. WPM speaking (cada 2–4 semanas).
3. Error rate por 100 palabras.
4. Latencia al iniciar respuesta.
5. Streak.`,
        contentMode: 'markdown' as const,
        objectives: ['Conocer métricas esenciales'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 10,
        status: 'published' as const,
        order: 0,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-7-2',
        chapterId: 'ch-0-7',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 2,
        title: '0.7.2 Tests por ciclos y decisiones',
        description: 'Evaluación cada 12 semanas.',
        content: `Cada 12 semanas:
- placement test (Cambridge/IELTS style) + revisión de métricas.
- decisión: avanzar / repetir / reforzar.`,
        contentMode: 'markdown' as const,
        objectives: ['Planificar tests por ciclos'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 10,
        status: 'published' as const,
        order: 1,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },

    // Cap. 0.9 - Mentalidad
    {
        id: 'les-0-9-1',
        chapterId: 'ch-0-9',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 1,
        title: '0.9.1 Identidad',
        description: 'Crea tu identidad en inglés.',
        content: `Crea una "versión en inglés" de ti para cortar vergüenza.`,
        contentMode: 'markdown' as const,
        objectives: ['Crear identidad en inglés'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 10,
        status: 'published' as const,
        order: 0,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-9-2',
        chapterId: 'ch-0-9',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 2,
        title: '0.9.2 Motivación intrínseca vs extrínseca',
        description: 'Entender qué te impulsa.',
        content: `Intrínseca (curiosidad/maestría) > extrínseca (presión externa).`,
        contentMode: 'markdown' as const,
        objectives: ['Identificar tipo de motivación'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 10,
        status: 'published' as const,
        order: 1,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
    {
        id: 'les-0-9-3',
        chapterId: 'ch-0-9',
        volumeId: 'vol-0',
        courseId: COURSE_ID,
        lessonNumber: 3,
        title: '0.9.3 Plateaus y cómo salir',
        description: 'Qué hacer cuando te estancas.',
        content: `Cuando te estanques:
- aumenta input
- cambia fuente
- sube output
- baja multitarea`,
        contentMode: 'markdown' as const,
        objectives: ['Superar plateaus'],
        mode: 'ACQUIRE' as const,
        estimatedMinutes: 10,
        status: 'published' as const,
        order: 2,
        resources: [],
        drills: [],
        quizzes: [],
        createdAt: now,
        updatedAt: now,
        createdBy: ADMIN_USER_ID,
    },
];

// ============================================
// SEED FUNCTION
// ============================================

async function seedVolume0() {
    console.log('🚀 Starting VOLUMEN 0 seed...\n');

    try {
        // 1. Insert Volume
        console.log('📚 Inserting Volume 0...');
        await setDoc(doc(db, 'volumes', volume0Data.id), volume0Data);
        console.log('   ✓ Volume inserted');

        // 2. Insert Chapters
        console.log('\n📖 Inserting Chapters...');
        for (const chapter of chaptersData) {
            await setDoc(doc(db, 'chapters', chapter.id), chapter);
            console.log(`   ✓ ${chapter.title}`);
        }
        console.log(`   Total: ${chaptersData.length} chapters`);

        // 3. Insert Lessons
        console.log('\n📝 Inserting Lessons...');
        for (const lesson of lessonsData) {
            await setDoc(doc(db, 'lessons', lesson.id), lesson);
            console.log(`   ✓ ${lesson.title}`);
        }
        console.log(`   Total: ${lessonsData.length} lessons`);

        console.log('\n✅ VOLUMEN 0 seed completed successfully!');
        console.log(`   - 1 Volume`);
        console.log(`   - ${chaptersData.length} Chapters`);
        console.log(`   - ${lessonsData.length} Lessons`);

    } catch (error) {
        console.error('❌ Error seeding data:', error);
        throw error;
    }
}

// Run the seed
seedVolume0()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
