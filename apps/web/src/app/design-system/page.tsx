import type { Metadata } from "next";
import { ShowcaseClient } from "./ShowcaseClient";

export const metadata: Metadata = {
  title: "Design System — Gambition (Internal)",
  description: "Internal design-system showcase for Gambition v0.1.",
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  return <ShowcaseClient />;
}
