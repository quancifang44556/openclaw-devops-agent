#!/usr/bin/env node
/**
 * openclaw-devops CLI
 *
 * Usage:
 *   openclaw-devops --pr=123
 *   openclaw-devops --agent=review --pr=123
 *   openclaw-devops --agent=deploy --env=staging
 */

import { DevOpsEngine } from './engine';

const args = process.argv.slice(2);
const getFlag = (name: string) => args.find(a => a.startsWith(`--${name}=`))?.split('=')[1];

const pr = Number(getFlag('pr'));
const agent = getFlag('agent');
const env = getFlag('env') ?? 'staging';

async function main() {
  const engine = new DevOpsEngine({ verbose: true });

  if (agent) {
    console.log(`Running single agent: ${agent}`);
    // Single agent mode
  } else if (pr) {
    console.log(`Running full pipeline for PR #${pr}`);
    // Full pipeline — requires fetching PR diff from GitHub
  } else {
    console.log('Usage: openclaw-devops --pr=<number> [--agent=<name>] [--env=<env>]');
    process.exit(1);
  }
}

main().catch(console.error);
