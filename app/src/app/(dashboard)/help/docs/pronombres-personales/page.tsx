import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const markdown = `# Pronombres Personales (Antonio)

Este documento está referenciado en **VOLUMEN I → 2.1 Pronombres + "to be"**.

Si quieres, pega aquí el contenido completo del documento o sube el archivo para integrarlo al repositorio.`;

export default function PronombresPersonalesDocPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan flex items-center gap-2">
            <FileText className="h-5 w-5" />
            PRONOMBRES PERSONALES
          </h1>
          <p className="font-mono text-xs sm:text-sm text-muted-foreground">
            Documento interno enlazado desde el currículo.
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

