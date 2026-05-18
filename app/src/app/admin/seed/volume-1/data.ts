// ============================================
// VOLUME 1 - COMPLETE SEED DATA
// A0→A1: Bootcamp - Encendido del Sistema
// CONTENT COPIED FROM API SEED ENDPOINT
// ============================================

import type { Timestamp } from 'firebase/firestore';

export const COURSE_ID = 'en';
export const ADMIN_USER_ID = 'system';

export const getVolumeData = (now: Timestamp) => ({
    id: 'vol-1',
    courseId: COURSE_ID,
    volumeNumber: 1,
    title: 'VOLUMEN I — BOOTCAMP A0→A1: Encendido del Sistema',
    description: 'Duración estimada: 8-12 semanas | Total: ~120 horas',
    contentMode: 'markdown' as const,
    content: '',
    cefrLevelStart: 'A0' as const,
    cefrLevelEnd: 'A1' as const,
    estimatedWeeks: 10,
    estimatedHoursPerDay: 2,
    objectives: [
        'Construir inteligibilidad rápida en pronunciación (minimal pairs)',
        'Dominar gramática núcleo operativa (to be, pronombres, artículos, preguntas)',
        'Construir chunks de supervivencia para output inmediato',
        'Instalar rutina de input/output con métricas y gates',
    ],
    status: 'published' as const,
    order: 1,
    createdAt: now,
    updatedAt: now,
    createdBy: ADMIN_USER_ID,
});

export const CHAPTERS = [
    { id: 'ch-1-0', chapterNumber: 0, title: 'Cap. 0 — Setup y Criterios', description: 'Configura herramientas, recursos y gates antes de empezar.', order: 0 },
    { id: 'ch-1-1', chapterNumber: 1, title: 'Cap. 1: Pronunciación de Supervivencia (Inteligibilidad Inmediata)', description: 'Minimal pairs, stress, entonación e IPA esencial.', order: 1 },
    { id: 'ch-1-2', chapterNumber: 2, title: 'Cap. 2: Gramática Núcleo (Operativa, No Teórica)', description: 'Pronombres + to be, artículos, SVO/preguntas, imperativos/negación.', order: 2 },
    { id: 'ch-1-3', chapterNumber: 3, title: 'Cap. 3: Léxico Núcleo como Chunks (No Vocabulario Suelto)', description: 'Chunks de supervivencia, control conversacional y verbs en chunks.', order: 3 },
    { id: 'ch-1-4', chapterNumber: 4, title: 'Cap. 4: Listening A0 (Decodificación)', description: 'Microdiálogos, dictado parcial, reconocimiento de sonidos.', order: 4 },
    { id: 'ch-1-5', chapterNumber: 5, title: 'Cap. 5: Output Guiado desde Cero', description: 'Substitution drills, roleplays, grabación diaria + corrección.', order: 5 },
    { id: 'ch-1-6', chapterNumber: 6, title: 'Cap. 6 — Toolkit Volumen I (A0→A1)', description: 'Checklist, errores comunes y test final.', order: 6 },
];

export const LESSONS = [
    // ========== CHAPTER 0 - SETUP ==========
    {
        id: 'les-1-0-1',
        chapterId: 'ch-1-0',
        lessonNumber: 0,
        title: '0.0 Introducción',
        description: 'Encendido del sistema.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 5,
        content: `## 📕 VOLUMEN I — BOOTCAMP A0→A1: Encendido del Sistema

**Duración estimada: 8-12 semanas | Total: ~120 horas**

---`,
    },
    {
        id: 'les-1-0-2',
        chapterId: 'ch-1-0',
        lessonNumber: 1,
        title: '0.1 Herramientas e Integración IA (Obligatorio)',
        description: 'Stack mínimo y cómo la app usa Gemini.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 20,
        content: `### 🔧 HERRAMIENTAS E INTEGRACIÓN IA (Obligatorio Configurar Antes de Empezar)

#### Stack Tecnológico Mínimo

| Herramienta                          | Propósito                                     | Obligatorio |
| ------------------------------------ | ---------------------------------------------- | ----------- |
| **Anki + FSRS**                | Repetición espaciada, tarjetas de producción | ✅ SÍ      |
| **ELSA Speak**                 | ASR para pronunciación, minimal pairs         | ✅ SÍ      |
| **The Enforcer App**           | Quizzes IA, bloqueo apps, tracking             | ✅ SÍ      |
| **YouTube + Language Reactor** | Input con subtítulos duales                   | ✅ SÍ      |
| **Google Docs/Notion**         | Error Log y portafolio                         | ✅ SÍ      |
| **Praat**                      | Análisis acústico (opcional avanzado)        | ⚪ NO       |

#### Integración con IA Gemini 

#### **La app usa Gemini para:**

- 🎯 **Quizzes adaptativos**: Genera preguntas basadas en tus errores
- 🃏 **Tarjetas dinámicas**: Crea flashcards personalizadas de tu input
- 🎮 **Minijuegos de refuerzo**: Pares mínimos, fill-in-blank, speed drills
- ✍️ **Corrección de writing**: Feedback inmediato con explicaciones
- 🗣️ **Speaking evaluator**: Transcribe y evalúa tu pronunciación

**Ejemplo de interacción IA:**

\`\`\`
[Después de leer un texto]
IA: "Quiz time! Complete: 'She ___ (be) a teacher.'"
Tú: "She is a teacher."
IA: "✅ Correct! Now faster - 3 more in 30 seconds..."
\`\`\`

#### Recursos Externos Obligatorios

**YouTube Channels (Suscribirse):**

- 🇬🇧 BBC Learning English
- 🇬🇧 English with Lucy
- 🇺🇸 Rachel's English (pronunciación)
- 🇬🇧 British Council Learn English

**Podcasts (Descargar):**

- 6 Minute English (BBC)
- Voice of America Learning English

**Apps Complementarias:**

- Youglish (pronunciación en contexto)
- Forvo (pronunciación de nativos)
- Cambridge Dictionary (con IPA)

**Graded Readers (Nivel 1):**

- Penguin Readers Level 1
- Oxford Bookworms Starter
- Cambridge English Readers Level 1

---`,
    },
    {
        id: 'les-1-0-3',
        chapterId: 'ch-1-0',
        lessonNumber: 2,
        title: '0.2 Criterios de avance a Volumen II',
        description: 'Gates mínimos para no avanzar sobre arena.',
        mode: 'ACQUIRE',
        order: 2,
        estimatedMinutes: 10,
        content: `### 📊 Criterios de Avance a Volumen II

| Métrica | Objetivo Mínimo | Cómo Medir |
| --- | --- | --- |
| Test diagnóstico | ≥70% | Quiz IA al final del volumen |
| Chunks memorizados | 200+ | Anki mature cards |
| WPM Speaking | ≥60 | Grabación 2 min + conteo |
| Error rate | ≤25% | Transcripción + corrección |
| Horas input | 50+ | Tracker automático |
| Días consecutivos | 30+ | Streak counter |

**⚠️ NO avances sin cumplir estos criterios. Construirás sobre arena.**`,
    },

    // ========== CHAPTER 1 - PRONUNCIACIÓN ==========
    {
        id: 'les-1-1-1',
        chapterId: 'ch-1-1',
        lessonNumber: 1,
        title: '1.1 Sonidos Críticos (Minimal Pairs)',
        description: 'Vocales y consonantes críticas para hispanohablantes.',
        mode: 'FORGE',
        order: 0,
        estimatedMinutes: 40,
        content: `#### 1.1 Sonidos Críticos (Minimal Pairs)

**Meta: 90% de precisión en discriminación auditiva**

**Vocales problemáticas:**

- /ɪ/ vs /iː/ (ship vs sheep, bit vs beat)
- /æ/ vs /ʌ/ (cat vs cut, bat vs but)
- /ɒ/ vs /ɔː/ (BrE: hot vs caught)
- /e/ vs /eɪ/ (bed vs bait)

**Consonantes críticas:**

- /θ/ vs /s/ vs /t/ (think, sink, tink)
- /ð/ vs /d/ vs /z/ (they, day, Zay)
- /v/ vs /w/ vs /b/ (vine, wine, bine)
- /r/ vs /l/ (right, light, rice, lice)
- /ŋ/ vs /n/ (sing, sin)

**Recursos tecnológicos:**

- Apps con ASR: ELSA Speak, Pronunciation Coach
- Praat software para visualización de formantes
- Minimal pairs drills en Anki (con audio)

**🎮 ACTIVIDADES EN LA APP (IA Gemini):**

**Minijuego: Speed Pairs**

\`\`\`
[La app muestra audio]
🔊 "ship" o "sheep"?
[Tienes 0.5s para tocar la palabra correcta]
[Si aciertas: +10 puntos, siguiente]
[Si fallas: Repetición inmediata + explicación]
\`\`\`

**Quiz Adaptativo:**

- IA genera 20 pares basados en TUS errores anteriores
- Si fallas /æ/ vs /ʌ/ repetidamente → más ejercicios de ese par
- Objetivo: 90% accuracy antes de pasar al siguiente sonido

**Drill Militar (ver DRILLS-MILITARES.md):**

- **Cantidad mínima:** 50 pares mínimos/día
- **Velocidad objetivo:** <1s de respuesta
- **Técnica:** Discriminación → Producción → Verificación ASR

**📺 VIDEO RECOMENDADO:**

- YouTube: "Rachel's English - Sounds: /ɪ/ vs /iː/"
- Hacer shadowing del video completo 3x`,
    },
    {
        id: 'les-1-1-2',
        chapterId: 'ch-1-1',
        lessonNumber: 2,
        title: '1.2 Ritmo: Stress de Palabra y Frase',
        description: 'Word stress patterns y sentence stress.',
        mode: 'FORGE',
        order: 1,
        estimatedMinutes: 25,
        content: `#### 1.2 Ritmo: Stress de Palabra y Frase

**Word stress patterns:**
- OOo: 'PHOto, 'SISter, 'TAble
- oOO: to'DAY, be'GIN, ar'RIVE
- Oo'O: reCORD (v) vs 'REcord (n)
- oOoo: po'TAto, to'MAto

**Sentence stress:**
- Content words: Stressed (nouns, verbs, adj, adv)
- Function words: Unstressed (articles, prep, aux)
- Ejemplos contrastivos:
  - "I WANT to GO HOME" (normal)
  - "I want to go HOME" (énfasis en destino)
  - "I want to GO home" (énfasis en acción)

**Actividades:**
  - "I WANT to GO HOME" (normal)
  - "I want to go HOME" (énfasis en destino)
  - "I want to GO home" (énfasis en acción)`,
    },
    {
        id: 'les-1-1-3',
        chapterId: 'ch-1-1',
        lessonNumber: 3,
        title: '1.3 Entonación Básica',
        description: 'Rising y falling intonation.',
        mode: 'FORGE',
        order: 2,
        estimatedMinutes: 20,
        content: `#### 1.3 Entonación Básica

**Rising intonation** (preguntas yes/no):

- "Are you ready↗?"
- "Is this your book↗?"

**Falling intonation** (statements, wh-questions):

- "I'm from Peru↘"
- "What's your name↘?"

**Recursos:**

- Connected Speech app
- British Council pronunciation resources
- YouTube: Rachel's English, BBC Pronunciation`,
    },
    {
        id: 'les-1-1-4',
        chapterId: 'ch-1-1',
        lessonNumber: 4,
        title: '1.4 IPA Básico (10 Símbolos Esenciales)',
        description: '10 símbolos IPA críticos para hispanohablantes.',
        mode: 'ACQUIRE',
        order: 3,
        estimatedMinutes: 20,
        content: `#### 1.4 IPA Básico (10 Símbolos Esenciales) ← **NUEVO**

**¿Por qué IPA?**

- Herramienta de decodificación (saber cómo pronunciar palabras nuevas)
- No memorizar todo el alfabeto, solo 10 símbolos críticos
- Útil en diccionarios y apps

**Los 10 símbolos IPA esenciales para hispanohablantes:**

**Consonantes (6):**

1. **/ʃ/** = **sh** en "ship", "fish", "sugar"
2. **/tʃ/** = **ch** en "chip", "church", "match"
3. **/dʒ/** = **j** en "judge", "age", "bridge"
4. **/ŋ/** = **ng** en "sing", "long", "thinking"
5. **/θ/** = **th** sin voz en "think", "bath", "three"
6. **/ð/** = **th** con voz en "this", "father", "weather"

**Vocales (4):**

7. **/ə/** = **schwa** (sonido neutro) en "about", "banana"
8. **/ɜː/** = **er** largo en "bird", "word", "learn"
9. **/æ/** = **a** corta en "cat", "bad", "apple"
10. **/ɪ/** = **i** corta en "sit", "big", "fish"

**Cómo usarlo:**

- Al ver palabra nueva → Buscar en diccionario
- Leer transcripción IPA → Saber pronunciación exacta
- Ejemplo: "enough" → /ɪˈnʌf/ (no "enow")

**No necesitas más por ahora.** Estos 10 cubren 80% de las confusiones.`,
    },

    // ========== CHAPTER 2 - GRAMÁTICA ==========
    {
        id: 'les-1-2-1',
        chapterId: 'ch-1-2',
        lessonNumber: 1,
        title: '2.1 Pronombres + "to be"',
        description: 'Pronouns + to be (present) + drills militares.',
        mode: 'FORGE',
        order: 0,
        estimatedMinutes: 35,
        content: `#### 2.1 Pronombres + "to be"

**Pronouns:**

| Subject | Object | Possessive Adj | Possessive Pron | Reflexive  |
| ------- | ------ | -------------- | --------------- | ---------- |
| I       | me     | my             | mine            | myself     |
| you     | you    | your           | yours           | yourself   |
| he      | him    | his            | his             | himself    |
| she     | her    | her            | hers            | herself    |
| it      | it     | its            | -               | itself     |
| we      | us     | our            | ours            | ourselves  |
| they    | them   | their          | theirs          | themselves |

**To be (present):**

- I am / I'm
- You are / You're
- He/She/It is / He's/She's/It's
- We are / We're
- They are / They're

**Negation:** am not / isn't / aren't
**Questions:** Am I? / Is he? / Are they?

**🎯 DRILLS MILITARES (Obligatorio):**

**Pattern Drill (100 repeticiones/día):**

\`\`\`
I am → I'm
You are → You're
He is → He's
She is → She's
It is → It's
We are → We're
They are → They're
[Repetir ciclo 15x]
\`\`\`

**Transformation Drill (50 repeticiones/día):**

\`\`\`
Affirmative → Negative → Question
"I am a student" → "I am not a student" → "Am I a student?"
"She is here" → "She is not here" → "Is she here?"
[Hacer con cada pronombre]
\`\`\`

**Substitution Drill (50 repeticiones/día):**

\`\`\`
"I am happy" → (she) → "She is happy"
"She is happy" → (tired) → "She is tired"
"She is tired" → (they) → "They are tired"
[Continuar intercambiando sujeto y complemento]
\`\`\`

**🎮 ACTIVIDAD EN LA APP:**

\`\`\`
IA: "Complete: ___ am a doctor."
Tú: "I"
IA: "✅ Now negative: I ___ ___ a doctor."
Tú: "am not"
IA: "✅ Now question: ___ I a doctor?"
Tú: "Am"  
IA: "✅ 3/3! Speed round: 10 in 30 seconds..."
\`\`\`

**📚 RECURSO EXTERNO:**

- Documento: "Pronombres Personales" de Antonio (revisar)
- BBC Learning English: "The Grammar Gameshow - Pronouns"`,
    },
    {
        id: 'les-1-2-2',
        chapterId: 'ch-1-2',
        lessonNumber: 2,
        title: '2.2 Artículos Básicos (a/an/the/Ø)',
        description: 'Uso inicial + errores comunes.',
        mode: 'FORGE',
        order: 1,
        estimatedMinutes: 25,
        content: `#### 2.2 Artículos Básicos (a/an/the/Ø)

**Uso inicial:**

- **a/an**: Primera mención, singular contable
  - "I have **a** book"
  - "She's **an** engineer"
- **the**: Mención específica o segunda vez
  - "The book is on the table"
  - "The sun is bright"
- **Ø (zero article)**: Plurales generales, incontables
  - "I like Ø dogs"
  - "Ø water is important"

**Common mistakes bank:**

- ❌ "I am student" → ✅ "I am a student"
- ❌ "The dogs are nice" (en general) → ✅ "Dogs are nice"`,
    },
    {
        id: 'les-1-2-3',
        chapterId: 'ch-1-2',
        lessonNumber: 3,
        title: '2.3 SVO y Preguntas Mínimas',
        description: 'Estructura SVO y preguntas wh + do/does.',
        mode: 'FORGE',
        order: 2,
        estimatedMinutes: 25,
        content: `#### 2.3 SVO y Preguntas Mínimas

**Estructura SVO:**

- Subject + Verb + Object
- "I eat pizza"
- "She reads books"
- "They play football"

**Wh-questions básicas:**

- **What** is this? / What do you do?
- **Where** are you from? / Where is the bank?
- **Who** is that? / Who are you?
- **When** is your birthday?
- **How** are you? / How old are you?

**Do/Does questions:**

- Do you like coffee?
- Does he speak English?
- Do they live here?`,
    },
    {
        id: 'les-1-2-4',
        chapterId: 'ch-1-2',
        lessonNumber: 4,
        title: '2.4 Imperativos, There is/are, Negación',
        description: 'Comandos, existencia, negación simple.',
        mode: 'FORGE',
        order: 3,
        estimatedMinutes: 20,
        content: `#### 2.4 Imperativos, There is/are, Negación

**Imperativos:**

- "Open the door"
- "Don't smoke here"
- "Please sit down"
- "Let's go!"

**There is/are:**

- There is a book (singular)
- There are three books (plural)
- Is there a bank near here?
- Are there any questions?

**Negación simple:**

- I don't know
- He doesn't like it
- They aren't ready
- I can't come`,
    },

    // ========== CHAPTER 3 - CHUNKS ==========
    {
        id: 'les-1-3-1',
        chapterId: 'ch-1-3',
        lessonNumber: 1,
        title: '3.1 Presentación y Supervivencia (200 chunks)',
        description: 'Greetings, introductions, survival y courtesy chunks.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 30,
        content: `#### 3.1 Presentación y Supervivencia (200 chunks)

**Greetings & Introductions:**

- Nice to meet you
- How are you doing?
- I'm fine, thanks. And you?
- What's your name?
- Where are you from?
- I'm from [country]
- I live in [city]

**Classroom/Street survival:**

- Excuse me
- Sorry, I don't understand
- Could you repeat that?
- How do you say ___ in English?
- What does ___ mean?
- Can you speak more slowly?
- Where is the ___?
- How much is this?

**Courtesy chunks:**

- Thank you / Thanks a lot
- You're welcome
- I'm sorry
- No problem
- Here you are
- After you`,
    },
    {
        id: 'les-1-3-2',
        chapterId: 'ch-1-3',
        lessonNumber: 2,
        title: '3.2 Frases de Control Conversacional (CRÍTICO)',
        description: 'Frases para mantener conversación y ganar tiempo.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 25,
        content: `#### 3.2 Frases de Control Conversacional (CRÍTICO)

Estas frases son **oro puro** para autonomía comunicativa:

**Clarification:**

- "Sorry, I didn't catch that"
- "Do you mean ___?"
- "Let me check if I understood..."
- "So you're saying that ___?"

**Self-correction:**

- "Let me try again"
- "What I mean is ___"
- "I mean to say ___"
- "Actually, ___"

**Apologizing/Filling time:**

- "Just a second..."
- "Give me a moment..."
- "Hold on, I'm thinking..."`,
    },
    {
        id: 'les-1-3-3',
        chapterId: 'ch-1-3',
        lessonNumber: 3,
        title: '3.3 Classroom Language',
        description: 'Lenguaje de clase: instrucciones y preguntas típicas.',
        mode: 'ACQUIRE',
        order: 2,
        estimatedMinutes: 20,
        content: `#### 3.3 Classroom Language ← **NUEVO**

**Instructions you'll hear:**

- "Open your book to page ___"
- "Turn to page ___"
- "Work in pairs / groups of three"
- "Read the text silently"
- "Listen and repeat"
- "Complete the exercise"
- "Check your answers"
- "Hand in your homework"

**What you'll say:**

- "Can you repeat that, please?"
- "I don't understand"
- "How do you spell that?"
- "What page are we on?"
- "Can I go to the bathroom?"
- "I forgot my book"
- "I've finished"
- "Is this correct?"

---`,
    },
    {
        id: 'les-1-3-4',
        chapterId: 'ch-1-3',
        lessonNumber: 4,
        title: '3.4 Time-buying y Requesting',
        description: 'Frases para ganar tiempo y pedir cosas.',
        mode: 'ACQUIRE',
        order: 3,
        estimatedMinutes: 10,
        content: `**Time-buying:**

- "Let me think..."
- "How can I put it..."
- "Well, ___"
- "You know, ___"

**Requesting:**

- "Could you ___?"
- "Would you mind ___ing?"
- "I'd like to ___"`,
    },
    {
        id: 'les-1-3-5',
        chapterId: 'ch-1-3',
        lessonNumber: 5,
        title: '3.5 High-Frequency Verbs in Chunks (No aislados)',
        description: 'Verbos de alta frecuencia en chunks.',
        mode: 'ACQUIRE',
        order: 4,
        estimatedMinutes: 25,
        content: `#### 3.5 High-Frequency Verbs in Chunks (No aislados)

**BE chunks:**

- be careful, be quiet, be ready
- be on time, be late
- be good at, be interested in

**HAVE chunks:**

- have breakfast/lunch/dinner
- have a good time
- have a problem
- have to (obligation)

**GET chunks:**

- get up, get ready
- get home, get there
- get a job
- get angry/tired

**MAKE/DO chunks:**

- make a mistake
- make friends
- make progress
- do homework
- do the shopping
- do your best`,
    },

    // ========== CHAPTER 4 - LISTENING ==========
    {
        id: 'les-1-4-1',
        chapterId: 'ch-1-4',
        lessonNumber: 1,
        title: '4.1 Microdiálogos Ultra Claros',
        description: 'BBC/VOA/British Council + técnica de trabajo.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 30,
        content: `#### 4.1 Microdiálogos Ultra Claros

**Fuentes:**

- BBC Learning English (The English We Speak)
- VOA Learning English (Let's Learn English)
- British Council (Elementary Podcasts)

**Técnica de trabajo:**

1. **Primera escucha**: Gist (idea general)
2. **Segunda escucha**: Detalles específicos (3-5 puntos)
3. **Tercera escucha**: Transcripción parcial (10-20s)
4. **Cuarta escucha**: Shadowing (repetir inmediatamente)`,
    },
    {
        id: 'les-1-4-2',
        chapterId: 'ch-1-4',
        lessonNumber: 2,
        title: '4.2 Dictado Parcial (10-20 segundos)',
        description: 'Progresión 5s → 20s y método de dictado.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 25,
        content: `#### 4.2 Dictado Parcial (10-20 segundos)

**Progresión:**

- Semana 1-2: 5 segundos, velocidad 0.75x
- Semana 3-4: 10 segundos, velocidad 0.75x
- Semana 5-6: 15 segundos, velocidad normal
- Semana 7-8: 20 segundos, velocidad normal

**Método:**

- Escuchar → Pausar → Escribir
- Comparar con transcripción
- Identificar errores sistemáticos
- Re-escuchar enfocándose en errores`,
    },
    {
        id: 'les-1-4-3',
        chapterId: 'ch-1-4',
        lessonNumber: 3,
        title: '4.3 Reconocimiento: Distinguir Sonidos y Palabras',
        description: 'Minimal pairs listening + connected speech awareness.',
        mode: 'ACQUIRE',
        order: 2,
        estimatedMinutes: 20,
        content: `#### 4.3 Reconocimiento: Distinguir Sonidos y Palabras

**Minimal pairs listening:**

- 50 pares por semana
- Precisión objetivo: >85%
- Track de errores en Anki

**Connected speech awareness:**

- "Want to" → /ˈwɑnə/ (wanna)
- "Going to" → /ˈgɒnə/ (gonna)
- "Got to" → /ˈgɒtə/ (gotta)
- "Kind of" → /ˈkaɪndə/ (kinda)`,
    },

    // ========== CHAPTER 5 - OUTPUT ==========
    {
        id: 'les-1-5-1',
        chapterId: 'ch-1-5',
        lessonNumber: 1,
        title: '5.1 Substitution Drills (Plantillas)',
        description: 'Plantillas + velocity drill.',
        mode: 'PERFORM',
        order: 0,
        estimatedMinutes: 25,
        content: `#### 5.1 Substitution Drills (Plantillas)

**Ejemplo de drill:**

- Template: "I like ___ because ___"
- Substitutions (100x en 10 min):
  1. I like coffee because it's strong
  2. I like tea because it's relaxing
  3. I like water because it's healthy
  4. [continuar...]

**Velocity drill:**

- 20 sustituciones en 2 minutos
- Sin pausas >2 segundos
- Corrección inmediata si error`,
    },
    {
        id: 'les-1-5-2',
        chapterId: 'ch-1-5',
        lessonNumber: 2,
        title: '5.2 Roleplays de 60–90s (Guion flexible)',
        description: 'Café, direcciones, presentarse + criterio.',
        mode: 'PERFORM',
        order: 1,
        estimatedMinutes: 30,
        content: `#### 5.2 Roleplays de 60-90s con Guion Flexible

**Situación 1: En un café**

- Greet → Order → Ask price → Pay → Thank

**Situación 2: Preguntar direcciones**

- Excuse me → Ask → Clarify → Thank

**Situación 3: Presentarse**

- Hi → Name → From → Do → Nice to meet you

**Criterio:**

- Fluidez >70%
- Latencia <3s
- Errores críticos: 0-2`,
    },
    {
        id: 'les-1-5-3',
        chapterId: 'ch-1-5',
        lessonNumber: 3,
        title: '5.3 Grabación diaria + corrección automática',
        description: 'Protocolo: grabar, transcribir, corregir, Anki, regrabar.',
        mode: 'PERFORM',
        order: 2,
        estimatedMinutes: 25,
        content: `#### 5.3 Grabación Diaria + Corrección Automática

**Protocolo:**

1. Grabar task (60-90s)
2. Autotranscribir (Whisper AI / Otter.ai)
3. Identificar 2-3 errores críticos
4. Corregir en Anki
5. Re-grabar al día siguiente

**Máximo de errores por sesión:** 2-3 (foco quirúrgico)

**🎮 ACTIVIDAD EN LA APP (Roleplay IA):**

\`\`\`
IA: "You're at a coffee shop. I'm the waiter. GO!"
IA: "Hello! What can I get for you today?"
Tú: "Hi, I would like a coffee please"
IA: "Sure! Regular or large?"
Tú: "Large please"
IA: "That's £2.50. Anything else?"
Tú: "No, thank you"
IA: "✅ Completed! Errors: 0 | Fluency: 78% | Latency: 2.1s"
\`\`\``,
    },

    // ========== CHAPTER 6 - TOOLKIT ==========
    {
        id: 'les-1-6-1',
        chapterId: 'ch-1-6',
        lessonNumber: 1,
        title: '6.1 Toolkit, errores y cierre',
        description: 'Checklist CEFR A1, errores comunes y test final.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 15,
        content: `---

## 📦 TOOLKIT VOLUMEN I (A0→A1)

### Checklist de Competencias (CEFR A1)

**Listening:**

- [ ] Puedo entender instrucciones simples
- [ ] Puedo entender saludos y presentaciones
- [ ] Puedo distinguir pares mínimos básicos

**Speaking:**

- [ ] Puedo presentarme (nombre, origen, ocupación)
- [ ] Puedo pedir cosas simples
- [ ] Puedo hacer preguntas básicas

**Criterio de avance:** ≥80% marcados

---

### Top 10 Errores A1 Hispanohablantes

| # | Error                | Corrección       |
| - | -------------------- | ----------------- |
| 1 | "I am agree"         | "I agree"         |
| 2 | "She have"           | "She has"         |
| 3 | "I am student"       | "I am a student"  |
| 4 | "He don't"           | "He doesn't"      |
| 5 | Ship/Sheep confusion | Minimal pairs 50x |

---

### Test Final Volumen I

**Puntuación mínima:** 70% para pasar a Volumen II

**Si no pasas:** Repetir semanas 7-8 con foco en áreas débiles

---

**FIN DE VOLUMEN I**

**Siguiente:** VOLUMEN II — A1→A2`,
    },
];
