import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { getPublishedArticles } from "@/lib/writing/articles";
import { getWritingTopicGroups } from "@/lib/writing/topics";

const BASE_URL = "https://omerfkoc.dev";

// These dates track the latest content-affecting commit for each route.
// Update the relevant entry whenever published page content changes.
const routeLastModified = {
  home: "2026-12-24",
  projects: "2026-12-24",
  platform: "2026-09-09",
  experience: "2026-11-20",
  graph: "2026-12-16",
  learning: "2026-08-13",
  writing: "2026-12-25",
  resume: "2026-12-24",
  recruiters: "2026-12-16",
  agentReliability: "2026-12-25",
  projectCaseStudies: "2026-11-20",
} as const;

// Per case study, the latest commit that changed what the page says.
const projectLastModified: Record<string, string> = {
  "agent-reliability-platform": "2026-12-25",
  "agentic-customer-service-platform": "2026-12-16",
  "customer-journey-composer": "2026-12-16",
  "smart-campaign-composer": "2026-12-16",
  "dbt-feature-lineage": "2026-12-16",
  "decision-sql": "2026-12-16",
  "modelops-control-plane": "2026-12-16",
  "real-time-commerce-platform": "2026-12-16",
  "agentic-sre": "2026-12-03",
  "repo-context-forge": "2026-12-03",
  "production-rag-platform": "2026-08-26",
  "terraform-docker-infrastructure-lab": "2026-09-11",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: routeLastModified.home, changeFrequency: "monthly", priority: 1 },
    { url: `${BASE_URL}/projects`, lastModified: routeLastModified.projects, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/platform`, lastModified: routeLastModified.platform, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/experience`, lastModified: routeLastModified.experience, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/graph`, lastModified: routeLastModified.graph, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/learning`, lastModified: routeLastModified.learning, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/writing`, lastModified: routeLastModified.writing, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/resume`, lastModified: routeLastModified.resume, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/recruiters`, lastModified: routeLastModified.recruiters, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/agent-reliability`, lastModified: routeLastModified.agentReliability, changeFrequency: "monthly", priority: 0.8 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${BASE_URL}/projects/${project.slug}`,
    lastModified: projectLastModified[project.slug] ?? routeLastModified.projectCaseStudies,
    changeFrequency: "monthly",
    priority: project.flagship ? 0.8 : 0.5,
  }));

  const writingRoutes: MetadataRoute.Sitemap = getPublishedArticles().map((article) => ({
    url: `${BASE_URL}/writing/${article.slug}`,
    lastModified: article.dateModified ?? article.datePublished,
    changeFrequency: "monthly",
    priority: article.featured ? 0.8 : 0.7,
  }));

  const writingTopicRoutes: MetadataRoute.Sitemap = getWritingTopicGroups().map((group) => ({
    url: `${BASE_URL}/writing/topic/${group.topic.slug}`,
    lastModified: group.articles[0].dateModified ?? group.articles[0].datePublished,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...projectRoutes, ...writingRoutes, ...writingTopicRoutes];
}
