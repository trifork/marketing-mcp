import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { BrandPage } from "@/admin/brand-page";
import { brandQuery } from "@/admin/brand-query";
import { adminSections } from "@/admin/sections";

export const Route = createFileRoute("/admin/$section")({
  loader: ({ params }) => {
    const section = adminSections.find((s) => s.slug === params.section);
    if (!section) throw notFound();
    return section;
  },
  component: SectionPage,
});

function SectionPage() {
  const section = Route.useLoaderData();
  const { data: brand } = useSuspenseQuery(brandQuery);
  // A fresh form per page, from the stored brand.
  return <BrandPage key={section.slug} section={section} brand={brand} />;
}
