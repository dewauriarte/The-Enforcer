// ============================================
// VOLUME 2 - COMPLETE SUPPLEMENTARY DATA
// SRS Cards, Drills, Quizzes, Resources
// CONTENT COPIED FROM API SEED ENDPOINT
// ============================================

import { COURSE_ID } from './data';

// ========== SRS CARDS (50 cards) ==========
export const SRS_CARDS = [
    // Weak forms
    { front: 'to (weak form)', back: '/tə/ - "I want tə go"', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'and (weak form)', back: '/ən, n/ - "fish ən chips"', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'of (weak form)', back: '/əv, ə/ - "cup ə tea"', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'for (weak form)', back: '/fə/ - "fə you"', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'can (weak form)', back: '/kən/ - "I kən swim"', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'are (weak form)', back: '/ə/ - "they ə here"', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'was (weak form)', back: '/wəz/ - "it wəz good"', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'have (weak form)', back: '/əv, ə/ - "I əv seen it"', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'has (weak form)', back: '/əz, z/ - "he z gone"', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'at (weak form)', back: '/ət/ - "ət home"', category: 'pronunciation', cefrLevel: 'A2' },

    // Schwa words
    { front: 'about /ə\'baʊt/', back: 'schwa en primera sílaba', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'banana /bəˈnɑːnə/', back: 'schwa en 1ra y 3ra sílaba', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'computer /kəmˈpjuːtə/', back: 'schwa en 1ra y 3ra sílaba', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'tomorrow /təˈmɒrəʊ/', back: 'schwa en primera sílaba', category: 'pronunciation', cefrLevel: 'A2' },
    { front: 'chocolate /ˈtʃɒklət/', back: 'schwa en última sílaba', category: 'pronunciation', cefrLevel: 'A2' },

    // Big 10 verbs - GET
    { front: 'get up', back: 'levantarse', category: 'chunks', cefrLevel: 'A2' },
    { front: 'get home', back: 'llegar a casa', category: 'chunks', cefrLevel: 'A2' },
    { front: 'get ready', back: 'prepararse', category: 'chunks', cefrLevel: 'A2' },
    { front: 'get better', back: 'mejorar', category: 'chunks', cefrLevel: 'A2' },
    { front: 'get in touch', back: 'ponerse en contacto', category: 'chunks', cefrLevel: 'A2' },

    // Big 10 verbs - MAKE
    { front: 'make a mistake', back: 'cometer un error', category: 'chunks', cefrLevel: 'A2' },
    { front: 'make a decision', back: 'tomar una decisión', category: 'chunks', cefrLevel: 'A2' },
    { front: 'make progress', back: 'progresar', category: 'chunks', cefrLevel: 'A2' },
    { front: 'make sense', back: 'tener sentido', category: 'chunks', cefrLevel: 'A2' },
    { front: 'make sure', back: 'asegurarse', category: 'chunks', cefrLevel: 'A2' },

    // Big 10 verbs - DO
    { front: 'do homework', back: 'hacer tarea', category: 'chunks', cefrLevel: 'A2' },
    { front: 'do the dishes', back: 'lavar los platos', category: 'chunks', cefrLevel: 'A2' },
    { front: 'do your best', back: 'dar lo mejor de ti', category: 'chunks', cefrLevel: 'A2' },
    { front: 'do research', back: 'investigar', category: 'chunks', cefrLevel: 'A2' },
    { front: 'do a favor', back: 'hacer un favor', category: 'chunks', cefrLevel: 'A2' },

    // Big 10 verbs - TAKE
    { front: 'take a break', back: 'tomar un descanso', category: 'chunks', cefrLevel: 'A2' },
    { front: 'take a photo', back: 'tomar una foto', category: 'chunks', cefrLevel: 'A2' },
    { front: 'take care of', back: 'cuidar de', category: 'chunks', cefrLevel: 'A2' },
    { front: 'take notes', back: 'tomar notas', category: 'chunks', cefrLevel: 'A2' },
    { front: 'take part in', back: 'participar en', category: 'chunks', cefrLevel: 'A2' },

    // Speaking chunks
    { front: "Let me think...", back: 'Déjame pensar...', category: 'chunks', cefrLevel: 'A2' },
    { front: "That's a good question...", back: 'Buena pregunta...', category: 'chunks', cefrLevel: 'A2' },
    { front: "What I'm trying to say is...", back: 'Lo que intento decir es...', category: 'chunks', cefrLevel: 'A2' },
    { front: "Sorry, could you repeat that?", back: '¿Podrías repetir eso?', category: 'chunks', cefrLevel: 'A2' },
    { front: "Do you mean ___?", back: '¿Quieres decir ___?', category: 'chunks', cefrLevel: 'A2' },
    { front: "If I could just add...", back: 'Si pudiera agregar...', category: 'chunks', cefrLevel: 'A2' },
    { front: "What do you think?", back: '¿Qué piensas?', category: 'chunks', cefrLevel: 'A2' },

    // Prepositions
    { front: 'in the morning', back: 'en la mañana (tiempo IN)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'on Monday', back: 'el lunes (día ON)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'at 8 o\'clock', back: 'a las 8 (hora AT)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'by car/bus/train', back: 'en carro/bus/tren (medio BY)', category: 'grammar', cefrLevel: 'A2' },
    { front: 'from 9 to 5', back: 'de 9 a 5', category: 'grammar', cefrLevel: 'A2' },

    // Future chunks
    { front: "I'm going to study tonight", back: 'Voy a estudiar esta noche (plan)', category: 'grammar', cefrLevel: 'A2' },
    { front: "I'll help you", back: 'Te ayudaré (decisión espontánea)', category: 'grammar', cefrLevel: 'A2' },
];

// ========== DRILLS (1 drill with items) ==========
export const DRILLS = [
    {
        id: 'drill-2-1',
        title: 'Corrector de Speaking — Control de Tiempos',
        type: 'speaking',
        instructions: 'Graba tu respuesta → IA transcribe → Identifica errores de tiempos. Si dices "She cook" → IA corrige a "She cooks" + explicación.',
        difficulty: 2,
        targetCategory: 'tense',
        repetitionsRequired: 1,
        chapterId: 'ch-2-0',
        lessonId: 'les-2-0-2',
        exercises: [
            { prompt: 'Say the corrected sentence: "She cook."', correctAnswer: 'She cooks.', explanation: 'Present simple, 3rd person singular usa -s.' },
            { prompt: 'Say the corrected sentence: "She cook dinner now."', correctAnswer: 'She is cooking dinner now.', explanation: '"Now" indica present continuous.' },
            { prompt: 'Say the corrected sentence: "Does he likes pizza?"', correctAnswer: 'Does he like pizza?', explanation: 'Después de does se usa verb base form.' },
        ],
    },
];

// ========== QUIZZES (2 quizzes) ==========
export const QUIZZES = [
    {
        id: 'quiz-2-1',
        title: 'Present Simple vs Continuous',
        description: 'Present simple vs present continuous (marcadores y forma).',
        type: 'chapter_test',
        passingScore: 75,
        timeLimit: 10,
        chapterId: 'ch-2-1',
        questions: [
            { type: 'fill_blank', text: "Present Simple or Continuous? 'She ___ (cook) dinner now.'", options: [{ text: 'cooks', isCorrect: false }, { text: 'is cooking', isCorrect: true }] },
            { type: 'fill_blank', text: "Present Simple or Continuous? 'He ___ (work) every day.'", options: [{ text: 'works', isCorrect: true }, { text: 'is working', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Choose the correct question:', options: [{ text: 'Does he likes pizza?', isCorrect: false }, { text: 'Does he like pizza?', isCorrect: true }, { text: 'Do he like pizza?', isCorrect: false }] },
        ],
    },
    {
        id: 'quiz-2-2',
        title: 'Test Final - VOLUMEN II',
        description: 'Puntuación mínima: 75% para avanzar a Volumen III.',
        type: 'final',
        passingScore: 75,
        timeLimit: 30,
        questions: [
            { type: 'multiple_choice', text: 'Complete: She ___ to school every day.', options: [{ text: 'go', isCorrect: false }, { text: 'goes', isCorrect: true }, { text: 'is going', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Complete: They ___ TV right now.', options: [{ text: 'watch', isCorrect: false }, { text: 'watches', isCorrect: false }, { text: 'are watching', isCorrect: true }] },
            { type: 'multiple_choice', text: "What is the weak form of 'to'?", options: [{ text: '/tuː/', isCorrect: false }, { text: '/tə/', isCorrect: true }, { text: '/toʊ/', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Complete: I live ___ London.', options: [{ text: 'at', isCorrect: false }, { text: 'on', isCorrect: false }, { text: 'in', isCorrect: true }] },
            { type: 'multiple_choice', text: "What is 'make a decision' in Spanish?", options: [{ text: 'hacer una decisión', isCorrect: false }, { text: 'tomar una decisión', isCorrect: true }, { text: 'crear una decisión', isCorrect: false }] },
        ],
    },
];

// ========== RESOURCES (13 resources) ==========
export const RESOURCES = [
    // Tools
    { id: 'res-2-1', title: 'Anki + FSRS', type: 'tool', url: 'https://apps.ankiweb.net/', cefrLevel: 'A1', description: 'Chunks y tiempos verbales con SRS.', order: 1, tags: ['srs', 'tool'], isFree: true },
    { id: 'res-2-2', title: 'ELSA Speak', type: 'app', url: 'https://elsaspeak.com/', cefrLevel: 'A1', description: 'Weak forms y connected speech con feedback ASR.', order: 2, tags: ['pronunciation', 'app'], isFree: false },
    { id: 'res-2-3', title: 'Language Reactor', type: 'tool', url: 'https://www.languagereactor.com/', cefrLevel: 'A1', description: 'YouTube con subtítulos duales y control de velocidad.', order: 3, tags: ['input', 'tool'], isFree: true },
    { id: 'res-2-4', title: 'The Enforcer App', type: 'tool', url: 'https://theenforcer.app/', cefrLevel: 'A1', description: 'Quizzes IA y tracking.', order: 4, tags: ['app'], isFree: false },

    // YouTube
    { id: 'res-2-5', title: 'English with Lucy', type: 'youtube_channel', url: 'https://www.youtube.com/@EnglishwithLucy', cefrLevel: 'A2', description: 'Grammar y práctica en contexto.', order: 5, tags: ['youtube', 'grammar'], isFree: true },
    { id: 'res-2-6', title: 'BBC Learning English — 6 Minute Grammar', type: 'youtube_channel', url: 'https://www.youtube.com/@bbclearningenglish', cefrLevel: 'A2', description: 'Serie recomendada para gramática breve.', order: 6, tags: ['youtube', 'grammar'], isFree: true },
    { id: 'res-2-7', title: 'Learn English with TV Series', type: 'youtube_channel', url: 'https://www.youtube.com/@LearnEnglishWithTVSeries', cefrLevel: 'A2', description: 'Aprender con clips de series y explicaciones.', order: 7, tags: ['youtube', 'listening'], isFree: true },

    // Podcasts
    { id: 'res-2-8', title: "Luke's English Podcast", type: 'podcast', url: 'https://teacherluke.co.uk/', cefrLevel: 'A2', description: 'Podcast conversacional con acento claro.', order: 8, tags: ['podcast', 'listening'], isFree: true },
    { id: 'res-2-9', title: 'All Ears English', type: 'podcast', url: 'https://www.allearsenglish.com/', cefrLevel: 'A2', description: 'Podcast de situaciones cotidianas.', order: 9, tags: ['podcast', 'listening'], isFree: true },

    // Books
    { id: 'res-2-10', title: 'Penguin Readers Level 3', type: 'book', url: 'https://www.penguinreaders.com/', cefrLevel: 'A2', description: 'Graded reader nivel 3.', order: 10, tags: ['reading', 'book'], isFree: false },
    { id: 'res-2-11', title: 'Oxford Bookworms Level 2-3', type: 'book', url: 'https://elt.oup.com/catalogue/items/global/graded_readers/oxford_bookworms_library/', cefrLevel: 'A2', description: 'Graded readers nivel 2-3.', order: 11, tags: ['reading', 'book'], isFree: false },

    // Pronunciation
    { id: 'res-2-12', title: 'Connected Speech (British Council)', type: 'article', url: 'https://www.teachingenglish.org.uk/professional-development/teachers/knowing-subject/articles/connected-speech', cefrLevel: 'A2', description: 'Referencia para linking/connected speech.', order: 12, tags: ['pronunciation', 'connected_speech'], isFree: true },
    { id: 'res-2-13', title: "Rachel's English (YouTube)", type: 'youtube_channel', url: 'https://www.youtube.com/@rachelsenglish', cefrLevel: 'A2', description: 'Pronunciación y connected speech.', order: 13, tags: ['youtube', 'pronunciation'], isFree: true },
];
