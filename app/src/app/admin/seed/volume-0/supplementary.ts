// ============================================
// VOLUME 0 - SUPPLEMENTARY DATA
// SRS Cards, Quizzes, Resources from API
// ============================================

import { COURSE_ID } from './data';

// ============================================
// SRS CARDS (10 cards)
// ============================================
export const SRS_CARDS = [
    { id: 'srs-0-1', front: 'spacing effect', back: 'El aprendizaje mejora cuando separas sesiones en el tiempo', category: 'meta_learning', cefrLevel: 'A0' },
    { id: 'srs-0-2', front: 'active recall', back: 'Recordar sin mirar fortalece memoria y transferencia', category: 'meta_learning', cefrLevel: 'A0' },
    { id: 'srs-0-3', front: 'interleaving', back: 'Mezclar habilidades para mejorar transferencia real', category: 'meta_learning', cefrLevel: 'A0' },
    { id: 'srs-0-4', front: 'overlearning', back: 'Repetición extra útil para automatizar, no para todo', category: 'meta_learning', cefrLevel: 'A0' },
    { id: 'srs-0-5', front: 'NSDR', back: 'Recuperación breve para sostener volumen sin burnout', category: 'meta_learning', cefrLevel: 'A0' },
    { id: 'srs-0-6', front: 'input', back: 'Material que consumes (lectura, audio)', category: 'meta_learning', cefrLevel: 'A0' },
    { id: 'srs-0-7', front: 'output', back: 'Lo que produces (speaking, writing)', category: 'meta_learning', cefrLevel: 'A0' },
    { id: 'srs-0-8', front: 'error log', back: 'Error → Corrección → Drill → Retest', category: 'meta_learning', cefrLevel: 'A0' },
    { id: 'srs-0-9', front: 'streak', back: 'Días consecutivos de práctica', category: 'meta_learning', cefrLevel: 'A0' },
    { id: 'srs-0-10', front: 'gate', back: 'Requisito para avanzar al siguiente nivel', category: 'meta_learning', cefrLevel: 'A0' },
];

// ============================================
// QUIZZES (1 quiz with 8 questions)
// ============================================
export const QUIZZES = [
    {
        id: 'quiz-0-1',
        title: 'Test de Comprensión - Sistema The Enforcer',
        description: 'Verifica que entiendes cómo funciona el sistema antes de empezar.',
        cefrLevel: 'A0',
        passingScore: 80,
        timeLimit: 10,
        type: 'initial',
        shuffleQuestions: true,
        shuffleOptions: true,
        showFeedback: true,
        order: 1,
        status: 'published',
        isAIGenerated: false,
        courseId: COURSE_ID,
        questions: [
            {
                type: 'multiple_choice',
                text: '¿Cuáles son los 3 modos del motor de aprendizaje?',
                options: [
                    { text: 'Read, Write, Speak', isCorrect: false },
                    { text: 'ACQUIRE, FORGE, PERFORM', isCorrect: true },
                    { text: 'Listen, Drill, Test', isCorrect: false },
                ],
            },
            {
                type: 'multiple_choice',
                text: '¿Qué es active recall?',
                options: [
                    { text: 'Releer para familiaridad', isCorrect: false },
                    { text: 'Recordar sin mirar y luego corregir', isCorrect: true },
                    { text: 'Ver videos pasivamente', isCorrect: false },
                ],
            },
            {
                type: 'multiple_choice',
                text: '¿Qué describe mejor el interleaving?',
                options: [
                    { text: 'Estudiar 2 horas el mismo tema', isCorrect: false },
                    { text: 'Mezclar habilidades para mejorar transferencia', isCorrect: true },
                    { text: 'Memorizar listas sin contexto', isCorrect: false },
                ],
            },
            {
                type: 'multiple_choice',
                text: '¿Cuál es el loop correcto del sistema?',
                options: [
                    { text: 'Input → Output → Olvido', isCorrect: false },
                    { text: 'Input → Errores → Drills → SRS → Retest', isCorrect: true },
                    { text: 'Teoría → Lectura → Examen', isCorrect: false },
                ],
            },
            {
                type: 'multiple_choice',
                text: '¿Para qué sirve el error logging?',
                options: [
                    { text: 'Guardar errores para repetirlos', isCorrect: false },
                    { text: 'Convertir errores en drills y retest', isCorrect: true },
                    { text: 'Evitar usar SRS', isCorrect: false },
                ],
            },
            {
                type: 'multiple_choice',
                text: '¿Cuál es la regla práctica de overlearning?',
                options: [
                    { text: 'Siempre es la mejor estrategia', isCorrect: false },
                    { text: 'Sirve para automatizar, pero no para todo', isCorrect: true },
                    { text: 'Se usa sólo en lectura', isCorrect: false },
                ],
            },
            {
                type: 'multiple_choice',
                text: '¿Para qué se usa NSDR en el sistema?',
                options: [
                    { text: 'Evitar cualquier práctica', isCorrect: false },
                    { text: 'Recuperación para sostener volumen', isCorrect: true },
                    { text: 'Reemplazar el sueño', isCorrect: false },
                ],
            },
            {
                type: 'multiple_choice',
                text: '¿Qué significa avanzar de volumen correctamente?',
                options: [
                    { text: 'Pasar aunque no completes el checklist', isCorrect: false },
                    { text: 'Cumplir gates y reducir recurrencia de errores', isCorrect: true },
                    { text: 'Avanzar por tiempo, no por evidencia', isCorrect: false },
                ],
            },
        ],
    },
];

// ============================================
// RESOURCES (21 resources)
// ============================================
export const RESOURCES = [
    // Internal docs
    { id: 'res-0-1', title: 'DRILLS-MILITARES.md', type: 'document', url: '/help/docs/drills-militares', cefrLevel: 'A0', description: 'Técnicas FSI/DLI de repetición militar para automatización.', order: 1, tags: ['interno'], isFree: true },
    { id: 'res-0-2', title: 'PROTOCOLO-INMERSION.md', type: 'document', url: '/docs/protocolo-inmersion', cefrLevel: 'A0', description: 'Configuración digital 100% inglés para inmersión total.', order: 2, tags: ['interno'], isFree: true },
    { id: 'res-0-3', title: 'FONETICA-AVANZADA.md', type: 'document', url: '/docs/fonetica-avanzada', cefrLevel: 'A0', description: 'Fonética avanzada para perfección de acento.', order: 3, tags: ['interno'], isFree: true },
    { id: 'res-0-21', title: 'BANCO-MATERIALES.md', type: 'document', url: '/help/docs/banco-materiales', cefrLevel: 'A0', description: 'Banco curado de materiales clasificados (A0-C2).', order: 21, tags: ['interno', 'banco-materiales'], isFree: true },

    // YouTube A0-A1
    { id: 'res-0-4', title: 'BBC Learning English', type: 'youtube_channel', url: 'https://www.youtube.com/@bbclearningenglish', cefrLevel: 'A1', description: 'Canal para input controlado.', order: 4, tags: ['input', 'youtube'], isFree: true },
    { id: 'res-0-5', title: "Rachel's English", type: 'youtube_channel', url: 'https://www.youtube.com/@rachelsenglish', cefrLevel: 'A1', description: 'Pronunciación y reducción.', order: 5, tags: ['pronunciation', 'youtube'], isFree: true },

    // Podcasts A1
    { id: 'res-0-6', title: 'BBC 6 Minute English', type: 'podcast', url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english', cefrLevel: 'A1', description: 'Podcast breve con inglés claro.', order: 6, tags: ['listening', 'podcast'], isFree: true },
    { id: 'res-0-7', title: 'VOA Learning English', type: 'podcast', url: 'https://learningenglish.voanews.com/', cefrLevel: 'A1', description: 'Audio lento para principiantes.', order: 7, tags: ['listening', 'podcast'], isFree: true },

    // Tools A2
    { id: 'res-0-8', title: 'Language Reactor', type: 'tool', url: 'https://www.languagereactor.com/', cefrLevel: 'A2', description: 'Subtítulos y extracción de vocabulario.', order: 8, tags: ['tool'], isFree: true },
    { id: 'res-0-9', title: 'YouGlish', type: 'website', url: 'https://youglish.com/', cefrLevel: 'A2', description: 'Pronunciación real por contexto.', order: 9, tags: ['pronunciation', 'tool'], isFree: true },

    // YouTube A2
    { id: 'res-0-10', title: 'English with Lucy', type: 'youtube_channel', url: 'https://www.youtube.com/@EnglishwithLucy', cefrLevel: 'A2', description: 'Vocabulario y pronunciación.', order: 10, tags: ['input', 'youtube'], isFree: true },
    { id: 'res-0-11', title: 'Learn English with TV Series', type: 'youtube_channel', url: 'https://www.youtube.com/@LearnEnglishWithTVSeries', cefrLevel: 'A2', description: 'Análisis de escenas reales.', order: 11, tags: ['input', 'youtube'], isFree: true },

    // Podcasts B1
    { id: 'res-0-12', title: "Luke's English Podcast", type: 'podcast', url: 'https://www.lukesenglishpodcast.com/', cefrLevel: 'B1', description: 'Input largo para intermedio.', order: 12, tags: ['listening', 'podcast'], isFree: true },
    { id: 'res-0-13', title: 'All Ears English', type: 'podcast', url: 'https://www.allearsenglish.com/', cefrLevel: 'B1', description: 'Conversación natural para intermedio.', order: 13, tags: ['listening', 'podcast'], isFree: true },

    // Video B2
    { id: 'res-0-14', title: 'TED Talks', type: 'video', url: 'https://www.ted.com/talks', cefrLevel: 'B2', description: 'Charlas con vocabulario amplio.', order: 14, tags: ['listening', 'video'], isFree: true },
    { id: 'res-0-15', title: 'BBC Documentaries', type: 'video', url: 'https://www.bbc.co.uk/documentaries', cefrLevel: 'B2', description: 'Documentales con registro formal.', order: 15, tags: ['listening', 'video'], isFree: true },

    // Podcasts C1
    { id: 'res-0-16', title: '99% Invisible', type: 'podcast', url: 'https://99percentinvisible.org/', cefrLevel: 'C1', description: 'Podcast de diseño y cultura.', order: 16, tags: ['listening', 'podcast'], isFree: true },
    { id: 'res-0-17', title: 'Freakonomics', type: 'podcast', url: 'https://freakonomics.com/', cefrLevel: 'C1', description: 'Ensayos y lenguaje avanzado.', order: 17, tags: ['listening', 'podcast'], isFree: true },

    // Podcast C2
    { id: 'res-0-18', title: 'In Our Time', type: 'podcast', url: 'https://www.bbc.co.uk/programmes/b006qykl', cefrLevel: 'C2', description: 'Podcast académico y denso.', order: 18, tags: ['listening', 'podcast'], isFree: true },

    // Tools C1
    { id: 'res-0-19', title: 'Grammarly', type: 'tool', url: 'https://www.grammarly.com/', cefrLevel: 'C1', description: 'Soporte de escritura, no sustituto.', order: 19, tags: ['writing', 'tool'], isFree: true },
    { id: 'res-0-20', title: 'Hemingway Editor', type: 'tool', url: 'https://hemingwayapp.com/', cefrLevel: 'C1', description: 'Claridad y estilo en writing.', order: 20, tags: ['writing', 'tool'], isFree: true },
];
