import { defineConfig } from 'openclaw-devops';

export default defineConfig({
  // Pipeline settings
  pipeline: {
    parallel: true,
    maxRetries: 2,
    timeout: 300_000,
  },

  // Agent configurations
  agents: {
    reviewer: {
      model: 'mimo-v2.5-pro',
      maxTokens: 16384,
      temperature: 0.05,
      layers: ['syntax', 'style', 'logic', 'architecture', 'security'],
      weights: [0.10, 0.15, 0.30, 0.25, 0.20],
    },
    testgen: {
      model: 'mimo-v2.5-pro',
      maxTokens: 16384,
      temperature: 0.2,
      testTypes: ['unit', 'integration'],
      minCasesPerFunction: 3,
    },
    deployer: {
      model: 'mimo-v2.5-pro',
      maxTokens: 4096,
      temperature: 0.0,
      strategy: 'canary',
      stages: [
        { traffic: 1, observeMin: 5 },
        { traffic: 10, observeMin: 10 },
        { traffic: 50, observeMin: 15 },
        { traffic: 100, observeMin: 0 },
      ],
    },
    reporter: {
      model: 'mimo-v2.5-pro',
      maxTokens: 4096,
      temperature: 0.3,
      outputs: ['pr-comment', 'slack', 'feishu'],
    },
  },

  // Health check thresholds
  healthChecks: {
    errorRate: { threshold: 1.0, unit: '%' },
    p99Latency: { threshold: 500, unit: 'ms' },
    cpuUsage: { threshold: 80, unit: '%' },
    memoryUsage: { threshold: 85, unit: '%' },
  },

  // Safety limits
  safety: {
    maxTotalTokens: 10_000_000,
    rollbackOnFailure: true,
    requireCIPass: true,
  },
});
