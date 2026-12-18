import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin")({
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
