export type Project = {
  title: string
  description: string
  tags: string[]
  link?: string
  repo?: string
  caseStudy?: string
  year?: string
}

export const projects: Project[] = [
  {
    title: "RepoGuard",
    description:
      "Repo-aware multi-agent GitHub PR code reviewer built with Clean Architecture, Google ADK, an AST + SQLite FTS5 MCP server, a Verifier Critic Gate, Langfuse observability, and an automated CI LLM Eval Gate.",
    tags: ["Google ADK", "MCP", "Python", "FastAPI", "AST", "Langfuse"],
    repo: "https://github.com/NIKHIL0653/repoguard",
    caseStudy: "/blog/repoguard-multi-agent-pr-reviewer",
    year: "2026",
  },
  {
    title: "Workspace RAG",
    description:
      "Production Corrective RAG over Google Workspace with incremental Drive sync, pgvector HNSW + FTS hybrid search, Cohere rerank-v3.5, sub-5ms two-tier caching, circuit-breaker failover, and gated Cloud Run CI/CD.",
    tags: ["CRAG", "pgvector", "LangGraph", "FastAPI", "Cloud Run", "Langfuse"],
    link: "https://workspace-rag-api-249594702657.us-central1.run.app/",
    repo: "https://github.com/NIKHIL0653/Workspace-RAG",
    caseStudy: "/blog/workspace-rag-production-crag",
    year: "2026",
  },
  {
    title: "Conversational Analytics NL2SQL Agent",
    description:
      "Stateful LangGraph Text-to-SQL agent on BigQuery with Schema RAG (-28.7% tokens), single-call Plan-and-Route, HITL clarification, deterministic sqlglot AST guardrails, and keyless OIDC Cloud Run deployment.",
    tags: ["LangGraph", "NL2SQL", "BigQuery", "sqlglot", "Schema RAG", "FastAPI"],
    link: "https://finquery-249594702657.us-central1.run.app/",
    repo: "https://github.com/NIKHIL0653/Conversational-Analytics-Agent-NL2SQL",
    caseStudy: "/blog/finquery-langgraph-nl2sql-agent",
    year: "2026",
  },
  {
    title: "Inference & MCP Tool Gateway",
    description:
      "Adaptive LLM serving gateway built with Clean Architecture, thread-safe circuit breaker failover, cost/SLA routing, BigQuery/DuckDB/JSONL telemetry, and 5 read-only FastMCP operational tools.",
    tags: ["FastMCP", "FastAPI", "Circuit Breaker", "Vertex AI", "BigQuery", "DuckDB"],
    repo: "https://github.com/NIKHIL0653/Inference-MCP-Tool-Gateway",
    caseStudy: "/blog/adaptive-inference-mcp-tool-gateway",
    year: "2026",
  },
  {
    title: "CAB Bend Detection & Classification",
    description:
      "TATA Steel AI Engineering internship project combining an OpenCV shape extraction and bend-count algorithm with deep learning image classification for industrial profiles.",
    tags: ["OpenCV", "Deep Learning", "Image Classification", "Python"],
    repo: "https://github.com/NIKHIL0653/CAB-Bend-Detection-and-Category-Classification-Model",
    year: "2026",
  },
  {
    title: "Search Sense",
    description:
      "RAG application with live web retrieval that scans online sources for a query and synthesizes concise, grounded answers to save manual research time.",
    tags: ["RAG", "Web Retrieval", "Vector Databases", "Python", "Streamlit"],
    link: "https://searchsense.streamlit.app/",
    repo: "https://github.com/NIKHIL0653/Search_Sense",
    year: "2025",
  },
  {
    title: "F1 Winner Prediction Model",
    description:
      "XGBoost race-winner prediction pipeline leveraging historical Formula 1 telemetry, lap times, weather, humidity, and wind-speed features from the fastf1 API.",
    tags: ["XGBoost", "Supervised Learning", "Feature Engineering", "fastf1", "Python"],
    repo: "https://github.com/NIKHIL0653/Singapore_GP-Prediction",
    caseStudy: "/blog/f1-singapore",
    year: "2025",
  },
  {
    title: "Cart Pole AI Agent",
    description:
      "Deep Q-Network (DQN) reinforcement learning agent implemented in PyTorch and OpenAI Gym to learn and master the classic CartPole balancing environment.",
    tags: ["PyTorch", "OpenAI Gym", "Reinforcement Learning", "DQN", "Python"],
    repo: "https://github.com/NIKHIL0653/cart-pole_agent-RL",
    caseStudy: "/blog/cart-pole-agent-blog",
    year: "2025",
  },
]



