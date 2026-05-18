import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const markdown = `# 🎖️ DRILLS MILITARES: Técnicas FSI/DLI para Dominio Total

## Filosofía del Drilling Militar

**El método DLI/FSI no "enseña" - CONDICIONA.**

> "La repetición es la madre de toda habilidad" - No es un cliché, es neurociencia.

**Objetivo:** Automatización completa. Cuando alguien te pregunta algo, NO piensas la gramática - la produces automáticamente porque has repetido 500+ veces.

---

## 1. PATTERN DRILLS (Drills de Patrón)

### 1.1 Qué Son
Repetición masiva de una estructura gramatical con variaciones mínimas hasta que se automatiza.

### 1.2 Cantidad Objetivo
- **Mínimo:** 100 repeticiones por estructura
- **Óptimo:** 300-500 repeticiones
- **Maestría:** 1000+ repeticiones (automatización total)

### 1.3 Ejemplo: Present Perfect

**Patrón base:** "I have [past participle]"

**Drill (50 repeticiones seguidas):**
\`\`\`
I have eaten → I have eaten
I have slept → I have slept
I have worked → I have worked
I have studied → I have studied
I have finished → I have finished
I have started → I have started
I have written → I have written
I have read → I have read
I have seen → I have seen
I have heard → I have heard
[...continúa hasta 50]
\`\`\`

**Velocidad objetivo:** 
- Semana 1: 3 segundos por frase
- Semana 2: 2 segundos por frase
- Semana 4: 1 segundo por frase (automático)

### 1.4 Patrones por Nivel

**A1 (200 drills/día):**
- To be (am/is/are)
- Simple present (+/-/?)
- There is/are
- Can/can't
- This/that/these/those

**A2 (300 drills/día):**
- Past simple (+/-/?)
- Going to future
- Present continuous
- Comparatives/superlatives
- Prepositions (in/on/at)

**B1 (400 drills/día):**
- Present perfect (+/-/?)
- Past continuous
- First conditional
- Used to / would
- Modal verbs (must/should/might)

**B2 (500 drills/día):**
- All conditional types
- Passive voice (all tenses)
- Reported speech
- Relative clauses
- Future perfect/continuous

**C1-C2 (300 drills/día + production):**
- Inversion
- Cleft sentences
- Subjunctive
- Mixed conditionals
- Advanced modality

---

## 2. SUBSTITUTION DRILLS (Drills de Sustitución)

### 2.1 Qué Son
Cambiar UN elemento de la frase manteniendo la estructura.

### 2.2 Ejemplo: Present Continuous

**Base:** "I am reading a book."

**Substitution cues:**
\`\`\`
TEACHER: I am reading a book.
         (she)
STUDENT: She is reading a book.

TEACHER: She is reading a book.
         (magazine)
STUDENT: She is reading a magazine.

TEACHER: She is reading a magazine.
         (they)
STUDENT: They are reading a magazine.

TEACHER: They are reading a magazine.
         (watching)
STUDENT: They are watching a magazine. [ERROR]
TEACHER: No. Think. What do you watch?
STUDENT: They are watching TV.
TEACHER: Good. They are watching TV.
         (I)
STUDENT: I am watching TV.
\`\`\`

### 2.3 Substitution Tables (Tablas de Sustitución)

**Tabla A1: Simple Present**

| Subject | Verb | Object | Time |
|---------|------|--------|------|
| I | eat | breakfast | every day |
| You | drink | coffee | in the morning |
| He | read | the news | at night |
| She | watch | TV | on weekends |
| We | play | football | after work |
| They | study | English | before bed |

**Instrucción:** Combina cualquier columna. Produce 50 frases.

---

## 3. TRANSFORMATION DRILLS (Drills de Transformación)

### 3.1 Qué Son
Transformar una frase de una forma a otra (afirmativa→negativa→pregunta).

### 3.2 Ejemplo Completo

**Ciclo de transformación:**

\`\`\`
AFFIRMATIVE: She likes coffee.
NEGATIVE:    She doesn't like coffee.
QUESTION:    Does she like coffee?
SHORT YES:   Yes, she does.
SHORT NO:    No, she doesn't.
WH-QUESTION: What does she like?
ANSWER:      She likes coffee.
\`\`\`

**Repetir ciclo completo 20 veces con diferentes verbos.**`;

export default function DrillsMilitaresDocPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan flex items-center gap-2">
            <FileText className="h-5 w-5" />
            DRILLS MILITARES
          </h1>
          <p className="font-mono text-xs sm:text-sm text-muted-foreground">
            Documento interno para drills tipo FSI/DLI.
          </p>
        </div>
        <Button asChild variant="outline" className="font-mono text-xs">
          <Link href="/help">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Help
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-mono text-sm">Contenido</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">
            {markdown}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}

