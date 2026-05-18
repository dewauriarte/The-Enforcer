import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const markdown = `# 🗄️ BANCO DE MATERIALES CLASIFICADO (A0-C2)

## Introducción

Este no es un dump de links. Es una **curación estratégica** de input comprensible y material de estudio.

**REGLA DE ORO:**

- **Input (ACQUIRE):** Debe ser i+1 (entiendes el 80-90%). Si entiendes menos, es ruido. Si entiendes todo, no aprendes.
- **Study (FORGE):** Material difícil que desmenuzas conscientemente.

---

## 🟢 NIVEL INICIAL (A0-A1-A2)

### 🎧 Audio & Podcasts

| Recurso | Nivel | Descripción | Link |
| --- | --- | --- | --- |
| **BBC 6 Minute English** | A2+ | El estándar de oro. Vocabulario explicado, transcripts gratis. | https://www.bbc.co.uk/learningenglish/english/features/6-minute-english |
| **VOA Learning English** | A1-A2 | Velocidad reducida (2/3 de lo normal). Vocabulario limitado a 1500 palabras. | https://learningenglish.voanews.com/ |
| **Culips ESL Podcast** | A2 | Conversaciones lentas pero naturales sobre la vida diaria. | https://www.culips.com/ |
| **Listen to English** | A2 | Podcasts cortos (5 min) sobre temas culturales simples. | https://www.listentoenglishpodcast.com/ |

### 📺 Video (YouTube)

| Canal | Enfoque | Link |
| --- | --- | --- |
| **Easy English** | Street Interviews | https://www.youtube.com/@EasyEnglishVideos |
| **Rachel's English** | Pronunciación US | https://www.youtube.com/@rachelsenglish |
| **English with Lucy** | Vocabulario/Gramática | https://www.youtube.com/@EnglishwithLucy |
| **Peppa Pig** | Input A1 | https://www.youtube.com/@PeppaPigOfficial |

### 📚 Lectura (Graded Readers)

- **Penguin Readers L1-L2**
- **Oxford Bookworms Starter-L2**
- **News in Levels (Web):** Noticias simplificadas en 3 niveles. https://www.newsinlevels.com/

---

## 🟡 NIVEL INTERMEDIO (B1-B2)

### 🎧 Audio & Podcasts

| Recurso | Nivel | Descripción | Link |
| --- | --- | --- | --- |
| **Luke's English Podcast** | B1-C1 | Humor británico, larga duración, transcripts. El mejor para "personality". | https://teacherluke.co.uk/ |
| **All Ears English** | B1-B2 | Americano, muy energético, enfocado en "Connection not Perfection". | https://www.allearsenglish.com/ |
| **Espresso English** | B1 | Lecciones rápidas y prácticas de gramática/lexis. | https://www.espressoenglish.net/ |
| **TED Talks** | B2 | Ideas complejas, lenguaje claro. Excelente para discursos y presentación. | https://www.ted.com/talks |

### 📺 Video & Series

| Título | Acento | Por qué usarlo | Link |
| --- | --- | --- | --- |
| **Friends** | US (General) | Clásico. Lenguaje conversacional de relaciones. | https://www.imdb.com/title/tt0108778/ |
| **The Office (US)** | US (General) | Mokumentary. Lenguaje de trabajo informal, humor awkward. | https://www.imdb.com/title/tt0386676/ |
| **Modern Family** | US (General) | Variedad de edades y acentos (incluyendo L2). | https://www.imdb.com/title/tt1442437/ |
| **Black Mirror** | UK (Varios) | Temas densos, acentos británicos modernos variados. | https://www.imdb.com/title/tt2085059/ |

### 📚 Lectura

- **Penguin Readers L3-L5**
- **The Guardian (Artículos cortos):** https://www.theguardian.com/international
- **Wikipedia Simple English:** https://simple.wikipedia.org/
- **Novelas juveniles (Harry Potter, Hunger Games):** Lenguaje contemporáneo, trama enganchante.

---

## 🔴 NIVEL AVANZADO / MAESTRÍA (C1-C2)

### 🎧 Audio & Podcasts (Nativo Puro)

| Recurso | Tipo | Descripción | Link |
| --- | --- | --- | --- |
| **BBC Radio 4: In Our Time** | Académico | Discusiones profundas con expertos sobre historia/ciencia. Velocidad y vocabulario C2. | https://www.bbc.co.uk/programmes/b006qykl |
| **Freakonomics** | Periodismo | Economía pop. Narrativa excelente, entrevistas variadas. | https://freakonomics.com/ |
| **This American Life** | Storytelling | Historias de vida real. Acentos muy diversos y mumbling real. | https://www.thisamericanlife.org/ |
| **99% Invisible** | Diseño/Arquitectura | Producción de audio exquisita. Vocabulario descriptivo rico. | https://99percentinvisible.org/ |
| **The Daily (NYT)** | Noticias | Periodismo de alto nivel diario. | https://www.nytimes.com/column/the-daily |

### 📺 Video & Contenido Real

| Título | Desafío | Link |
| --- | --- | --- |
| **Peaky Blinders** | Acento Birmingham (Brummie) cerrado y slang histórico. | https://www.imdb.com/title/tt2442560/ |
| **The Wire** | Acento Baltimore callejero (AAVE). Dificultad extrema. | https://www.imdb.com/title/tt0306414/ |
| **Sherlock (BBC)** | Velocidad extrema (Benedict Cumberbatch habla muy rápido). | https://www.imdb.com/title/tt1475582/ |
| **UK Panel Shows (QI, WILTY)** | Humor británico, ironía, referencias culturales, interrupciones rápidas. | https://www.imdb.com/title/tt0380136/ |

### 📚 Lectura Académica/Profesional

- **The Economist:** El estándar de la prosa periodística de élite. https://www.economist.com/
- **The New Yorker:** Ensayos largos, literarios y complejos. https://www.newyorker.com/
- **Academic Papers (Google Scholar):** Para tu campo específico. https://scholar.google.com/
- **Literatura Clásica (Orwell, Hemingway, Dickens):** Estilos literarios diversos.

---

## 🛠️ HERRAMIENTAS DIGITALES

1. **Anki + FSRS:** (PC/Android/iOS) - Repetición espaciada.
2. **Language Reactor:** (Chrome Extension) - Subtítulos dobles en Netflix/YouTube. https://www.languagereactor.com/
3. **ELSA Speak:** (App) - IA para corrección de pronunciación. https://elsaspeak.com/
4. **Grammarly / Hemingway App:** (Web) - Para pulir tu writing. https://www.grammarly.com/ | https://hemingwayapp.com/
5. **YouGlish:** (Web) - Busca palabras en videos de YouTube para ver contexto y pronunciación. https://youglish.com/

---

## 🧠 CÓMO CONSUMIR

### Protocolo de Input (Inmersión)

1. **Elige material que te interese:** Si es aburrido, tu cerebro se apaga.
2. **No busques cada palabra:** Solo busca las que se repiten mucho y bloquean el sentido.
3. **Narrow Listening/Reading:** Consume mucho del mismo autor/tema para absorber su vocabulario específico.
4. **Acelera con el tiempo:** Empieza a 1.0x, sube a 1.25x o 1.5x en C1/C2 para entrenar procesamiento rápido.`;

export default function BancoMaterialesDocPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan flex items-center gap-2">
            <FileText className="h-5 w-5" />
            BANCO DE MATERIALES
          </h1>
          <p className="font-mono text-xs sm:text-sm text-muted-foreground">
            Curación estratégica de input y material de estudio (A0-C2).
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

