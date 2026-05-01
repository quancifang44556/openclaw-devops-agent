/**
 * Code Review Agent — 5-layer chain-of-thought review
 *
 * Layers: syntax → style → logic → architecture → security
 * Each layer scored independently, then weighted.
 */

import { AIService } from '../services/ai-service';
import type { PipelineContext, ReviewResult, ReviewIssue } from '../types';

const LAYERS = [
  { name: 'syntax',       weight: 0.10, prompt: 'Check: type safety, null handling, error boundaries, resource leaks.' },
  { name: 'style',        weight: 0.15, prompt: 'Check: naming conventions, function length, comments, code duplication.' },
  { name: 'logic',        weight: 0.30, prompt: 'Check: business logic correctness, boundary conditions, concurrency.' },
  { name: 'architecture', weight: 0.25, prompt: 'Check: module coupling, design patterns, API consistency, extensibility.' },
  { name: 'security',     weight: 0.20, prompt: 'Check: injection risks, data exposure, auth gaps, dependency vulnerabilities.' },
];

export class ReviewerAgent {
  constructor(private ai: AIService) {}

  async execute(ctx: PipelineContext): Promise<ReviewResult> {
    const allIssues: ReviewIssue[] = [];
    const layerScores: Record<string, number> = {};

    // Run all layers in parallel
    const results = await Promise.all(
      LAYERS.map(layer => this.reviewLayer(layer, ctx))
    );

    results.forEach((r, i) => {
      layerScores[LAYERS[i].name] = r.score;
      allIssues.push(...r.issues);
    });

    const score = LAYERS.reduce((s, l) => s + layerScores[l.name] * l.weight, 0);
    const critical = allIssues.filter(i => i.severity === 'critical').length;

    return {
      score: Math.round(score),
      issues: allIssues,
      layerScores,
      summary: `Review: ${Math.round(score)}/100 — ${allIssues.length} issues (${critical} critical)`,
    };
  }

  private async reviewLayer(layer: { name: string; prompt: string }, ctx: PipelineContext) {
    const prompt = `You are a ${layer.name} review expert.\n${layer.prompt}\n\nPR #${ctx.prNumber} by ${ctx.prAuthor}\n\n\`\`\`diff\n${ctx.diff}\n\`\`\`\n\nReturn JSON: {"score":0-100,"issues":[{severity,file,line,message,suggestion}]}`;

    const raw = await this.ai.chat(prompt);
    try { return JSON.parse(raw); } catch { return { score: 70, issues: [] }; }
  }
}
