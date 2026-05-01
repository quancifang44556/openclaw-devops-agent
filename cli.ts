/**
 * Report Builder Agent — Aggregates all results into a structured report
 */

import { AIService } from '../services/ai-service';
import type { ReviewResult, TestGenResult, DeployResult, PipelineReport } from '../types';

export class ReporterAgent {
  constructor(private ai: AIService) {}

  async build(params: {
    prNumber: number;
    review: ReviewResult;
    tests: TestGenResult;
    deploy: DeployResult;
  }): Promise<PipelineReport> {
    const { prNumber, review, tests, deploy } = params;

    const score = Math.round(
      review.score * 0.4 +
      tests.estimatedCoverage * 0.4 +
      (deploy.status === 'success' ? 100 : 50) * 0.2
    );

    const verdict = score >= 80 ? 'pass' : score >= 60 ? 'warn' : 'fail';
    const emoji = verdict === 'pass' ? '✅' : verdict === 'warn' ? '⚠️' : '❌';

    const summary = await this.ai.chat(
      `Summarize this DevOps pipeline result in 3 sentences (Chinese):\n` +
      `Review: ${review.score}/100, ${review.issues.length} issues\n` +
      `Tests: ${tests.totalCases} cases, ${tests.estimatedCoverage}% coverage\n` +
      `Deploy: ${deploy.status}`
    );

    return {
      prNumber,
      timestamp: new Date().toISOString(),
      verdict,
      score,
      review,
      tests,
      deploy,
      totalTokens: this.ai.totalTokens,
      markdown: [
        `## ${emoji} DevOps Pipeline — PR #${prNumber}`,
        '',
        `**Score: ${score}/100**`,
        '',
        summary,
        '',
        `### Review`,
        `- Score: **${review.score}/100**`,
        `- Issues: ${review.issues.filter(i => i.severity === 'critical').length} critical / ${review.issues.filter(i => i.severity === 'warning').length} warning`,
        '',
        `### Tests`,
        `- Cases: **${tests.totalCases}**`,
        `- Coverage: **${tests.estimatedCoverage}%**`,
        '',
        `### Deploy`,
        `- Status: **${deploy.status}**`,
        `- Stages: ${deploy.stages.length}`,
        '',
        `---`,
        `*Tokens: ${this.ai.totalTokens.toLocaleString()}*`,
      ].join('\n'),
    };
  }
}
