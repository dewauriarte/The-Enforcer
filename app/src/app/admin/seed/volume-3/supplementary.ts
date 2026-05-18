// ============================================
// VOLUME 3 - COMPLETE SUPPLEMENTARY DATA
// SRS Cards, Drills, Quizzes, Resources
// CONTENT COPIED FROM API SEED ENDPOINT
// ============================================

import { COURSE_ID } from './data';

// ========== SRS CARDS (60 cards) ==========
export const SRS_CARDS = [
    // Irregular verbs
    { front: 'be → was/were', back: 'ser/estar (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'have → had', back: 'tener (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'do → did', back: 'hacer (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'go → went', back: 'ir (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'get → got', back: 'obtener (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'make → made', back: 'hacer (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'take → took', back: 'tomar (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'come → came', back: 'venir (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'see → saw', back: 'ver (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'know → knew', back: 'saber (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'think → thought', back: 'pensar (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'say → said', back: 'decir (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'give → gave', back: 'dar (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'find → found', back: 'encontrar (pasado)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'tell → told', back: 'contar (pasado)', category: 'grammar', cefrLevel: 'A2' },

    // Phrasal verbs - Daily routine
    { front: 'get up', back: 'levantarse', category: 'chunks', cefrLevel: 'B1' },
    { front: 'wake up', back: 'despertarse', category: 'chunks', cefrLevel: 'B1' },
    { front: 'get dressed', back: 'vestirse', category: 'chunks', cefrLevel: 'B1' },
    { front: 'take off', back: 'quitarse (ropa)', category: 'chunks', cefrLevel: 'B1' },
    { front: 'put on', back: 'ponerse (ropa)', category: 'chunks', cefrLevel: 'B1' },
    { front: 'turn on/off', back: 'prender/apagar', category: 'chunks', cefrLevel: 'B1' },
    { front: 'go out', back: 'salir', category: 'chunks', cefrLevel: 'B1' },
    { front: 'come back', back: 'volver', category: 'chunks', cefrLevel: 'B1' },
    { front: 'get home', back: 'llegar a casa', category: 'chunks', cefrLevel: 'B1' },

    // Phrasal verbs - Information
    { front: 'find out', back: 'descubrir', category: 'chunks', cefrLevel: 'B1' },
    { front: 'look up', back: 'buscar (información)', category: 'chunks', cefrLevel: 'B1' },
    { front: 'write down', back: 'anotar', category: 'chunks', cefrLevel: 'B1' },
    { front: 'fill in/out', back: 'rellenar (formulario)', category: 'chunks', cefrLevel: 'B1' },
    { front: 'hang up', back: 'colgar (teléfono)', category: 'chunks', cefrLevel: 'B1' },
    { front: 'call back', back: 'devolver llamada', category: 'chunks', cefrLevel: 'B1' },

    // Phrasal verbs - Problems & solutions
    { front: 'run out (of)', back: 'quedarse sin', category: 'chunks', cefrLevel: 'B1' },
    { front: 'put off', back: 'posponer', category: 'chunks', cefrLevel: 'B1' },
    { front: 'give up', back: 'rendirse', category: 'chunks', cefrLevel: 'B1' },
    { front: 'work out', back: 'resolver / hacer ejercicio', category: 'chunks', cefrLevel: 'B1' },
    { front: 'figure out', back: 'descifrar', category: 'chunks', cefrLevel: 'B1' },
    { front: 'deal with', back: 'manejar', category: 'chunks', cefrLevel: 'B1' },

    // Phrasal verbs - Relationships
    { front: 'look after', back: 'cuidar', category: 'chunks', cefrLevel: 'B1' },
    { front: 'get along (with)', back: 'llevarse bien', category: 'chunks', cefrLevel: 'B1' },
    { front: 'fall out (with)', back: 'pelearse', category: 'chunks', cefrLevel: 'B1' },
    { front: 'make up', back: 'reconciliarse', category: 'chunks', cefrLevel: 'B1' },
    { front: 'break up (with)', back: 'terminar relación', category: 'chunks', cefrLevel: 'B1' },

    // Modals
    { front: 'can/could', back: 'habilidad, permiso, request', category: 'grammar', cefrLevel: 'B1' },
    { front: 'should/ought to', back: 'consejo, recomendación', category: 'grammar', cefrLevel: 'B1' },
    { front: 'must/have to', back: 'obligación (interna/externa)', category: 'grammar', cefrLevel: 'B1' },
    { front: 'might/may', back: 'posibilidad (~50%)', category: 'grammar', cefrLevel: 'B1' },
    { front: "mustn't vs don't have to", back: 'prohibición vs no necesario', category: 'grammar', cefrLevel: 'B1' },

    // Used to / Would
    { front: 'I used to play football', back: 'Jugaba fútbol (ya no)', category: 'grammar', cefrLevel: 'B1' },
    { front: 'I would visit grandparents', back: 'Visitaba a abuelos (repetido)', category: 'grammar', cefrLevel: 'B1' },
    { front: 'used to + state', back: 'estados pasados (I used to live)', category: 'grammar', cefrLevel: 'B1' },
    { front: 'would + action', back: 'acciones repetidas (NO estados)', category: 'grammar', cefrLevel: 'B1' },

    // Time markers
    { front: 'yesterday', back: 'ayer', category: 'vocabulary', cefrLevel: 'A2' },
    { front: 'last week/month/year', back: 'la semana/mes/año pasado', category: 'vocabulary', cefrLevel: 'A2' },
    { front: 'two days ago', back: 'hace dos días', category: 'vocabulary', cefrLevel: 'A2' },
    { front: 'when I was young', back: 'cuando era joven', category: 'vocabulary', cefrLevel: 'A2' },
    { front: 'the other day', back: 'el otro día', category: 'vocabulary', cefrLevel: 'A2' },

    // Writing connectors
    { front: 'First, / To begin with,', back: 'Primero,', category: 'writing', cefrLevel: 'B1' },
    { front: 'Then, / After that,', back: 'Luego,', category: 'writing', cefrLevel: 'B1' },
    { front: 'Finally, / In the end,', back: 'Finalmente,', category: 'writing', cefrLevel: 'B1' },
    { front: 'I think/believe (that)...', back: 'Creo que...', category: 'writing', cefrLevel: 'B1' },
    { front: 'In my opinion,...', back: 'En mi opinión,...', category: 'writing', cefrLevel: 'B1' },
];

// ========== DRILLS (1 drill with items) ==========
export const DRILLS = [
    {
        id: 'drill-3-1',
        title: 'Corrector de Speaking — Tiempos Verbales',
        type: 'speaking',
        instructions: 'Graba tu respuesta → IA transcribe → Identifica errores de tiempos → Corrige con explicación. Objetivo: detectar y corregir errores típicos (3rd person -s, present continuous, past simple).',
        difficulty: 3,
        targetCategory: 'tense',
        repetitionsRequired: 1,
        chapterId: 'ch-3-0',
        lessonId: 'les-3-0-2',
        exercises: [
            { prompt: 'Say the corrected sentence: "She cook dinner now."', correctAnswer: 'She is cooking dinner now.', explanation: 'Usa present continuous con "now" (be + verb-ing).' },
            { prompt: 'Say the corrected sentence: "He work every day."', correctAnswer: 'He works every day.', explanation: 'En present simple, 3rd person singular usa -s: works.' },
            { prompt: 'Say the corrected sentence: "Yesterday I didn\'t went to work."', correctAnswer: "Yesterday I didn't go to work.", explanation: "Después de didn't se usa infinitivo: go." },
        ],
    },
];

// ========== QUIZZES (1 quiz) ==========
export const QUIZZES = [
    {
        id: 'quiz-3-1',
        title: 'Present Simple vs Continuous',
        description: 'Present simple vs present continuous en contexto.',
        type: 'chapter_test',
        passingScore: 80,
        timeLimit: 10,
        chapterId: 'ch-3-0',
        questions: [
            { type: 'fill_blank', text: "Present Simple or Continuous? 'She ___ (cook) dinner now.'", options: [{ text: 'cooks', isCorrect: false }, { text: 'is cooking', isCorrect: true }] },
            { type: 'fill_blank', text: "Present Simple or Continuous? 'He ___ (work) every day.'", options: [{ text: 'works', isCorrect: true }, { text: 'is working', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Why is present continuous used with "now"?', options: [{ text: 'Because it is a habit', isCorrect: false }, { text: "Because it's happening now", isCorrect: true }, { text: 'Because it is a future plan', isCorrect: false }] },
        ],
    },
];

// ========== RESOURCES (17 resources) ==========
export const RESOURCES = [
    // Tools
    { id: 'res-3-1', title: 'Anki + FSRS', type: 'tool', url: 'https://apps.ankiweb.net/', cefrLevel: 'A2', description: 'Phrasal verbs y tiempos verbales con repetición espaciada.', order: 1, tags: ['srs', 'tool'], isFree: true },
    { id: 'res-3-2', title: 'Language Reactor', type: 'tool', url: 'https://www.languagereactor.com/', cefrLevel: 'A2', description: 'Series con subtítulos duales y herramientas de comprensión.', order: 2, tags: ['input', 'tool'], isFree: true },
    { id: 'res-3-3', title: 'ChatGPT', type: 'tool', url: 'https://chat.openai.com/', cefrLevel: 'A2', description: 'Corrección de writing y práctica guiada.', order: 3, tags: ['writing', 'ai', 'tool'], isFree: true },
    { id: 'res-3-4', title: 'Claude', type: 'tool', url: 'https://claude.ai/', cefrLevel: 'A2', description: 'Corrección de writing y feedback por IA.', order: 4, tags: ['writing', 'ai', 'tool'], isFree: true },
    { id: 'res-3-5', title: 'The Enforcer App', type: 'tool', url: 'https://theenforcer.app/', cefrLevel: 'A2', description: 'Roleplays IA, quizzes y tracking.', order: 5, tags: ['app', 'ai'], isFree: false },

    // YouTube
    { id: 'res-3-6', title: 'English with Lucy', type: 'youtube_channel', url: 'https://www.youtube.com/@EnglishwithLucy', cefrLevel: 'A2', description: 'Phrasal verbs y vocabulario en contexto.', order: 6, tags: ['phrasal_verbs', 'youtube'], isFree: true },
    { id: 'res-3-7', title: 'Papa Teach Me', type: 'youtube_channel', url: 'https://www.youtube.com/@papateachme', cefrLevel: 'A2', description: 'Grammar stories y uso natural del idioma.', order: 7, tags: ['grammar', 'youtube'], isFree: true },
    { id: 'res-3-8', title: 'EngVid', type: 'youtube_channel', url: 'https://www.youtube.com/@engvid', cefrLevel: 'A2', description: 'Clases de gramática, incluyendo past tenses.', order: 8, tags: ['grammar', 'youtube'], isFree: true },

    // Series
    { id: 'res-3-9', title: 'Friends', type: 'video', url: 'https://www.imdb.com/title/tt0108778/', cefrLevel: 'B1', description: 'Serie recomendada para input con subtítulos.', order: 9, tags: ['series', 'listening'], isFree: false },
    { id: 'res-3-10', title: 'Modern Family', type: 'video', url: 'https://www.imdb.com/title/tt1442437/', cefrLevel: 'B1', description: 'Serie recomendada para input conversacional.', order: 10, tags: ['series', 'listening'], isFree: false },
    { id: 'res-3-11', title: 'The Office (US)', type: 'video', url: 'https://www.imdb.com/title/tt0386676/', cefrLevel: 'B1', description: 'Serie recomendada para inglés de trabajo/conversacional.', order: 11, tags: ['series', 'listening'], isFree: false },

    // Podcasts
    { id: 'res-3-12', title: 'All Ears English', type: 'podcast', url: 'https://www.allearsenglish.com/', cefrLevel: 'B1', description: 'Podcast para situaciones cotidianas (acento americano).', order: 12, tags: ['podcast', 'listening'], isFree: true },
    { id: 'res-3-13', title: 'Espresso English', type: 'podcast', url: 'https://www.espressoenglish.net/', cefrLevel: 'B1', description: 'Lecciones cortas y prácticas.', order: 13, tags: ['podcast', 'listening'], isFree: true },
    { id: 'res-3-14', title: 'BBC 6 Minute English', type: 'podcast', url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english', cefrLevel: 'B1', description: 'Podcast breve con transcripción.', order: 14, tags: ['podcast', 'listening'], isFree: true },
    { id: 'res-3-15', title: 'The English We Speak (BBC)', type: 'podcast', url: 'https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak', cefrLevel: 'B1', description: 'Idioms en formato corto con ejemplos.', order: 15, tags: ['podcast', 'listening'], isFree: true },
    { id: 'res-3-16', title: "Luke's English Podcast", type: 'podcast', url: 'https://teacherluke.co.uk/', cefrLevel: 'B1', description: 'Conversacional con acento claro.', order: 16, tags: ['podcast', 'listening'], isFree: true },
    { id: 'res-3-17', title: 'Culips English Podcast', type: 'podcast', url: 'https://culips.com/', cefrLevel: 'B1', description: 'Podcast intermediate con temas culturales.', order: 17, tags: ['podcast', 'listening'], isFree: true },
];
