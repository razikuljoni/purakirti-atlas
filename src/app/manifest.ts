import type { MetadataRoute } from "next";
import { stats } from "@/lib/stats";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "পুরাকীর্তি অ্যাটলাস — Purakirti Atlas",
    short_name: "Purakirti",
    description: `Bilingual map of Bangladesh's ${stats.total} gazetted archaeological sites (${stats.mapped} mapped).`,
    start_url: "/",
    display: "standalone",
    background_color: "#f6efe3",
    theme_color: "#7c2d1e",
    lang: "bn",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
