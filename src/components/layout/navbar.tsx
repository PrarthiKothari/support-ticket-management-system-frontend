"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Shield, TicketCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getCurrentUser, logoutUser } from "@/services/auth.service";
import type { User } from "@/types/auth";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = React.useState<User | null>(null);

  React.useEffect(() => {
    const syncUser = () => setUser(getCurrentUser());
    syncUser();

    window.addEventListener("stms-auth-change", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("stms-auth-change", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, [pathname]);

  async function handleLogout() {
    await logoutUser();
    toast.success("Signed out", {
      description: "You have been logged out.",
    });
    router.push("/login");
  }

  const dashboardHref = user?.role === "ADMIN" ? "/admin" : "/dashboard";

  return (
    <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-foreground">
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <TicketCheck className="size-4" />
          </span>
          <span>Support Ticket System</span>
        </Link>

        <nav className="flex items-center gap-2">
          {user ? (
            <>
              <Button variant={pathname === dashboardHref ? "secondary" : "ghost"} size="sm" asChild >
                <Link href={dashboardHref}>
                  {user.role === "ADMIN" ? (<Shield className="size-3.5" />) : (<LayoutDashboard className="size-3.5" />)}
                  {user.role === "ADMIN" ? "Admin Dashboard" : "Dashboard"}
                </Link>
              </Button>
              <span className="hidden text-xs text-muted-foreground sm:inline-block sm:px-2">
                {user.name}
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="size-3.5" />
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Button variant={pathname === "/login" ? "secondary" : "ghost"} asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button variant={pathname === "/register" ? "secondary" : "default"} asChild>
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

