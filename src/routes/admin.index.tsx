import { createFileRoute, Link } from "@tanstack/react-router";
import { Wallet, FileCheck2, Clock, Receipt, Users, TrendingUp } from "lucide-react";
import { StaffProtected } from "@/components/StaffProtected";
import { AdminShell } from "@/components/AdminShell";
import { StatusBadge } from "@/components/StatusBadge";
import { useAdminLoans, useAdminRepayments, useAdminBorrowers } from "@/lib/admin-queries";
import { naira, formatDate, LOAN_STATUS_LABEL } from "@/lib/format";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Admin Overview — Fountain Credit" }] }),
  component: () => (
    <StaffProtected>
      <Overview />
    </StaffProtected>
  ),
});

function Overview() {
  const { data: loans = [] } = useAdminLoans();
  const { data: repayments = [] } = useAdminRepayments();
  const { data: borrowers = [] } = useAdminBorrowers();

  const pendingLoans = loans.filter((l) => l.status === "pending");
  const approvedAwaiting = loans.filter((l) => l.status === "approved");
  const pendingRepayments = repayments.filter((r) => r.status === "pending");
  const activeLoans = loans.filter((l) =>
    ["disbursed", "active", "partially_repaid"].includes(l.status),
  );
  const disbursedTotal = loans
    .filter((l) => l.disbursed_amount)
    .reduce((s, l) => s + Number(l.disbursed_amount), 0);
  const repaidTotal = repayments
    .filter((r) => r.status === "verified")
    .reduce((s, r) => s + Number(r.amount), 0);

  return (
    <AdminShell title="Overview">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Clock} label="Pending applications" value={String(pendingLoans.length)} tone="warning" />
        <Stat icon={FileCheck2} label="Awaiting disbursement" value={String(approvedAwaiting.length)} tone="info" />
        <Stat icon={Receipt} label="Repayments to verify" value={String(pendingRepayments.length)} tone="warning" />
        <Stat icon={Users} label="Borrowers" value={String(borrowers.length)} tone="neutral" />
        <Stat icon={Wallet} label="Total disbursed" value={naira(disbursedTotal)} tone="info" />
        <Stat icon={TrendingUp} label="Total repaid" value={naira(repaidTotal)} tone="success" />
        <Stat icon={FileCheck2} label="Active loans" value={String(activeLoans.length)} tone="neutral" />
        <Stat icon={Wallet} label="Outstanding" value={naira(disbursedTotal - repaidTotal)} tone="warning" />
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Pending applications</h2>
          <Link to="/admin/loans" className="text-sm font-semibold text-primary">Review all</Link>
        </div>
        {pendingLoans.length === 0 ? (
          <Empty text="No applications waiting for review." />
        ) : (
          <div className="space-y-3">
            {pendingLoans.slice(0, 5).map((l) => (
              <div key={l.id} className="flex items-center justify-between rounded-2xl border border-border bg-card p-4 shadow-card">
                <div>
                  <p className="font-semibold">{l.borrower_name ?? "Unknown"} · {naira(l.amount)}</p>
                  <p className="text-sm text-muted-foreground">{l.purpose}</p>
                </div>
                <div className="text-right">
                  <StatusBadge status={l.status} label={LOAN_STATUS_LABEL[l.status]} />
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(l.created_at)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </AdminShell>
  );
}

const toneBg: Record<string, string> = {
  warning: "bg-warning/20 text-warning-foreground",
  info: "bg-primary/15 text-primary",
  success: "bg-success/15 text-success",
  neutral: "bg-muted text-muted-foreground",
};

function Stat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${toneBg[tone]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-bold">{value}</p>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}
