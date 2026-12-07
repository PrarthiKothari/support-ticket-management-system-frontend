import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ListFilter,
  ShieldCheck,
  TicketCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const HIGHLIGHTS = [
  {
    icon: TicketCheck,
    title: "Create & Track Tickets",
    description:
      "Submit support issues with priority levels and monitor progress from Open to Resolved.",
  },
  {
    icon: ListFilter,
    title: "Search, Filter & Sort",
    description:
      "Quickly locate tickets by title, status, or priority with paginated views.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Dashboards",
    description:
      "Dedicated workspaces for users to manage their requests and admins to resolve tickets.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
        <section className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            <CheckCircle2 className="size-3.5 text-primary" />
            Simple Support &amp; Issue Tracking
          </span>

          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Manage support tickets without the clutter.
          </h1>

          <p className="mt-4 max-w-xl text-base text-muted-foreground">
            Submit issues, track ticket status in real time, and streamline
            resolutions between users and administrators.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/register">
                Get Started
                <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </section>

        <section className="mt-16 grid gap-4 sm:grid-cols-3">
          {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <Card key={title} size="sm">
              <CardHeader>
                <div className="mb-2 flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-4" />
                </div>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </section>
      </main>

      <footer className="border-t py-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 text-xs text-muted-foreground sm:px-6">
          <span>Support Ticket Management System</span>
        </div>
      </footer>
    </div>
  );
}
