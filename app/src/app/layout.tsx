import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/firebase";

export const metadata: Metadata = {
  title: "The Enforcer | Elite English Training",
  description: "Sistema de entrenamiento de inglés nivel DLI/FSI. A0 → C2.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground" suppressHydrationWarning translate="no">
        <div id="app-portal-root" translate="no" className="notranslate" />
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
