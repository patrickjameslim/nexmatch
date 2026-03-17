import { createFileRoute, Link } from "@tanstack/react-router";
import { Trophy, Zap, Share2, Layers } from "lucide-react";
import { Button } from "~/components/ui/button";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <main className="relative flex min-h-[calc(100vh-52px)] flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* Subtle gradient background */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden
      >
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-primary/5" />
        <div className="absolute -left-40 -top-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
      </div>

      {/* Empty state content */}
      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        {/* Icon with elevation */}
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 shadow-lg shadow-primary/20 ring-1 ring-primary/10 dark:bg-primary/20 dark:ring-primary/20">
          <Trophy className="h-10 w-10 text-primary" strokeWidth={1.5} />
        </div>

        <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Simple Tournament Builder
        </h1>
        <p className="mb-8 max-w-md text-lg text-muted-foreground">
          Create and manage single-elimination brackets on an infinite canvas.
          Visual, flexible, and shareable.
        </p>

        <Button asChild size="lg" className="h-12 px-8 text-base shadow-md">
          <Link to="/tournament/new">Create Tournament</Link>
        </Button>

        {/* Feature highlights */}
        <div className="mt-12 grid w-full max-w-sm grid-cols-2 gap-4 sm:max-w-md sm:gap-6">
          <div className="flex flex-col items-center gap-2 rounded-xl border border-border/60 bg-background/80 px-4 py-4 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md">
            <Zap className="h-6 w-6 text-primary/80" strokeWidth={1.5} />
            <span className="text-sm font-medium">Visual-first</span>
            <span className="text-xs text-muted-foreground">
              Pan, zoom, drag nodes
            </span>
          </div>
          <div className="flex flex-col items-center gap-2 rounded-xl border border-border/60 bg-background/80 px-4 py-4 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md">
            <Layers className="h-6 w-6 text-primary/80" strokeWidth={1.5} />
            <span className="text-sm font-medium">Flexible layout</span>
            <span className="text-xs text-muted-foreground">
              Single or double sided
            </span>
          </div>
          <div className="col-span-2 flex flex-col items-center gap-2 rounded-xl border border-border/60 bg-background/80 px-4 py-4 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md sm:col-span-1">
            <Share2 className="h-6 w-6 text-primary/80" strokeWidth={1.5} />
            <span className="text-sm font-medium">Shareable</span>
            <span className="text-xs text-muted-foreground">
              Export or share links
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
