/**
 * Test Generation Agent — 3-step reasoning chain
 *
 * Step 1: Coverage analysis (extract functions + deps)
 * Step 2: Test case generation (normal + error paths)
 * Step 3: Edge case enrichment (null, empty, boundary)
 */

import { AIService } from '../services/ai-service';
import type { PipelineContext, TestGenResult, TestCase } from '../types';

export class TestGenAgent {
  constructor(private ai: AIService) {}

  async execute(ctx: PipelineContext): Promise<TestGenResult> {
    // Step 1: Analyze what needs testing
    const analysis = await this.analyze(ctx);

    // Step 2: Generate test cases
    const cases = await this.generate(ctx, analysis);

    // Step 3: Enrich with edge cases
    const enriched = await this.enrichEdgeCases(cases, analysis);

    const unit = enriched.filter(c => c.type === 'unit').length;
    const integration = enriched.filter(c => c.type === 'integration').length;

    return {
      totalCases: enriched.length,
      cases: enriched,
      estimatedCoverage: analysis.estimatedCoverage ?? 85,
      summary: `Tests: ${enriched.length} cases (${unit} unit / ${integration} integration) — est. coverage ${analysis.estimatedCoverage ?? 85}%`,
    };
  }

  private async analyze(ctx: PipelineContext) {
    const prompt = `Analyze this diff. Extract all functions that need testing, their dependencies, and key paths.

\`\`\`diff
${ctx.diff}
\`\`\`

Return JSON: {"functions":[],"keyPaths":[],"dependencies":[],"estimatedCoverage":0-100}`;

    const raw = await this.ai.chat(prompt);
    try { return JSON.parse(raw); } catch { return { functions: [], keyPaths: [], estimatedCoverage: 80 }; }
  }

  private async generate(ctx: PipelineContext, analysis: any): Promise<TestCase[]> {
    const prompt = `Generate test cases for these functions: ${JSON.stringify(analysis.functions)}

Use Jest syntax. Each function needs at least 3 tests (normal, error, boundary).
Return JSON array of: {name, type:"unit"|"integration", file, code, covers[], priority}`;

    const raw = await this.ai.chat(prompt);
    try { return JSON.parse(raw); } catch { return []; }
  }

  private async enrichEdgeCases(cases: TestCase[], analysis: any): Promise<TestCase[]> {
    const prompt = `Review these tests and add missing edge cases: null/undefined input, empty arrays, large values, concurrency issues.

Existing: ${JSON.stringify(cases.map(c => ({ name: c.name, covers: c.covers })))}

Return the complete enriched list as JSON.`;

    const raw = await this.ai.chat(prompt);
    try { return JSON.parse(raw); } catch { return cases; }
  }
}
