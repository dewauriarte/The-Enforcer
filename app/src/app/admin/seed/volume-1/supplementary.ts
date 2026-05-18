// ============================================
// VOLUME 1 - COMPLETE SUPPLEMENTARY DATA
// SRS Cards, Drills, Quizzes, Resources
// CONTENT COPIED FROM API SEED ENDPOINT
// ============================================

import { COURSE_ID } from './data';

// ========== SRS CARDS (56 cards) ==========
export const SRS_CARDS = [
    // Greetings & Introductions
    { front: 'Nice to meet you', back: 'Mucho gusto / Encantado de conocerte', category: 'chunks', cefrLevel: 'A1' },
    { front: 'How are you doing?', back: '¿Cómo estás? / ¿Qué tal?', category: 'chunks', cefrLevel: 'A1' },
    { front: "I'm fine, thanks. And you?", back: 'Estoy bien, gracias. ¿Y tú?', category: 'chunks', cefrLevel: 'A1' },
    { front: "What's your name?", back: '¿Cómo te llamas?', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Where are you from?', back: '¿De dónde eres?', category: 'chunks', cefrLevel: 'A1' },
    { front: "I'm from [country]", back: 'Soy de [país]', category: 'chunks', cefrLevel: 'A1' },
    { front: 'I live in [city]', back: 'Vivo en [ciudad]', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Excuse me', back: 'Disculpe / Perdón', category: 'chunks', cefrLevel: 'A1' },
    { front: "Sorry, I don't understand", back: 'Lo siento, no entiendo', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Could you repeat that?', back: '¿Podría repetir eso?', category: 'chunks', cefrLevel: 'A1' },
    { front: 'How do you say ___ in English?', back: '¿Cómo se dice ___ en inglés?', category: 'chunks', cefrLevel: 'A1' },
    { front: 'What does ___ mean?', back: '¿Qué significa ___?', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Can you speak more slowly?', back: '¿Puede hablar más despacio?', category: 'chunks', cefrLevel: 'A1' },
    { front: 'How much is this?', back: '¿Cuánto cuesta esto?', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Thank you / Thanks a lot', back: 'Gracias / Muchas gracias', category: 'chunks', cefrLevel: 'A1' },
    { front: "You're welcome", back: 'De nada', category: 'chunks', cefrLevel: 'A1' },
    { front: "I'm sorry", back: 'Lo siento', category: 'chunks', cefrLevel: 'A1' },
    { front: 'No problem', back: 'No hay problema', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Here you are', back: 'Aquí tienes', category: 'chunks', cefrLevel: 'A1' },
    { front: 'After you', back: 'Después de usted / adelante', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Nice to ___ you', back: 'meet', category: 'fill_blank', cefrLevel: 'A1' },

    // Conversational control
    { front: "Sorry, I didn't catch that", back: 'Perdón, no capté eso', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Do you mean ___?', back: '¿Quieres decir ___?', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Let me check if I understood...', back: 'Déjame verificar si entendí...', category: 'chunks', cefrLevel: 'A1' },
    { front: "So you're saying that ___?", back: 'Entonces estás diciendo que ___?', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Let me try again', back: 'Déjame intentarlo otra vez', category: 'chunks', cefrLevel: 'A1' },
    { front: 'What I mean is ___', back: 'Lo que quiero decir es ___', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Actually, ___', back: 'En realidad, ___', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Just a second...', back: 'Un segundo...', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Give me a moment...', back: 'Dame un momento...', category: 'chunks', cefrLevel: 'A1' },
    { front: "Hold on, I'm thinking...", back: 'Espera, estoy pensando...', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Let me think...', back: 'Déjame pensar...', category: 'chunks', cefrLevel: 'A1' },
    { front: 'How can I put it...', back: '¿Cómo lo digo...? / ¿Cómo lo puedo expresar...?', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Well, ___', back: 'Bueno, ___', category: 'chunks', cefrLevel: 'A1' },
    { front: 'You know, ___', back: 'Sabes, ___', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Could you ___?', back: '¿Podrías ___?', category: 'chunks', cefrLevel: 'A1' },
    { front: 'Would you mind ___ing?', back: '¿Te importaría ___? (gerundio)', category: 'chunks', cefrLevel: 'A1' },
    { front: "I'd like to ___", back: 'Me gustaría ___', category: 'chunks', cefrLevel: 'A1' },

    // Verb chunks
    { front: 'be careful', back: 'tener cuidado', category: 'chunks', cefrLevel: 'A1' },
    { front: 'be on time', back: 'ser puntual', category: 'chunks', cefrLevel: 'A1' },
    { front: 'have breakfast', back: 'desayunar', category: 'chunks', cefrLevel: 'A1' },
    { front: 'have to (obligation)', back: 'tener que (obligación)', category: 'chunks', cefrLevel: 'A1' },
    { front: 'get up', back: 'levantarse', category: 'chunks', cefrLevel: 'A1' },
    { front: 'get home', back: 'llegar a casa', category: 'chunks', cefrLevel: 'A1' },
    { front: 'make a mistake', back: 'cometer un error', category: 'chunks', cefrLevel: 'A1' },
    { front: 'do homework', back: 'hacer tarea', category: 'chunks', cefrLevel: 'A1' },

    // IPA Symbols
    { front: '/ʃ/', back: 'sh sound: ship, fish, sugar', category: 'pronunciation', cefrLevel: 'A1' },
    { front: '/tʃ/', back: 'ch sound: chip, church, match', category: 'pronunciation', cefrLevel: 'A1' },
    { front: '/dʒ/', back: 'j sound: judge, age, bridge', category: 'pronunciation', cefrLevel: 'A1' },
    { front: '/ŋ/', back: 'ng sound: sing, long, thinking', category: 'pronunciation', cefrLevel: 'A1' },
    { front: '/θ/', back: 'voiceless th: think, bath, three', category: 'pronunciation', cefrLevel: 'A1' },
    { front: '/ð/', back: 'voiced th: this, father, weather', category: 'pronunciation', cefrLevel: 'A1' },
    { front: '/ə/ (schwa)', back: 'about, banana', category: 'pronunciation', cefrLevel: 'A1' },
    { front: '/ɜː/', back: 'er sound: bird, word, learn', category: 'pronunciation', cefrLevel: 'A1' },
    { front: '/æ/', back: 'short a: cat, bad, apple', category: 'pronunciation', cefrLevel: 'A1' },
    { front: '/ɪ/', back: 'short i: sit, big, fish', category: 'pronunciation', cefrLevel: 'A1' },
];

// ========== DRILLS (6 drills) ==========
export const DRILLS = [
    {
        id: 'drill-1-1',
        title: 'Minimal Pairs Starter',
        type: 'minimal_pairs',
        instructions: 'Selecciona la opción correcta lo más rápido posible. Objetivo: 50 pares mínimos/día y <1s por respuesta.',
        difficulty: 2,
        targetCategory: 'pronunciation',
        timeLimit: 1,
        repetitionsRequired: 50,
        chapterId: 'ch-1-1',
        lessonId: 'les-1-1-1',
        exercises: [
            { prompt: 'ship vs sheep', correctAnswer: 'ship', alternatives: ['ship', 'sheep'], explanation: '/ɪ/ es corta y relajada.' },
            { prompt: 'cat vs cut', correctAnswer: 'cat', alternatives: ['cat', 'cut'], explanation: '/æ/ (cat) ≠ /ʌ/ (cut).' },
            { prompt: 'think vs sink', correctAnswer: 'think', alternatives: ['think', 'sink'], explanation: '/θ/ es th sin voz.' },
        ],
    },
    {
        id: 'drill-1-2',
        title: 'To be: Affirmative → Negative → Question',
        type: 'transformation_drill',
        instructions: 'Affirmative → Negative → Question. Objetivo: 50 repeticiones/día.',
        difficulty: 2,
        targetCategory: 'grammar',
        repetitionsRequired: 50,
        chapterId: 'ch-1-2',
        lessonId: 'les-1-2-1',
        exercises: [
            { prompt: 'Transform to negative: I am a student.', correctAnswer: 'I am not a student.', transformationType: 'negative' },
            { prompt: 'Transform to question: She is here.', correctAnswer: 'Is she here?', transformationType: 'question' },
            { prompt: 'Transform to question: They are tired.', correctAnswer: 'Are they tired?', transformationType: 'question' },
        ],
    },
    {
        id: 'drill-1-3',
        title: 'To be contractions (Pattern Drill)',
        type: 'pattern_drill',
        instructions: 'Pattern drill. Objetivo: 100 repeticiones/día.',
        difficulty: 2,
        targetCategory: 'grammar',
        repetitionsRequired: 100,
        chapterId: 'ch-1-2',
        lessonId: 'les-1-2-1',
        exercises: [
            { prompt: 'I am →', correctAnswer: "I'm", alternatives: ["I'm", "I amn't", "I are"], explanation: 'Contracción correcta de I am.' },
            { prompt: 'You are →', correctAnswer: "You're", alternatives: ["You're", "You is", "You am"], explanation: 'Contracción correcta de you are.' },
            { prompt: 'He is →', correctAnswer: "He's", alternatives: ["He's", "He are", "He am"], explanation: 'Contracción correcta de he is.' },
            { prompt: 'We are →', correctAnswer: "We're", alternatives: ["We're", "We is", "We am"], explanation: 'Contracción correcta de we are.' },
            { prompt: 'They are →', correctAnswer: "They're", alternatives: ["They're", "They is", "They am"], explanation: 'Contracción correcta de they are.' },
        ],
    },
    {
        id: 'drill-1-4',
        title: 'Articles basics',
        type: 'multiple_choice',
        instructions: 'Elige la opción correcta.',
        difficulty: 2,
        targetCategory: 'articles',
        repetitionsRequired: 1,
        chapterId: 'ch-1-2',
        lessonId: 'les-1-2-2',
        exercises: [
            { prompt: 'I have ___ apple.', correctAnswer: 'an', alternatives: ['a', 'an', 'the'], explanation: 'Usa "an" antes de sonido vocal.' },
            { prompt: '___ sun is bright.', correctAnswer: 'the', alternatives: ['a', 'an', 'the'], explanation: 'Usa "the" para cosas únicas.' },
        ],
    },
    {
        id: 'drill-1-5',
        title: 'Connected speech awareness',
        type: 'multiple_choice',
        instructions: 'Reconoce reductions comunes.',
        difficulty: 2,
        targetCategory: 'pronunciation',
        repetitionsRequired: 1,
        chapterId: 'ch-1-4',
        lessonId: 'les-1-4-3',
        exercises: [
            { prompt: 'Want to →', correctAnswer: '/ˈwɑnə/ (wanna)', alternatives: ['/ˈwɑnə/ (wanna)', '/ˈwɑntuː/', '/ˈwɒntə/'], explanation: 'Connected speech: want to → wanna.' },
            { prompt: 'Going to →', correctAnswer: '/ˈgɒnə/ (gonna)', alternatives: ['/ˈgɒnə/ (gonna)', '/ˈgoʊɪŋ tuː/', '/ˈgɒntə/'], explanation: 'Connected speech: going to → gonna.' },
            { prompt: 'Got to →', correctAnswer: '/ˈgɒtə/ (gotta)', alternatives: ['/ˈgɒtə/ (gotta)', '/ˈgɒt tuː/', '/ˈgɒtuː/'], explanation: 'Connected speech: got to → gotta.' },
            { prompt: 'Kind of →', correctAnswer: '/ˈkaɪndə/ (kinda)', alternatives: ['/ˈkaɪndə/ (kinda)', '/ˈkaɪnd ɒv/', '/ˈkaɪn dəv/'], explanation: 'Connected speech: kind of → kinda.' },
        ],
    },
    {
        id: 'drill-1-6',
        title: 'Self-introduction (3 sentences)',
        type: 'free_response',
        instructions: 'Responde con 3 frases: nombre, origen y ocupación.',
        difficulty: 2,
        targetCategory: 'speaking',
        repetitionsRequired: 1,
        chapterId: 'ch-1-5',
        lessonId: 'les-1-5-2',
        exercises: [
            { prompt: 'Introduce yourself in 3 sentences.', correctAnswer: 'My name is ___. I am from ___. I am a ___.', explanation: 'Usa estructuras simples y claras.' },
        ],
    },
];

// ========== QUIZZES (3 quizzes) ==========
export const QUIZZES = [
    {
        id: 'quiz-1-1',
        title: 'Test Diagnóstico - Pronunciación (Cap. 1)',
        description: 'Evalúa discriminación auditiva y símbolos IPA básicos.',
        type: 'chapter_test',
        passingScore: 70,
        timeLimit: 10,
        chapterId: 'ch-1-1',
        questions: [
            { type: 'multiple_choice', text: 'Select the word with /ɪ/ (short i).', options: [{ text: 'ship', isCorrect: true }, { text: 'sheep', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Which IPA symbol represents the "sh" sound?', options: [{ text: '/s/', isCorrect: false }, { text: '/ʃ/', isCorrect: true }, { text: '/tʃ/', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Which sentence is a Yes/No question (rising intonation)?', options: [{ text: 'Are you ready?', isCorrect: true }, { text: "What's your name?", isCorrect: false }] },
            { type: 'multiple_choice', text: 'Where is the stress in "toDAY"?', options: [{ text: 'TO-day', isCorrect: false }, { text: 'to-DAY', isCorrect: true }] },
        ],
    },
    {
        id: 'quiz-1-2',
        title: 'Test - Gramática Núcleo (Cap. 2)',
        description: 'Pronombres, to be, artículos y preguntas.',
        type: 'chapter_test',
        passingScore: 70,
        timeLimit: 15,
        chapterId: 'ch-1-2',
        questions: [
            { type: 'multiple_choice', text: 'Complete: ___ am a student.', options: [{ text: 'I', isCorrect: true }, { text: 'He', isCorrect: false }, { text: 'She', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Correct: "I am student"', options: [{ text: 'I am a student', isCorrect: true }, { text: 'I is student', isCorrect: false }, { text: 'I am the student', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Make a question: "You like coffee"', options: [{ text: 'Do you like coffee?', isCorrect: true }, { text: 'Like you coffee?', isCorrect: false }, { text: 'You like coffee?', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Complete: There ___ three books on the table.', options: [{ text: 'is', isCorrect: false }, { text: 'are', isCorrect: true }, { text: 'am', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Complete: She ___ speak English.', options: [{ text: "don't", isCorrect: false }, { text: "doesn't", isCorrect: true }, { text: "isn't", isCorrect: false }] },
        ],
    },
    {
        id: 'quiz-1-3',
        title: 'Test Final - VOLUMEN I',
        description: 'Puntuación mínima: 70% para avanzar a Volumen II.',
        type: 'final',
        passingScore: 70,
        timeLimit: 30,
        questions: [
            { type: 'multiple_choice', text: 'Complete: They ___ happy.', options: [{ text: 'is', isCorrect: false }, { text: 'am', isCorrect: false }, { text: 'are', isCorrect: true }] },
            { type: 'multiple_choice', text: 'Choose the correct: ___ apple a day keeps ___ doctor away.', options: [{ text: 'A / a', isCorrect: false }, { text: 'An / the', isCorrect: true }, { text: 'The / a', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Complete the chunk: "Nice to ___ you".', options: [{ text: 'see', isCorrect: false }, { text: 'meet', isCorrect: true }, { text: 'know', isCorrect: false }] },
            { type: 'multiple_choice', text: 'To ask for repetition, say:', options: [{ text: 'Again!', isCorrect: false }, { text: 'Could you repeat that, please?', isCorrect: true }, { text: 'What you said?', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Connected speech: "going to" is often pronounced as:', options: [{ text: '/ˈgɒnə/ (gonna)', isCorrect: true }, { text: '/ˈgoʊɪŋ tuː/', isCorrect: false }, { text: '/ˈgɒntə/', isCorrect: false }] },
            { type: 'multiple_choice', text: 'Which IPA symbol is the schwa?', options: [{ text: '/æ/', isCorrect: false }, { text: '/ə/', isCorrect: true }, { text: '/ɪ/', isCorrect: false }] },
        ],
    },
];

// ========== RESOURCES (28 resources) ==========
export const RESOURCES = [
    // Tools
    { id: 'res-1-1', title: 'Anki + FSRS', type: 'tool', url: 'https://apps.ankiweb.net/', cefrLevel: 'A0', description: 'Repetición espaciada, tarjetas de producción.', order: 1, tags: ['srs', 'tool'], isFree: true },
    { id: 'res-1-2', title: 'ELSA Speak', type: 'app', url: 'https://elsaspeak.com/', cefrLevel: 'A0', description: 'ASR para pronunciación, minimal pairs.', order: 2, tags: ['pronunciation', 'app'], isFree: false },
    { id: 'res-1-3', title: 'The Enforcer App', type: 'tool', url: 'https://theenforcer.app/', cefrLevel: 'A0', description: 'Quizzes IA, bloqueo apps, tracking.', order: 3, tags: ['app'], isFree: false },
    { id: 'res-1-4', title: 'Language Reactor', type: 'tool', url: 'https://www.languagereactor.com/', cefrLevel: 'A0', description: 'Input con subtítulos duales.', order: 4, tags: ['input', 'tool'], isFree: true },
    { id: 'res-1-5', title: 'Google Docs', type: 'tool', url: 'https://docs.google.com/', cefrLevel: 'A0', description: 'Error Log y portafolio.', order: 5, tags: ['writing', 'tool'], isFree: true },
    { id: 'res-1-6', title: 'Notion', type: 'tool', url: 'https://www.notion.so/', cefrLevel: 'A0', description: 'Error Log y portafolio.', order: 6, tags: ['writing', 'tool'], isFree: true },
    { id: 'res-1-7', title: 'Praat', type: 'tool', url: 'https://www.fon.hum.uva.nl/praat/', cefrLevel: 'A1', description: 'Análisis acústico (opcional avanzado).', order: 7, tags: ['pronunciation', 'tool'], isFree: true },
    { id: 'res-1-8', title: 'Pronunciation Coach', type: 'tool', url: 'https://icspeech.com/pronunciation-coach.html', cefrLevel: 'A1', description: 'Software para practicar sonidos, IPA y producción.', order: 8, tags: ['pronunciation', 'tool'], isFree: false },

    // YouTube Channels
    { id: 'res-1-9', title: "Ship or Sheep? (/ɪ/ vs /iː/) - Rachel's English", type: 'youtube_video', url: 'https://www.youtube.com/watch?v=StSBQ5PtQAc', cefrLevel: 'A1', description: 'Video recomendado para /ɪ/ vs /iː/.', order: 9, tags: ['pronunciation', 'youtube'], isFree: true },
    { id: 'res-1-10', title: 'BBC Learning English', type: 'website', url: 'https://www.youtube.com/@bbclearningenglish', cefrLevel: 'A1', description: 'Canal para input con subtítulos y prácticas.', order: 10, tags: ['input', 'youtube'], isFree: true },
    { id: 'res-1-11', title: 'English with Lucy', type: 'website', url: 'https://www.youtube.com/@EnglishwithLucy', cefrLevel: 'A1', description: 'Vocabulario y pronunciación.', order: 11, tags: ['input', 'youtube'], isFree: true },
    { id: 'res-1-12', title: "Rachel's English", type: 'website', url: 'https://www.youtube.com/@rachelsenglish', cefrLevel: 'A1', description: 'Pronunciación americana (mouth/tongue).', order: 12, tags: ['pronunciation', 'youtube'], isFree: true },

    // Websites
    { id: 'res-1-13', title: 'British Council Learn English', type: 'website', url: 'https://learnenglish.britishcouncil.org/', cefrLevel: 'A1', description: 'Recursos gratuitos del British Council.', order: 13, tags: ['input', 'website'], isFree: true },
    { id: 'res-1-14', title: 'BBC Learning English - Pronunciation', type: 'website', url: 'https://www.bbc.co.uk/learningenglish/features/pronunciation', cefrLevel: 'A1', description: 'Pronunciation workshop y series.', order: 14, tags: ['pronunciation', 'website'], isFree: true },
    { id: 'res-1-15', title: 'Connected speech – part 1 (British Council)', type: 'website', url: 'https://www.teachingenglish.org.uk/professional-development/teachers/knowing-subject/articles/connected-speech', cefrLevel: 'A1', description: 'Explicación y práctica de connected speech.', order: 15, tags: ['pronunciation', 'connected_speech'], isFree: true },
    { id: 'res-1-16', title: 'LearnEnglish Sounds Right (British Council)', type: 'app', url: 'https://learnenglish.britishcouncil.org/apps/learnenglish-sounds-right', cefrLevel: 'A1', description: 'Chart de sonidos con IPA + ejemplos.', order: 16, tags: ['ipa', 'app'], isFree: true },

    // Podcasts
    { id: 'res-1-17', title: 'BBC 6 Minute English', type: 'podcast', url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english', cefrLevel: 'A1', description: 'Podcast breve con transcripción.', order: 17, tags: ['listening', 'podcast'], isFree: true },
    { id: 'res-1-18', title: 'VOA Learning English', type: 'podcast', url: 'https://learningenglish.voanews.com/', cefrLevel: 'A1', description: 'Noticias y audio lento.', order: 18, tags: ['listening', 'podcast'], isFree: true },

    // Pronunciation tools
    { id: 'res-1-19', title: 'Youglish', type: 'website', url: 'https://youglish.com/', cefrLevel: 'A1', description: 'Pronunciación de palabras en contexto real.', order: 19, tags: ['pronunciation', 'website'], isFree: true },
    { id: 'res-1-20', title: 'Forvo', type: 'website', url: 'https://forvo.com/', cefrLevel: 'A1', description: 'Pronunciación de nativos.', order: 20, tags: ['pronunciation', 'website'], isFree: true },
    { id: 'res-1-21', title: 'Cambridge Dictionary', type: 'website', url: 'https://dictionary.cambridge.org/', cefrLevel: 'A1', description: 'Diccionario con IPA y audio.', order: 21, tags: ['pronunciation', 'website'], isFree: true },

    // Books
    { id: 'res-1-22', title: 'Penguin Readers Level 1', type: 'book', url: 'https://www.penguinreaders.com/', cefrLevel: 'A1', description: 'Graded reader nivel 1.', order: 22, tags: ['reading', 'book'], isFree: false },
    { id: 'res-1-23', title: 'Oxford Bookworms Starter', type: 'book', url: 'https://elt.oup.com/catalogue/items/global/graded_readers/oxford_bookworms_library/', cefrLevel: 'A1', description: 'Graded readers Starter.', order: 23, tags: ['reading', 'book'], isFree: false },
    { id: 'res-1-24', title: 'Cambridge English Readers Level 1', type: 'book', url: 'https://www.cambridge.org/gb/cambridgeenglish/catalog/secondary/cambridge-english-readers', cefrLevel: 'A1', description: 'Graded reader nivel 1.', order: 24, tags: ['reading', 'book'], isFree: false },

    // Speaking tools
    { id: 'res-1-25', title: 'Whisper (speech-to-text)', type: 'tool', url: 'https://openai.com/research/whisper', cefrLevel: 'A1', description: 'Transcripción automática para práctica de speaking.', order: 25, tags: ['speaking', 'tool'], isFree: true },
    { id: 'res-1-26', title: 'Otter.ai', type: 'tool', url: 'https://otter.ai/', cefrLevel: 'A1', description: 'Transcripción automática para revisar errores.', order: 26, tags: ['speaking', 'tool'], isFree: false },

    // Internal documents
    { id: 'res-1-27', title: 'DRILLS-MILITARES.md', type: 'document', url: '/help/docs/drills-militares', cefrLevel: 'A0', description: 'Drills militares (FSI/DLI): cantidad, velocidad, técnica.', order: 27, tags: ['interno'], isFree: true },
    { id: 'res-1-28', title: 'Pronombres Personales (Antonio)', type: 'document', url: '/help/docs/pronombres-personales', cefrLevel: 'A1', description: 'Documento interno recomendado en 2.1.', order: 28, tags: ['interno', 'grammar'], isFree: true },
];
