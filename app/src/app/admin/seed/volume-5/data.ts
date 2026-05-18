// ============================================
// VOLUME 5 - COMPLETE SEED DATA
// B2→C1: Inglés Universitario Británico
// CONTENT COPIED FROM API SEED ENDPOINT
// ============================================

import { Timestamp } from 'firebase/firestore';

export const COURSE_ID = 'en';
export const ADMIN_USER_ID = 'system';

export const getVolumeData = (now: Timestamp) => ({
    id: 'vol-5',
    courseId: COURSE_ID,
    volumeNumber: 5,
    title: 'VOLUMEN V — C1: Inglés Universitario Británico',
    description: 'Duración estimada: 24-30 semanas | Total: ~360 horas',
    contentMode: 'markdown' as const,
    content: '',
    cefrLevelStart: 'B2' as const,
    cefrLevelEnd: 'C1' as const,
    estimatedWeeks: 27,
    estimatedHoursPerDay: 2,
    objectives: [
        'Leer textos densos con técnica (skimming/scanning/intensive) y mantener comprensión',
        'Dominar AWL + collocations académicas y producir vocabulario activo',
        'Escribir estilo universitario (PEEL/TEEL), reportes y síntesis con múltiples fuentes',
        'Usar gramática C1: modality avanzada, hedging y cohesión con referencing/parallelism',
        'Hablar con control alto: debate, Q&A agresivo e intervenciones formales',
        'Adoptar UK English (spelling, vocabulario y pragmática de cortesía/understatement)',
    ],
    status: 'published' as const,
    order: 5,
    createdAt: now,
    updatedAt: now,
    createdBy: ADMIN_USER_ID,
});

export const CHAPTERS = [
    { id: 'ch-5-0', chapterNumber: 21, title: 'Cap. 21 — Setup y Gates (Volumen V)', description: 'Herramientas, funciones IA y criterios de avance.', order: 0 },
    { id: 'ch-5-1', chapterNumber: 22, title: 'Cap. 22: Academic Reading (Densidad y Velocidad)', description: 'Artículos/ensayos/editoriales + técnicas y stance.', order: 1 },
    { id: 'ch-5-2', chapterNumber: 23, title: 'Cap. 23: Academic Vocabulary y Collocations', description: 'AWL + collocations, register y nominalisation.', order: 2 },
    { id: 'ch-5-3', chapterNumber: 24, title: 'Cap. 24: Grammar C1 (Estilo y Precisión)', description: 'Modality avanzada, hedging y cohesión.', order: 3 },
    { id: 'ch-5-4', chapterNumber: 25, title: 'Cap. 25: Writing Universitario', description: 'Essay formal, report y synthesis.', order: 4 },
    { id: 'ch-5-5', chapterNumber: 26, title: 'Cap. 26: Speaking C1 (Alto Control)', description: 'Debate, Q&A agresivo y presentaciones formales.', order: 5 },
    { id: 'ch-5-6', chapterNumber: 27, title: 'Cap. 27: British Usage y Estilo', description: 'UK vs US, vocabulario y pragmática británica.', order: 6 },
    { id: 'ch-5-7', chapterNumber: 28, title: 'Cap. 28 — Toolkit Volumen V (C1)', description: 'Checklist CEFR C1 y errores frecuentes.', order: 7 },
];

export const LESSONS = [
    // ========== CHAPTER 0 - SETUP ==========
    {
        id: 'les-5-0-1', chapterId: 'ch-5-0', lessonNumber: 0, title: '21.0 Introducción', description: 'Vista general del volumen.', mode: 'ACQUIRE', order: 0, estimatedMinutes: 5,
        content: `## 📕 VOLUMEN V — C1: Inglés Universitario Británico
**Duración estimada: 24-30 semanas | Total: ~360 horas**

---`,
    },
    {
        id: 'les-5-0-2', chapterId: 'ch-5-0', lessonNumber: 1, title: '21.1 Herramientas e Integración IA', description: 'Stack, funciones IA y recursos del nivel.', mode: 'ACQUIRE', order: 1, estimatedMinutes: 25,
        content: `### 🔧 HERRAMIENTAS E INTEGRACIÓN IA

| Herramienta | Propósito | Obligatorio |
|-------------|-----------|-------------|
| **Anki + FSRS** | AWL, collocations académicas | ✅ SÍ |
| **Grammarly Premium** | Academic writing | ✅ SÍ |
| **Hemingway Editor** | Claridad y concisión | ✅ SÍ |
| **The Enforcer App** | Debates, Q&A hostil | ✅ SÍ |
| **Zotero/Mendeley** | Citation management | ⚪ Recomendado |

#### 🤖 Funciones IA en Este Volumen

**Writing Universitario con Rubrica:**
\`\`\`
[Subes ensayo de 500 palabras]
IA: "Academic Essay Analysis:
     Structure (PEEL): 8/10 - Good, but conclusion weak
     Vocabulary (AWL): 7/10 - Use more academic terms
     Hedging: 6/10 - Too assertive, add 'arguably', 'it appears'
     Cohesion: 8/10 - Good use of discourse markers
     Overall: 7.3/10 - Upper B2, approaching C1"
\`\`\`

**Q&A Hostil Simulado:**
- IA te interrumpe y cuestiona
- Debes defender tu posición bajo presión
- Evalúa claridad, compostura, argumentación

**Academic Vocabulary Quiz:**
- AWL por categorías (cause, contrast, evidence)
- Collocations en contexto académico
- Producción activa, no solo reconocimiento

#### 📚 Recursos Este Nivel

**YouTube:**
- University lectures (MIT OpenCourseWare)
- BBC In Our Time (discussions)
- The School of Life (philosophy)

**Podcasts:**
- In Our Time (BBC Radio 4)
- Philosophize This!
- History of Philosophy

**Academic Reading:**
- Guardian Long Reads
- The Economist
- Academic papers (Google Scholar)

---`,
    },
    {
        id: 'les-5-0-3', chapterId: 'ch-5-0', lessonNumber: 2, title: '21.2 Criterios de Avance a Volumen VI', description: 'Gates mínimos para avanzar.', mode: 'ACQUIRE', order: 2, estimatedMinutes: 10,
        content: `### 📊 Criterios de Avance a Volumen VI

| Métrica | Objetivo Mínimo |
|---------|-----------------|
| Test diagnóstico | ≥90% |
| AWL words | 300+ |
| WPM Speaking | ≥140 |
| Error rate | ≤5% |
| Horas input | 600+ |
| Academic essay | Score ≥7.0 IELTS |

---`,
    },

    // ========== CHAPTER 1 - ACADEMIC READING ==========
    {
        id: 'les-5-1-1', chapterId: 'ch-5-1', lessonNumber: 1, title: '22.1 Artículos, Ensayos, Editoriales', description: 'Skimming, scanning, intensive reading + speed progression.', mode: 'FORGE', order: 0, estimatedMinutes: 35,
        content: `#### 22.1 Artículos, Ensayos, Editoriales

**Reading techniques:**

**1. Skimming (idea general - 2-3 min):**
- Leer título, abstract, introduction, conclusion
- First sentence of each paragraph (topic sentences)
- Identificar estructura y argumento principal

**2. Scanning (información específica):**
- Buscar nombres, fechas, números, keywords
- No leer todo, solo localizar data

**3. Intensive reading (análisis profundo):**
- Leer línea por línea
- Subrayar ideas clave
- Anotar en márgenes
- Identificar argumentos y evidencia

**Speed reading progression:**
- Semana 1-4: 200 wpm (words per minute)
- Semana 5-12: 250 wpm
- Semana 13-20: 300 wpm
- Semana 21+: 350+ wpm

**Comprehension must stay >80%**`,
    },
    {
        id: 'les-5-1-2', chapterId: 'ch-5-1', lessonNumber: 2, title: '22.2 Subrayado Estratégico + Resumen Fiel', description: 'Qué subrayar, color coding y resumen 10%.', mode: 'FORGE', order: 1, estimatedMinutes: 30,
        content: `#### 22.2 Subrayado Estratégico + Resumen Fiel

**What to highlight:**
- Thesis statement (argumento principal)
- Topic sentences (primera frase de párrafos)
- Key evidence y data
- Autor's conclusions
- **NOT:** Ejemplos extensos, detalles menores

**Color coding system:**
- **Yellow:** Main argument/thesis
- **Green:** Supporting evidence
- **Pink:** Counter-arguments
- **Blue:** Definitions/key terms

**Summary technique:**
- 100 palabras por cada 1000 del original (10%)
- Incluir: autor, fecha, argumento, evidencia principal, conclusión
- **NO copiar frases** (parafrasear siempre)
- Usar presente simple: "Smith argues that..."`,
    },
    {
        id: 'les-5-1-3', chapterId: 'ch-5-1', lessonNumber: 3, title: '22.3 Inferencias y Postura del Autor (Stance)', description: 'Neutral/tentative/strong/critical + propósito.', mode: 'FORGE', order: 2, estimatedMinutes: 30,
        content: `#### 22.3 Inferencias y Postura del Autor (Stance)

**Identifying stance:**

**Neutral/objective:**
- "Research shows..."
- "Studies indicate..."
- "It has been found that..."

**Tentative/cautious:**
- "It appears that..."
- "This suggests..."
- "It could be argued that..."

**Strong/confident:**
- "Clearly..."
- "Undoubtedly..."
- "It is evident that..."

**Critical:**
- "However, this overlooks..."
- "This view is problematic because..."
- "Critics have argued..."

**Author's purpose:**
- **Persuade:** Strong language, emotional appeals
- **Inform:** Neutral tone, facts and data
- **Analyze:** Comparison, evaluation, evidence
- **Critique:** Identify weaknesses, propose alternatives

---`,
    },

    // ========== CHAPTER 2 - ACADEMIC VOCABULARY ==========
    {
        id: 'les-5-2-1', chapterId: 'ch-5-2', lessonNumber: 1, title: '23.1 AWL (Academic Word List) como Base', description: 'AWL sublist 1 + collocations prioritarias.', mode: 'FORGE', order: 0, estimatedMinutes: 40,
        content: `#### 23.1 AWL (Academic Word List) como Base

**Coxhead's AWL:** 570 word families (representa ~10% de textos académicos)

**Sublist 1 (más frecuentes) - 60 familias:**
analyze, approach, area, assess, assume, authority, available, benefit, concept, consist, constitute, context, contract, create, data, define, derive, distribute, economy, environment, establish, estimate, evident, export, factor, finance, formula, function, identify, income, indicate, individual, interpret, involve, issue, labor, legal, legislate, major, method, occur, percent, period, policy, principle, proceed, process, require, research, respond, role, section, sector, significant, similar, source, specific, structure, theory, vary

**High-priority collocations (aprenderlas como bloques):**

**Analysis patterns:**
- carry out/conduct an analysis
- detailed/thorough/in-depth analysis
- the analysis shows/reveals/indicates

**Research patterns:**
- conduct/carry out research
- research suggests/indicates/shows
- body of research
- empirical research

**Theory patterns:**
- develop/propose a theory
- according to the theory
- theoretical framework
- theory states/suggests

**Evidence patterns:**
- provide/present evidence
- empirical/anecdotal/conclusive evidence
- evidence suggests/indicates/shows
- lack of evidence
- based on evidence

**Approach patterns:**
- take an approach
- innovative/novel/traditional approach
- approach focuses on
- theoretical approach

**Data patterns:**
- collect/gather data
- analyze/interpret data
- raw/empirical/qualitative/quantitative data
- data shows/reveals/indicates`,
    },
    {
        id: 'les-5-2-2', chapterId: 'ch-5-2', lessonNumber: 2, title: '23.2 Collocations Académicas Esenciales', description: 'Chunks académicos de alta frecuencia.', mode: 'FORGE', order: 1, estimatedMinutes: 30,
        content: `#### 23.2 Collocations Académicas Esenciales

**Raise concerns:**
- "Critics raise concerns about..."
- "This raises serious concerns"

**Pose a challenge:**
- "Climate change poses a significant challenge"
- "This poses challenges for policymakers"

**Draw a distinction:**
- "We must draw a distinction between..."
- "The author draws a clear distinction"

**Provide evidence:**
- "Studies provide compelling evidence"
- "The data provides strong evidence"

**Reach a conclusion:**
- "The researchers reached the conclusion that..."
- "Based on this, we can reach the conclusion"

**Play a role:**
- "Education plays a crucial role in..."
- "Technology plays an increasingly important role"

**Exercise caution:**
- "Researchers should exercise caution when..."
- "It is important to exercise caution"

**Gain insight:**
- "This study gains insight into..."
- "We can gain valuable insights"

**Shed light:**
- "This research sheds light on..."
- "The findings shed new light"

**Make a contribution:**
- "This paper makes a significant contribution"
- "Smith makes an important contribution to..."

**Hold the view:**
- "Many scholars hold the view that..."
- "Critics hold the view that..."

**Call into question:**
- "This calls into question the validity of..."
- "Recent evidence calls this theory into question"`,
    },
    {
        id: 'les-5-2-3', chapterId: 'ch-5-2', lessonNumber: 3, title: '23.3 Register Académico: Formalidad', description: 'Transformaciones informal→formal, pasiva e impersonalidad.', mode: 'FORGE', order: 2, estimatedMinutes: 35,
        content: `#### 23.3 Register Académico: Formalidad

**Informal → Formal transformations:**

| Informal | Formal |
|----------|--------|
| get | obtain, receive, acquire |
| a lot of | considerable, substantial, numerous |
| show | demonstrate, illustrate, indicate |
| make | construct, create, produce |
| find out | discover, ascertain, determine |
| think | consider, believe, maintain |
| talk about | discuss, examine, address |
| good | beneficial, advantageous, favorable |
| bad | detrimental, adverse, unfavorable |
| big | significant, substantial, considerable |
| small | minor, limited, negligible |
| thing | factor, aspect, element |
| use | utilize, employ, implement |
| help | facilitate, assist, contribute to |
| need | require, necessitate |

**Avoiding personal pronouns:**
- ❌ "I think this shows..." → ✅ "This demonstrates..."
- ❌ "We can see that..." → ✅ "It is evident that..."
- ❌ "You should note..." → ✅ "It should be noted..."

**Passive voice preference:**
- ❌ "Researchers conducted the study" → ✅ "The study was conducted"
- ❌ "We analyzed the data" → ✅ "The data was analyzed"`,
    },
    {
        id: 'les-5-2-4', chapterId: 'ch-5-2', lessonNumber: 4, title: '23.4 Nominalisation Académica', description: 'Verbal→nominal style, patterns y drilling.', mode: 'FORGE', order: 3, estimatedMinutes: 50,
        content: `#### 23.4 Nominalisation Académica ← **NUEVO**

**¿Qué es nominalisation?**
Transformar verbos/adjetivos en sustantivos. Es el CORAZÓN del estilo académico formal.

**Why nominalisation?**
- Más denso, conciso
- Más formal/académico
- Permite estructuras complejas
- Enfoque en conceptos abstractos

**Verb → Noun transformations:**

**-tion/-sion (más común):**
- investigate → investigation
- analyze → analysis (irregular)
- conclude → conclusion
- discuss → discussion
- produce → production
- evaluate → evaluation

**-ment:**
- improve → improvement
- develop → development
- assess → assessment
- achieve → achievement

**-ance/-ence:**
- perform → performance
- exist → existence
- differ → difference
- occur → occurrence

**-al:**
- arrive → arrival
- refuse → refusal
- propose → proposal

**Irregular transformations:**
- grow → growth
- choose → choice
- fail → failure
- succeed → success

**CONTRAST: Verbal vs Nominal style**

**Verbal style (más simple, conversacional):**
- "When we analyze the data, we can see that..."
- "If you understand the concept, you can apply it"

**Nominal style (más académico, denso):**
- "Data analysis reveals that..." / "Analysis of the data shows..."
- "Understanding of the concept facilitates application"

**Drilling:** 50 transformaciones/semana
- Week 1-2: Recognition (highlight in papers)
- Week 3-4: Transformation (verbal → nominal)
- Week 5+: Natural production in essays

---`,
    },

    // ========== CHAPTER 3 - GRAMMAR C1 ==========
    {
        id: 'les-5-3-1', chapterId: 'ch-5-3', lessonNumber: 1, title: '24.1 Modality Avanzada', description: 'Modales C1 y lectura deductiva.', mode: 'FORGE', order: 0, estimatedMinutes: 35,
        content: `#### 24.1 Modality Avanzada

**Might well (probabilidad significativa):**
- "This might well be the solution" (muy posible)
- "He might well have forgotten" (pasado - probable)

**Cannot have (impossibilidad deductiva - pasado):**
- "She cannot have seen him" (imposible que lo haya visto)
- "They cannot have finished already" (lógicamente imposible)

**Is likely to / unlikely to:**
- "The economy is likely to improve"
- "He is unlikely to accept the offer"

**Must have (deducción lógica - pasado):**
- "She must have left early" (la única explicación lógica)
- "They must have known" (seguramente sabían)

**Should have (obligación no cumplida - pasado):**
- "You should have called" (no llamaste, pero debías)
- "He should have studied more" (no estudió suficiente)

**Could have (posibilidad pasada no realizada):**
- "I could have helped" (tenía capacidad, no lo hice)
- "It could have been worse" (posibilidad)

**Would have (condicional - pasado):**
- "I would have gone if I had known" (Third Conditional)
- "He said he would have helped"`,
    },
    {
        id: 'les-5-3-2', chapterId: 'ch-5-3', lessonNumber: 2, title: '24.2 Hedging Académico (Mitigar Claims)', description: 'Hedging verbs, modal hedging y cuantificadores.', mode: 'FORGE', order: 1, estimatedMinutes: 35,
        content: `#### 24.2 Hedging Académico (Mitigar Claims)

**Why hedge?** Precisión académica, evitar overgeneralization, mostrar prudencia intelectual.

**Hedging verbs:**
- **Strong:** proves, shows, demonstrates
- **Hedged:** suggests, indicates, implies, appears to

Examples:
- ❌ "This proves the theory" → ✅ "This suggests/indicates..."
- ❌ "All students benefit" → ✅ "Students tend to benefit"

**Modal hedging:**
- may/might/could
- "This might explain..."
- "It could be argued that..."
- "This may indicate..."

**Adverbs:**
- perhaps, possibly, probably
- "This is perhaps the most significant..."
- "It is probably due to..."

**Adjectives:**
- possible, probable, likely
- "One possible explanation..."
- "A probable cause..."

**Phrases:**
- It appears that...
- It seems that...
- It could be contended that...
- It is arguable that...
- To a certain extent...
- In some cases...

**Hedging quantities:**
- many/some/several (not "all")
- often/frequently (not "always")
- tend to/generally (not "definitely")`,
    },
    {
        id: 'les-5-3-3', chapterId: 'ch-5-3', lessonNumber: 3, title: '24.3 Cohesión: Referencing, Parallelism', description: 'Referencing, such/the former/the latter, parallel structures.', mode: 'FORGE', order: 2, estimatedMinutes: 35,
        content: `#### 24.3 Cohesión: Referencing, Parallelism

**Referencing (evitar repetición):**

**This/That/These/Those + noun:**
- "Climate change is accelerating. **This trend** is worrying."
- "Students cheated on the exam. **This behavior** is unacceptable."

**Such + noun:**
- "Poverty is increasing. **Such circumstances** require action."
- "The policy failed. **Such failures** are common."

**The former/The latter:**
- "Both capitalism and socialism have merits. **The former** prioritizes freedom, **the latter** equality."

**Pronouns (it, they, them, its, their):**
- Use carefully to avoid ambiguity
- Ensure clear antecedent

---

**Parallelism (estructura simétrica):**

**Lists must be parallel:**
- ❌ "He enjoys reading, to swim, and cycling"
- ✅ "He enjoys reading, swimming, and cycling"

**Comparisons must be parallel:**
- ❌ "Her writing is better than John"
- ✅ "Her writing is better than John's"

**Correlative conjunctions:**
- not only... but also
- either... or
- neither... nor
- both... and

Examples:
- "The policy is **not only** ineffective **but also** expensive"
- "Students must **either** attend class **or** watch recordings"

**Parallel structures in arguments:**
"There are three reasons: **economic** growth, **social** stability, and **environmental** sustainability"
(All adjective + noun pattern)

---`,
    },

    // ========== CHAPTER 4 - WRITING UNIVERSITARIO ==========
    {
        id: 'les-5-4-1', chapterId: 'ch-5-4', lessonNumber: 1, title: '25.1 Essay Formal (Estructura PEEL/TEEL)', description: 'PEEL, estructura de 1000 palabras y referencing.', mode: 'PERFORM', order: 0, estimatedMinutes: 45,
        content: `#### 25.1 Essay Formal (Estructura PEEL/TEEL)

**PEEL structure for paragraphs:**
- **P**oint: Topic sentence (idea principal)
- **E**vidence: Data, quote, study
- **E**xplanation: Análisis del evidence
- **L**ink: Conexión back to thesis

**Example paragraph:**
\`\`\`
(P) Social media has a detrimental effect on mental health,
particularly among adolescents. (E) A study by Smith et al.
(2023) found that teenagers who use social media for more
than 3 hours daily are 30% more likely to experience
depression. (E) This correlation exists because constant
exposure to idealized images creates unrealistic
expectations and reduces self-esteem. (L) Therefore,
limiting social media use is crucial for protecting young
people's psychological wellbeing.
\`\`\`

**Full essay structure (1000 words):**

**Introduction (10% - 100 words):**
- Hook (interesting fact/question)
- Background (3-4 frases de contexto)
- Thesis statement (tu argumento claro)
- Essay map ("This essay will examine...")

**Body Paragraph 1 (25% - 250 words):**
- PEEL format
- Primera razón/argumento

**Body Paragraph 2 (25% - 250 words):**
- PEEL format
- Segunda razón/argumento

**Body Paragraph 3 (20% - 200 words):**
- Counter-argument + Refutation
- "While critics argue X, this overlooks Y"

**Conclusion (10% - 100 words):**
- Restate thesis (parafrasear)
- Summarize main points
- Broader implications
- **NO** new information

**Referencing:**
- **In-text:** (Smith, 2023) or Smith (2023) argues...
- **Bibliography/Works Cited:** Full details at end`,
    },
    {
        id: 'les-5-4-2', chapterId: 'ch-5-4', lessonNumber: 2, title: '25.2 Report (Headings, Findings, Recommendations)', description: 'Estructura completa, lenguaje y secciones.', mode: 'PERFORM', order: 1, estimatedMinutes: 45,
        content: `#### 25.2 Report (Headings, Findings, Recommendations)

**Report structure:**

**Title Page:**
- Report title
- Author name
- Date
- For whom

**Executive Summary (150 words):**
- Brief overview of entire report
- Key findings
- Main recommendations

**Table of Contents:**
- Section headings + page numbers

**Introduction:**
- Background
- Purpose/Objectives
- Scope/Limitations
- Methodology

**Findings (Main Body):**
- Section 1: Heading
  - Data/observations
  - Analysis
- Section 2: Heading
  - Data/observations
  - Analysis
- [Continue...]

**Discussion:**
- Interpretation of findings
- Comparison with existing research
- Limitations

**Conclusions:**
- Summary of key points
- Answer to research question

**Recommendations:**
- Numbered list
- Specific, actionable
- Prioritized

**References:**
- All sources cited

**Appendices:**
- Raw data, surveys, charts

**Report language:**
- Passive voice: "It was found that..."
- Impersonal: "The data suggests..."
- Headings: Clear, descriptive
- Bullet points: For lists
- Visuals: Tables, graphs (with captions)`,
    },
    {
        id: 'les-5-4-3', chapterId: 'ch-5-4', lessonNumber: 3, title: '25.3 Synthesis: 2-3 Fuentes → Una Posición Propia', description: 'Synthesis vs summary, patrones y ejemplo.', mode: 'PERFORM', order: 2, estimatedMinutes: 45,
        content: `#### 25.3 Synthesis: 2-3 Fuentes → Una Posición Propia

**Synthesis ≠ Summary**
- Summary: Reportar qué dice cada autor
- Synthesis: Integrar ideas de múltiples fuentes + tu análisis

**Steps:**
1. **Read** all sources carefully
2. **Identify** common themes and disagreements
3. **Compare** perspectives
4. **Evaluate** strengths/weaknesses
5. **Formulate** your own position

**Synthesis patterns:**

**Agreement:**
"Both Smith (2022) and Jones (2023) argue that climate action is urgent. Smith focuses on economic costs, while Jones emphasizes moral imperatives. However, both conclude that immediate policy changes are essential."

**Disagreement:**
"While Smith (2022) contends that remote work increases productivity, Johnson (2023) argues the opposite, citing collaboration challenges. These contradictory findings suggest that productivity may depend on industry-specific factors."

**Extension:**
"Building on Smith's (2022) framework of social capital, this essay proposes that digital communities can also foster meaningful connections, though through different mechanisms."

**Synthesis language:**
- **Similarity:** Similarly, / Likewise, / In the same way,
- **Difference:** In contrast, / Conversely, / On the other hand,
- **Addition:** Furthermore, / Moreover, / Additionally,
- **Causation:** Consequently, / As a result, / Therefore,

---`,
    },

    // ========== CHAPTER 5 - SPEAKING C1 ==========
    {
        id: 'les-5-5-1', chapterId: 'ch-5-5', lessonNumber: 1, title: '26.1 Debate Cronometrado', description: 'Formato, técnicas, rebuttal y delivery.', mode: 'PERFORM', order: 0, estimatedMinutes: 45,
        content: `#### 26.1 Debate Cronometrado

**Debate format:**

**Structure (10 minutes total):**
1. **Opening statement** (90s): Posición + 2 argumentos
2. **Rebuttal** (60s): Refutar oponente
3. **Defense** (60s): Defender tu posición
4. **Cross-examination** (2 min): Preguntas mutuas
5. **Closing statement** (60s): Resumen + apelación final

**Debate techniques:**

**Constructing arguments:**
- **Claim:** Your position
- **Warrant:** Why it's true
- **Impact:** Why it matters

Example:
- Claim: "Universal basic income should be implemented"
- Warrant: "Automation is eliminating jobs"
- Impact: "Without UBI, millions will face poverty"

**Rebuttal strategies:**
1. **Challenge evidence:** "Your source is outdated"
2. **Alternative explanation:** "Correlation doesn't prove causation"
3. **Show consequences:** "Your proposal would lead to inflation"

**Signposting in debate:**
- "My opponent claims... However..."
- "The fundamental issue is..."
- "This argument fails because..."
- "Consider the implications..."

**Delivery tips:**
- Speak clearly, not fast
- Eye contact with judges/audience
- Confident tone (even if nervous)
- Use pauses for emphasis
- Avoid: um, uh, like, you know`,
    },
    {
        id: 'les-5-5-2', chapterId: 'ch-5-5', lessonNumber: 2, title: '26.2 Q&A Agresivo (Interrupciones, Aclaraciones)', description: 'Clarify, buy time, deflect, bridge, admit uncertainty.', mode: 'PERFORM', order: 1, estimatedMinutes: 40,
        content: `#### 26.2 Q&A Agresivo (Interrupciones, Aclaraciones)

**Handling difficult questions:**

**1. Clarification:**
"Could you clarify what you mean by...?"
"Are you asking about X or Y specifically?"

**2. Buying time:**
"That's an excellent question. Let me think..."
"That's a complex issue. To address it properly..."

**3. Deflecting:**
"While that's important, it's outside the scope of..."
"I'd need more data to answer that definitively, but..."

**4. Bridging (pivot to your message):**
"That's one perspective. What's more important is..."
"Interestingly, this relates to my main point about..."

**5. Admitting uncertainty (better than faking):**
"I don't have that specific data, but I can tell you..."
"That's not my area of expertise, however..."

**Handling interruptions:**
- **Polite:** "If I could just finish my point..."
- **Firm:** "Please let me complete my response."
- **Acknowledge:** "I hear your concern. Let me address it."

**Interrupting back (assertively, not rudely):**
- "May I add something?"
- "If I could interject..."
- "That's a fair point, but consider..."`,
    },
    {
        id: 'les-5-5-3', chapterId: 'ch-5-5', lessonNumber: 3, title: '26.3 Presentaciones con Signposting Formal', description: 'Signposting avanzado, transiciones y cierre.', mode: 'PERFORM', order: 2, estimatedMinutes: 35,
        content: `#### 26.3 Presentaciones con Signposting Formal

**Advanced signposting:**

**Introduction:**
- "Today, I'm going to explore..."
- "My presentation is divided into three parts..."
- "By the end, you'll understand..."

**Transitions:**
- **Sequence:** Firstly, / To begin with, / Subsequently, / Finally,
- **Addition:** Furthermore, / Moreover, / In addition to this,
- **Contrast:** Conversely, / On the contrary, / However,
- **Cause/Effect:** Consequently, / As a result, / Therefore,
- **Example:** To illustrate this point, / For instance, / Consider,
- **Emphasis:** Crucially, / It's vital to note that, / Significantly,

**Internal summaries:**
- "So far, we've seen that..."
- "To recap, I've covered..."
- "Let me summarize this section..."

**Returning to main point:**
- "Returning to my central argument..."
- "This brings us back to..."
- "As I mentioned earlier..."

**Introducing visuals:**
- "As you can see from this graph..."
- "This chart illustrates..."
- "Direct your attention to..."

**Conclusion:**
- "To sum up, we've examined..."
- "In conclusion, the key takeaway is..."
- "Let me leave you with this thought..."

**Inviting questions:**
- "I'd be happy to take questions"
- "Please feel free to ask"
- "Are there any questions?"

---`,
    },

    // ========== CHAPTER 6 - BRITISH USAGE ==========
    {
        id: 'les-5-6-1', chapterId: 'ch-5-6', lessonNumber: 1, title: '27.1 Ortografía UK vs US', description: 'Diferencias y reglas UK.', mode: 'FORGE', order: 0, estimatedMinutes: 30,
        content: `#### 27.1 Ortografía UK vs US

**Spelling differences:**

| UK | US |
|----|-----|
| colour, favour, honour | color, favor, honor |
| organise, realise, analyse | organize, realize, analyze |
| centre, theatre, litre | center, theater, liter |
| travelled, cancelled | traveled, canceled |
| defence, licence (n) | defense, license (n) |
| grey | gray |
| catalogue, dialogue | catalog, dialog |
| cheque | check |
| jewellery | jewelry |
| programme (TV) | program |

**UK spelling rules:**
- **-our** (not -or): behaviour, neighbour
- **-re** (not -er): metre, fibre
- **-ise/-yse** (not -ize/-yze): criticise, analyse
- **Double l** in -ing: travelling, modelling`,
    },
    {
        id: 'les-5-6-2', chapterId: 'ch-5-6', lessonNumber: 2, title: '27.2 Vocabulario UK (flat, queue)', description: 'Diferencias UK/US + idioms británicos.', mode: 'FORGE', order: 1, estimatedMinutes: 35,
        content: `#### 27.2 Vocabulario UK (flat, queue)

**Common differences:**

| Concept | UK | US |
|---------|---|-----|
| Apartamento | flat | apartment |
| Ascensor | lift | elevator |
| Otoño | autumn | fall |
| Camión | lorry | truck |
| Metro | underground/tube | subway |
| Cola (fila) | queue | line |
| Vacaciones | holiday | vacation |
| Fútbol | football | soccer |
| Basura | rubbish | trash/garbage |
| Parabrisas | windscreen | windshield |
| Gasolina | petrol | gas/gasoline |
| Autopista | motorway | highway/freeway |
| Pavimento | pavement | sidewalk |
| Bill | bill | check (restaurant) |
| Celular | mobile | cell phone |
| Piso/suelo | ground floor | first floor |
| Primer piso | first floor | second floor |
| Jardín | garden | yard |
| Tienda | shop | store |
| Farmacia | chemist's | pharmacy/drugstore |

**British idioms:**
- "Bob's your uncle" (y listo)
- "Taking the mickey" (tomando el pelo)
- "Chuffed to bits" (muy contento)
- "Gutted" (devastado)
- "Cheeky" (atrevido/pícaro)
- "Brilliant" (excelente - muy usado)
- "Proper" (de verdad/auténtico)
- "Dodgy" (sospechoso)`,
    },
    {
        id: 'les-5-6-3', chapterId: 'ch-5-6', lessonNumber: 3, title: '27.3 Understatement y Cortesía Británica', description: 'Understatement, indirect language, apologizing y softening.', mode: 'FORGE', order: 2, estimatedMinutes: 35,
        content: `#### 27.3 Understatement y Cortesía Británica (Pragmática de Alto Nivel)

**British understatement:**
- "Not bad" = very good
- "A bit disappointing" = terrible
- "I'm not entirely convinced" = I completely disagree
- "That's quite interesting" = fascinating / or = boring (context!)
- "With all due respect" = I think you're wrong
- "I hear what you're saying" = I disagree

**Indirect language:**
- ❌ "That's wrong" → ✅ "I'm not sure that's quite right"
- ❌ "I want..." → ✅ "I was wondering if..."
- ❌ "No" → ✅ "I'm afraid that might be difficult"

**Hedging and softening:**
- "Perhaps we could consider..."
- "It might be worth thinking about..."
- "I'm inclined to think that..."
- "One could argue that..."

**Apologizing (British habit):**
- Sorry for everything (even when not your fault)
- "Sorry, could I just..." (interrupting)
- "Sorry, excuse me" (passing someone)
- "Sorry, but..." (disagreeing)

**Formal politeness:**
- "Would you mind..."
- "I wonder if..."
- "It would be appreciated if..."
- "I should be grateful if..."`,
    },
    {
        id: 'les-5-6-4', chapterId: 'ch-5-6', lessonNumber: 4, title: '27.4 Guía Transatlántica UK vs US', description: 'Gramática, pronunciación y consistencia.', mode: 'FORGE', order: 3, estimatedMinutes: 30,
        content: `#### 27.4 Guía Transatlántica UK vs US

**Grammar differences:**

| Feature | UK | US |
|---------|-----|-----|
| Have possession | have got | have |
| Past participle (get) | got | gotten |
| Weekends | at the weekend | on the weekend |
| Hospital | in hospital | in the hospital |
| Team as plural | The team **are** winning | The team **is** winning |

**Examples:**
- UK: "I've got a car" / US: "I have a car"
- UK: "at the weekend" / US: "on the weekend"
- UK: "The government are..." / US: "The government is..."

**Pronunciation differences (principales):**

| Word | UK | US |
|------|-----|-----|
| schedule | /ˈʃedjuːl/ | /ˈskedʒuːl/ |
| tomato | /təˈmɑːtəʊ/ | /təˈmeɪtoʊ/ |
| water | /ˈwɔːtə/ | /ˈwɑːtər/ (rhoticity) |
| can't | /kɑːnt/ | /kænt/ |
| dance | /dɑːns/ | /dæns/ |

**Rhoticity (r-sound):**
- UK: "car" /kɑː/ (no r final)
- US: "car" /kɑːr/ (r pronunciada)

**When to use which:**
- Academic writing: Sigue guía de estilo (APA = US, Oxford = UK)
- Speaking: Elige uno y mantén consistencia
- Listening: Entiende ambos (consume media de UK y US)

**Recommendation:** Este currículo usa **UK English** como base

---`,
    },

    // ========== CHAPTER 7 - TOOLKIT ==========
    {
        id: 'les-5-7-1', chapterId: 'ch-5-7', lessonNumber: 0, title: '28.0 Toolkit', description: 'Checklist CEFR C1 y errores frecuentes.', mode: 'ACQUIRE', order: 0, estimatedMinutes: 15,
        content: `## 📦 TOOLKIT VOLUMEN V (C1)

### Checklist de Competencias (CEFR C1)

**Listening:**
- [ ] Entiendo discursos largos incluso sin estructura clara
- [ ] Sigo argumentos complejos en debates
- [ ] Comprendo programas de TV sin esfuerzo

**Speaking:**
- [ ] Presento temas complejos de forma estructurada
- [ ] Uso hedging y modality avanzada
- [ ] Respondo a preguntas hostiles con compostura

**Writing:**
- [ ] Escribo ensayos académicos bien estructurados
- [ ] Uso AWL vocabulary apropiadamente
- [ ] Sintetizo múltiples fuentes

---

### Top 5 Errores C1

| # | Error | Corrección |
|---|-------|------------|
| 1 | Nominalisation mal | "investigate → investigation" patterns |
| 2 | Hedging insuficiente | Add "arguably", "it appears that" |
| 3 | Registro inconsistente | Mantener formal/academic throughout |
| 4 | AWL underuse | 5-10% de palabras deben ser AWL |
| 5 | Cohesión débil | Use referencing: this, that, such |

---

**FIN DE VOLUMEN V**

**Siguiente:** VOLUMEN VI — C2`,
    },
];
