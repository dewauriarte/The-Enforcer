// ============================================
// VOLUME 6 - COMPLETE SUPPLEMENTARY DATA
// SRS Cards, Drills, Quizzes, Resources
// CONTENT COPIED FROM API SEED ENDPOINT
// ============================================

import { COURSE_ID } from './data';

// ========== SRS CARDS (60 cards) ==========
export const SRS_CARDS = [
    // Inversion
    { front: 'Never have I seen...', back: 'Negative adverbial + inversion (aux + subject)', category: 'grammar', cefrLevel: 'C2' },
    { front: 'Rarely does she...', back: 'Negative adverbial + inversion', category: 'grammar', cefrLevel: 'C2' },
    { front: 'Seldom do we...', back: 'Negative adverbial + inversion', category: 'grammar', cefrLevel: 'C2' },
    { front: 'Not only... but also', back: 'Not only did he apologize, but he also paid', category: 'grammar', cefrLevel: 'C2' },
    { front: 'Hardly had I... when', back: 'Hardly had I arrived when the phone rang', category: 'grammar', cefrLevel: 'C2' },
    { front: 'Under no circumstances', back: 'Under no circumstances should you reveal this', category: 'grammar', cefrLevel: 'C2' },
    { front: 'Were I rich...', back: 'Conditional inversion (= If I were rich)', category: 'grammar', cefrLevel: 'C2' },
    { front: 'Had I known...', back: 'Conditional inversion (= If I had known)', category: 'grammar', cefrLevel: 'C2' },
    { front: 'Should you need help...', back: 'Conditional inversion (= If you should need)', category: 'grammar', cefrLevel: 'C2' },

    // Clefts
    { front: 'It was John who...', back: 'It-cleft for emphasis on person', category: 'grammar', cefrLevel: 'C2' },
    { front: 'It\'s the economy that...', back: 'It-cleft for emphasis on thing', category: 'grammar', cefrLevel: 'C2' },
    { front: 'What I find interesting is...', back: 'Wh-cleft for emphasis', category: 'grammar', cefrLevel: 'C2' },
    { front: 'What we need is...', back: 'Wh-cleft for emphasis', category: 'grammar', cefrLevel: 'C2' },

    // Ellipsis & Substitution
    { front: 'Verbal ellipsis: "I can [help]"', back: '"Can you help?" "I can" - omit repeated verb', category: 'discourse', cefrLevel: 'C2' },
    { front: 'Nominal ellipsis: "one"', back: '"Which car?" "The blue one [car]"', category: 'discourse', cefrLevel: 'C2' },
    { front: 'Substitution with "do/did"', back: '"She plays better than I do [play]"', category: 'discourse', cefrLevel: 'C2' },
    { front: 'Substitution with "so"', back: '"Will it rain?" "I think so [it will rain]"', category: 'discourse', cefrLevel: 'C2' },
    { front: 'Substitution with "not"', back: '"Is he ready?" "I think not" (formal)', category: 'discourse', cefrLevel: 'C2' },

    // UK Accents
    { front: 'RP (Received Pronunciation)', back: 'BBC English, Queen\'s English - prestige accent', category: 'uk_accents', cefrLevel: 'C2' },
    { front: 'Estuary English', back: 'Between RP and Cockney, common in Southeast', category: 'uk_accents', cefrLevel: 'C2' },
    { front: 'Cockney', back: 'East London: glottal stops, rhyming slang, th-fronting', category: 'uk_accents', cefrLevel: 'C2' },
    { front: 'Scouse', back: 'Liverpool: distinctive sing-song intonation', category: 'uk_accents', cefrLevel: 'C2' },
    { front: 'Geordie', back: 'Newcastle: "Why aye, man" = Yes', category: 'uk_accents', cefrLevel: 'C2' },
    { front: 'Scottish accent', back: 'Rolled R, "Aye" = yes, "Wee" = small', category: 'uk_accents', cefrLevel: 'C2' },

    // British Humor
    { front: 'British irony', back: 'Saying the opposite of what you mean', category: 'pragmatics', cefrLevel: 'C2' },
    { front: 'Self-deprecation', back: 'Making fun of yourself (British humor style)', category: 'pragmatics', cefrLevel: 'C2' },
    { front: 'Dry wit', back: 'Deadpan delivery of humor', category: 'pragmatics', cefrLevel: 'C2' },
    { front: '"Not great" (understatement)', back: '= terrible', category: 'pragmatics', cefrLevel: 'C2' },

    // Euphemisms
    { front: '"Pass away"', back: '= die (euphemism)', category: 'vocabulary', cefrLevel: 'C2' },
    { front: '"Between jobs"', back: '= unemployed (euphemism)', category: 'vocabulary', cefrLevel: 'C2' },
    { front: '"Economical with the truth"', back: '= lying (British euphemism)', category: 'vocabulary', cefrLevel: 'C2' },
    { front: '"Collateral damage"', back: '= civilian deaths (political euphemism)', category: 'vocabulary', cefrLevel: 'C2' },
    { front: '"Restructuring"', back: '= layoffs (corporate euphemism)', category: 'vocabulary', cefrLevel: 'C2' },

    // Discourse Analysis
    { front: 'Ethos', back: 'Persuasion through credibility: "Experts say..."', category: 'discourse', cefrLevel: 'C2' },
    { front: 'Pathos', back: 'Persuasion through emotion: "Children are suffering..."', category: 'discourse', cefrLevel: 'C2' },
    { front: 'Logos', back: 'Persuasion through logic: "Studies show..."', category: 'discourse', cefrLevel: 'C2' },
    { front: 'Dog whistle', back: 'Coded language for specific audiences', category: 'discourse', cefrLevel: 'C2' },
    { front: 'Spin', back: 'Reframing negative as positive', category: 'discourse', cefrLevel: 'C2' },
    { front: 'Weasel words', back: '"up to 50% off", "helps reduce" - vague claims', category: 'discourse', cefrLevel: 'C2' },

    // Prosodic Meaning
    { front: '"Notorious"', back: 'Always negative connotation (famous for bad)', category: 'vocabulary', cefrLevel: 'C2' },
    { front: '"Renowned"', back: 'Always positive connotation (famous for good)', category: 'vocabulary', cefrLevel: 'C2' },
    { front: '"Regime"', back: 'Often negative connotation (government)', category: 'vocabulary', cefrLevel: 'C2' },
    { front: '"Administration"', back: 'Neutral/positive connotation (government)', category: 'vocabulary', cefrLevel: 'C2' },

    // Panel Interview
    { front: 'Acknowledge hostile question', back: '"I appreciate the concern..."', category: 'speaking', cefrLevel: 'C2' },
    { front: 'Clarify before answering', back: '"If I understand correctly, you\'re asking..."', category: 'speaking', cefrLevel: 'C2' },
    { front: 'Bridge to your message', back: '"What matters most is..."', category: 'speaking', cefrLevel: 'C2' },
    { front: 'Close your answer', back: '"In short,..."', category: 'speaking', cefrLevel: 'C2' },
    { front: 'Handle interruption', back: '"If I may finish—the core point is..."', category: 'speaking', cefrLevel: 'C2' },

    // Cultural References
    { front: 'PMQs', back: 'Prime Minister\'s Questions (UK Parliament)', category: 'culture', cefrLevel: 'C2' },
    { front: 'Monty Python', back: 'Classic British comedy troupe', category: 'culture', cefrLevel: 'C2' },
    { front: '"Keep calm and carry on"', back: 'WWII British poster, cultural icon', category: 'culture', cefrLevel: 'C2' },
    { front: 'The Office (UK)', back: 'Ricky Gervais comedy, cringe humor', category: 'culture', cefrLevel: 'C2' },

    // Register Shifts
    { front: 'Informal → Formal', back: '"Remote work is good" → "Remote work offers benefits"', category: 'register', cefrLevel: 'C2' },
    { front: 'Formal → Academic', back: '"offers benefits" → "demonstrates considerable advantages"', category: 'register', cefrLevel: 'C2' },
    { front: 'Academic → Journalistic', back: 'More accessible, punchy, less hedging', category: 'register', cefrLevel: 'C2' },

    // Mastery Indicators
    { front: 'C2 Mastery: Dreaming in English', back: 'Indicator of deep internalization', category: 'mastery', cefrLevel: 'C2' },
    { front: 'C2 Mastery: Automatic thinking', back: 'No translation in your head', category: 'mastery', cefrLevel: 'C2' },
    { front: 'C2 Mastery: Spontaneous reactions', back: 'Exclamations, humor in English', category: 'mastery', cefrLevel: 'C2' },
];

// ========== DRILLS (3 drills) ==========
export const DRILLS = [
    {
        id: 'drill-6-1',
        title: 'Panel Interview Hostil (3 panelistas)',
        type: 'speaking',
        instructions: 'Duración objetivo: 10 minutos.\nEstructura por pregunta:\n1) Acknowledge: "I appreciate the concern..."\n2) Clarify: "If I understand correctly, you\'re asking..."\n3) Answer + evidence\n4) Bridge: "What matters most is..."\n5) Close: "In short,..."',
        difficulty: 6,
        targetCategory: 'panel',
        repetitionsRequired: 1,
        chapterId: 'ch-6-4',
        lessonId: 'les-6-4-1',
        exercises: [
            { prompt: 'Panelist: "Your data seems outdated. How do you respond?"', correctAnswer: '', explanation: 'Defiende validez, admite límites y ofrece plan de actualización.' },
            { prompt: 'Panelist (interrupting): "That does not answer the question."', correctAnswer: '', explanation: 'Recupera turno con firmeza + regresa a claim.' },
            { prompt: 'Panelist: "What about the cost implications you conveniently ignored?"', correctAnswer: '', explanation: 'Responde con trade-offs y cuantificación aproximada.' },
        ],
    },
    {
        id: 'drill-6-2',
        title: 'Análisis de Registro Escrito (Formal/Academic/Journalistic)',
        type: 'writing',
        instructions: 'Escribe 200-300 palabras sobre un tema actual.\nLuego reescribe el mismo texto en 3 registros: formal, academic, journalistic.\nObjetivo: consistencia total de tono y collocations adecuadas.',
        difficulty: 6,
        targetCategory: 'register',
        repetitionsRequired: 1,
        chapterId: 'ch-6-3',
        lessonId: 'les-6-3-3',
        exercises: [
            { prompt: 'Rewrite this idea across registers: "Remote work is good for people."', correctAnswer: '', explanation: 'Formal/Academic/Journalistic: evita adjetivos vagos, usa precisión.' },
        ],
    },
    {
        id: 'drill-6-3',
        title: 'Speed Transcription Challenge (1.5x, acento variado)',
        type: 'listening',
        instructions: 'Selecciona un clip de 60 segundos (BBC Radio 4 / panel show).\n1) Gist pass: escribe idea principal\n2) Transcribe pass: transcribe todo lo que puedas\n3) Fill gaps pass\n4) Compare con transcript real\nMeta: 95% accuracy (C2).',
        difficulty: 6,
        targetCategory: 'transcription',
        repetitionsRequired: 1,
        chapterId: 'ch-6-1',
        lessonId: 'les-6-1-2',
        exercises: [
            { prompt: 'Transcribe a 60-second clip at 1.5x speed.', correctAnswer: '', explanation: 'Evalúa: weak forms, contractions, cultural references.' },
        ],
    },
];

// ========== QUIZZES (2 quizzes) ==========
export const QUIZZES = [
    {
        id: 'quiz-6-1',
        title: 'Grammar C2 — Inversion, Clefts, Ellipsis',
        description: 'Chequeo de control formal y economía discursiva.',
        type: 'lesson_quiz',
        passingScore: 95,
        timeLimit: 15,
        chapterId: 'ch-6-2',
        questions: [
            { type: 'multiple_choice', text: 'Choose the correct inversion:', options: [{ text: 'Never I have seen such beauty.', isCorrect: false }, { text: 'Never have I seen such beauty.', isCorrect: true }, { text: 'Never have seen I such beauty.', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Choose the correct cleft:', options: [{ text: 'It was John who broke the window.', isCorrect: true }, { text: 'It was John which broke the window.', isCorrect: false }, { text: 'It was John that broke the window?', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Choose the best ellipsis/substitution:', options: [{ text: 'I asked if he could help, and he said he could, so he did.', isCorrect: true }, { text: 'I asked if he could help me, and he said he could help me, so he helped me.', isCorrect: false }, { text: 'I asked if he can help, and he say he can, so he does.', isCorrect: false }] },
        ],
    },
    {
        id: 'quiz-6-2',
        title: 'Listening C2 — UK Accents & Implied Meaning',
        description: 'Identifica acentos, humor y subtexto.',
        type: 'lesson_quiz',
        passingScore: 95,
        timeLimit: 12,
        chapterId: 'ch-6-1',
        questions: [
            { type: 'multiple_choice', text: 'In British understatement, what can "Not great" imply?', options: [{ text: 'Excellent', isCorrect: false }, { text: 'Terrible', isCorrect: true }, { text: 'Neutral', isCorrect: false }] },
            { type: 'multiple_choice', text: 'What does "Economical with the truth" usually mean?', options: [{ text: 'Very honest', isCorrect: false }, { text: 'Lying / misleading', isCorrect: true }, { text: 'Saving money', isCorrect: false }] },
        ],
    },
];

// ========== RESOURCES (7 resources) ==========
export const RESOURCES = [
    { id: 'res-6-1', title: 'QI (UK Panel Show)', type: 'video', url: 'https://www.imdb.com/title/tt0380136/', cefrLevel: 'C2', description: 'Humor UK y referencias culturales.', order: 1, tags: ['uk', 'listening'], isFree: false },
    { id: 'res-6-2', title: 'Would I Lie to You? (Panel Show)', type: 'video', url: 'https://www.imdb.com/title/tt1103437/', cefrLevel: 'C2', description: 'Ironía, timing y pragmática.', order: 2, tags: ['uk', 'listening'], isFree: false },
    { id: 'res-6-3', title: '8 Out of 10 Cats (Panel Show)', type: 'video', url: 'https://www.imdb.com/title/tt1350141/', cefrLevel: 'C2', description: 'Speed listening + humor.', order: 3, tags: ['uk', 'listening'], isFree: false },
    { id: 'res-6-4', title: 'BBC Radio 4', type: 'podcast', url: 'https://www.bbc.co.uk/sounds', cefrLevel: 'C2', description: 'Input real y denso con múltiples acentos.', order: 4, tags: ['bbc', 'listening'], isFree: true },
    { id: 'res-6-5', title: 'PMQs (UK Parliament)', type: 'video', url: 'https://www.parliamentlive.tv/', cefrLevel: 'C2', description: 'Debate político y lenguaje estratégico.', order: 5, tags: ['politics', 'debate'], isFree: true },
    { id: 'res-6-6', title: 'Cambridge C2 Proficiency (CPE)', type: 'tool', url: 'https://www.cambridgeenglish.org/exams-and-tests/proficiency/', cefrLevel: 'C2', description: 'Blueprint del examen C2.', order: 6, tags: ['exam', 'cpe'], isFree: true },
    { id: 'res-6-7', title: 'IELTS Academic Band Descriptors', type: 'article', url: 'https://www.ielts.org/for-test-takers/how-ielts-is-scored', cefrLevel: 'C2', description: 'Criterios para 8.0+.', order: 7, tags: ['exam', 'ielts'], isFree: true },
];
