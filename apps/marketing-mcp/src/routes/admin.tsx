import { createFileRoute, type ErrorComponentProps, Link, Outlet } from "@tanstack/react-router";
import { brandQuery } from "@/admin/brand-query";
import { adminSections } from "@/admin/sections";

export const Route = createFileRoute("/admin")({
  // getBrand's auth middleware rejects non-editors (401/403), so this also guards the page and its SSR.
  loader: ({ context }) => context.queryClient.ensureQueryData(brandQuery),
  component: Admin,
  errorComponent: AdminError,
});

function AdminError({ error }: ErrorComponentProps) {
  return (
    <main className="mx-auto max-w-xl p-8">
      <p className="mb-2 text-xs font-medium tracking-[0.16em] text-[var(--tf-orange-500)] uppercase">Trifork</p>
      <h1 className="mb-2 text-2xl">Brand admin</h1>
      <p role="alert">{error instanceof Error ? error.message : "Something went wrong."}</p>
    </main>
  );
}

const navLink = "block rounded-lg border-l-2 border-transparent px-3 py-1.5 text-sm hover:bg-sidebar-accent";
const activeNavLink = {
  className: "border-sidebar-primary bg-sidebar-accent font-medium",
  "aria-current": "page",
} as const;

function Admin() {
  return (
    <div className="flex h-dvh overflow-hidden">
      <nav
        aria-label="Brand sections"
        className="relative w-56 shrink-0 overflow-y-auto bg-sidebar p-4 text-sidebar-foreground"
      >
        <p className="text-xs font-medium tracking-[0.16em] text-sidebar-primary uppercase">Trifork</p>
        <p className="mb-6 text-lg">Brand admin</p>
        <ul className="grid gap-1">
          <li className="mb-3">
            <Link to="/admin" activeOptions={{ exact: true }} className={navLink} activeProps={activeNavLink}>
              Overview
            </Link>
          </li>
          {adminSections.map((s) => (
            <li key={s.slug}>
              <Link to="/admin/$section" params={{ section: s.slug }} className={navLink} activeProps={activeNavLink}>
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <main className="relative min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
