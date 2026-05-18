// ============================================
// VOLUME 3 - COMPLETE SEED DATA
// A2→B1: Independencia y Narrativa
// CONTENT COPIED FROM API SEED ENDPOINT
// ============================================

import { Timestamp } from 'firebase/firestore';

export const COURSE_ID = 'en';
export const ADMIN_USER_ID = 'system';

export const getVolumeData = (now: Timestamp) => ({
    id: 'vol-3',
    courseId: COURSE_ID,
    volumeNumber: 3,
    title: 'VOLUMEN III — A2→B1: Independencia y Narrativa',
    description: 'Duración estimada: 16-20 semanas | Total: ~240 horas',
    contentMode: 'markdown' as const,
    content: '',
    cefrLevelStart: 'A2' as const,
    cefrLevelEnd: 'B1' as const,
    estimatedWeeks: 18,
    estimatedHoursPerDay: 2,
    objectives: [
        'Dominar pasado (past simple, marcadores temporales, used to / would)',
        'Usar modales base con función comunicativa (can/could/should/must/might/may)',
        'Instalar narrativa: contar experiencias con detalles y coherencia',
        'Adquirir phrasal verbs de supervivencia (top 50) en contexto',
        'Sostener listening real controlado con metodología 80/20',
        'Producir writing práctico (narración + opinión) con feedback asistido por IA',
    ],
    status: 'published' as const,
    order: 3,
    createdAt: now,
    updatedAt: now,
    createdBy: ADMIN_USER_ID,
});

export const CHAPTERS = [
    { id: 'ch-3-0', chapterNumber: 10, title: 'Cap. 10 — Setup y Gates (Volumen III)', description: 'Herramientas, funciones IA y criterios de avance.', order: 0 },
    { id: 'ch-3-1', chapterNumber: 11, title: 'Cap. 11: Pasado sin Colapsar', description: 'Past simple, marcadores temporales y hábitos pasados.', order: 1 },
    { id: 'ch-3-2', chapterNumber: 12, title: 'Cap. 12: Modales Base (Función Comunicativa)', description: 'Can/Could, Should/Ought to, Must/Have to, Might/May.', order: 2 },
    { id: 'ch-3-3', chapterNumber: 13, title: 'Cap. 13: Listening Real Controlado', description: 'Podcasts y toma de notas para entender narrativas simples.', order: 3 },
    { id: 'ch-3-4', chapterNumber: 14, title: 'Cap. 14: Phrasal Verbs de Supervivencia', description: 'Top 50 y estrategia de aprendizaje en contexto.', order: 4 },
    { id: 'ch-3-5', chapterNumber: 15, title: 'Cap. 15: Writing Práctico II', description: 'Narración corta y estructura opinión + razón.', order: 5 },
    { id: 'ch-3-6', chapterNumber: 16, title: 'Cap. 16 — Toolkit Volumen III (A2→B1)', description: 'Checklist CEFR B1, errores frecuentes y test final.', order: 6 },
];

export const LESSONS = [
    // ========== CHAPTER 0 - SETUP ==========
    {
        id: 'les-3-0-1',
        chapterId: 'ch-3-0',
        lessonNumber: 0,
        title: '10.0 Introducción',
        description: 'Vista general del volumen.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 5,
        content: `## 📘 VOLUMEN III — A2→B1: Independencia y Narrativa
**Duración estimada: 16-20 semanas | Total: ~240 horas**

---`,
    },
    {
        id: 'les-3-0-2',
        chapterId: 'ch-3-0',
        lessonNumber: 1,
        title: '10.1 Herramientas e Integración IA',
        description: 'Stack, funciones IA y recursos del nivel.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 25,
        content: `### 🔧 HERRAMIENTAS E INTEGRACIÓN IA

| Herramienta | Propósito | Obligatorio |
|-------------|-----------|-------------|
| **Anki + FSRS** | Phrasal verbs, past tenses | ✅ SÍ |
| **Language Reactor** | Series con subtítulos duales | ✅ SÍ |
| **ChatGPT/Claude** | Corrección de writing | ✅ SÍ |
| **The Enforcer App** | Roleplays IA, quizzes | ✅ SÍ |

#### 🤖 Funciones IA en Este Volumen

**Roleplay de Narración:**
\`\`\`
IA: "Tell me about your last vacation. Use past tense."
Tú: "Last year I go to Spain..."
IA: "⚠️ 'go' should be 'went'. Try again."
Tú: "Last year I went to Spain and visited Barcelona."
IA: "✅ Great! Now add more details - what did you see?"
\`\`\`

**Quiz Adaptativo Phrasal Verbs:**
- IA detecta cuáles phrasal verbs confundes
- Genera más ejercicios de esos específicos
- Tracking de progreso por phrasal verb

#### 📚 Recursos Este Nivel

**YouTube:**
- English with Lucy (Phrasal verbs)
- Papa Teach Me (Grammar stories)
- EngVid (Past tenses)

**Series Recomendadas (con subtítulos ingleses):**
- Friends (clásico, vocabulario cotidiano)
- Modern Family (familia, humor)
- The Office US (trabajo, conversacional)

**Podcasts:**
- All Ears English
- Espresso English

---`,
    },
    {
        id: 'les-3-0-3',
        chapterId: 'ch-3-0',
        lessonNumber: 2,
        title: '10.2 Criterios de Avance a Volumen IV',
        description: 'Gates mínimos para avanzar.',
        mode: 'ACQUIRE',
        order: 2,
        estimatedMinutes: 10,
        content: `### 📊 Criterios de Avance a Volumen IV

| Métrica | Objetivo Mínimo |
|---------|-----------------|
| Test diagnóstico | ≥80% |
| Chunks memorizados | 600+ |
| WPM Speaking | ≥100 |
| Error rate | ≤15% |
| Horas input | 200+ |
| Phrasal verbs | 50+ dominados |

---`,
    },

    // ========== CHAPTER 1 - PASADO ==========
    {
        id: 'les-3-1-1',
        chapterId: 'ch-3-1',
        lessonNumber: 1,
        title: '11.1 Past Simple (Regulares/Irregulares de Alta Frecuencia)',
        description: 'Regulares, pronunciación -ed e irregulares esenciales.',
        mode: 'FORGE',
        order: 0,
        estimatedMinutes: 45,
        content: `#### 11.1 Past Simple (Regulares/Irregulares de Alta Frecuencia)

**Regular verbs (-ed):**
- work → worked
- play → played
- study → studied
- stop → stopped (doubling)

**Pronunciation of -ed:**
- /t/: worked, stopped, watched
- /d/: played, lived, enjoyed
- /ɪd/: wanted, needed, started

**Top 100 irregular verbs (memorizar como chunks):**

**Essential irregulars:**
- be → was/were
- have → had
- do → did
- go → went
- get → got
- make → made
- take → took
- come → came
- see → saw
- know → knew
- think → thought
- say → said
- give → gave
- find → found
- tell → told
- leave → left
- feel → felt
- bring → brought
- begin → began
- keep → kept
- write → wrote
- stand → stood
- hear → heard
- let → let
- mean → meant
- set → set
- meet → met
- run → ran
- pay → paid
- sit → sat
- speak → spoke
- lie → lay
- lead → led
- read → read /red/
- grow → grew
- lose → lost
- fall → fell
- send → sent
- build → built
- understand → understood
- draw → drew
- break → broke
- spend → spent
- cut → cut
- rise → rose
- drive → drove
- buy → bought
- wear → wore
- choose → chose
- seek → sought
- throw → threw
- catch → caught
- deal → dealt

**Anki system:**
- Infinitive → Past → Spanish → Frase
- Audio con pronunciación
- Imágenes contextuales
- 20 nuevos/semana, 50 review/día

**Form:**
- Affirmative: Subject + verb-ed/irregular
- Negative: didn't + infinitive
- Question: Did + subject + infinitive?

**Common mistakes:**
- ❌ "I didn't went" → ✅ "I didn't go"
- ❌ "Did you saw?" → ✅ "Did you see?"
- ❌ "He goed" → ✅ "He went"`,
    },
    {
        id: 'les-3-1-2',
        chapterId: 'ch-3-1',
        lessonNumber: 2,
        title: '11.2 Marcadores Temporales (Critical for Fluency)',
        description: 'Marcadores y posición; drilling de velocidad.',
        mode: 'FORGE',
        order: 1,
        estimatedMinutes: 25,
        content: `#### 11.2 Marcadores Temporales (Critical for Fluency)

**Past time markers:**
- yesterday (ayer)
- last night/week/month/year
- ___ ago (two days ago, a week ago)
- in 2020, in January
- when I was young
- the other day

**Placement:**
- Usually at the end: "I went to London **last year**"
- Sometimes at the start: "**Yesterday**, I saw John"

**Drilling:**
- 50 frases con marcadores diferentes
- Velocity: 25 frases en 3 minutos
- Sin repetir marcadores`,
    },
    {
        id: 'les-3-1-3',
        chapterId: 'ch-3-1',
        lessonNumber: 3,
        title: '11.3 Used to / Would (Hábitos Pasados)',
        description: 'Hábitos vs estados; diferencias críticas.',
        mode: 'FORGE',
        order: 2,
        estimatedMinutes: 35,
        content: `#### 11.3 Used to / Would (Hábitos Pasados) ← **NUEVO**

**Used to (hábitos/estados pasados que ya no existen):**

**Form:**
- Affirmative: used to + infinitive
- Negative: didn't use to + infinitive
- Question: Did + subject + use to + infinitive?

**Uses:**
- Past habits: "I used to play football every day" (ya no juego)
- Past states: "I used to live in Lima" (ya no vivo allí)
- Past facts: "There used to be a cinema here" (ya no existe)

**Would (hábitos pasados - solo acciones repetidas, NO estados):**

**Form:** would + infinitive

**Uses - SOLO acciones repetidas:**
- "Every summer, we would go to the beach"
- "My grandmother would tell me stories"
- "He would always arrive late"

**CRITICAL difference:**
- ❌ "I would live in Lima" → ✅ "I used to live in Lima"
  - (States need "used to", NOT "would")
- ✅ "I would visit my grandparents every weekend"
  - (Repeated actions can use "would")

**Both possible (repeated actions):**
- "I used to play tennis" = "I would play tennis"
- "We used to go hiking" = "We would go hiking"

**Common mistakes:**
- ❌ "I used to living" → ✅ "I used to live"
- ❌ "I use to play" (present) → ✅ "I used to play" (past)
- ❌ "Did you used to smoke?" → ✅ "Did you use to smoke?"
- ❌ "I would be happy" (state) → ✅ "I used to be happy"

**Drilling (100 frases/semana):**
- Create 25 sentences about YOUR past habits
- Transform "used to" → "would" (only if action, not state)
- Rapid Q&A: "Did you use to play sports?" → "Yes, I used to play..."
- Compare: "I used to smoke" (quit) vs "I smoked yesterday" (one time)

**Anki cards:**
- Front: Childhood habit (Spanish)
- Back: English sentence with "used to"
- Example: "Jugaba fútbol todos los días" → "I used to play football every day"`,
    },

    // ========== CHAPTER 2 - MODALES ==========
    {
        id: 'les-3-2-1',
        chapterId: 'ch-3-2',
        lessonNumber: 1,
        title: '12.1 Can/Could',
        description: 'Habilidad, permiso, requests y posibilidad.',
        mode: 'FORGE',
        order: 0,
        estimatedMinutes: 25,
        content: `#### 12.1 Can/Could

**Can (habilidad, permiso informal):**
- Ability: "I can swim"
- Permission: "Can I use your phone?"
- Request: "Can you help me?"
- Possibility: "It can be cold in winter"

**Could (habilidad pasada, permiso formal, sugerencia):**
- Past ability: "I could swim when I was 5"
- Polite request: "Could you open the window?"
- Suggestion: "We could go to the cinema"
- Possibility: "It could rain tomorrow"

**Can't/Couldn't (impossibilidad, prohibición):**
- "I can't speak French"
- "You can't park here"
- "I couldn't sleep last night"`,
    },
    {
        id: 'les-3-2-2',
        chapterId: 'ch-3-2',
        lessonNumber: 2,
        title: '12.2 Should/Ought to (Consejos)',
        description: 'Consejos y recomendación; forma negativa.',
        mode: 'FORGE',
        order: 1,
        estimatedMinutes: 20,
        content: `#### 12.2 Should/Ought to (Consejos)

**Should (recomendación, consejo):**
- "You should study more"
- "We should leave now"
- "Should I call her?"

**Shouldn't (consejo negativo):**
- "You shouldn't smoke"
- "He shouldn't drive so fast"

**Ought to (igual a should, más formal):**
- "You ought to see a doctor"
- "We ought to apologize"`,
    },
    {
        id: 'les-3-2-3',
        chapterId: 'ch-3-2',
        lessonNumber: 3,
        title: '12.3 Must/Have to (Obligación)',
        description: 'Obligación interna vs externa; prohibición.',
        mode: 'FORGE',
        order: 2,
        estimatedMinutes: 30,
        content: `#### 12.3 Must/Have to (Obligación)

**Must (obligación interna, deducción lógica):**
- Internal obligation: "I must study" (yo lo decido)
- Logical deduction: "He must be tired" (seguro)
- Prohibition: "You mustn't smoke here"

**Have to (obligación externa):**
- External obligation: "I have to work" (es requerido)
- Past: "I had to go"
- Future: "I'll have to call"
- Question: "Do you have to work?"
- Negative: "You don't have to come" (no es necesario)

**CRITICAL difference:**
- "You mustn't smoke" = prohibición (no puedes)
- "You don't have to smoke" = no necesario (puedes si quieres)`,
    },
    {
        id: 'les-3-2-4',
        chapterId: 'ch-3-2',
        lessonNumber: 4,
        title: '12.4 Might/May (Posibilidad)',
        description: 'Posibilidad vs permiso formal; escala de probabilidad.',
        mode: 'FORGE',
        order: 3,
        estimatedMinutes: 25,
        content: `#### 12.4 Might/May (Posibilidad)

**Might (posibilidad, menos seguro):**
- "It might rain" (tal vez, no estoy seguro)
- "I might go to the party"
- "She might be at home"

**May (posibilidad, permiso formal):**
- Possibility: "It may be true"
- Permission: "May I come in?"
- "You may leave now"

**Probability scale:**
- Must (95%): "He must be rich" (tiene Ferrari)
- Should/Ought to (75%): "She should be home"
- May/Might/Could (50%): "It might rain"
- Can't (5%): "He can't be 90" (se ve joven)

---`,
    },

    // ========== CHAPTER 3 - LISTENING ==========
    {
        id: 'les-3-3-1',
        chapterId: 'ch-3-3',
        lessonNumber: 1,
        title: '13.1 Podcasts Lentos, Entrevistas Simples',
        description: 'Recursos y metodología 80/20.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 25,
        content: `#### 13.1 Podcasts Lentos, Entrevistas Simples

**Recursos recomendados:**
- **6 Minute English** (BBC): Temas variados, velocidad controlada
- **The English We Speak** (BBC): Frases idiomáticas, 3 min
- **Luke's English Podcast**: Conversacional, clear accent
- **Culips English Podcast**: Intermediate, cultural topics
- **All Ears English**: American accent, daily situations

**Metodología 80/20:**
- 80% del tiempo: listening comprensivo (con transcripción)
- 20% del tiempo: listening intensivo (dictado, análisis)

**Progressive challenge:**
- Semana 1-4: 0.85x speed, transcripción visible
- Semana 5-8: normal speed, transcripción después
- Semana 9-12: normal speed, sin transcripción
- Semana 13+: 1.1x speed challenge`,
    },
    {
        id: 'les-3-3-2',
        chapterId: 'ch-3-3',
        lessonNumber: 2,
        title: '13.2 Nota Rápida: Idea Principal + 3 Detalles',
        description: 'Cornell adapted y speed note-taking.',
        mode: 'ACQUIRE',
        order: 1,
        estimatedMinutes: 20,
        content: `#### 13.2 Nota Rápida: Idea Principal + 3 Detalles

**Cornell Note-Taking adapted:**

**Durante el listening:**
1. Idea principal (1 frase)
2. 3 detalles clave (bullets)
3. 1 opinión personal o pregunta

**Ejemplo:**
\`\`\`
Main idea: Benefits of learning languages
Details:
- Improves memory and cognitive function
- Enhances career opportunities
- Allows cultural understanding

Question: How long to become fluent?
\`\`\`

**Speed note-taking:**
- Tomar notas mientras escuchas (no pausar)
- Usar abreviaturas personales
- Resumir oralmente después (60s)

---`,
    },

    // ========== CHAPTER 4 - PHRASAL VERBS ==========
    {
        id: 'les-3-4-1',
        chapterId: 'ch-3-4',
        lessonNumber: 1,
        title: '14.1 Essential Phrasal Verbs (Top 50)',
        description: 'Listas esenciales por dominio y frecuencia.',
        mode: 'FORGE',
        order: 0,
        estimatedMinutes: 35,
        content: `#### 14.1 Essential Phrasal Verbs (Top 50)

**Los phrasal verbs son CRÍTICOS pero PELIGROSOS:**
- No intentes aprenderlos todos (hay >5000)
- Enfócate en los más frecuentes (top 100)
- Aprende en contexto + collocations
- Muchos son idiomáticos (significado no literal)

**Daily routine:**
- **get up** (levantarse): "I get up at 7"
- **wake up** (despertarse): "I woke up late"
- **get dressed** (vestirse): "Get dressed quickly!"
- **take off** (quitarse ropa): "Take off your shoes"
- **put on** (ponerse ropa): "Put on your coat"
- **turn on/off** (prender/apagar): "Turn on the TV"
- **go out** (salir): "Let's go out tonight"
- **come back** (volver): "Come back soon"
- **get home** (llegar a casa): "I got home late"

**Information & communication:**
- **find out** (descubrir): "I found out the truth"
- **look up** (buscar información): "Look up the word"
- **write down** (anotar): "Write down the address"
- **fill in/out** (rellenar formulario): "Fill in this form"
- **hang up** (colgar teléfono): "Don't hang up!"
- **call back** (devolver llamada): "I'll call you back"

**Movement & direction:**
- **pick up** (recoger): "Pick up your toys"
- **drop off** (dejar algo/alguien): "Drop me off here"
- **get in/out** (entrar/salir de coche): "Get in the car"
- **get on/off** (subir/bajar de transporte): "Get off the bus"

**Problems & solutions:**
- **run out (of)** (quedarse sin): "We ran out of milk"
- **put off** (postpone): "Don't put off your homework"
- **give up** (rendirse): "Never give up!"
- **work out** (resolver, hacer ejercicio): "Let's work out the problem"
- **figure out** (descifrar): "I can't figure it out"
- **deal with** (manejar): "I'll deal with it"
- **cope with** (lidiar con): "She's coping with stress"

**Relationships:**
- **look after** (cuidar): "Look after your sister"
- **get along (with)** (llevarse bien): "Do you get along with him?"
- **fall out (with)** (pelearse): "They fell out"
- **make up** (reconciliarse): "Let's make up"
- **break up (with)** (terminar relación): "They broke up"

**Continuation & stopping:**
- **go on** (continuar): "Go on, tell me"
- **carry on** (continuar): "Carry on working"
- **keep on** (seguir haciendo): "Keep on trying"
- **give in** (ceder): "Don't give in"
- **hold on** (esperar): "Hold on a minute"`,
    },
    {
        id: 'les-3-4-2',
        chapterId: 'ch-3-4',
        lessonNumber: 2,
        title: '14.2 Learning Strategy for Phrasal Verbs',
        description: 'Estructura de tarjetas, agrupación por partícula y drilling.',
        mode: 'FORGE',
        order: 1,
        estimatedMinutes: 25,
        content: `#### 14.2 Learning Strategy for Phrasal Verbs

**Anki cards structure:**
- Front: "I ___ ___ of coffee" (ran out)
- Back: RAN OUT (OF) - quedarse sin
- Example: "We ran out of time"
- Collocation: run out of time/money/ideas

**Grouping by particle:**
- **UP verbs**: wake up, give up, pick up, clean up, cheer up
- **OUT verbs**: work out, find out, run out, go out, figure out
- **ON verbs**: put on, turn on, go on, hold on, count on
- **OFF verbs**: take off, turn off, put off, drop off, show off

**Drilling:**
- 5 nuevos phrasal verbs por semana
- 100 repeticiones por phrasal verb
- Crear frases propias (contexto personal)
- Spot them in native content (podcasts, series)

---`,
    },

    // ========== CHAPTER 5 - WRITING ==========
    {
        id: 'les-3-5-1',
        chapterId: 'ch-3-5',
        lessonNumber: 1,
        title: '15.1 Narración Corta (100-150 palabras)',
        description: 'Estructura, secuenciadores y ejemplo.',
        mode: 'PERFORM',
        order: 0,
        estimatedMinutes: 35,
        content: `#### 15.1 Narración Corta (100-150 palabras)

**Structure:**
1. **Setting** (cuándo, dónde): 1-2 frases
2. **Events** (qué pasó): 4-6 frases
3. **Conclusion** (resultado, sentimiento): 1-2 frases

**Time sequencers:**
- First, / To begin with,
- Then, / After that,
- Next, / Later,
- Finally, / In the end,

**Example:**
\`\`\`
Last summer, I went to Cusco with my family. We arrived on 
a Friday evening and checked into a small hotel near the 
main square. 

The next morning, we visited Machu Picchu. The weather was 
perfect and the views were amazing. After that, we explored 
the ancient ruins and took lots of photos. In the afternoon, 
we tried traditional Peruvian food in a local restaurant.

It was an unforgettable trip. I learned a lot about Inca 
history and I want to go back someday.
\`\`\`

**Key past tenses:**
- Past simple (main events): went, arrived, visited
- Past continuous (background): was raining, were walking`,
    },
    {
        id: 'les-3-5-2',
        chapterId: 'ch-3-5',
        lessonNumber: 2,
        title: '15.2 Descripción + Opinión + Razón',
        description: 'Estructura P.E.E.L, opinion/reason language y drilling.',
        mode: 'PERFORM',
        order: 1,
        estimatedMinutes: 30,
        content: `#### 15.2 Descripción + Opinión + Razón

**Structure: P.E.E.L**
- **P**oint (opinión)
- **E**vidence (evidencia)
- **E**xample (ejemplo)
- **L**ink (conclusión)

**Example - Describing a person:**
\`\`\`
My best friend is Ana. (Point) She is very kind and 
helpful. (Point elaboration) For example, when I was sick 
last month, she visited me every day and brought me food. 
(Example) She is also very funny and always makes me laugh. 
(Evidence) I think everyone should have a friend like Ana 
because she makes life more enjoyable. (Link)
\`\`\`

**Opinion language:**
- I think/believe (that)...
- In my opinion,...
- I feel that...
- It seems to me that...
- From my point of view,...

**Reason language:**
- because...
- since...
- as...
- due to...
- the reason is that...

**Drilling:**
- 3 párrafos por semana (150 palabras cada uno)
- Topics variados: describe a place/person/experience
- Self-correction checklist antes de enviar
- IA feedback (Claude/ChatGPT) + corrección

---`,
    },

    // ========== CHAPTER 6 - TOOLKIT ==========
    {
        id: 'les-3-6-1',
        chapterId: 'ch-3-6',
        lessonNumber: 0,
        title: '16.0 Toolkit y Test Final',
        description: 'Checklist, errores típicos y gate final.',
        mode: 'ACQUIRE',
        order: 0,
        estimatedMinutes: 15,
        content: `## 📦 TOOLKIT VOLUMEN III (A2→B1)

### Checklist de Competencias (CEFR B1)

**Listening:**
- [ ] Entiendo la idea principal de podcasts sobre temas familiares
- [ ] Sigo narrativas simples (stories, anécdotas)
- [ ] Comprendo direcciones y instrucciones detalladas

**Speaking:**
- [ ] Narro experiencias pasadas con detalle
- [ ] Expreso opiniones y las justifico
- [ ] Uso modales correctamente (can/could/should/must)

**Reading:**
- [ ] Leo artículos sobre temas de interés
- [ ] Entiendo narrativas simples (graded readers B1)

**Writing:**
- [ ] Escribo narraciones de 150+ palabras
- [ ] Conecto ideas con conectores básicos

---

### Top 10 Errores B1 Hispanohablantes

| # | Error | Corrección |
|---|-------|------------|
| 1 | "I didn't went" | "I didn't go" |
| 2 | "used to + -ing" | "used to + infinitive" |
| 3 | Confundir make/do | "make a mistake" NOT "do a mistake" |
| 4 | Phrasal verbs separables mal | "pick it up" NOT "pick up it" |
| 5 | Past tense pronunciation | worked /t/, played /d/, wanted /ɪd/ |

---

### Test Final Volumen III

**Puntuación mínima:** 80% para pasar a Volumen IV

---

**FIN DE VOLUMEN III**

**Siguiente:** VOLUMEN IV — B1→B2`,
    },
];
