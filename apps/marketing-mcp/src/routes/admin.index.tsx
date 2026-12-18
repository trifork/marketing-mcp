import { createFileRoute, Link } from "@tanstack/react-router";
import { adminSections } from "@/admin/sections";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/admin/")({
  component: Overview,
});

const steps = [
  ["Pick a page", "Each page on the left covers one part of the brand, such as colours or tone of voice."],
  [
    "Edit and watch the preview",
    "The preview on the right shows exactly what AI assistants will receive, with your changes. Nothing is live yet.",
  ],
  ["Save", "Saving publishes the change at once to everyone who uses the Trifork marketing tools in their AI app."],
] as const;

const tips = [
  "Highlighted chips such as role.accent are live values. They follow the fields they come from, so a colour changed on the Colours page updates every text that mentions it. Use “Insert value…” to add one.",
  "Boxes marked “Generated” and locked HTML templates are built from other fields or maintained by developers, so they can't be edited here.",
  "If saving shows warnings, the change is saved but something deserves a look, for example a link that doesn't open.",
  "Leaving a page without saving discards your changes.",
];

function Overview() {
  return (
    <div className="mx-auto grid max-w-4xl gap-10 px-6 py-10">
      <header className="grid gap-3">
        <p className="text-xs font-medium tracking-[0.16em] text-[var(--tf-orange-500)] uppercase">Overview</p>
        <h1 className="text-3xl">The Trifork brand, for AI assistants</h1>
        <p className="text-muted-foreground">
          When colleagues ask an AI assistant such as Claude or Copilot for a Trifork slide, social post or text, the
          assistant looks up the brand here: colours, fonts, layouts, photos, logos and tone of voice. What you change
          on these pages is what the assistants use next time.
        </p>
      </header>
      <section className="grid gap-4">
        <h2 className="text-xl">How editing works</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title} className="grid content-start gap-1 rounded-xl bg-muted p-5">
              <span className="text-2xl text-[var(--tf-orange-500)]">{i + 1}</span>
              <span className="font-medium">{title}</span>
              <span className="text-sm text-muted-foreground">{text}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className="grid gap-4">
        <h2 className="text-xl">Pages</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {adminSections.map((s) => (
            <li key={s.slug}>
              <Link to="/admin/$section" params={{ section: s.slug }} className="block h-full rounded-xl">
                <Card className="h-full transition-colors hover:bg-muted">
                  <CardHeader>
                    <CardTitle>{s.title}</CardTitle>
                    <CardDescription>{s.summary}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-3">
        <h2 className="text-xl">Good to know</h2>
        <ul className="grid list-disc gap-2 pl-5 text-sm text-muted-foreground">
          {tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
