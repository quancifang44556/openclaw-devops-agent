# 🚀 OpenClaw DevOps Agent

Automated code review, test generation & deploy verification powered by [OpenClaw](https://openclaw.ai) + MiMo.

## Features

- **Multi-agent pipeline** — Reviewer → TestGen → Deployer → Reporter
- **5-layer code review** with chain-of-thought reasoning (syntax → style → logic → architecture → security)
- **Auto test generation** — unit, integration, edge cases from diff analysis
- **Canary deployment** — 1% → 10% → 50% → full rollout with auto-rollback
- **Structured reports** — PR comments + Slack/Feishu notifications

## Architecture

```
┌──────────────────────────────────────────────────┐
│              Pipeline Orchestrator                │
├────────────┬────────────┬────────────┬────────────┤
│  Code      │  Test      │  Deploy    │  Report    │
│  Reviewer  │  Generator │  Verifier  │  Builder   │
│  Agent     │  Agent     │  Agent     │  Agent     │
├────────────┴────────────┴────────────┴────────────┤
│          Shared Context (JSON)                    │
│   diff → review → tests → deploy → report        │
└──────────────────────────────────────────────────┘
```

## Quick Start

```bash
git clone https://github.com/your-username/openclaw-devops-agent.git
cd openclaw-devops-agent
npm install

# Run full pipeline on a PR
openclaw run pipeline:devops --pr=123

# Run individual agents
openclaw run agent:review --pr=123
openclaw run agent:testgen --pr=123
openclaw run agent:deploy --env=staging
```

## Configuration

Edit `config/agents.config.ts`:

```typescript
export default defineConfig({
  agents: {
    reviewer: {
      model: 'mimo-v2.5-pro',
      maxTokens: 16384,
      layers: ['syntax', 'style', 'logic', 'architecture', 'security'],
    },
    testgen: {
      model: 'mimo-v2.5-pro',
      maxTokens: 16384,
      testTypes: ['unit', 'integration'],
    },
    deployer: {
      model: 'mimo-v2.5-pro',
      strategy: 'canary',
      stages: [1, 10, 50, 100],
    },
  },
});
```

## Results

| Metric | Before | After |
|--------|--------|-------|
| Review time per PR | 45 min | 8 min |
| Test coverage | 62% | 89% |
| Deploy rollback rate | 12% | 3% |
| Daily token usage | — | ~3M tokens |

## License

MIT
