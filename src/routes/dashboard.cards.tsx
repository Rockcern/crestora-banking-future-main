import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { CreditCard } from "lucide-react";

export const Route = createFileRoute("/dashboard/cards")({ component: Cards });

function Cards() {
  return (
    <DashboardShell title="Cards">
      <div className="card-elevated p-10 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-navy-deep/5 text-navy-deep">
          <CreditCard className="h-7 w-7" />
        </span>
        <h2 className="mt-4 font-display text-xl font-semibold text-foreground">No cards yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Your virtual and physical Crestora cards will appear here once your first card is issued. Contact support to request a new card.
        </p>
      </div>
    </DashboardShell>
  );
}
