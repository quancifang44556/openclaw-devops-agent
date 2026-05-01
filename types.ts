/**
 * Pipeline Engine - Orchestrates the multi-agent DevOps pipeline
 *
 * Flow: Trigger → Review + TestGen (parallel) → Deploy → Report
 */

import { AIService } from './services/ai-service';
import { Context } from './context';
import { Logger } from './utils/logger';
import type { PipelineContext, PipelineReport } from './types';

export class DevOpsEngine {
  private ai: AIService;
  private logger: Logger;

  constructor(options: { apiKey?: string; verbose?: boolean }) {
    this.ai = new AIService({ model: 'mimo-v2.5-pro', apiKey: options.apiKey });
    this.logger = new Logger({ verbose: options.verbose ?? true });
  }

  /**
   * Run the full DevOps pipeline for a PR
   */
  async run(ctx: PipelineContext): Promise<PipelineReport> {
    const start = Date.now();
    const shared = new Context(ctx);

    this.logger.info(`🚀 Pipeline started for PR #${ctx.prNumber}`);
    this.logger.info(`📦 ${ctx.files.length} files changed, +${ctx.additions}/-${ctx.deletions}`);

    // Phase 1: Review + TestGen in parallel
    this.logger.info('Phase 1: Code Review + Test Generation (parallel)');
    const [review, tests] = await Promise.all([
      this.runAgent('reviewer', ctx),
      this.runAgent('testgen', ctx),
    ]);
    shared.set('review', review);
    shared.set('tests', tests);

    // Phase 2: Deploy verification
    this.logger.info('Phase 2: Deploy Verification');
    const deploy = await this.runAgent('deployer', ctx);
    shared.set('deploy', deploy);

    // Phase 3: Generate report
    this.logger.info('Phase 3: Report Generation');
    const report = await this.buildReport(shared);

    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    this.logger.info(`✅ Pipeline complete in ${elapsed}s | Tokens: ${report.totalTokens}`);

    return report;
  }

  private async runAgent(name: string, ctx: PipelineContext): Promise<any> {
    this.logger.info(`  [${name}] started`);
    const start = Date.now();

    const result = await this.ai.callAgent(name, ctx);

    this.logger.info(`  [${name}] done in ${((Date.now() - start) / 1000).toFixed(1)}s`);
    return result;
  }

  private async buildReport(shared: Context): Promise<PipelineReport> {
    const review = shared.get('review');
    const tests = shared.get('tests');
    const deploy = shared.get('deploy');
    const ctx = shared.get('context');

    const score = Math.round(
      (review?.score ?? 0) * 0.4 +
      (tests?.estimatedCoverage ?? 0) * 0.4 +
      (deploy?.status === 'success' ? 100 : 50) * 0.2
    );

    const verdict = score >= 80 ? 'pass' : score >= 60 ? 'warn' : 'fail';
    const emoji = verdict === 'pass' ? '✅' : verdict === 'warn' ? '⚠️' : '❌';

    return {
      prNumber: ctx.prNumber,
      timestamp: new Date().toISOString(),
      verdict,
      score,
      review,
      tests,
      deploy,
      totalTokens: this.ai.totalTokens,
      markdown: `## ${emoji} DevOps Pipeline — PR #${ctx.prNumber}\n\nScore: **${score}/100**\n\n${review?.summary}\n\n${tests?.summary}\n\n${deploy?.summary}`,
    };
  }
}
