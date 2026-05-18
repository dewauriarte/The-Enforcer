"use client";

import { useAuth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { CourseGrid } from "@/components/course";
import { useAvailableCourses } from "@/hooks/useCourse";
import { Shield, Zap, Target, BookOpen } from "lucide-react";

export default function Home() {
  const { user, appUser, loading, signingIn, signInWithGoogle, signOut } =
    useAuth();
  const router = useRouter();
  const { courses, isLoading: coursesLoading } = useAvailableCourses();

  // Check if user is COMMANDER (for showing admin button, NOT for redirect)
  const isCommander = !loading && (appUser?.role as string) === "COMMANDER";

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-[#00f3ff] font-mono">
        <div className="animate-pulse text-xl">&gt; SYSTEM_INIT...</div>
      </div>
    );
  }

  // ============================================
  // PUBLIC LANDING PAGE (Not logged in)
  // ============================================
  if (!user) {
    return (
      <div className="min-h-screen bg-background text-foreground font-mono">
        {/* Hero Section */}
        <div className="relative min-h-screen flex flex-col">
          {/* Background Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

          {/* Header */}
          <header className="relative z-10 border-b border-zinc-800 bg-background/80 backdrop-blur">
            <div className="container mx-auto px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3 text-[#00f3ff]">
                <span className="text-2xl animate-pulse text-[#00f3ff]">█</span>
                <h1 className="text-xl font-bold text-[#00f3ff] tracking-widest">
                  THE ENFORCER
                </h1>
              </div>
              <Button
                onClick={signInWithGoogle}
                disabled={signingIn}
                variant="outline"
                className="border-[#00f3ff]/50 text-[#00f3ff] hover:bg-[#00f3ff] hover:text-black rounded-none"
              >
                {signingIn ? "CONNECTING..." : "[ LOGIN ]"}
              </Button>
            </div>
          </header>

          {/* Main Hero */}
          <main className="relative z-10 flex-1 flex items-center justify-center">
            <div className="container mx-auto px-4 py-16 md:py-24">
              <div className="mx-auto text-center max-w-3xl">
                <div className="text-6xl mb-6 md:mb-8 animate-pulse text-[#00f3ff]">█</div>
                <h2 className="text-4xl md:text-6xl font-bold text-[#00f3ff] mb-4 tracking-tight">
                  THE ENFORCER
                </h2>
                <p className="text-zinc-300 text-sm sm:text-base md:text-lg mb-2 tracking-widest">
                  DLI/FSI MILITARY PROTOCOL
                </p>
                <p className="text-zinc-500 text-sm max-w-md mx-auto mb-8 leading-relaxed">
                  Sistema de adquisición de idiomas basado en protocolos militares.
                  Eficiencia brutal. Cero compromiso.
                </p>

                <Button
                  onClick={signInWithGoogle}
                  disabled={signingIn}
                  size="lg"
                  className="bg-[#00f3ff] text-black hover:bg-[#00f3ff]/80 font-bold rounded-none px-8 py-6 text-base md:text-lg"
                >
                  {signingIn ? "[ CONNECTING... ]" : "[ INICIAR SESIÓN ]"}
                </Button>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mt-12 md:mt-16 text-left">
                  <div className="p-4 border border-zinc-800 bg-zinc-900/30">
                    <BookOpen className="w-7 h-7 text-[#00f3ff] mb-3" />
                    <h3 className="text-white font-bold text-sm mb-1">ACQUIRE</h3>
                    <p className="text-zinc-500 text-xs leading-relaxed">Absorbe contenido estructurado</p>
                  </div>
                  <div className="p-4 border border-zinc-800 bg-zinc-900/30">
                    <Zap className="w-7 h-7 text-[#ffa500] mb-3" />
                    <h3 className="text-white font-bold text-sm mb-1">FORGE</h3>
                    <p className="text-zinc-500 text-xs leading-relaxed">Practica con drills intensivos</p>
                  </div>
                  <div className="p-4 border border-zinc-800 bg-zinc-900/30">
                    <Target className="w-7 h-7 text-[#ff0033] mb-3" />
                    <h3 className="text-white font-bold text-sm mb-1">PERFORM</h3>
                    <p className="text-zinc-500 text-xs leading-relaxed">Demuestra bajo presión</p>
                  </div>
                </div>
              </div>
            </div>
          </main>

          {/* Footer */}
          <footer className="relative z-10 border-t border-zinc-800 py-4 text-center">
            <p className="text-zinc-600 text-xs">
              // BRUTAL EFFICIENCY • ZERO COMPROMISE
            </p>
          </footer>
        </div>
      </div>
    );
  }

  // ============================================
  // COURSE SELECTION PAGE (Logged in)
  // ============================================
  const enrolledCourseIds = appUser?.enrolledCourses || ['en'];

  return (
    <div className="min-h-screen bg-background text-foreground font-mono">
      {/* Background Grid */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 border-b border-zinc-800 bg-background/95 backdrop-blur sticky top-0">
        <div className="container mx-auto px-4 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl animate-pulse text-[#00f3ff]">█</span>
            <h1 className="text-xl font-bold text-[#00f3ff] tracking-widest">
              THE ENFORCER
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 min-w-0">
            {/* Admin Link for Commanders */}
            {isCommander && (
              <Link href="/admin" className="w-full sm:w-auto">
                <Button
                  size="sm"
                  className="bg-[#00f3ff] text-black hover:bg-[#00f3ff]/80 rounded-none gap-2 font-bold w-full sm:w-auto"
                >
                  <Shield className="w-4 h-4" />
                  COMMAND CENTER
                </Button>
              </Link>
            )}

            <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
              <span className="text-sm text-zinc-500 truncate max-w-[55vw] sm:max-w-none">
                {isCommander ? "COMMANDER" : "RECRUIT"}: {appUser?.displayName?.split(" ")[0] || "UNKNOWN"}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={signOut}
                className="text-zinc-500 hover:text-[#ff0033] rounded-none px-2"
              >
                <span className="hidden sm:inline">[ SALIR ]</span>
                <span className="sm:hidden">[↩]</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Commander Banner */}
      {isCommander && (
        <div className="relative z-10 bg-gradient-to-r from-[#00f3ff]/10 to-transparent border-b border-[#00f3ff]/30">
          <div className="container mx-auto px-4 py-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex items-start sm:items-center gap-4">
                <Shield className="h-10 w-10 text-[#00f3ff]" />
                <div>
                  <h2 className="text-lg font-bold text-[#00f3ff]">
                    BIENVENIDO, COMANDANTE {appUser?.displayName?.split(' ')[0]?.toUpperCase()}
                  </h2>
                  <p className="text-sm text-zinc-500 max-w-2xl">
                    Acceso completo al sistema. Selecciona un curso para ver como Recluta o accede al Command Center.
                  </p>
                </div>
              </div>
              <Link href="/admin">
                <Button
                  size="lg"
                  className="bg-[#00f3ff] text-black hover:bg-[#00f3ff]/80 rounded-none font-bold px-8 w-full lg:w-auto"
                >
                  <Shield className="mr-2 h-5 w-5" />
                  IR AL COMMAND CENTER
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-4 py-10 lg:py-14">
        {/* Title Section */}
        <div className="text-center mb-10 lg:mb-12">
          <p className="text-[#00f3ff] text-sm mb-2">&gt; SELECT_TARGET_LANGUAGE</p>
          <h2 className="text-3xl font-bold tracking-tight mb-4">
            {isCommander ? 'SELECCIÓN DE CURSO (VISTA PREVIA)' : 'SELECCIÓN DE CURSO'}
          </h2>
          <p className="text-zinc-500 text-sm max-w-md mx-auto">
            {isCommander
              ? '// HAZ CLICK EN UN CURSO PARA VER COMO LO VEN LOS RECLUTAS'
              : '// ELIGE TU PROTOCOLO DE ENTRENAMIENTO. CADA CURSO ES UN SISTEMA COMPLETO DE ADQUISICIÓN.'
            }
          </p>
        </div>

        {/* Course Grid */}
        <div className="max-w-4xl mx-auto">
          <CourseGrid
            courses={courses}
            isLoading={coursesLoading}
            enrolledCourseIds={enrolledCourseIds}
          />
        </div>

        {/* Footer Info */}
        <div className="text-center mt-12 text-zinc-600 text-xs">
          <p>// DLI/FSI MILITARY PROTOCOL • BRUTAL EFFICIENCY • ZERO COMPROMISE</p>
        </div>
      </main>
    </div>
  );
}
