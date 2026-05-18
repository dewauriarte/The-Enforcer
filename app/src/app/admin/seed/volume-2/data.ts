// ============================================
// VOLUME 2 - COMPLETE SEED DATA
// A1→A2: Control y Automatización Básica
// CONTENT COPIED FROM API SEED ENDPOINT
// ============================================

import { Timestamp } from 'firebase/firestore';

export const COURSE_ID = 'en';
export const ADMIN_USER_ID = 'system';

export const getVolumeData = (now: Timestamp) => ({
    id: 'vol-2',
    courseId: COURSE_ID,
    volumeNumber: 2,
    title: 'VOLUMEN II — A1→A2: Control y Automatización Básica',
    description: 'Duración estimada: 12-16 semanas | Total: ~180 horas',
    contentMode: 'markdown' as const,
    content: '',
    cefrLevelStart: 'A1' as const,
    cefrLevelEnd: 'A2' as const,
    estimatedWeeks: 14,
    estimatedHoursPerDay: 2,
    objectives: [
        'Automatizar tiempos base (present simple vs continuous, do/does, going to vs will)',
        'Mejorar listening con weak forms, linking y schwa',
        'Construir vocabulario funcional de alta frecuencia (Big 10 + preposiciones)',
        'Incrementar speaking controlado (Q&A rápido, clarificar, turn-taking, buying time)',
        'Escribir mensajes/emails simples con puntuación básica y claridad',
    ],
    status: 'published' as const,
    order: 2,
    createdAt: now,
    updatedAt: now,
    createdBy: ADMIN_USER_ID,
});

export const CHAPTERS = [
    { id: 'ch-2-0', chapterNumber: 5, title: 'Cap. 5 — Setup y Gates (Volumen II)', description: 'Herramientas, funciones IA y criterios de avance.', order: 0 },
    { id: 'ch-2-1', chapterNumber: 6, title: 'Cap. 6: Tiempos Base', description: 'Present simple/continuous, do/does y futuro básico.', order: 1 },
    { id: 'ch-2-2', chapterNumber: 7, title: 'Cap. 7: Pronunciación Conectada I', description: 'Weak forms, linking y schwa.', order: 2 },
    { id: 'ch-2-3', chapterNumber: 8, title: 'Cap. 8: Vocabulario de Alta Frecuencia (Funcional)', description: 'Big 10 verbs, preposiciones y números/fechas/direcciones.', order: 3 },
    { id: 'ch-2-4', chapterNumber: 9, title: 'Cap. 9: Speaking de Calle (Control Real)', description: 'Q&A rápido, clarificación, turn-taking y buying time.', order: 4 },
    { id: 'ch-2-5', chapterNumber: 10, title: 'Cap. 10: Writing Práctico I', description: 'Emails/mensajes simples + claridad y puntuación.', order: 5 },
    { id: 'ch-2-6', chapterNumber: 11, title: 'Cap. 11 — Toolkit Volumen II (A1→A2)', description: 'Checklist CEFR A2, errores frecuentes y test final.', order: 6 },
];

export const LESSONS = [
    // ========== CHAPTER 0 - SETUP ==========
    {
        id: 'les-2-0-1',
        chapterId: 'ch-2-0',
        lessonNumber: 0,
        title: '5.0 Introducción',
        description: 'Vista general del volumen.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 5,
        content: `## 📗 VOLUMEN II — A1→A2: Control y Automatización Básica
**Duración estimada: 12-16 semanas | Total: ~180 horas**

---`,
    },
    {
        id: 'les-2-0-2',
        chapterId: 'ch-2-0',
        lessonNumber: 1,
        title: '5.1 Herramientas e Integración IA',
        description: 'Stack, funciones IA y recursos del nivel.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 25,
        content: `### 🔧 HERRAMIENTAS E INTEGRACIÓN IA

| Herramienta | Propósito | Obligatorio |
|-------------|-----------|-------------|
| **Anki + FSRS** | Chunks, tiempos verbales | ✅ SÍ |
| **ELSA Speak** | Weak forms, connected speech | ✅ SÍ |
| **Language Reactor** | YouTube con subtítulos duales | ✅ SÍ |
| **The Enforcer App** | Quizzes IA, tracking | ✅ SÍ |

#### 🤖 Funciones IA en Este Volumen

**Quizzes de Tiempos Verbales:**
\`\`\`
IA: "Present Simple or Continuous? 'She ___ (cook) dinner now.'"
Tú: "is cooking"
IA: "✅ Why continuous?"
Tú: "Because it's happening now"
IA: "Perfect! Next: 'He ___ (work) every day.'"
\`\`\`

**Corrector de Speaking:**
- Graba tu respuesta → IA transcribe → Identifica errores de tiempos
- Si dices "She cook" → IA corrige a "She cooks" + explicación

#### 📚 Recursos Este Nivel

**YouTube (Suscribirse):**
- English with Lucy (Grammar)
- BBC Learning English (6 Minute Grammar)
- Learn English with TV Series

**Podcasts:**
- Luke's English Podcast
- All Ears English

**Graded Readers:**
- Penguin Readers Level 3
- Oxford Bookworms Level 2-3

---`,
    },
    {
        id: 'les-2-0-3',
        chapterId: 'ch-2-0',
        lessonNumber: 2,
        title: '5.2 Criterios de Avance a Volumen III',
        description: 'Gates mínimos para avanzar.',
        mode: 'ACQUIRE',
        order: 2,
        estimatedMinutes: 10,
        content: `### 📊 Criterios de Avance a Volumen III

| Métrica | Objetivo Mínimo |
|---------|-----------------|
| Test diagnóstico | ≥75% |
| Chunks memorizados | 400+ |
| WPM Speaking | ≥80 |
| Error rate | ≤20% |
| Horas input | 100+ |

---`,
    },

    // ========== CHAPTER 1 - TIEMPOS BASE ==========
    {
        id: 'les-2-1-1',
        chapterId: 'ch-2-1',
        lessonNumber: 1,
        title: '6.1 Present Simple vs Present Continuous',
        description: 'Rutinas/hechos vs acción en progreso.',
        mode: 'FORGE',
        order: 0,
        estimatedMinutes: 40,
        content: `#### 6.1 Present Simple vs Present Continuous

**Present Simple (rutinas, hechos, verdades generales):**

**Form:**
- I/You/We/They: verb
- He/She/It: verb + s
- Negative: don't/doesn't + verb
- Question: Do/Does + subject + verb?

**Uses:**
- Habits: "I drink coffee every morning"
- Facts: "Water boils at 100°C"
- Schedules: "The train leaves at 8:00"

**Time markers:** always, usually, often, sometimes, never, every day/week/month

**Present Continuous (acción en progreso ahora o temporal):**

**Form:**
- am/is/are + verb-ing
- Negative: am/is/are + not + verb-ing
- Question: Am/Is/Are + subject + verb-ing?

**Uses:**
- Now: "I'm studying English now"
- Temporary: "She's living in London this year"
- Arranged future: "We're meeting at 7 pm"

**Time markers:** now, at the moment, today, this week/month/year

**Contrastive drills (200x/semana):**
- "I work" vs "I'm working"
- "He drinks coffee" vs "He's drinking coffee now"
- "Do you study?" vs "Are you studying?"`,
    },
    {
        id: 'les-2-1-2',
        chapterId: 'ch-2-1',
        lessonNumber: 2,
        title: '6.2 "Do/Does" (Preguntas y Negación)',
        description: 'Drilling pattern y prevención de errores.',
        mode: 'FORGE',
        order: 1,
        estimatedMinutes: 25,
        content: `#### 6.2 "Do/Does" (Preguntas y Negación)

**Drilling pattern:**
1. Affirmative → Negative
   - "I like pizza" → "I don't like pizza"
2. Affirmative → Question
   - "You speak English" → "Do you speak English?"
3. Question → Short answer
   - "Does she work here?" → "Yes, she does / No, she doesn't"

**Common mistake prevention:**
- ❌ "He don't like" → ✅ "He doesn't like"
- ❌ "Does he likes?" → ✅ "Does he like?"
- ❌ "She doesn't works" → ✅ "She doesn't work"`,
    },
    {
        id: 'les-2-1-3',
        chapterId: 'ch-2-1',
        lessonNumber: 3,
        title: '6.3 Future Básico: Going to / Will',
        description: 'Contraste crítico y drills de velocidad.',
        mode: 'FORGE',
        order: 2,
        estimatedMinutes: 30,
        content: `#### 6.3 Future Básico: Going to / Will

**Going to (planes, intenciones, predicciones con evidencia):**
- Form: am/is/are + going to + verb
- "I'm going to study tonight" (plan)
- "It's going to rain" (veo nubes oscuras)

**Will (decisiones espontáneas, predicciones, promesas):**
- Form: will + verb (todas las personas igual)
- "I'll help you" (decisión ahora)
- "She'll be happy" (predicción)
- "I'll call you tomorrow" (promesa)

**Contraste crítico:**
- "I'm going to call him" (ya lo decidí)
- "I'll call him" (lo decido ahora)

**Drills contrastivos (150x/semana):**
- Situación → Elegir going to o will
- Velocity: 30 frases en 3 minutos

---`,
    },

    // ========== CHAPTER 2 - PRONUNCIACIÓN CONECTADA ==========
    {
        id: 'les-2-2-1',
        chapterId: 'ch-2-2',
        lessonNumber: 1,
        title: '7.1 Weak Forms (Revolucionario para listening)',
        description: 'Weak forms esenciales y consecuencias prácticas.',
        mode: 'FORGE',
        order: 0,
        estimatedMinutes: 35,
        content: `#### 7.1 Weak Forms (Revolucionario para listening)

**El secreto del inglés natural:**
Los angloparlantes **no** pronuncian todas las palabras claramente. Las function words se reducen drásticamente.

**Weak forms esenciales:**

| Strong Form | Weak Form | Ejemplo |
|-------------|-----------|---------|
| to /tuː/ | /tə/ | "I want **tə** go" |
| and /ænd/ | /ən, n/ | "fish **ən** chips" |
| of /ɒv/ | /əv, ə/ | "cup **ə** tea" |
| for /fɔː/ | /fə/ | "**fə** you" |
| can /kæn/ | /kən/ | "I **kən** swim" |
| are /ɑː/ | /ə/ | "they **ə** here" |
| was /wɒz/ | /wəz/ | "it **wəz** good" |
| have /hæv/ | /əv, ə/ | "I **əv** seen it" |
| has /hæz/ | /əz, z/ | "he **z** gone" |
| at /æt/ | /ət/ | "**ət** home" |

**Consecuencia práctica:**
- "What do you want to do?" se pronuncia /wɒt də jə ˈwɒnə duː?/
- NO es /wɒt duː juː wɒnt tuː duː?/

**Drilling:**
- 20 frases/día con weak forms
- Grabación y comparación
- Shadowing de contenido auténtico`,
    },
    {
        id: 'les-2-2-2',
        chapterId: 'ch-2-2',
        lessonNumber: 2,
        title: '7.2 Linking Simple y Reducción Natural',
        description: 'Tipos de linking, elisión y actividades.',
        mode: 'FORGE',
        order: 1,
        estimatedMinutes: 30,
        content: `#### 7.2 Linking Simple y Reducción Natural

**Linking consonant-vowel:**
- "an apple" → /ə**n**æpl/
- "turn off" → /tɜː**n**ɒf/
- "come in" → /kʌ**m**ɪn/

**Linking vowel-vowel (inserción de /w/ o /j/):**
- "go away" → /gəʊ**w**əweɪ/
- "see it" → /siː**j**ɪt/
- "she asked" → /ʃiː**j**ɑːskt/

**Linking consonant-consonant (asimilación):**
- "good boy" → /gʊ**b**bɔɪ/ (d→b por asimilación)
- "ten boys" → /te**m**bɔɪz/ (n→m por asimilación)

**Loss of sounds (elisión):**
- "next day" → /neks**t** deɪ/ → /neks deɪ/
- "just go" → /dʒʌs**t** gəʊ/ → /dʒʌs gəʊ/

**Actividades:**
1. Escuchar frase con linking
2. Identificar los enlaces
3. Marcar en transcripción
4. Practicar con shadowing
5. Grabar y comparar

**Recursos:**
- Connected Speech app
- Textware Connected Speech software
- Rachel's English (YouTube)`,
    },
    {
        id: 'les-2-2-3',
        chapterId: 'ch-2-2',
        lessonNumber: 3,
        title: '7.3 La Schwa /ə/: El Rey del Inglés',
        description: 'Schwa: definición, ejemplos, drilling y test.',
        mode: 'FORGE',
        order: 2,
        estimatedMinutes: 45,
        content: `#### 7.3 La Schwa /ə/: El Rey del Inglés ← **NUEVO**

**¿Qué es la schwa?**
- **El sonido más frecuente en inglés** (≈40% de todas las vocales)
- Vocal neutra, relajada, muy corta
- Aparece en TODAS las sílabas átonas (unstressed syllables)
- Símbolo IPA: /ə/

**Cómo pronunciarla:**
- Boca relajada, neutral
- Lengua en posición central
- Sonido muy breve, débil
- NO tensa, NO larga
- Suena como "uh" muy suave

**Ejemplos de palabras con schwa:**

**Sílabas iniciales:**
- **a**bout /ə'baʊt/
- **a**go /ə'gəʊ/
- **a**way /ə'weɪ/
- **a**cross /ə'krɒs/

**Sílabas finales:**
- ban**a**n**a** /b**ə**'nɑːn**ə**/
- chocol**ate** /'tʃɒkl**ət**/
- tomat**o** /t**ə**'mɑːt**əʊ**/
- doctor /'dɒkt**ə**/
- teacher /'ti(ː)tʃ**ə**/

**Sílabas medias:**
- tom**o**rrow /t**ə**'mɒrəʊ/
- ph**o**tograph /'fəʊt**ə**grɑːf/
- c**a**mera /'kæm**ə**r**ə**/

**Artículos y preposiciones:**
- **a** /ə/ - "a book"
- **of** /əv/ - "cup of tea"
- **to** /tə/ - "going to school"
- **for** /fə/ - "for you"

**Auxiliares:**
- **can** /kən/ - "I can go"
- **was** /wəz/ - "it was good"
- **were** /wə/ - "we were there"
- **have** /əv/ - "I have seen"

**Contrast: CON schwa vs SIN schwa**

❌ **SIN schwa (error común de hispanohablantes):**
- "banana" → /bæ·næ·næ/ (todas las 'a' pronunciadas claramente)
- "chocolate" → /tʃɔ·kɔ·lɑ·te/ (cada vocal clara)
- "computer" → /kɒm·pu·ter/ (vocal 'u' clara)

✅ **CON schwa (correcto):**
- "banana" → /b**ə**ˈnɑːn**ə**/ (solo la 'a' del medio es clara)
- "chocolate" → /ˈtʃɒkl**ət**/ (solo la 'o' es clara)
- "computer" → /k**ə**mˈpjuːt**ə**/ (solo la 'u' del medio es clara)

**Regla de oro:**
> En inglés, solo UNA sílaba por palabra lleva stress. El resto usa schwa.

**Top 50 palabras con schwa (drilling + Anki):**

1. about, above, across, after, again
2. along, among, another, around, away
3. banana, bottom, button
4. camera, chocolate, cinema, comfortable, common
5. computer, condition
6. difficult, doctor
7. elephant, excellent
8. family, famous
9. history, hospital
10. intelligent, interesting

**Drilling efectivo (50 palabras/semana):**

**Week 1-2: Recognition**
- Escuchar palabras y marcar dónde está la schwa
- Usar podcasts/videos + transcripción IPA
- Identificar patrón: stressed syllable + schwa

**Week 3-4: Production**
- 10 palabras/día con schwa
- Grabar y comparar con modelo nativo
- ELSA Speak para feedback inmediato

**Week 5+: Sentences**
- "I want to go to the cinema tomorrow" (5 schwas!)
- "The teacher gave us another problem" (4 schwas)
- "My mother works at a hospital" (3 schwas)

**Test de diagnóstico:**
Graba estas 5 frases y escucha:
1. "I'm going to the cinema tomorrow"
2. "Can I have a cup of coffee?"
3. "The doctor said the problem was common"
4. "My mother is a teacher at a famous school"
5. "I want another banana, please"

¿Cuántas schwas pronunciaste? Deberías tener 15-20 schwas total.

---`,
    },

    // ========== CHAPTER 3 - VOCABULARIO ==========
    {
        id: 'les-2-3-1',
        chapterId: 'ch-2-3',
        lessonNumber: 1,
        title: '8.1 Verbos Núcleo con Patrones (Los Big 10)',
        description: 'GET/MAKE/DO/TAKE/GO/COME/PUT/GIVE + drilling.',
        mode: 'FORGE',
        order: 0,
        estimatedMinutes: 40,
        content: `#### 8.1 Verbos Núcleo con Patrones (Los Big 10)

**GET (el campeón de versatilidad):**

**Patterns:**
- get + object: get a job, get a coffee
- get + place: get home, get there, get here
- get + adjective: get angry, get tired, get ready
- get + past participle: get dressed, get married, get lost
- get + -ing: get going, get moving

**Common collocations (memorizar como chunks):**
- get up (levantarse)
- get on/off (subir/bajar transporte)
- get in/out (entrar/salir coche)
- get better/worse
- get a chance
- get in touch

**MAKE:**
- make a mistake
- make a decision
- make money
- make friends
- make progress
- make sense
- make a difference
- make an effort
- make fun of
- make sure

**DO:**
- do homework
- do the dishes/laundry
- do exercise
- do business
- do your best
- do the shopping
- do damage
- do research
- do a favor

**TAKE:**
- take a break
- take a shower/bath
- take a photo
- take time
- take place
- take care of
- take advantage of
- take part in
- take notes

**GO:**
- go home
- go shopping
- go swimming/running
- go out
- go away
- go back
- go on (continuar)
- go through
- go over (revisar)

**COME:**
- come here
- come back
- come in
- come from
- come up with (idear)
- come across (encontrar por casualidad)
- come true

**PUT:**
- put on (ropa)
- put off (posponer)
- put up with (tolerar)
- put away (guardar)
- put down (dejar en superficie)

**GIVE:**
- give up (rendirse)
- give away (regalar)
- give back (devolver)
- give in (ceder)

**Drilling diario:**
- 10 collocations nuevas/día
- 50 repeticiones por collocation
- Anki: Inglés → Español → Inglés en frase`,
    },
    {
        id: 'les-2-3-2',
        chapterId: 'ch-2-3',
        lessonNumber: 2,
        title: '8.2 Preposiciones Base de Lugar/Tiempo',
        description: 'IN/ON/AT, FROM/TO, BY/UNTIL + errores comunes.',
        mode: 'FORGE',
        order: 1,
        estimatedMinutes: 25,
        content: `#### 8.2 Preposiciones Base de Lugar/Tiempo

**IN:**
- Lugar: in the room, in London, in Peru
- Tiempo: in the morning, in July, in 2025, in winter
- Otros: in English, in a hurry, in love

**ON:**
- Lugar: on the table, on the wall, on the bus
- Tiempo: on Monday, on December 24th, on Christmas Day
- Otros: on TV, on the phone, on holiday

**AT:**
- Lugar: at home, at work, at the station
- Tiempo: at 8 o'clock, at night, at Christmas
- Otros: at the moment, at first, at least

**FROM/TO:**
- from Peru to Spain
- from 9 to 5
- from Monday to Friday

**BY/UNTIL:**
- by Friday (antes de o el viernes)
- until Friday (hasta el viernes)
- by car/bus/train (medio de transporte)

**Common mistake prevention:**
- ❌ "in Monday" → ✅ "on Monday"
- ❌ "at the morning" → ✅ "in the morning"
- ❌ "in the bus" → ✅ "on the bus"
- ❌ "at Peru" → ✅ "in Peru"`,
    },
    {
        id: 'les-2-3-3',
        chapterId: 'ch-2-3',
        lessonNumber: 3,
        title: '8.3 Números, Fechas, Horarios, Direcciones',
        description: 'Números, fechas UK/US, horarios y chunks de direcciones.',
        mode: 'FORGE',
        order: 2,
        estimatedMinutes: 25,
        content: `#### 8.3 Números, Fechas, Horarios, Direcciones

**Numbers (cardinals & ordinals):**
- 1-100: dominio perfecto
- 100-1000: practice
- Ordinals: 1st, 2nd, 3rd, 4th, 5th...

**Dates (UK vs US):**
- UK: 24th December 2025 / 24/12/2025
- US: December 24th, 2025 / 12/24/2025
- Pronunciation: "the twenty-fourth of December"

**Times:**
- 8:00 - eight o'clock
- 8:15 - quarter past eight / eight fifteen
- 8:30 - half past eight / eight thirty
- 8:45 - quarter to nine / eight forty-five
- am/pm distinctions

**Directions chunks:**
- turn left/right
- go straight on
- at the corner
- next to / opposite / between
- on the left/right
- It's about 5 minutes away

---`,
    },

    // ========== CHAPTER 4 - SPEAKING ==========
    {
        id: 'les-2-4-1',
        chapterId: 'ch-2-4',
        lessonNumber: 1,
        title: '9.1 Preguntar/Contestar Rápido',
        description: 'Q&A drilling y límites de latencia.',
        mode: 'PERFORM',
        order: 0,
        estimatedMinutes: 25,
        content: `#### 9.1 Preguntar/Contestar Rápido

**Drilling de Q&A:**
- 30 pares de Q&A en 5 minutos
- Latencia máxima: 2 segundos
- Sin fillers

**Ejemplo de session:**
1. Where are you from? → I'm from Peru
2. What do you do? → I'm a student
3. Do you like coffee? → Yes, I do / No, I don't
4. Where do you live? → I live in Trujillo
5. [continue for 30 pairs]`,
    },
    {
        id: 'les-2-4-2',
        chapterId: 'ch-2-4',
        lessonNumber: 2,
        title: '9.2 Clarificar, Confirmar, Corregirse en Vivo',
        description: 'Estrategias y técnica de entrenamiento.',
        mode: 'PERFORM',
        order: 1,
        estimatedMinutes: 25,
        content: `#### 9.2 Clarificar, Confirmar, Corregirse en Vivo

**Clarification strategies:**
- "Sorry, could you repeat that?"
- "Do you mean ___?"
- "I'm not sure I understand. Could you explain?"

**Confirmation:**
- "So you're saying that ___?"
- "Let me check. You mean ___?"
- "Just to be clear, ___?"

**Self-correction in real-time:**
- "Sorry, I mean ___"
- "Actually, ___"
- "What I meant to say is ___"
- "Let me rephrase that"

**Técnica de entrenamiento:**
- Roleplay con errores intencionales
- Practicar corrección fluida
- Grabar y analizar naturalidad`,
    },
    {
        id: 'les-2-4-3',
        chapterId: 'ch-2-4',
        lessonNumber: 3,
        title: '9.3 Turn-Taking Básico',
        description: 'Interrumpir, mantener y ceder turno.',
        mode: 'PERFORM',
        order: 2,
        estimatedMinutes: 20,
        content: `#### 9.3 Turn-Taking Básico

**Interrupciones educadas:**
- "Sorry, can I just say something?"
- "If I could just add..."
- "May I interrupt for a second?"

**Mantener turno:**
- "And another thing..."
- "Also, ___"
- "Let me finish..."

**Ceder turno:**
- "What do you think?"
- "Do you agree?"
- "Any thoughts?"`,
    },
    {
        id: 'les-2-4-4',
        chapterId: 'ch-2-4',
        lessonNumber: 4,
        title: '9.4 Buying Time (Ganar Tiempo)',
        description: 'Fillers estratégicos y drilling.',
        mode: 'PERFORM',
        order: 3,
        estimatedMinutes: 25,
        content: `#### 9.4 Buying Time (Ganar Tiempo) ← **NUEVO**

**Why critical:**
- Evita silencios incómodos
- Da tiempo para pensar
- Suena más natural que pausas largas

**Fillers estratégicos (No abuses - max 2 por respuesta):**

**Para pensar:**
- "Well..." (más común)
- "Let me think..."
- "That's a good question..."
- "How can I put it..."
- "Um..." (informal)

**Para reformular:**
- "I mean..."
- "What I'm trying to say is..."
- "In other words..."

**Para confirmar que entendiste:**
- "So you're asking about...?"
- "If I understand correctly..."
- "You mean...?"

**Ejemplo de uso natural:**
\`\`\`
Q: "What do you think about climate change?"
A: "Well, that's a good question. I mean, it's a complex issue.
    Let me think... I believe we need to act now because..."
\`\`\`

**WARNING:**
- ❌ "Uh, um, like, you know, uh, well, like, um..." (demasiado)
- ✅ "Well, that's interesting. I think..." (uno solo, luego contenido)

**Drilling:**
- 20 preguntas difíciles
- Responde usando 1 filler + contenido
- Graba y escucha: ¿Suenas natural?

---`,
    },

    // ========== CHAPTER 5 - WRITING ==========
    {
        id: 'les-2-5-1',
        chapterId: 'ch-2-5',
        lessonNumber: 1,
        title: '10.1 Mensajes y Emails Simples',
        description: 'Estructura básica y ejemplos.',
        mode: 'PERFORM',
        order: 0,
        estimatedMinutes: 30,
        content: `#### 10.1 Mensajes y Emails Simples

**Estructura básica:**
1. **Greeting**: Hi/Hello/Dear [name]
2. **Purpose**: I'm writing to...
3. **Body**: 1-2 párrafos cortos
4. **Closing**: Thanks / Best regards / See you
5. **Sign-off**: [Your name]

**Ejemplo - Email informal:**
\`\`\`
Hi Sarah,

I hope you're well. I'm writing to ask if you're free next Saturday.
I'd like to invite you to my birthday party. It starts at 7 pm at my house.

Let me know if you can come.

Thanks!
Maria
\`\`\`

**Ejemplo - Email semi-formal:**
\`\`\`
Dear Mr. Smith,

I am writing to request information about your English courses.
I would like to know the prices and the class schedule.

Could you please send me the details?

Thank you for your help.

Best regards,
Carlos Ruiz
\`\`\``,
    },
    {
        id: 'les-2-5-2',
        chapterId: 'ch-2-5',
        lessonNumber: 2,
        title: '10.2 Puntuación Básica y Claridad',
        description: 'Puntuación esencial y principios de claridad.',
        mode: 'PERFORM',
        order: 1,
        estimatedMinutes: 25,
        content: `#### 10.2 Puntuación Básica y Claridad

**Essential punctuation:**
- Period (.) - fin de oración
- Comma (,) - pausas, listas
- Question mark (?) - preguntas
- Exclamation mark (!) - exclamaciones
- Apostrophe (') - contracciones (I'm, don't)

**Common mistakes:**
- ❌ "I like coffee milk and sugar" → ✅ "I like coffee, milk, and sugar"
- ❌ "Im a student" → ✅ "I'm a student"
- ❌ "What is your name." → ✅ "What is your name?"

**Clarity principles:**
- Una idea por frase (máximo 15-20 palabras)
- Evitar repetición excesiva
- Usar conectores básicos: and, but, because, so

**Drilling:**
- 5 emails cortos por semana
- Peer correction o IA (Claude/ChatGPT)
- Reescritura basada en feedback

---`,
    },

    // ========== CHAPTER 6 - TOOLKIT ==========
    {
        id: 'les-2-6-1',
        chapterId: 'ch-2-6',
        lessonNumber: 0,
        title: '11.0 Toolkit y Test Final',
        description: 'Checklist, errores típicos y gate final.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 15,
        content: `## 📦 TOOLKIT VOLUMEN II (A1→A2)

### Checklist de Competencias (CEFR A2)

**Listening:**
- [ ] Entiendo instrucciones claras paso a paso
- [ ] Comprendo conversaciones sobre temas cotidianos
- [ ] Identifico tema principal de podcasts lentos

**Speaking:**
- [ ] Describo rutinas y hábitos (present simple)
- [ ] Narro eventos pasados simples
- [ ] Uso going to/will para planes

**Reading:**
- [ ] Leo y entiendo emails y mensajes
- [ ] Comprendo instrucciones escritas

**Writing:**
- [ ] Escribo emails cortos correctos
- [ ] Uso puntuación básica bien

---

### Top 10 Errores A2 Hispanohablantes

| # | Error | Corrección |
|---|-------|------------|
| 1 | "She cook" | "She cooks" |
| 2 | "I am work" | "I work" / "I am working" |
| 3 | Confundir do/does | "Does he...?" NOT "Do he...?" |
| 4 | "She is have" | "She has" |
| 5 | Weak forms ignoradas | to /tə/, and /ən/ |

---

### Test Final Volumen II

**Puntuación mínima:** 75% para pasar a Volumen III

---

**FIN DE VOLUMEN II**

**Siguiente:** VOLUMEN III — A2→B1`,
    },
];
