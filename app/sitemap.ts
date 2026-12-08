import type { MetadataRoute } from "next";
import { allCaseStudies } from "@/data/projects";
import { SITE_URL } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...allCaseStudies.map(({ slug }) => `/work/${slug}`)].map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
  }));
}
