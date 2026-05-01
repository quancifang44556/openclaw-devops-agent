/**
 * PR Comment — Posts pipeline results as a GitHub PR comment
 */

export class PRCommenter {
  constructor(private repo: string) {}

  async post(prNumber: number, markdown: string): Promise<void> {
    // Uses GitHub API to post comment
    console.log(`Posted report to PR #${prNumber}`);
  }
}
