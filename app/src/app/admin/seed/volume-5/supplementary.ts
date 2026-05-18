// ============================================
// VOLUME 5 - COMPLETE SUPPLEMENTARY DATA
// SRS Cards, Drills, Quizzes, Resources
// CONTENT COPIED FROM API SEED ENDPOINT
// ============================================

import { COURSE_ID } from './data';

// ========== SRS CARDS (80 cards) ==========
export const SRS_CARDS = [
    // AWL Vocabulary
    { front: 'analyze (v)', back: 'analysis (n) - Data analysis reveals...', category: 'vocabulary', cefrLevel: 'C1' },
    { front: 'approach (n/v)', back: 'take an approach, innovative approach', category: 'vocabulary', cefrLevel: 'C1' },
    { front: 'assess (v)', back: 'assessment (n) - conduct an assessment', category: 'vocabulary', cefrLevel: 'C1' },
    { front: 'constitute (v)', back: 'This constitutes a significant challenge', category: 'vocabulary', cefrLevel: 'C1' },
    { front: 'derive (v)', back: 'derive from - The theory derives from...', category: 'vocabulary', cefrLevel: 'C1' },
    { front: 'establish (v)', back: 'establishment (n) - establish a framework', category: 'vocabulary', cefrLevel: 'C1' },
    { front: 'evident (adj)', back: 'It is evident that... / evidently', category: 'vocabulary', cefrLevel: 'C1' },
    { front: 'indicate (v)', back: 'indication (n) - The data indicates...', category: 'vocabulary', cefrLevel: 'C1' },
    { front: 'significant (adj)', back: 'significance (n) - significantly', category: 'vocabulary', cefrLevel: 'C1' },
    { front: 'vary (v)', back: 'variation (n) - variable (adj/n)', category: 'vocabulary', cefrLevel: 'C1' },

    // Academic Collocations
    { front: 'carry out research', back: 'conduct research (formal)', category: 'collocations', cefrLevel: 'C1' },
    { front: 'provide evidence', back: 'Studies provide compelling evidence', category: 'collocations', cefrLevel: 'C1' },
    { front: 'raise concerns', back: 'Critics raise concerns about...', category: 'collocations', cefrLevel: 'C1' },
    { front: 'pose a challenge', back: 'This poses a significant challenge', category: 'collocations', cefrLevel: 'C1' },
    { front: 'draw a distinction', back: 'We must draw a distinction between...', category: 'collocations', cefrLevel: 'C1' },
    { front: 'reach a conclusion', back: 'The researchers reached the conclusion...', category: 'collocations', cefrLevel: 'C1' },
    { front: 'play a role', back: 'Education plays a crucial role in...', category: 'collocations', cefrLevel: 'C1' },
    { front: 'shed light', back: 'This research sheds light on...', category: 'collocations', cefrLevel: 'C1' },
    { front: 'make a contribution', back: 'This paper makes a significant contribution', category: 'collocations', cefrLevel: 'C1' },
    { front: 'call into question', back: 'This calls into question the validity of...', category: 'collocations', cefrLevel: 'C1' },
    { front: 'exercise caution', back: 'Researchers should exercise caution when...', category: 'collocations', cefrLevel: 'C1' },
    { front: 'gain insight', back: 'We can gain valuable insights into...', category: 'collocations', cefrLevel: 'C1' },

    // Register transformations
    { front: 'get (informal)', back: 'obtain, receive, acquire (formal)', category: 'register', cefrLevel: 'C1' },
    { front: 'a lot of (informal)', back: 'considerable, substantial, numerous (formal)', category: 'register', cefrLevel: 'C1' },
    { front: 'show (informal)', back: 'demonstrate, illustrate, indicate (formal)', category: 'register', cefrLevel: 'C1' },
    { front: 'find out (informal)', back: 'discover, ascertain, determine (formal)', category: 'register', cefrLevel: 'C1' },
    { front: 'think (informal)', back: 'consider, believe, maintain (formal)', category: 'register', cefrLevel: 'C1' },
    { front: 'talk about (informal)', back: 'discuss, examine, address (formal)', category: 'register', cefrLevel: 'C1' },
    { front: 'good (informal)', back: 'beneficial, advantageous, favorable (formal)', category: 'register', cefrLevel: 'C1' },
    { front: 'bad (informal)', back: 'detrimental, adverse, unfavorable (formal)', category: 'register', cefrLevel: 'C1' },
    { front: 'use (informal)', back: 'utilize, employ, implement (formal)', category: 'register', cefrLevel: 'C1' },
    { front: 'need (informal)', back: 'require, necessitate (formal)', category: 'register', cefrLevel: 'C1' },

    // Nominalisation
    { front: 'investigate → ?', back: 'investigation (conduct an investigation)', category: 'nominalisation', cefrLevel: 'C1' },
    { front: 'conclude → ?', back: 'conclusion (reach a conclusion)', category: 'nominalisation', cefrLevel: 'C1' },
    { front: 'develop → ?', back: 'development (the development of...)', category: 'nominalisation', cefrLevel: 'C1' },
    { front: 'improve → ?', back: 'improvement (significant improvement)', category: 'nominalisation', cefrLevel: 'C1' },
    { front: 'perform → ?', back: 'performance (improved performance)', category: 'nominalisation', cefrLevel: 'C1' },
    { front: 'exist → ?', back: 'existence (the existence of...)', category: 'nominalisation', cefrLevel: 'C1' },
    { front: 'grow → ?', back: 'growth (economic growth)', category: 'nominalisation', cefrLevel: 'C1' },
    { front: 'fail → ?', back: 'failure (the failure of...)', category: 'nominalisation', cefrLevel: 'C1' },
    { front: 'succeed → ?', back: 'success (the success of...)', category: 'nominalisation', cefrLevel: 'C1' },
    { front: 'effective (adj) → ?', back: 'effectiveness (the effectiveness of...)', category: 'nominalisation', cefrLevel: 'C1' },
    { front: 'diverse (adj) → ?', back: 'diversity (cultural diversity)', category: 'nominalisation', cefrLevel: 'C1' },
    { front: 'complex (adj) → ?', back: 'complexity (the complexity of...)', category: 'nominalisation', cefrLevel: 'C1' },

    // Modality avanzada
    { front: 'might well + inf', back: 'probabilidad significativa: This might well be the solution', category: 'grammar', cefrLevel: 'C1' },
    { front: 'cannot have + pp', back: 'imposibilidad deductiva: She cannot have seen him', category: 'grammar', cefrLevel: 'C1' },
    { front: 'must have + pp', back: 'deducción lógica: She must have left early', category: 'grammar', cefrLevel: 'C1' },
    { front: 'should have + pp', back: 'obligación no cumplida: You should have called', category: 'grammar', cefrLevel: 'C1' },
    { front: 'could have + pp', back: 'posibilidad no realizada: I could have helped', category: 'grammar', cefrLevel: 'C1' },
    { front: 'is likely to', back: 'The economy is likely to improve', category: 'grammar', cefrLevel: 'C1' },

    // Hedging
    { front: 'This proves the theory', back: '❌ → This suggests/indicates...', category: 'hedging', cefrLevel: 'C1' },
    { front: 'All students benefit', back: '❌ → Students tend to benefit', category: 'hedging', cefrLevel: 'C1' },
    { front: 'It appears that...', back: 'Hedging phrase (tentative)', category: 'hedging', cefrLevel: 'C1' },
    { front: 'It could be argued that...', back: 'Hedging phrase (modal)', category: 'hedging', cefrLevel: 'C1' },
    { front: 'To a certain extent...', back: 'Hedging phrase (limiting)', category: 'hedging', cefrLevel: 'C1' },
    { front: 'arguably', back: 'Adverb for hedging: This is arguably the best...', category: 'hedging', cefrLevel: 'C1' },

    // Cohesion
    { front: 'This trend', back: 'Referencing: This + noun para evitar repetición', category: 'cohesion', cefrLevel: 'C1' },
    { front: 'Such circumstances', back: 'Referencing: Such + noun para generalizar', category: 'cohesion', cefrLevel: 'C1' },
    { front: 'The former... the latter', back: 'Para referir a dos items en orden', category: 'cohesion', cefrLevel: 'C1' },
    { front: 'not only... but also', back: 'Correlative conjunctions (parallel structure)', category: 'cohesion', cefrLevel: 'C1' },
    { front: 'either... or', back: 'Correlative conjunctions (choice)', category: 'cohesion', cefrLevel: 'C1' },

    // PEEL Structure
    { front: 'PEEL', back: 'Point, Evidence, Explanation, Link', category: 'writing', cefrLevel: 'C1' },
    { front: 'Topic sentence', back: 'Primera frase del párrafo (idea principal)', category: 'writing', cefrLevel: 'C1' },
    { front: 'Smith (2023) argues...', back: 'In-text citation style', category: 'writing', cefrLevel: 'C1' },

    // Debate and Q&A
    { front: 'Claim-Warrant-Impact', back: 'Debate argument structure', category: 'speaking', cefrLevel: 'C1' },
    { front: 'My opponent claims... However...', back: 'Rebuttal signposting', category: 'speaking', cefrLevel: 'C1' },
    { front: 'Could you clarify...?', back: 'Buying time in Q&A', category: 'speaking', cefrLevel: 'C1' },
    { front: "That's one perspective. What's more important is...", back: 'Bridging technique', category: 'speaking', cefrLevel: 'C1' },

    // UK vs US Spelling
    { front: 'colour (UK)', back: 'color (US)', category: 'uk_english', cefrLevel: 'C1' },
    { front: 'organise (UK)', back: 'organize (US)', category: 'uk_english', cefrLevel: 'C1' },
    { front: 'centre (UK)', back: 'center (US)', category: 'uk_english', cefrLevel: 'C1' },
    { front: 'travelled (UK)', back: 'traveled (US)', category: 'uk_english', cefrLevel: 'C1' },
    { front: 'defence (UK)', back: 'defense (US)', category: 'uk_english', cefrLevel: 'C1' },

    // UK vs US Vocabulary
    { front: 'flat (UK)', back: 'apartment (US)', category: 'uk_english', cefrLevel: 'C1' },
    { front: 'lift (UK)', back: 'elevator (US)', category: 'uk_english', cefrLevel: 'C1' },
    { front: 'queue (UK)', back: 'line (US)', category: 'uk_english', cefrLevel: 'C1' },
    { front: 'rubbish (UK)', back: 'trash/garbage (US)', category: 'uk_english', cefrLevel: 'C1' },
    { front: 'petrol (UK)', back: 'gas/gasoline (US)', category: 'uk_english', cefrLevel: 'C1' },

    // British Understatement
    { front: 'Not bad (UK)', back: '= very good', category: 'pragmatics', cefrLevel: 'C1' },
    { front: "I'm not entirely convinced (UK)", back: '= I completely disagree', category: 'pragmatics', cefrLevel: 'C1' },
    { front: 'With all due respect (UK)', back: '= I think you\'re wrong', category: 'pragmatics', cefrLevel: 'C1' },
    { front: 'I hear what you\'re saying (UK)', back: '= I disagree', category: 'pragmatics', cefrLevel: 'C1' },
];

// ========== DRILLS (3 drills) ==========
export const DRILLS = [
    {
        id: 'drill-5-1',
        title: 'Writing Universitario con Rubrica (500 palabras)',
        type: 'writing',
        instructions: 'Escribe un essay de 500 palabras.\nObjetivo: PEEL fuerte, AWL 5-10%, hedging y referencing claros.\nChecklist: 2-3 discourse markers por párrafo máximo.',
        difficulty: 5,
        targetCategory: 'academic_writing',
        repetitionsRequired: 1,
        chapterId: 'ch-5-4',
        lessonId: 'les-5-4-1',
        exercises: [
            { prompt: 'Essay topic: "Social media has a detrimental effect on mental health."', correctAnswer: '', explanation: 'Incluye 2 fuentes simuladas (Smith, 2023) y (Jones, 2024).' },
        ],
    },
    {
        id: 'drill-5-2',
        title: 'Q&A Hostil Simulado (Interrupciones y Presión)',
        type: 'speaking',
        instructions: 'Responde con: 1) clarify, 2) answer, 3) bridge a tu punto principal.\nMantén hedging apropiado y evita overclaims.',
        difficulty: 5,
        targetCategory: 'hostile_qa',
        repetitionsRequired: 1,
        chapterId: 'ch-5-5',
        lessonId: 'les-5-5-2',
        exercises: [
            { prompt: 'Hostile question: "Your claim is completely unsupported. Where is your evidence?"', correctAnswer: '', explanation: 'Usa: It appears that..., The data suggests..., I would argue...' },
            { prompt: 'Hostile interruption: "Answer yes or no. Are you saying ALL students benefit?"', correctAnswer: '', explanation: 'Corrige el overclaim: many/some/tend to.' },
        ],
    },
    {
        id: 'drill-5-3',
        title: 'Debate Cronometrado (C1)',
        type: 'speaking',
        instructions: 'Tema: "Universal basic income should be implemented."\nSigue el formato de 10 minutos (opening/rebuttal/defense/cross-exam/closing).',
        difficulty: 5,
        targetCategory: 'debate',
        repetitionsRequired: 1,
        chapterId: 'ch-5-5',
        lessonId: 'les-5-5-1',
        exercises: [
            { prompt: 'Argue FOR: "Universal basic income should be implemented."', correctAnswer: '', explanation: 'Incluye claim/warrant/impact y un counterargument.' },
        ],
    },
];

// ========== QUIZZES (2 quizzes) ==========
export const QUIZZES = [
    {
        id: 'quiz-5-1',
        title: 'Academic Vocabulary Quiz (AWL + Collocations)',
        description: 'AWL por categorías y collocations académicas en contexto.',
        type: 'lesson_quiz',
        passingScore: 90,
        timeLimit: 15,
        chapterId: 'ch-5-2',
        questions: [
            { type: 'multiple_choice', text: 'Choose the best collocation: "The study ___ evidence for the hypothesis."', options: [{ text: 'does evidence', isCorrect: false }, { text: 'provides evidence', isCorrect: true }, { text: 'makes evidence', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Choose the best collocation: "Critics ___ concerns about privacy."', options: [{ text: 'raise concerns', isCorrect: true }, { text: 'lift concerns', isCorrect: false }, { text: 'grow concerns', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Choose the most formal option: "A lot of"', options: [{ text: 'substantial', isCorrect: true }, { text: 'lots', isCorrect: false }, { text: 'plenty', isCorrect: false }] },
        ],
    },
    {
        id: 'quiz-5-2',
        title: 'Hedging y Overclaims (C1)',
        description: 'Mitiga claims y evita generalizaciones absolutas.',
        type: 'lesson_quiz',
        passingScore: 90,
        timeLimit: 12,
        chapterId: 'ch-5-3',
        questions: [
            { type: 'multiple_choice', text: 'Choose the best hedged sentence:', options: [{ text: 'This proves the theory.', isCorrect: false }, { text: 'This suggests the theory may be valid.', isCorrect: true }, { text: 'All students benefit from this.', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Replace the overclaim: "All students benefit."', options: [{ text: 'Students tend to benefit.', isCorrect: true }, { text: 'Students benefit definitely.', isCorrect: false }, { text: 'Students benefit always.', isCorrect: false }] },
        ],
    },
];

// ========== RESOURCES (13 resources) ==========
export const RESOURCES = [
    { id: 'res-5-1', title: 'Anki + FSRS', type: 'tool', url: 'https://apps.ankiweb.net/', cefrLevel: 'B2', description: 'AWL + collocations académicas con SRS.', order: 1, tags: ['srs', 'tool'], isFree: true },
    { id: 'res-5-2', title: 'Grammarly', type: 'tool', url: 'https://www.grammarly.com/', cefrLevel: 'B2', description: 'Academic writing (premium recomendado).', order: 2, tags: ['writing', 'tool'], isFree: true },
    { id: 'res-5-3', title: 'Hemingway Editor', type: 'tool', url: 'https://hemingwayapp.com/', cefrLevel: 'B2', description: 'Claridad, concisión y legibilidad.', order: 3, tags: ['writing', 'tool'], isFree: true },
    { id: 'res-5-4', title: 'The Enforcer App', type: 'tool', url: 'https://theenforcer.app/', cefrLevel: 'B2', description: 'Debates y Q&A hostil con feedback.', order: 4, tags: ['app', 'ai'], isFree: false },
    { id: 'res-5-5', title: 'Zotero', type: 'tool', url: 'https://www.zotero.org/', cefrLevel: 'C1', description: 'Citation management y bibliografía.', order: 5, tags: ['research', 'tool'], isFree: true },
    { id: 'res-5-6', title: 'Mendeley', type: 'tool', url: 'https://www.mendeley.com/', cefrLevel: 'C1', description: 'Gestión de referencias y PDFs.', order: 6, tags: ['research', 'tool'], isFree: true },
    { id: 'res-5-7', title: 'MIT OpenCourseWare', type: 'video', url: 'https://ocw.mit.edu/', cefrLevel: 'C1', description: 'University lectures (MIT OCW).', order: 7, tags: ['listening', 'academic'], isFree: true },
    { id: 'res-5-8', title: 'BBC In Our Time', type: 'podcast', url: 'https://www.bbc.co.uk/programmes/b006qykl', cefrLevel: 'C1', description: 'Discusiones densas (BBC Radio 4).', order: 8, tags: ['podcast', 'academic'], isFree: true },
    { id: 'res-5-9', title: 'The School of Life', type: 'youtube_video', url: 'https://www.youtube.com/@theschooloflifetv', cefrLevel: 'C1', description: 'Filosofía y discurso claro.', order: 9, tags: ['youtube', 'philosophy'], isFree: true },
    { id: 'res-5-10', title: 'Philosophize This!', type: 'podcast', url: 'https://philosophizethis.org/', cefrLevel: 'C1', description: 'Podcast de filosofía para input avanzado.', order: 10, tags: ['podcast', 'philosophy'], isFree: true },
    { id: 'res-5-11', title: 'Guardian Long Reads', type: 'article', url: 'https://www.theguardian.com/news/series/the-long-read', cefrLevel: 'C1', description: 'Lecturas largas con densidad argumentativa.', order: 11, tags: ['reading', 'news'], isFree: true },
    { id: 'res-5-12', title: 'The Economist', type: 'article', url: 'https://www.economist.com/', cefrLevel: 'C1', description: 'Editoriales y análisis con register académico.', order: 12, tags: ['reading', 'economics'], isFree: false },
    { id: 'res-5-13', title: 'Google Scholar', type: 'tool', url: 'https://scholar.google.com/', cefrLevel: 'C1', description: 'Buscar papers y citas.', order: 13, tags: ['research', 'tool'], isFree: true },
];
