"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Shield, TicketCheck } from "lucide-react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/use-current-user";
import { logoutUser } from "@/services/auth.service";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useCurrentUser();

  async function handleLogout() {
    try {
      const { message } = await logoutUser();
      toast.success(message, {
        description: "You have been signed out.",
      });
    } catch (error) {
      const description =
        error instanceof Error ? error.message : "Signed out locally.";
      toast.info("Signed out", { description });
    }
    router.push("/login");
    router.refresh();
  }

  const dashboardHref = user?.role === "ADMIN" ? "/admin" : "/dashboard";

  return (
    <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <TicketCheck className="size-4" />
          </span>
          <span className="truncate">Support Ticket Management System</span>
        </Link>

        <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          {user ? (
            <>
              <Button
                variant={pathname === dashboardHref ? "secondary" : "ghost"}
                size="sm"
                asChild
              >
                <Link href={dashboardHref}>
                  {user.role === "ADMIN" ? (
                    <Shield className="size-3.5" />
                  ) : (
                    <LayoutDashboard className="size-3.5" />
                  )}
                  <span>{user.role === "ADMIN" ? "Admin" : "Dashboard"}</span>
                </Link>
              </Button>
              <span className="hidden text-xs text-muted-foreground md:inline-block md:px-2">
                {user.name}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                aria-label="Sign out"
              >
                <LogOut className="size-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </>
          ) : (
            <>
              <Button
                variant={
                  pathname === "/register"
                    ? "default"
                    : pathname === "/login"
                      ? "secondary"
                      : "ghost"
                }
                size="sm"
                asChild
              >
                <Link href="/login">Login</Link>
              </Button>
              <Button
                variant={pathname === "/register" ? "secondary" : "default"}
                size="sm"
                asChild
              >
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
