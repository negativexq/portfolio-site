import type { EngineeringArea } from "@/lib/content/types";

export const engineeringAreas = [
  {
    id: "ai-ml-platform",
    title: "AI / ML Platform",
    description:
      "Model lifecycle, progressive delivery, delayed quality feedback, policy-driven release control and observable production operations.",
    technologies: ["FastAPI", "Docker", "Kubernetes", "MLRun", "GitHub Actions"],
    evidenceProjectIds: ["modelops-control-plane", "cause-tune", "ml-platform-infrastructure"],
    evidenceExperienceIds: ["fibabanka"],
  },
  {
    id: "generative-ai-rag",
    title: "Generative AI / RAG",
    description:
      "Retrieval, reranking, citation integrity, evaluation and private open-source model serving.",
    technologies: ["Qdrant", "Ollama", "OpenTelemetry", "DeepEval", "LangChain"],
    evidenceProjectIds: [
      "knowledge-base-rag",
      "agentic-customer-service-platform",
      "production-rag-platform",
    ],
    evidenceExperienceIds: ["fibabanka"],
  },
  {
    id: "backend-engineering",
    title: "Backend Engineering",
    description:
      "Go and Python services behind AI products: data models, APIs, durable workflows, background workers and the tests that keep them correct.",
    technologies: ["Go", "FastAPI", "PostgreSQL", "SQLAlchemy", "TypeScript"],
    evidenceProjectIds: ["customer-journey-composer", "smart-campaign-composer", "agentic-customer-service-platform"],
    evidenceExperienceIds: ["fibabanka"],
  },
  {
    id: "distributed-systems",
    title: "Distributed Systems",
    description:
      "Event processing with explicit delivery guarantees, failure handling and measured service limits.",
    technologies: ["Kafka", "PostgreSQL", "Redis", "Prometheus", "Grafana"],
    evidenceProjectIds: ["real-time-commerce-platform", "smart-campaign-composer", "customer-journey-composer"],
    evidenceExperienceIds: [],
  },
  {
    id: "data-engineering",
    title: "Data Engineering",
    description:
      "Batch and near-real-time pipelines, transformation systems, quality controls and data lineage.",
    technologies: ["dbt", "Airflow", "Oracle", "sqlglot", "NetworkX"],
    evidenceProjectIds: ["decision-sql", "dbt-feature-lineage", "real-time-commerce-platform"],
    evidenceExperienceIds: ["fibabanka"],
  },
  {
    id: "agent-infrastructure",
    title: "Agent Systems / Agent Infrastructure",
    description:
      "Stateful agent workflows with deterministic control boundaries, confirmation and recovery, secure tool interfaces, evaluation and observability.",
    technologies: ["LangGraph", "MCP", "FastMCP", "PostgreSQL", "OpenTelemetry"],
    evidenceProjectIds: ["agent-reliability-platform", "agentic-customer-service-platform", "agentic-sre", "repo-context-forge"],
    evidenceExperienceIds: [],
  },
] satisfies readonly EngineeringArea[];
