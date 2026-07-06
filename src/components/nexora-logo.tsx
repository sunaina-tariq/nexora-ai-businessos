import { Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function NexoraLogo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2 font-semibold ${className}`}>
      <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg gradient-brand text-white shadow-lg shadow-primary/30">
        <Sparkles className="h-4 w-4" />
      </span>
      <span className="text-lg tracking-tight">
        Nex<span className="gradient-text">ora</span>
      </span>
    </Link>
  );
}
