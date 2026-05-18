// ============================================
// VOLUME 6 - COMPLETE SEED DATA
// C1→C2: Maestría
// CONTENT COPIED FROM API SEED ENDPOINT
// ============================================

import { Timestamp } from 'firebase/firestore';

export const COURSE_ID = 'en';
export const ADMIN_USER_ID = 'system';

export const getVolumeData = (now: Timestamp) => ({
    id: 'vol-6',
    courseId: COURSE_ID,
    volumeNumber: 6,
    title: 'VOLUMEN VI — C2: Maestría',
    description: 'Duración estimada: 30+ semanas | Total: ~400 horas',
    contentMode: 'markdown' as const,
    content: '',
    cefrLevelStart: 'C1' as const,
    cefrLevelEnd: 'C2' as const,
    estimatedWeeks: 30,
    estimatedHoursPerDay: 2,
    objectives: [
        'Dominar listening real con acentos UK y contenido cultural denso',
        'Controlar gramática C2 (inversion, clefts, ellipsis) para retórica',
        'Escribir con calidad publicable y shifts de registro',
        'Perform C2: panel hostil, negociación compleja y persuasión',
        'Comprender subtexto, eufemismos y análisis de discurso',
        'Mantener maestría a largo plazo con input y feedback continuo',
    ],
    status: 'published' as const,
    order: 6,
    createdAt: now,
    updatedAt: now,
    createdBy: ADMIN_USER_ID,
});

export const CHAPTERS = [
    { id: 'ch-6-0', chapterNumber: 27, title: 'Cap. 27 — Setup y Gates (Volumen VI)', description: 'Herramientas, funciones IA y criterios C2.', order: 0 },
    { id: 'ch-6-1', chapterNumber: 28, title: 'Cap. 28: Listening C2 (Real, Rápido, con Acento)', description: 'Acentos UK, humor/ironía y transcripción a alta velocidad.', order: 1 },
    { id: 'ch-6-2', chapterNumber: 29, title: 'Cap. 29: Grammar C2 (Retórica y Control)', description: 'Inversion, clefts, estilo editorial, ellipsis/sustitución.', order: 2 },
    { id: 'ch-6-3', chapterNumber: 30, title: 'Cap. 30: Writing C2 (Calidad Publicable)', description: 'Critical review, argumentación sofisticada y reescritura por registro.', order: 3 },
    { id: 'ch-6-4', chapterNumber: 31, title: 'Cap. 31: Speaking C2 (Performance)', description: 'Panel hostil, negociación compleja y persuasión.', order: 4 },
    { id: 'ch-6-5', chapterNumber: 32, title: 'Cap. 32: Cultura, Pragmática y "Native-like Control"', description: 'Subtexto, eufemismos, discurso, regionalismos y prosodia semántica.', order: 5 },
    { id: 'ch-6-6', chapterNumber: 33, title: 'Cap. 33 — Toolkit Volumen VI (C2)', description: 'Checklist C2, indicadores de maestría y mantenimiento.', order: 6 },
];

export const LESSONS = [
    // ========== CHAPTER 0 - SETUP ==========
    {
        id: 'les-6-0-1', chapterId: 'ch-6-0', lessonNumber: 0, title: '27.0 Introducción', description: 'Vista general del volumen.', mode: 'ACQUIRE', order: 0, estimatedMinutes: 5,
        content: `## 📘 VOLUMEN VI — C2: Maestría
**Duración estimada: 30+ semanas | Total: ~400 horas**

---`,
    },
    {
        id: 'les-6-0-2', chapterId: 'ch-6-0', lessonNumber: 1, title: '27.1 Herramientas e Integración IA', description: 'Stack, funciones IA y recursos del nivel.', mode: 'ACQUIRE', order: 1, estimatedMinutes: 25,
        content: `### 🔧 HERRAMIENTAS E INTEGRACIÓN IA

| Herramienta | Propósito | Obligatorio |
|-------------|-----------|-------------|
| **Anki + FSRS** | Collocations finas, register variations | ✅ SÍ |
| **Grammarly Premium** | Sutileza estilística | ✅ SÍ |
| **The Enforcer App** | Panel hostil, negociación | ✅ SÍ |
| **Transcription tools** | Análisis de speed listening | ✅ SÍ |

#### 🤖 Funciones IA en Este Volumen

**Panel Interview Hostil:**
\`\`\`
IA: "You're being interviewed by 3 hostile panelists about
     your proposal. They will interrupt and challenge you."

IA-1: "Your data seems outdated. How do you respond?"
Tú: "I appreciate the concern. While the primary data is from—"
IA-2: [Interrupting] "That doesn't answer the question."
Tú: "If I may finish—the core findings remain valid because..."
IA-3: "What about the cost implications you conveniently ignored?"

[After 10 min]
IA: "Analysis: Composure 8/10, Argumentation 7/10,
     Recovery from interruption 9/10, Overall: C2 level"
\`\`\`

**Análisis de Registro Escrito:**
- Escribes texto → IA evalúa registro (formal, academic, journalistic)
- Sugiere cambios para ajustar al target register
- Identifica inconsistencias de tono

**Speed Transcription Challenge:**
- Audio nativo a 1.5x velocidad con acentos variados
- Transcribir exactamente lo que dicen
- Evalúa % accuracy de transcripción

#### 📚 Recursos Este Nivel

**Content Nativo Sin Filtro:**
- UK Panel Shows: QI, Would I Lie to You?, 8 Out of 10 Cats
- BBC Radio 4: In Our Time, Desert Island Discs
- Political debates (PMQs, Congressional hearings)

**Academic/Professional:**
- Legal documents
- Scientific papers
- Business negotiations recordings

**Practice Material:**
- PROFICIENCY level Cambridge
- CPE past papers
- Academic IELTS 8.0+ samples

---`,
    },
    {
        id: 'les-6-0-3', chapterId: 'ch-6-0', lessonNumber: 2, title: '27.2 Criterios de Maestría C2', description: 'Métricas objetivo y gates.', mode: 'ACQUIRE', order: 2, estimatedMinutes: 10,
        content: `### 📊 Criterios de Maestría C2

| Métrica | Objetivo |
|---------|----------|
| Test diagnóstico | ≥95% |
| WPM Speaking | ≥150 |
| Error rate | ≤3% |
| Horas input | 1000+ |
| IELTS/CPE | 8.0+ / Pass Grade A |
| Native comprehension | 95%+ en acentos variados |

---`,
    },

    // ========== CHAPTER 1 - LISTENING C2 ==========
    {
        id: 'les-6-1-1', chapterId: 'ch-6-1', lessonNumber: 1, title: '28.1 Acentos UK Variados, Humor, Ironía, Referencias', description: 'Acentos UK y comprensión cultural/humorística.', mode: 'FORGE', order: 0, estimatedMinutes: 45,
        content: `#### 28.1 Acentos UK Variados, Humor, Ironía, Referencias

**Major UK accents:**
1. **Received Pronunciation (RP)**: "BBC English", "Queen's English"
2. **Estuary English**: Between RP and Cockney (common in southeast)
3. **Cockney**: East London (glottal stops, rhyming slang)
4. **Scouse**: Liverpool (distinctive intonation)
5. **Geordie**: Newcastle (very distinct)
6. **Brummie**: Birmingham
7. **Manchester**: Northwest
8. **Scottish** (Edinburgh vs Glasgow)
9. **Welsh English**
10. **Northern Irish**

**Resources for accent exposure:**
- **Podcasts**: Kermode & Mayo, No Such Thing As A Fish, The Bugle
- **Radio**: BBC Radio 4, BBC Radio 6 Music
- **TV**: Panel shows (QI, Would I Lie to You?, Mock the Week)
- **YouTube**: Local news channels from different regions

**Understanding British humor:**
- **Irony/sarcasm**: Saying opposite of what you mean
- **Self-deprecation**: Making fun of yourself
- **Dry wit**: Deadpan delivery
- **Understatement**: "Not great" = terrible

**Cultural references (UK specific):**
- **Historical**: WWII ("Keep calm and carry on"), Empire, Monarchy
- **TV**: Doctor Who, Monty Python, Fawlty Towers, The Office (UK)
- **Politics**: Parliament, Prime Minister, Brexit
- **Sports**: Football (not soccer!), cricket, rugby
- **Literature**: Shakespeare, Dickens, Austen, Orwell`,
    },
    {
        id: 'les-6-1-2', chapterId: 'ch-6-1', lessonNumber: 2, title: '28.2 Transcripción Avanzada y Gist vs Detail', description: 'Progresión de speed listening y técnica de transcripción.', mode: 'FORGE', order: 1, estimatedMinutes: 40,
        content: `#### 28.2 Transcripción Avanzada y "Gist vs Detail" a Alta Velocidad

**Speed listening progression:**
- Week 1-4: 1.0x speed (baseline)
- Week 5-8: 1.25x speed
- Week 9-12: 1.5x speed
- Week 13+: 1.75x speed (extremely challenging)

**Transcription technique:**
- Choose 60-second clips
- First pass: Gist (main idea)
- Second pass: Transcribe everything you can
- Third pass: Fill gaps
- Fourth pass: Compare with actual transcript
- Analyze: What did you miss? Why?

**Common listening pitfalls C2:**
- Weak forms and contractions
- Fast connected speech
- Idioms and slang
- Cultural references
- Implied meaning (not stated)

**Gist vs Detail balance:**
- **Gist** (80% of time): Main ideas, overall message
- **Detail** (20% of time): Specific facts, quotes

**Advanced note-taking:**
- Symbols: → (leads to), ↑ (increase), ↓ (decrease)
- Abbreviations: govt (government), info (information)
- Structure: Mindmap, Cornell, Outlining

---`,
    },

    // ========== CHAPTER 2 - GRAMMAR C2 ==========
    {
        id: 'les-6-2-1', chapterId: 'ch-6-2', lessonNumber: 1, title: '29.1 Inversion (Literary/Formal Style)', description: 'Negative adverbials y conditional inversion.', mode: 'FORGE', order: 0, estimatedMinutes: 35,
        content: `#### 29.1 Inversion (Literary/Formal Style)

**Inversion = Subject and verb switch order for emphasis**

**Negative adverbials + inversion:**
- **Never** have I seen such beauty
- **Rarely** does she complain
- **Seldom** do we encounter this issue
- **Not only** did he apologize, **but** he also paid for damages
- **Hardly** had I arrived **when** the phone rang
- Under **no circumstances** should you reveal this

**Conditional inversion:**
- **Were** I rich, I would travel
- **Had** I known, I would have acted
- **Should** you need help, call me`,
    },
    {
        id: 'les-6-2-2', chapterId: 'ch-6-2', lessonNumber: 2, title: '29.2 Clefts (Emphasis Structures)', description: 'It-clefts y wh-clefts.', mode: 'FORGE', order: 1, estimatedMinutes: 25,
        content: `#### 29.2 Clefts (Emphasis Structures)

**It-clefts:**
- "**It was John who** broke the window" (énfasis en John)
- "**It's the economy that** matters most"

**What/Wh-clefts:**
- "**What I find interesting is** the methodology"
- "**What we need is** better planning"`,
    },
    {
        id: 'les-6-2-3', chapterId: 'ch-6-2', lessonNumber: 3, title: '29.3 Estilo Editorial', description: 'Parallel structure y rule of three.', mode: 'FORGE', order: 2, estimatedMinutes: 20,
        content: `#### 29.3 Estilo Editorial (Concisión, Ritmo, Énfasis)

**Parallel structure:**
- "We came, **we saw**, **we conquered**"

**Rule of three:**
- "Government **of** the people, **by** the people, **for** the people"`,
    },
    {
        id: 'les-6-2-4', chapterId: 'ch-6-2', lessonNumber: 4, title: '29.4 Ellipsis y Sustitución', description: 'Economía discursiva con ellipsis y substitution.', mode: 'FORGE', order: 3, estimatedMinutes: 35,
        content: `#### 29.4 Ellipsis y Sustitución ← **NUEVO**

**Ellipsis = Omitir palabras repetidas para economía discursiva**

**Why important:**
- Evita repetición molesta
- Suena más natural, fluido
- Marca de native-like control

**Types of ellipsis:**

**1. Verbal ellipsis:**
- "Can you help?" "I can [help]" → "I can"
- "Are you coming?" "I am [coming]" → "I am"
- "She said she would call, and she did [call]" → "and she did"

**2. Nominal ellipsis:**
- "I need a red pen. Do you have one [red pen]?" → "Do you have one?"
- "Which car is yours?" "The blue one [car]" → "The blue one"

**3. Clausal ellipsis:**
- "I don't know where [he is]"
- "She asked if I was ready, and I was [ready]"

**Substitution = Reemplazar con palabra más general**

**do/does/did:**
- "She plays tennis better than I do [play tennis]"
- "He works harder than most people do [work]"

**so:**
- "Will it rain?" "I think so [it will rain]"
- "Is she coming?" "I hope so [she is coming]"

**not:**
- "Is he ready?" "I think not [he is not ready]" (formal)
- "I hope not" (más común)

**one/ones:**
- "I need a pen" "Which one? [which pen]"
- "I like the red shoes" "I prefer the black ones [shoes]"

**Examples in context:**

**Without ellipsis (repetitive):**
"I asked if he could help me, and he said he could help me, so he helped me"

**With ellipsis (natural):**
"I asked if he could help, and he said he could, so he did"

**Drilling:**
- Take verbose text
- Rewrite using ellipsis/substitution
- Compare length: 30% shorter is good

---`,
    },

    // ========== CHAPTER 3 - WRITING C2 ==========
    {
        id: 'les-6-3-1', chapterId: 'ch-6-3', lessonNumber: 1, title: '30.1 Critical Review', description: 'Estructura para evaluar trabajos y argumentos.', mode: 'PERFORM', order: 0, estimatedMinutes: 40,
        content: `#### 30.1 Critical Review (Evaluar Evidencia y Razonamiento)

**Structure:**
1. Summary of work
2. Analysis of strengths
3. Analysis of weaknesses
4. Overall evaluation`,
    },
    {
        id: 'les-6-3-2', chapterId: 'ch-6-3', lessonNumber: 2, title: '30.2 Argumentación Sofisticada', description: 'Concesión + refutación.', mode: 'PERFORM', order: 1, estimatedMinutes: 25,
        content: `#### 30.2 Argumentación Sofisticada

**Concesión + refutación:**
- "While X makes a valid point about Y, this argument overlooks Z"`,
    },
    {
        id: 'les-6-3-3', chapterId: 'ch-6-3', lessonNumber: 3, title: '30.3 Reescritura por Registro', description: 'Informal → Formal → Académico.', mode: 'PERFORM', order: 2, estimatedMinutes: 35,
        content: `#### 30.3 Reescritura por Registro

**Informal → Formal → Académico transformations**

---`,
    },

    // ========== CHAPTER 4 - SPEAKING C2 ==========
    {
        id: 'les-6-4-1', chapterId: 'ch-6-4', lessonNumber: 1, title: '31.1 Panel Interview (Hostil)', description: 'Técnicas para interrupciones y presión.', mode: 'PERFORM', order: 0, estimatedMinutes: 40,
        content: `#### 31.1 Panel Interview (Hostil)

**Techniques for hostile questions**

---`,
    },
    {
        id: 'les-6-4-2', chapterId: 'ch-6-4', lessonNumber: 2, title: '31.2 Negociación Compleja', description: 'Trade-offs, limits, multi-party dynamics.', mode: 'PERFORM', order: 1, estimatedMinutes: 40,
        content: `#### 31.2 Negociación Compleja

**Trade-offs, limits, multi-party dynamics**

---`,
    },
    {
        id: 'les-6-4-3', chapterId: 'ch-6-4', lessonNumber: 3, title: '31.3 Persuasión: Storytelling, Framing, Cierre', description: 'Narrative arc, emotional appeals, call to action.', mode: 'PERFORM', order: 2, estimatedMinutes: 35,
        content: `#### 31.3 Persuasión: Storytelling, Framing, Cierre

**Narrative arc, emotional appeals, call to action**

---`,
    },

    // ========== CHAPTER 5 - CULTURE & PRAGMATICS ==========
    {
        id: 'les-6-5-1', chapterId: 'ch-6-5', lessonNumber: 1, title: '32.1 Subtexto, Implicatura, Humor Seco', description: 'Lo no dicho: understatement, ironía y lectura entre líneas.', mode: 'FORGE', order: 0, estimatedMinutes: 35,
        content: `#### 32.1 Subtexto, Implicatura, Humor Seco

**Understanding what's NOT said:**
- British understatement
- Irony vs sarcasm
- Reading between the lines`,
    },
    {
        id: 'les-6-5-2', chapterId: 'ch-6-5', lessonNumber: 2, title: '32.2 Eufemismos', description: 'Eufemismos UK comunes.', mode: 'FORGE', order: 1, estimatedMinutes: 25,
        content: `#### 32.2 Eufemismos

**Common UK euphemisms:**
- "Pass away" = die
- "Between jobs" = unemployed
- "Economical with the truth" = lying`,
    },
    {
        id: 'les-6-5-3', chapterId: 'ch-6-5', lessonNumber: 3, title: '32.3 Análisis de Discurso', description: 'Lenguaje político, publicidad y técnicas de persuasión.', mode: 'FORGE', order: 2, estimatedMinutes: 35,
        content: `#### 32.3 Análisis de Discurso ← **NUEVO**

**Political language:**
- Euphemisms: "collateral damage" = civilian deaths
- Spin: reframing negative as positive
- Dog whistles: coded language for specific audiences

**Advertising rhetoric:**
- Emotional appeals vs logical
- Imperative mood: "Buy now", "Don't miss out"
- Weasel words: "up to 50% off", "helps reduce"

**Persuasion techniques:**
- Ethos (credibility): "Dentists recommend..."
- Pathos (emotion): "Children are suffering..."
- Logos (logic): "Studies show..."`,
    },
    {
        id: 'les-6-5-4', chapterId: 'ch-6-5', lessonNumber: 4, title: '32.4 Regionalismos UK Expandidos', description: 'Detalles por acento y recursos para entrenar.', mode: 'FORGE', order: 3, estimatedMinutes: 40,
        content: `#### 32.4 Regionalismos UK Expandidos ← **NUEVO**

**Major UK accents (listening practice):**

**1. Cockney (East London):**
- Glottal stop: "butter" → "bu'er"
- Rhyming slang: "apples and pears" = stairs
- Th-fronting: "think" → "fink"

**2. Scouse (Liverpool):**
- Distinctive intonation (sing-song)
- "K" sound for "ck": "book" → "buk"
- Famous: The Beatles

**3. Geordie (Newcastle):**
- Very distinct from RP
- "Why aye, man" = Yes
- "Gan" = go

**4. Scottish:**
- Rolled R
- "Aye" = yes, "Wee" = small
- Edinburgh vs Glasgow (different)

**5. Welsh English:**
- Lilting intonation
- Clear consonants
- Influenced by Welsh language

**6. Estuary English:**
- Between RP and Cockney
- Very common in Southeast
- Modern London accent

**Resources for accent training:**
- YouTube: Search "[accent name] accent examples"
- TV: Shameless UK (Manchester), Trainspotting (Scottish)
- Podcasts from different UK regions`,
    },
    {
        id: 'les-6-5-5', chapterId: 'ch-6-5', lessonNumber: 5, title: '32.5 Colocaciones Finas y Prosodia Semántica', description: 'Prosodic meaning y matices.', mode: 'FORGE', order: 4, estimatedMinutes: 30,
        content: `#### 32.5 Colocaciones Finas y Prosodia Semántica

**Prosodic meaning:**
- Words that "sound" a certain way
- "Notorious" (always negative)
- "Renowned" (always positive)

---`,
    },

    // ========== CHAPTER 6 - TOOLKIT ==========
    {
        id: 'les-6-6-1', chapterId: 'ch-6-6', lessonNumber: 0, title: '33.0 Toolkit y Mantenimiento', description: 'Checklist, indicadores y mantenimiento de por vida.', mode: 'ACQUIRE', order: 0, estimatedMinutes: 15,
        content: `## 📦 TOOLKIT VOLUMEN VI (C2)

### Checklist de Competencias (CEFR C2)

**Listening:**
- [ ] Entiendo cualquier tipo de lenguaje hablado
- [ ] Comprendo acentos regionales UK sin dificultad
- [ ] Capto subtexto, ironía y humor seco

**Speaking:**
- [ ] Argumento con precision y sutileza
- [ ] Uso register shifts apropiados
- [ ] Manejo interrupciones y presión con compostura

**Writing:**
- [ ] Escribo con calidad publicable
- [ ] Domino múltiples registros (formal, journalistic, academic)
- [ ] Uso ellipsis y sustitución naturalmente

---

### Indicadores de Maestría C2

| Indicador | Status |
|-----------|--------|
| Sueñas en inglés regularmente | [ ] |
| Piensas automáticamente en inglés | [ ] |
| Reacciones espontáneas en inglés | [ ] |
| Nativos no detectan que eres L2 | [ ] |
| Puedes dar presentaciones sin notas | [ ] |
| Escribes sin revisar gramática | [ ] |

---

**🎉 FIN DE VOLUMEN VI**

**FELICITACIONES - Has alcanzado maestría C2**

**Mantenimiento de por vida:**
- Input diario (30 min mínimo)
- Speaking semanal con nativos
- Writing mensual (ensayos, reviews)
- Actualización de vocabulary (nuevos términos)

**El inglés ahora es TUYO. Úsalo sin miedo.**`,
    },
];
