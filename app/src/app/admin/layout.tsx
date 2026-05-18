"use client";

import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/firebase/auth";
import { Shield, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminTopBar } from "@/components/admin/admin-top-bar";
import { cn } from "@/lib/utils";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { appUser, loading, signOut } = useAuth();
  const router = useRouter();
  // Use lazy initial state to read from localStorage without triggering effect warning
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    const savedState = localStorage.getItem("admin-sidebar-collapsed");
    return savedState !== null ? JSON.parse(savedState) : false;
  });

  const [sidebarWidth, setSidebarWidth] = useState(() => {
    if (typeof window === "undefined") return 256;
    const savedWidth = localStorage.getItem("admin-sidebar-width");
    return savedWidth ? parseInt(savedWidth) : 256;
  });

  useEffect(() => {
    if (!loading && (!appUser || appUser.role !== "COMMANDER")) {
      router.push("/");
    }
  }, [appUser, loading, router]);

  const toggleSidebar = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    localStorage.setItem("admin-sidebar-collapsed", JSON.stringify(newState));
  };

  const handleWidthChange = (newWidth: number) => {
    setSidebarWidth(newWidth);
    localStorage.setItem("admin-sidebar-width", newWidth.toString());
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background" translate="no">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 border-2 border-[#00f3ff]/30 rounded-full"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-2 border-[#00f3ff] border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p suppressHydrationWarning className="font-mono text-sm text-muted-foreground notranslate">
            VERIFYING COMMANDER ACCESS...
          </p>
        </div>
      </div>
    );
  }

  if (!appUser || appUser.role !== "COMMANDER") {
    return (
      <div className="flex h-screen items-center justify-center bg-background" translate="no">
        <div className="flex flex-col items-center gap-4 text-center">
          <Shield className="h-16 w-16 text-[#ff0033]" />
          <h1 suppressHydrationWarning className="font-mono text-xl text-[#ff0033] notranslate">ACCESS DENIED</h1>
          <p suppressHydrationWarning className="font-mono text-sm text-muted-foreground notranslate">
            COMMANDER CLEARANCE REQUIRED
          </p>
          <Button variant="outline" onClick={() => router.push("/")}>
            <ChevronLeft className="mr-2 h-4 w-4" />
            Return to Base
          </Button>
        </div>
      </div>
    );
  }

  const userData = {
    displayName: appUser.displayName,
    email: appUser.email,
    id: appUser.id,
  };

  return (
    <div
        translate="no"
        className="flex h-screen overflow-hidden bg-zinc-950 text-zinc-100 selection:bg-[#00f3ff]/20 selection:text-[#00f3ff] notranslate"
      >
        {/* Sidebar - Hidden on Mobile */}
        <div className="hidden md:flex h-full shrink-0">
          <AdminSidebar
            isCollapsed={sidebarCollapsed}
            onToggle={toggleSidebar}
            width={sidebarWidth}
            onWidthChange={handleWidthChange}
            user={userData}
            onSignOut={signOut}
          />
        </div>

        {/* Main Area */}
        <div className="flex-1 flex flex-col overflow-hidden relative bg-zinc-950">
          {/* Top Bar */}
          <div className="relative z-10">
            <AdminTopBar user={userData} onSignOut={signOut} />
          </div>

          {/* Main Content */}
          <main translate="no" className="flex-1 overflow-auto relative z-10 notranslate">
            <div
              className={cn(
                "container mx-auto max-w-7xl p-4 md:p-6",
                "pb-20 md:pb-6", // Extra padding for mobile bottom safe area
              )}
            >
              {children}
            </div>
          </main>
        </div>
      </div>
  );
}
