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
      <h1 className="mb-2 text-xl font-semibold">Trifork brand admin</h1>
      <p role="alert">{error instanceof Error ? error.message : "Something went wrong."}</p>
    </main>
  );
}

function Admin() {
  return (
    <div className="flex min-h-screen">
      <nav aria-label="Brand sections" className="w-52 shrink-0 border-r bg-muted/40 p-4">
        <p className="mb-4 font-semibold">Trifork brand</p>
        <ul className="grid gap-1">
          {adminSections.map((s) => (
            <li key={s.slug}>
              <Link
                to="/admin/$section"
                params={{ section: s.slug }}
                className="block rounded-md px-2 py-1 text-sm hover:bg-muted"
                activeProps={{ className: "bg-muted font-medium", "aria-current": "page" }}
              >
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <main className="min-w-0 flex-1 px-6 pb-12">
        <Outlet />
      </main>
    </div>
  );
}
