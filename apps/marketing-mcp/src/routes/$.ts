import { createFileRoute } from "@tanstack/react-router";
import { notFound } from "@/not-found.server";

export const Route = createFileRoute("/$")({
  server: { handlers: { ANY: notFound } },
});
