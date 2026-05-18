// ============================================
// VOLUME 4 - COMPLETE SUPPLEMENTARY DATA
// SRS Cards, Drills, Quizzes, Resources
// CONTENT COPIED FROM API SEED ENDPOINT
// ============================================

import { COURSE_ID } from './data';

// ========== SRS CARDS (70 cards) ==========
export const SRS_CARDS = [
    // Present Perfect vs Past
    { front: 'I have seen him yesterday', back: '❌ → I saw him yesterday (tiempo específico)', category: 'grammar', cefrLevel: 'B1' },
    { front: 'Did you ever visit Paris?', back: '❌ → Have you ever visited Paris? (experiencia)', category: 'grammar', cefrLevel: 'B1' },
    { front: 'I live here since 2020', back: '❌ → I have lived here since 2020', category: 'grammar', cefrLevel: 'B1' },
    { front: 'for vs since', back: 'for = período (5 years), since = punto (2020)', category: 'grammar', cefrLevel: 'B1' },
    { front: 'Have you ever tried sushi?', back: 'Experiencia de vida (sin tiempo específico)', category: 'grammar', cefrLevel: 'B1' },
    { front: 'I have lost my keys', back: 'Resultado presente (todavía no las tengo)', category: 'grammar', cefrLevel: 'B1' },
    { front: 'I have lived here for 5 years', back: 'Acción que continúa (todavía vivo aquí)', category: 'grammar', cefrLevel: 'B1' },

    // Past Continuous
    { front: 'I was sleeping when the phone rang', back: 'Background + evento (Past Cont + Past Simple)', category: 'grammar', cefrLevel: 'B1' },
    { front: 'While I was studying, he was watching TV', back: 'Dos acciones simultáneas en el pasado', category: 'grammar', cefrLevel: 'B1' },
    { front: 'At 8pm, I was watching TV', back: 'Acción en progreso en momento específico pasado', category: 'grammar', cefrLevel: 'B1' },

    // Future tenses
    { front: 'This time tomorrow, I\'ll be flying to NY', back: 'Future Continuous (en progreso momento futuro)', category: 'grammar', cefrLevel: 'B2' },
    { front: 'By 2025, I will have finished my degree', back: 'Future Perfect (completado antes de momento futuro)', category: 'grammar', cefrLevel: 'B2' },
    { front: 'will be + verb-ing', back: 'Future Continuous', category: 'grammar', cefrLevel: 'B2' },
    { front: 'will have + past participle', back: 'Future Perfect', category: 'grammar', cefrLevel: 'B2' },

    // Relative clauses
    { front: 'who (personas)', back: 'The woman who lives next door', category: 'grammar', cefrLevel: 'B2' },
    { front: 'which (cosas)', back: 'The book which I bought', category: 'grammar', cefrLevel: 'B2' },
    { front: 'that (informal)', back: 'The film that we saw', category: 'grammar', cefrLevel: 'B2' },
    { front: 'whose (posesión)', back: 'The man whose car was stolen', category: 'grammar', cefrLevel: 'B2' },
    { front: 'where (lugares)', back: 'The hotel where we stayed', category: 'grammar', cefrLevel: 'B2' },
    { front: 'when (tiempo)', back: 'The day when we met', category: 'grammar', cefrLevel: 'B2' },

    // Conditionals
    { front: 'Zero Conditional', back: 'If + present, present (verdades generales)', category: 'grammar', cefrLevel: 'B2' },
    { front: 'First Conditional', back: 'If + present, will + inf (probable futuro)', category: 'grammar', cefrLevel: 'B2' },
    { front: 'Second Conditional', back: 'If + past, would + inf (hipotético)', category: 'grammar', cefrLevel: 'B2' },
    { front: 'If I were you, I would...', back: 'Consejo (hipotético - no soy tú)', category: 'grammar', cefrLevel: 'B2' },
    { front: 'If I will have time', back: '❌ → If I have time, I will...', category: 'grammar', cefrLevel: 'B2' },

    // Passive
    { front: 'be + past participle', back: 'Forma pasiva', category: 'grammar', cefrLevel: 'B2' },
    { front: 'The book was written', back: 'Pasiva pasado', category: 'grammar', cefrLevel: 'B2' },
    { front: 'English is spoken here', back: 'Pasiva presente', category: 'grammar', cefrLevel: 'B2' },
    { front: 'It is believed that...', back: 'Pasiva impersonal (noticias)', category: 'grammar', cefrLevel: 'B2' },

    // Discourse markers - Addition
    { front: 'Furthermore,', back: 'Además (formal)', category: 'discourse', cefrLevel: 'B2' },
    { front: 'Moreover,', back: 'Además (formal)', category: 'discourse', cefrLevel: 'B2' },
    { front: 'In addition,', back: 'Además', category: 'discourse', cefrLevel: 'B2' },
    { front: 'Not only... but also...', back: 'No solo... sino también...', category: 'discourse', cefrLevel: 'B2' },

    // Discourse markers - Contrast
    { front: 'However,', back: 'Sin embargo', category: 'discourse', cefrLevel: 'B2' },
    { front: 'Nevertheless,', back: 'No obstante', category: 'discourse', cefrLevel: 'B2' },
    { front: 'On the other hand,', back: 'Por otro lado', category: 'discourse', cefrLevel: 'B2' },
    { front: 'Despite / In spite of', back: 'A pesar de', category: 'discourse', cefrLevel: 'B2' },
    { front: 'Although / Even though', back: 'Aunque', category: 'discourse', cefrLevel: 'B2' },

    // Discourse markers - Result
    { front: 'Therefore,', back: 'Por lo tanto', category: 'discourse', cefrLevel: 'B2' },
    { front: 'Thus,', back: 'Así', category: 'discourse', cefrLevel: 'B2' },
    { front: 'As a result,', back: 'Como resultado', category: 'discourse', cefrLevel: 'B2' },
    { front: 'Consequently,', back: 'Consecuentemente', category: 'discourse', cefrLevel: 'B2' },

    // Reformulation
    { front: 'What I mean is...', back: 'Lo que quiero decir es...', category: 'discourse', cefrLevel: 'B2' },
    { front: 'In other words,', back: 'En otras palabras', category: 'discourse', cefrLevel: 'B2' },
    { front: 'To put it simply,', back: 'Para decirlo simplemente', category: 'discourse', cefrLevel: 'B2' },
    { front: 'Let me rephrase that', back: 'Déjame reformular eso', category: 'discourse', cefrLevel: 'B2' },

    // Polite disagreement
    { front: 'I see your point, but...', back: 'Entiendo tu punto, pero...', category: 'discourse', cefrLevel: 'B2' },
    { front: "That's a fair point, however...", back: 'Es un buen punto, sin embargo...', category: 'discourse', cefrLevel: 'B2' },
    { front: "I'm not sure I agree that...", back: 'No estoy seguro de estar de acuerdo...', category: 'discourse', cefrLevel: 'B2' },
    { front: 'With all due respect,', back: 'Con todo respeto,', category: 'discourse', cefrLevel: 'B2' },

    // Vagueness
    { front: 'kind of / sort of', back: 'algo así, más o menos', category: 'discourse', cefrLevel: 'B2' },
    { front: '-ish (elevenish, bigish)', back: 'aproximación: como a las 11, bastante grande', category: 'discourse', cefrLevel: 'B2' },
    { front: 'about / around / roughly', back: 'aproximadamente', category: 'discourse', cefrLevel: 'B2' },
    { front: 'more or less', back: 'más o menos', category: 'discourse', cefrLevel: 'B2' },
    { front: '10 minutes or so', back: 'unos 10 minutos', category: 'discourse', cefrLevel: 'B2' },

    // Pronunciation - Elision/Assimilation
    { front: "next door → /neks dɔː/", back: 'Elision de /t/', category: 'pronunciation', cefrLevel: 'B2' },
    { front: "don't know → /dənoʊ/", back: 'Elision informal', category: 'pronunciation', cefrLevel: 'B2' },
    { front: "did you → /dɪdʒu/", back: 'Palatalization (suena "dijoo")', category: 'pronunciation', cefrLevel: 'B2' },
    { front: "don't you → /dəʊntʃu/", back: 'Palatalization (suena "don choo")', category: 'pronunciation', cefrLevel: 'B2' },
    { front: "got you → /gɒtʃu/", back: 'Yod coalescence (gotcha)', category: 'pronunciation', cefrLevel: 'B2' },

    // Email phrases
    { front: 'I am writing to...', back: 'Opening formal de email', category: 'writing', cefrLevel: 'B2' },
    { front: 'I would appreciate if...', back: 'Request formal', category: 'writing', cefrLevel: 'B2' },
    { front: 'I look forward to hearing from you', back: 'Closing formal de email', category: 'writing', cefrLevel: 'B2' },
    { front: 'Could you please...', back: 'Request educado', category: 'writing', cefrLevel: 'B2' },

    // Interview - STAR
    { front: 'STAR method', back: 'Situation, Task, Action, Result', category: 'speaking', cefrLevel: 'B2' },
    { front: 'Tell me about yourself', back: 'Present → Past → Future (60-90s)', category: 'speaking', cefrLevel: 'B2' },

    // Presentation
    { front: 'Moving on to...', back: 'Transición en presentación', category: 'speaking', cefrLevel: 'B2' },
    { front: 'To sum up,...', back: 'Para resumir (conclusión)', category: 'speaking', cefrLevel: 'B2' },
    { front: "Let's now look at...", back: 'Transición en presentación', category: 'speaking', cefrLevel: 'B2' },
];

// ========== DRILLS (3 drills) ==========
export const DRILLS = [
    {
        id: 'drill-4-1',
        title: 'Debate Cronometrado (B2)',
        type: 'speaking',
        instructions: 'Tema: "Social media does more harm than good."\n\n1) 10s: define tu postura\n2) 90s: 2-3 argumentos con ejemplos\n3) 20s: cierre (therefore / in conclusion)\n\nObjetivo: usar 3 conectores (however, therefore, on the other hand) y evitar fillers.',
        difficulty: 4,
        targetCategory: 'debate',
        repetitionsRequired: 1,
        chapterId: 'ch-4-0',
        lessonId: 'les-4-0-2',
        exercises: [
            { prompt: 'Argue FOR: "Social media does more harm than good."', correctAnswer: '', explanation: 'Usa al menos 3 conectores y 2 ejemplos.' },
            { prompt: 'Argue AGAINST: "Social media does more harm than good."', correctAnswer: '', explanation: 'Incluye un contraargumento y una refutación.' },
        ],
    },
    {
        id: 'drill-4-2',
        title: 'Simulador de Entrevista (STAR)',
        type: 'speaking',
        instructions: 'Responde en 60-90 segundos usando STAR.\nS: contexto, T: objetivo, A: acción, R: resultado medible + aprendizaje.',
        difficulty: 4,
        targetCategory: 'interview',
        repetitionsRequired: 1,
        chapterId: 'ch-4-6',
        lessonId: 'les-4-6-1',
        exercises: [
            { prompt: 'Tell me about a time you solved a problem.', correctAnswer: '', explanation: 'Incluye métricas (time saved, revenue, errors reduced).' },
            { prompt: 'Tell me about yourself.', correctAnswer: '', explanation: 'Present → Past → Future; 60-90s.' },
        ],
    },
    {
        id: 'drill-4-3',
        title: 'Writing Essay con Rubrica (B2)',
        type: 'writing',
        instructions: 'Escribe un essay de 250-300 palabras.\nUsa: introduction + 2 body paragraphs + counterargument + conclusion.\nIncluye 6 conectores (max 2-3 por párrafo).',
        difficulty: 4,
        targetCategory: 'writing',
        repetitionsRequired: 1,
        chapterId: 'ch-4-5',
        lessonId: 'les-4-5-1',
        exercises: [
            { prompt: 'Essay topic: "Should students wear uniforms at school?"', correctAnswer: '', explanation: 'Evalúa cohesion, vocabulary y grammar; corrige 3-5 frases.' },
        ],
    },
];

// ========== QUIZZES (2 quizzes) ==========
export const QUIZZES = [
    {
        id: 'quiz-4-1',
        title: 'Present Perfect vs Past Simple — Diagnóstico',
        description: 'Selecciona el tiempo correcto según marcadores y contexto.',
        type: 'lesson_quiz',
        passingScore: 85,
        timeLimit: 12,
        chapterId: 'ch-4-1',
        questions: [
            { type: 'multiple_choice', text: 'Choose the correct sentence:', options: [{ text: 'I have seen him yesterday.', isCorrect: false }, { text: 'I saw him yesterday.', isCorrect: true }, { text: 'I have saw him yesterday.', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Choose the correct question:', options: [{ text: 'Did you ever visit Paris?', isCorrect: false }, { text: 'Have you ever visited Paris?', isCorrect: true }, { text: 'Have you visited Paris yesterday?', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Complete: I ___ here since 2020.', options: [{ text: 'live', isCorrect: false }, { text: 'lived', isCorrect: false }, { text: 'have lived', isCorrect: true }] },
        ],
    },
    {
        id: 'quiz-4-2',
        title: 'Condicionales y Pasiva — Checkpoint',
        description: 'Formas correctas en condicionales y voz pasiva.',
        type: 'lesson_quiz',
        passingScore: 85,
        timeLimit: 12,
        chapterId: 'ch-4-2',
        questions: [
            { type: 'multiple_choice', text: 'Choose the correct first conditional:', options: [{ text: 'If it will rain, I will stay home.', isCorrect: false }, { text: 'If it rains, I will stay home.', isCorrect: true }, { text: 'If it rain, I stay home.', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Choose the correct second conditional:', options: [{ text: 'If I would have time, I would help you.', isCorrect: false }, { text: 'If I had time, I would help you.', isCorrect: true }, { text: 'If I will have time, I help you.', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Choose the correct passive:', options: [{ text: 'The book was wrote in 1990.', isCorrect: false }, { text: 'The book was written in 1990.', isCorrect: true }, { text: 'The book written in 1990.', isCorrect: false }] },
        ],
    },
];

// ========== RESOURCES (12 resources) ==========
export const RESOURCES = [
    { id: 'res-4-1', title: 'Anki + FSRS', type: 'tool', url: 'https://apps.ankiweb.net/', cefrLevel: 'B1', description: 'Conditionals, passive y discourse markers con SRS.', order: 1, tags: ['srs', 'tool'], isFree: true },
    { id: 'res-4-2', title: 'Grammarly', type: 'tool', url: 'https://www.grammarly.com/', cefrLevel: 'B1', description: 'Corrección de writing avanzada (tono, claridad, cohesión).', order: 2, tags: ['writing', 'tool'], isFree: true },
    { id: 'res-4-3', title: 'Language Reactor', type: 'tool', url: 'https://www.languagereactor.com/', cefrLevel: 'B1', description: 'Videos nativos con subtítulos y análisis.', order: 3, tags: ['input', 'tool'], isFree: true },
    { id: 'res-4-4', title: 'The Enforcer App', type: 'tool', url: 'https://theenforcer.app/', cefrLevel: 'B1', description: 'Debates IA, presentaciones y tracking.', order: 4, tags: ['app', 'ai'], isFree: false },
    { id: 'res-4-5', title: 'TED Talks', type: 'youtube_video', url: 'https://www.youtube.com/@TED', cefrLevel: 'B2', description: 'Presentaciones modelo y discurso avanzado.', order: 5, tags: ['youtube', 'speaking'], isFree: true },
    { id: 'res-4-6', title: 'EngVid', type: 'youtube_video', url: 'https://www.youtube.com/@engvid', cefrLevel: 'B2', description: 'Gramática avanzada y explicaciones claras.', order: 6, tags: ['youtube', 'grammar'], isFree: true },
    { id: 'res-4-7', title: 'BBC Learning English', type: 'youtube_video', url: 'https://www.youtube.com/@bbclearningenglish', cefrLevel: 'B2', description: 'Contenido de listening y pronunciación.', order: 7, tags: ['youtube', 'listening'], isFree: true },
    { id: 'res-4-8', title: '99% Invisible', type: 'podcast', url: 'https://99percentinvisible.org/', cefrLevel: 'B2', description: 'Podcast narrativo para input B2.', order: 8, tags: ['podcast', 'listening'], isFree: true },
    { id: 'res-4-9', title: 'The Daily (NYT)', type: 'podcast', url: 'https://www.nytimes.com/column/the-daily', cefrLevel: 'B2', description: 'Noticias y argumentos complejos.', order: 9, tags: ['podcast', 'news'], isFree: true },
    { id: 'res-4-10', title: 'Breaking Bad', type: 'video', url: 'https://www.imdb.com/title/tt0903747/', cefrLevel: 'B2', description: 'Serie recomendada para input avanzado.', order: 10, tags: ['series', 'listening'], isFree: false },
    { id: 'res-4-11', title: 'Better Call Saul', type: 'video', url: 'https://www.imdb.com/title/tt3032476/', cefrLevel: 'B2', description: 'Serie recomendada para vocabulario y pragmática.', order: 11, tags: ['series', 'listening'], isFree: false },
    { id: 'res-4-12', title: 'The Crown', type: 'video', url: 'https://www.imdb.com/title/tt4786824/', cefrLevel: 'B2', description: 'Acento UK y registro formal.', order: 12, tags: ['series', 'accent'], isFree: false },
];
