import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_CONFIG.brandFullName.en,
    short_name: SITE_CONFIG.brandName.en,
    description:
      "Professional home and office cleaning services in Doha and across Qatar.",
    start_url: "/en",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#013220",
    icons: [{ src: "/icon.png", sizes: "any", type: "image/png" }],
  };
}
