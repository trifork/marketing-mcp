import { createFileRoute } from "@tanstack/react-router";
import { getBrand } from "@/server-fns/brand";

export const Route = createFileRoute("/admin")({
  loader: () => getBrand(),
  component: Admin,
});

function Admin() {
  return (
    <main>
      <h1>Trifork brand admin</h1>
      <p>Coming soon.</p>
    </main>
  );
}
