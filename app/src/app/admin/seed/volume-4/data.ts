// ============================================
// VOLUME 4 - COMPLETE SEED DATA
// B1→B2: Competencia Competitiva
// CONTENT COPIED FROM API SEED ENDPOINT
// ============================================

import { Timestamp } from 'firebase/firestore';

export const COURSE_ID = 'en';
export const ADMIN_USER_ID = 'system';

export const getVolumeData = (now: Timestamp) => ({
    id: 'vol-4',
    courseId: COURSE_ID,
    volumeNumber: 4,
    title: 'VOLUMEN IV — B1→B2: Competencia Competitiva',
    description: 'Duración estimada: 20-24 semanas | Total: ~300 horas',
    contentMode: 'markdown' as const,
    content: '',
    cefrLevelStart: 'B1' as const,
    cefrLevelEnd: 'B2' as const,
    estimatedWeeks: 22,
    estimatedHoursPerDay: 2,
    objectives: [
        'Dominar tiempos avanzados de uso real (perfect, continuous y futuros avanzados)',
        'Usar gramática B2 con potencia (relative clauses, conditionals, passive)',
        'Mejorar pronunciación conectada II (elision, assimilation, entonación)',
        'Sonar adulto con discurso B2 (conectores, reformulación, desacuerdo educado, vagueness)',
        'Escribir B2 (essay y emails profesionales) con rubrica',
        'Entrenar perform B2 (entrevista, presentación, negociación) con feedback por IA',
    ],
    status: 'published' as const,
    order: 4,
    createdAt: now,
    updatedAt: now,
    createdBy: ADMIN_USER_ID,
});

export const CHAPTERS = [
    { id: 'ch-4-0', chapterNumber: 15, title: 'Cap. 15 — Setup y Gates (Volumen IV)', description: 'Herramientas, funciones IA y criterios de avance.', order: 0 },
    { id: 'ch-4-1', chapterNumber: 16, title: 'Cap. 16: Tiempos Avanzados de Uso Real', description: 'Perfect vs past, past continuous y futuros avanzados.', order: 1 },
    { id: 'ch-4-2', chapterNumber: 17, title: 'Cap. 17: Gramática de Potencia', description: 'Relative clauses, condicionales y pasiva esencial.', order: 2 },
    { id: 'ch-4-3', chapterNumber: 18, title: 'Cap. 18: Pronunciación Conectada II', description: 'Elision/assimilation y entonación para énfasis.', order: 3 },
    { id: 'ch-4-4', chapterNumber: 19, title: 'Cap. 19: Discurso B2 (Sonar Adulto)', description: 'Cohesion, reformulación, desacuerdo y vagueness.', order: 4 },
    { id: 'ch-4-5', chapterNumber: 20, title: 'Cap. 20: Writing B2', description: 'Essay corto y emails profesionales.', order: 5 },
    { id: 'ch-4-6', chapterNumber: 21, title: 'Cap. 21: PERFORM Arena (B2)', description: 'Entrevista, presentación y negociación.', order: 6 },
    { id: 'ch-4-7', chapterNumber: 22, title: 'Cap. 22 — Toolkit Volumen IV (B1→B2)', description: 'Checklist B2 y errores frecuentes.', order: 7 },
];

export const LESSONS = [
    // ========== CHAPTER 0 - SETUP ==========
    {
        id: 'les-4-0-1', chapterId: 'ch-4-0', lessonNumber: 0, title: '15.0 Introducción', description: 'Vista general del volumen.', mode: 'ACQUIRE', order: 0, estimatedMinutes: 5,
        content: `## 📙 VOLUMEN IV — B1→B2: Competencia Competitiva
**Duración estimada: 20-24 semanas | Total: ~300 horas**

---`,
    },
    {
        id: 'les-4-0-2', chapterId: 'ch-4-0', lessonNumber: 1, title: '15.1 Herramientas e Integración IA', description: 'Stack, funciones IA y recursos del nivel.', mode: 'ACQUIRE', order: 1, estimatedMinutes: 25,
        content: `### 🔧 HERRAMIENTAS E INTEGRACIÓN IA

| Herramienta | Propósito | Obligatorio |
|-------------|-----------|-------------|
| **Anki + FSRS** | Conditionals, passive, discourse markers | ✅ SÍ |
| **Grammarly** | Corrección de writing avanzada | ✅ SÍ |
| **Language Reactor** | Videos nativos con análisis | ✅ SÍ |
| **The Enforcer App** | Debates IA, presentaciones | ✅ SÍ |

#### 🤖 Funciones IA en Este Volumen

**Debate Cronometrado:**
\`\`\`
IA: "Argue FOR: 'Social media does more harm than good.' 
     You have 2 minutes. GO!"
[Timer starts]
Tú: [Speaks for 2 min]
IA: "Time! Analysis:
     - Arguments: 3 (good)
     - Connectors used: however, therefore, on the other hand ✅
     - Errors: 2 (tense consistency)
     - Score: 7.5/10"
\`\`\`

**Simulador de Entrevista:**
- IA hace preguntas de job interview
- Evalúa estructura de respuestas (STAR method)
- Feedback de latencia y fillers

**Writing Essay con Rubrica:**
- Escribes essay → IA evalúa con criterios IELTS
- Cohesion (0-9), Vocabulary (0-9), Grammar (0-9)
- Suggestions específicas de mejora

#### 📚 Recursos Este Nivel

**YouTube:** TED Talks, EngVid, BBC Documentary
**Podcasts:** 99% Invisible, The Daily (NYT)
**Series:** Breaking Bad, Better Call Saul, The Crown

---`,
    },
    {
        id: 'les-4-0-3', chapterId: 'ch-4-0', lessonNumber: 2, title: '15.2 Criterios de Avance a Volumen V', description: 'Gates mínimos para avanzar.', mode: 'ACQUIRE', order: 2, estimatedMinutes: 10,
        content: `### 📊 Criterios de Avance a Volumen V

| Métrica | Objetivo Mínimo |
|---------|-----------------|
| Test diagnóstico | ≥85% |
| Chunks memorizados | 1000+ |
| WPM Speaking | ≥120 |
| Error rate | ≤10% |
| Horas input | 400+ |
| Essay B2 | Score ≥6.5 IELTS |

---`,
    },

    // ========== CHAPTER 1 - TIEMPOS AVANZADOS ==========
    {
        id: 'les-4-1-1', chapterId: 'ch-4-1', lessonNumber: 1, title: '16.1 Present Perfect vs Past Simple (La Pesadilla de los Hispanohablantes)', description: 'Contraste crítico y marcadores de tiempo.', mode: 'FORGE', order: 0, estimatedMinutes: 45,
        content: `#### 16.1 Present Perfect vs Past Simple (La Pesadilla de los Hispanohablantes)

**El problema:** En español usamos pretérito perfecto compuesto donde el inglés usa past simple y viceversa.

**Present Perfect (conexión con el presente):**

**Form:** have/has + past participle

**Uses:**
1. **Experiencia de vida** (sin tiempo específico):
   - "I have visited London" (en mi vida)
   - "Have you ever tried sushi?"

2. **Acción pasada con resultado presente:**
   - "I have lost my keys" (y todavía no las tengo)

3. **Acción que empezó en el pasado y continúa:**
   - "I have lived here for 5 years" (todavía vivo)
   - "She has worked here since 2020"

**Time markers:** ever, never, already, yet, just, for, since, recently, lately, so far

**Past Simple (acción completada en el pasado):**
- Acción completada con tiempo específico:
  - "I visited London **last year**"
  - "Did you see John **yesterday**?"

**CRITICAL CONTRAST:**

| Present Perfect | Past Simple |
|----------------|-------------|
| I have lost my keys (todavía no las tengo) | I lost my keys yesterday (pero las encontré) |
| Have you seen this film? (alguna vez) | Did you see this film last night? |
| I have lived here for 5 years (sigo aquí) | I lived there for 5 years (ya no vivo) |

**Common mistakes (hispanohablantes):**
- ❌ "I have seen him yesterday" → ✅ "I saw him yesterday"
- ❌ "Did you ever visit Paris?" → ✅ "Have you ever visited Paris?"
- ❌ "I live here since 2020" → ✅ "I have lived here since 2020"`,
    },
    {
        id: 'les-4-1-2', chapterId: 'ch-4-1', lessonNumber: 2, title: '16.2 Past Continuous + Contraste con Past Simple', description: 'Background vs evento; while/when.', mode: 'FORGE', order: 1, estimatedMinutes: 40,
        content: `#### 16.2 Past Continuous + Contraste con Past Simple

**Past Continuous (acción en progreso en el pasado):**

**Form:** was/were + verb-ing

**Uses:**
1. **Acción en progreso en momento específico:**
   - "At 8 pm, I was watching TV"
   
2. **Acción interrumpida por otra:**
   - "I was sleeping when the phone rang"
   - "While I was cooking, she arrived"

3. **Dos acciones simultáneas:**
   - "While I was studying, he was watching TV"

4. **Atmósfera/background en narrativa:**
   - "It was raining. People were walking quickly..."

**CONTRAST: Past Continuous vs Past Simple**

**Formula:** Past Continuous (background) + Past Simple (evento)

- "I **was walking** home when I **saw** John"
- "While she **was studying**, the phone **rang**"

**State verbs (normalmente NO continuous):**
- Mental: know, understand, believe
- Emotional: love, hate, like, want
- Senses: see, hear, smell
- Possession: have, own, belong`,
    },
    {
        id: 'les-4-1-3', chapterId: 'ch-4-1', lessonNumber: 3, title: '16.3 Future Continuous & Future Perfect', description: 'Futuros avanzados y contraste.', mode: 'FORGE', order: 2, estimatedMinutes: 45,
        content: `#### 16.3 Future Continuous & Future Perfect ← **NUEVO**

**Future Continuous (acción en progreso en momento futuro):**

**Form:** will be + verb-ing

**Uses:**
1. **Acción en progreso en momento específico futuro:**
   - "This time tomorrow, I'll be flying to New York"
   - "At 8 PM tonight, I'll be watching the game"

2. **Acción que estará en progreso cuando otra ocurra:**
   - "When you arrive, I'll be cooking dinner"

3. **Preguntas educadas sobre planes (NO petición):**
   - "Will you be using the car tonight?" (pregunta, no pedir)

---

**Future Perfect (acción completada antes de momento futuro):**

**Form:** will have + past participle

**Uses:**
1. **Acción completada antes de tiempo específico:**
   - "By 2025, I will have finished my degree"
   - "By the time you arrive, I will have cooked dinner"

**Time markers:** by + time, by the time, in + period, before

**CONTRAST: Future tenses summary**

| Tense | Form | Use | Example |
|-------|------|-----|---------|
| **Simple Future** | will + infinitive | Decisión momento | "I'll help you" |
| **Going to** | am/is/are going to | Plan previo | "I'm going to study" |
| **Future Continuous** | will be + -ing | En progreso futuro | "I'll be working at 8 PM" |
| **Future Perfect** | will have + p.p. | Completado antes | "I'll have finished by 5" |`,
    },

    // ========== CHAPTER 2 - GRAMÁTICA DE POTENCIA ==========
    {
        id: 'les-4-2-1', chapterId: 'ch-4-2', lessonNumber: 1, title: '17.1 Relative Clauses (who/which/that)', description: 'Defining vs non-defining; where/when/whose.', mode: 'FORGE', order: 0, estimatedMinutes: 35,
        content: `#### 17.1 Relative Clauses (who/which/that)

**Defining relative clauses (esenciales para el significado):**

**Who (personas):**
- "The woman **who lives next door** is a teacher"

**Which (cosas):**
- "The book **which I bought** was expensive"

**That (personas o cosas, informal):**
- "The film **that we saw** was boring"

**Omission of relative pronoun (objeto):**
- "The book **(which) I bought**" - which es objeto, se puede omitir
- "The woman **who lives** here" - who es sujeto, NO se puede omitir

**Non-defining relative clauses (información extra, con comas):**
- "My brother**, who lives in Spain,** is a doctor"
- **NO se puede usar "that"** en non-defining

**Where, when, whose:**
- **where** (lugares): "The hotel **where we stayed** was nice"
- **when** (tiempo): "I remember the day **when we met**"
- **whose** (posesión): "The man **whose car was stolen** called police"`,
    },
    {
        id: 'les-4-2-2', chapterId: 'ch-4-2', lessonNumber: 2, title: '17.2 Condicional 0/1/2 (Uso Conversacional Real)', description: 'Zero/First/Second; contraste y drilling.', mode: 'FORGE', order: 1, estimatedMinutes: 40,
        content: `#### 17.2 Condicional 0/1/2 (Uso Conversacional Real)

**ZERO Conditional (verdades generales, siempre):**
**Form:** If + present simple, present simple
- "If you heat water to 100°C, it boils"
- "If I drink coffee at night, I can't sleep"

---

**FIRST Conditional (situación real/probable en el futuro):**
**Form:** If + present simple, will + infinitive
- "If it rains tomorrow, I'll stay home"
- "If you study hard, you'll pass the exam"

---

**SECOND Conditional (situación hipotética/improbable):**
**Form:** If + past simple, would + infinitive
- "If I won the lottery, I would travel the world" (improbable)
- "If I were you, I would study more" (imposible - no soy tú)

**CONTRAST 1st vs 2nd:**
- "If I **have** time, I'll help you" (probable - 1st)
- "If I **had** time, I would help you" (improbable - 2nd)

**Common mistakes:**
- ❌ "If I will have time" → ✅ "If I have time, I will..."
- ❌ "If I would be you" → ✅ "If I were you, I would..."`,
    },
    {
        id: 'les-4-2-3', chapterId: 'ch-4-2', lessonNumber: 3, title: '17.3 Pasiva Esencial (Reportes y Noticias)', description: 'Formas, usos y drilling.', mode: 'FORGE', order: 2, estimatedMinutes: 40,
        content: `#### 17.3 Pasiva Esencial (Reportes y Noticias)

**Active vs Passive:**
- Active: "Someone stole my bike"
- Passive: "My bike was stolen"

**Form:** be + past participle (+ by + agent)

**Present:** is/are + past participle
- "English is spoken here"

**Past:** was/were + past participle
- "The house was built in 1990"

**Present Perfect:** has/have been + past participle
- "The book has been published"

**Future:** will be + past participle
- "The meeting will be held tomorrow"

**Uses:**
1. **Agente desconocido o no importante:**
   - "My car was stolen" (no sé quién)
   
2. **Formal writing (reportes, noticias):**
   - "The experiment was conducted..."
   - "It is believed that..."

**Common passives en noticias:**
- is/was reported, believed, said, announced, discovered, found`,
    },

    // ========== CHAPTER 3 - PRONUNCIACIÓN II ==========
    {
        id: 'les-4-3-1', chapterId: 'ch-4-3', lessonNumber: 1, title: '18.1 Elision, Assimilation (Nivel Inteligible)', description: 'Elision, assimilation, palatalization y schwa.', mode: 'FORGE', order: 0, estimatedMinutes: 35,
        content: `#### 18.1 Elision, Assimilation (Nivel Inteligible)

**ELISION (pérdida de sonidos):**

**Loss of /t/ and /d/:**
- "next door" /neks dɔː/ (not /nekst/)
- "last year" /lɑːs jɪə/
- "don't know" /dəʊn nəʊ/ (often /dənoʊ/)

**Loss of /h/ in pronouns (informal):**
- "Tell **h**im" → /telɪm/
- "Give **h**er" → /gɪvə/

---

**ASSIMILATION (un sonido influye en otro):**

**Place assimilation:**
- "ten **boys**" /tem bɔɪz/ (n→m antes de b)
- "good **girl**" /gʊg gɜːl/ (d→g antes de g)

**Palatalization (/t/ y /d/ antes de /j/):**
- "did you" → /dɪdʒu/ (suena como "dijoo")
- "don't you" → /dəʊntʃu/ (suena como "don choo")
- "what do you" → /wɒtʃu/ (suena como "whatcha")

**Yod coalescence:**
- "got you" → /gɒtʃu/ (gotcha)`,
    },
    {
        id: 'les-4-3-2', chapterId: 'ch-4-3', lessonNumber: 2, title: '18.2 Entonación para Énfasis y Contraste', description: 'Falling-rising, high fall y contrastive stress.', mode: 'FORGE', order: 1, estimatedMinutes: 30,
        content: `#### 18.2 Entonación para Énfasis y Contraste

**Falling-rising intonation (implicación):**
- "It was **OK**" (fall-rise: pero no excelente)
- "I **GUESS** so" (fall-rise: no muy convencido)

**High fall (sorpresa, fuerte emoción):**
- "**WOW**!" (high fall)
- "**REALLY**?" (high fall)

**Contrastive stress:**
- "**I** didn't say he stole it" (yo no lo dije)
- "I **didn't** say he stole it" (no fue lo que dije)
- "I didn't **say** he stole it" (lo impliqué)
- "I didn't say **he** stole it" (fue otra persona)
- "I didn't say he **stole** it" (tal vez lo tomó prestado)
- "I didn't say he stole **it**" (robó otra cosa)

**Drilling:**
- Grabar frases con diferentes stress
- Escuchar e identificar el foco
- Shadowing con contenido emotivo

---`,
    },

    // ========== CHAPTER 4 - DISCURSO B2 ==========
    {
        id: 'les-4-4-1', chapterId: 'ch-4-4', lessonNumber: 1, title: '19.1 Conectores y Marcadores', description: 'Cohesion devices por función.', mode: 'FORGE', order: 0, estimatedMinutes: 30,
        content: `#### 19.1 Conectores y Marcadores

**Cohesion devices (conectar ideas):**

**Addition:** Furthermore, Moreover, In addition, Not only... but also...
**Contrast:** However, Nevertheless, On the other hand, Despite, Although, While
**Result:** Therefore, Thus, Hence, As a result, Consequently
**Sequence:** Firstly, Secondly, Finally, Eventually
**Example:** For instance, For example, Such as, To illustrate
**Emphasis:** Indeed, In fact, Actually, Obviously, Undoubtedly
**Clarification:** In other words, That is (to say), To put it another way`,
    },
    {
        id: 'les-4-4-2', chapterId: 'ch-4-4', lessonNumber: 2, title: '19.2 Reformulación', description: 'Chunks para rephrase/clarify/elaborate.', mode: 'FORGE', order: 1, estimatedMinutes: 20,
        content: `#### 19.2 Reformulación

**"What I'm trying to say is...":**
- "What I mean is..."
- "What I'm getting at is..."
- "The point I'm making is..."
- "To put it simply,..."
- "In a nutshell,..."

**Useful reformulation chunks:**
- "Let me rephrase that"
- "To clarify,..."
- "What I meant to say was..."
- "Allow me to elaborate"`,
    },
    {
        id: 'les-4-4-3', chapterId: 'ch-4-4', lessonNumber: 3, title: '19.3 Desacuerdo Educado', description: 'Softeners y desacuerdo académico.', mode: 'FORGE', order: 2, estimatedMinutes: 25,
        content: `#### 19.3 Desacuerdo Educado

**Softeners (suavizar desacuerdo):**
- "I see your point, but..."
- "That's a fair point, however..."
- "I understand what you're saying, but..."
- "With all due respect,..."
- "I'm not sure I agree that..."
- "I tend to think that..."
- "In my experience,..."

**Academic disagreement:**
- "While it is true that..., it should be noted that..."
- "Although X argues that..., this view overlooks..."
- "This perspective fails to consider..."`,
    },
    {
        id: 'les-4-4-4', chapterId: 'ch-4-4', lessonNumber: 4, title: '19.4 Vagueness & Approximation', description: 'Hedge words, -ish, about/around y drilling.', mode: 'FORGE', order: 3, estimatedMinutes: 25,
        content: `#### 19.4 Vagueness & Approximation ← **NUEVO**

**Why important:**
- Evitas sonar robótico/demasiado preciso
- Suenas más nativo

**Hedge words:**

**kind of / sort of:**
- "It's kind of difficult" (es algo difícil)
- "I sort of understand" (entiendo más o menos)

**-ish (aproximación):**
- "bigish" (bastante grande)
- "soonish" (pronto-ish)
- "elevenish" (como a las 11)

**about / around / roughly:**
- "about 20 people" (como 20)
- "around 5 PM" (alrededor de las 5)
- "roughly $100" (más o menos $100)

**more or less / or so:**
- "It's more or less the same"
- "10 minutes or so"

**Examples:**
- ❌ "The meeting is at 15:47" (demasiado preciso)
- ✅ "The meeting is around 3:45-ish"

---`,
    },

    // ========== CHAPTER 5 - WRITING B2 ==========
    {
        id: 'les-4-5-1', chapterId: 'ch-4-5', lessonNumber: 1, title: '20.1 Essay Corto: Estructura Académica', description: 'Estructura, ejemplo y checklist de coherencia.', mode: 'PERFORM', order: 0, estimatedMinutes: 40,
        content: `#### 20.1 Essay Corto: Estructura Académica

**Essay structure:**

**Introduction (10%):** Hook + Background + Thesis statement
**Body Paragraph 1 (35%):** Topic sentence + Explanation + Example + Link
**Body Paragraph 2 (35%):** Topic sentence + Explanation + Example + Link
**Counter-argument (10%):** "Some people argue that..." + Refutation
**Conclusion (10%):** Restate thesis + Summary + Final thought

**Example essay topic:** "Should students wear uniforms at school?"

Introduction:
School uniforms have been debated for decades. While some argue they restrict individuality, I believe uniforms benefit students by promoting equality and reducing distractions.

Body 1:
Firstly, uniforms promote equality among students. When everyone wears the same clothes, socioeconomic differences become less visible...

Body 2:
Furthermore, uniforms reduce distractions and help students focus on learning...

Counter-argument:
Critics argue that uniforms suppress individuality. However, students can still express themselves through hairstyles, accessories...

Conclusion:
In conclusion, school uniforms foster equality and improve academic focus...

---`,
    },
    {
        id: 'les-4-5-2', chapterId: 'ch-4-5', lessonNumber: 2, title: '20.2 Emails Profesionales (Tono Neutro, Directo, Sin Rudeza)', description: 'Estructura, ejemplos y key phrases.', mode: 'PERFORM', order: 1, estimatedMinutes: 35,
        content: `#### 20.2 Emails Profesionales (Tono Neutro, Directo, Sin Rudeza)

**Structure:**
1. **Subject line:** Clear and specific
2. **Greeting:** Dear Mr./Ms. [Last Name],
3. **Opening:** State purpose immediately
4. **Body:** 1-2 párrafos cortos
5. **Closing:** Call to action + cortesía
6. **Sign-off:** Yours sincerely, / Best regards,

**Example - Request:**
Subject: Request for Meeting - Marketing Proposal

Dear Ms. Johnson,

I am writing to request a meeting to discuss our new marketing proposal for the Q2 campaign.

I would like to present our strategy and get your feedback. The presentation will take approximately 30 minutes. Would you be available next Tuesday at 2 PM?

I look forward to hearing from you.

Best regards,
Carlos Mendez

**Key phrases:**
- **Opening:** I am writing to...
- **Request:** Could you please... / I would appreciate if...
- **Apology:** I apologize for... / Please accept my apologies...
- **Closing:** I look forward to hearing from you

---`,
    },

    // ========== CHAPTER 6 - PERFORM ARENA ==========
    {
        id: 'les-4-6-1', chapterId: 'ch-4-6', lessonNumber: 1, title: '21.1 Entrevista Básica (Job Interview Simulation)', description: 'Preguntas comunes + STAR method.', mode: 'PERFORM', order: 0, estimatedMinutes: 40,
        content: `#### 21.1 Entrevista Básica (Job Interview Simulation)

**Common questions + structure:**

**Q: Tell me about yourself.** (60-90s)
- Present (quién eres, qué haces)
- Past (experiencia relevante)
- Future (por qué este trabajo)

**Q: Why do you want this job?**
- Company research
- Role alignment with skills
- Career goals

**Q: What are your strengths?**
- 2-3 strengths + Example for each

**Q: What is your greatest weakness?**
- Real weakness (minor) + What you're doing to improve

**STAR method for behavioral questions:**
- **S**ituation: Context
- **T**ask: What needed to be done
- **A**ction: What you did
- **R**esult: Outcome + learning

**Example:**
"Tell me about a time you solved a problem."
- S: "In my previous role, we had a system crash during peak hours"
- T: "I needed to restore service quickly"
- A: "I coordinated with IT, communicated with clients, implemented backup protocol"
- R: "System restored in 2 hours, zero data loss, improved backup procedures"`,
    },
    {
        id: 'les-4-6-2', chapterId: 'ch-4-6', lessonNumber: 2, title: '21.2 Presentación 3-5 Minutos', description: 'Estructura, signposting y drilling.', mode: 'PERFORM', order: 1, estimatedMinutes: 35,
        content: `#### 21.2 Presentación 3-5 Minutos

**Structure:**

**Introduction (30s):**
"Good morning everyone. My name is [name] and today I'm going to talk about [topic]. I'll cover three main points: first..., second..., and finally..."

**Body (3-4 min):**
- Point 1 + example (60-90s)
- Point 2 + example (60-90s)
- Point 3 + example (60-90s)

**Conclusion (30s):**
"To sum up, we've seen that... [key points]. Thank you for your attention. Are there any questions?"

**Signposting phrases:**
- **Ordering:** Firstly, Secondly, Finally
- **Adding:** Furthermore, Moreover, In addition
- **Contrasting:** However, On the other hand
- **Transition:** Moving on to... / Let's now look at... / Turning to...

**Visual aids language:**
- "As you can see in this graph..."
- "This chart shows..."
- "If you look at this slide..."`,
    },
    {
        id: 'les-4-6-3', chapterId: 'ch-4-6', lessonNumber: 3, title: '21.3 Negociación Simple (Condiciones, Concesiones)', description: 'Fases y frases clave.', mode: 'PERFORM', order: 2, estimatedMinutes: 35,
        content: `#### 21.3 Negociación Simple (Condiciones, Concesiones)

**Negotiation phases:**

**1. Opening:** Build rapport + State objectives + Find common ground

**2. Proposing:**
- "I propose that..."
- "How about..."
- "What if we..."

**3. Responding:**
- Agreement: "That sounds reasonable" / "I can agree to that"
- Disagreement: "I'm afraid that won't work" / "I have some concerns about..."

**4. Bargaining:**
- "If you can..., then we can..."
- "We're willing to... provided that..."
- "In exchange for..., we could..."

**5. Compromise:**
- "Let's meet in the middle"
- "How about we split the difference?"

**6. Closing:**
- "So, to summarize our agreement..."
- "I think we have a deal"

**Key phrases:**
- "That's a bit lower than I expected"
- "Is there any flexibility on...?"
- "I'm willing to compromise on... if we can agree on..."

---`,
    },

    // ========== CHAPTER 7 - TOOLKIT ==========
    {
        id: 'les-4-7-1', chapterId: 'ch-4-7', lessonNumber: 0, title: '22.0 Toolkit', description: 'Checklist B2 y errores frecuentes.', mode: 'ACQUIRE', order: 0, estimatedMinutes: 15,
        content: `## 📦 TOOLKIT VOLUMEN IV (B1→B2)

### Checklist de Competencias (CEFR B2)

**Listening:**
- [ ] Entiendo la mayoría de noticias y documentales
- [ ] Sigo argumentos complejos sobre temas familiares
- [ ] Comprendo discusiones técnicas en mi campo

**Speaking:**
- [ ] Puedo participar en debates dando opiniones
- [ ] Describo ventajas/desventajas de opciones
- [ ] Uso condicionales y pasiva naturalmente

**Writing:**
- [ ] Escribo ensayos de 250+ palabras estructurados
- [ ] Uso conectores avanzados (however, therefore)

---

### Top 5 Errores B2

| # | Error | Corrección |
|---|-------|------------|
| 1 | "If I would have" | "If I had" (3rd conditional) |
| 2 | Pasiva mal construida | "was written" NOT "was wrote" |
| 3 | Present Perfect vs Past | "I have seen (ever)" vs "I saw (yesterday)" |
| 4 | Relative clauses | who (people), which (things) |
| 5 | Discourse markers overuse | Balance: 2-3 per paragraph max |

---

**FIN DE VOLUMEN IV**

**Siguiente:** VOLUMEN V — C1`,
    },
];
