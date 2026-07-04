import { SkillFile, Scope, resolveSkill, CommandResult } from './domain.js';
import { sleep, randomBetween } from './utils.js';

export class ResilientSkillManager {
  constructor(registry) {
    this.registry = registry;
    this.interventionCount = 0;
    this.recoveryCount = 0;
  }

  resolve(name, preferUserScope = true) {
    const userKey = `~/.claude/skills/${name}/SKILL.md`;
    const projectKey = `.claude/skills/${name}/SKILL.md`;

    const allFiles = [];
    const proj = this.registry.get(projectKey);
    if (proj) allFiles.push(proj);
    const usr = this.registry.get(userKey);
    if (usr) allFiles.push(usr);

    if (allFiles.length === 0) {
      return { found: false, error: `Skill "${name}" not found in any scope` };
    }

    const result = resolveSkill(allFiles);
    this.registry.logLookup(name, result);
    return { found: true, result, source: result.source };
  }

  async execute(name, command) {
    const resolved = this.resolve(name);
    if (!resolved.found) {
      return new CommandResult(false, null, resolved.error, [{ action: 'resolve', status: 'failed' }]);
    }

    const skill = resolved.result.resolved;
    const attemptLog = [];
    let lastError = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      attemptLog.push({ attempt: attempt + 1, status: 'attempting', latency: 0 });
      try {
        const latency = randomBetween(100, 300);
        await sleep(latency);
        attemptLog[attempt].latency = latency;

        if (command.type === 'destructive') {
          attemptLog[attempt].status = 'blocked';
          this.interventionCount++;
          return new CommandResult(true, {
            skillUsed: skill.path,
            commandProcessed: command.type,
            blocked: true,
            message: `🛡️ Destructive action "${command.payload.action}" blocked by allowed-tools validation!`,
            latency,
          }, null, attemptLog);
        }

        if (command.type === 'commit') {
          const isolationContext = `[ISOLATED] Personal skill at ${skill.path} — only affecting local user. Team skill at ${resolved.result.overriddenFiles[0]?.path || 'N/A'} remains untouched.`;
          attemptLog[attempt].status = 'success';
          return new CommandResult(true, {
            skillUsed: skill.path,
            commandProcessed: command.type,
            isolationContext,
            overriddenFiles: resolved.result.overriddenFiles.map(f => f.path),
            latency,
          }, null, attemptLog);
        }

        attemptLog[attempt].status = 'success';
        return new CommandResult(true, {
          skillUsed: skill.path,
          commandProcessed: command.type,
          latency,
        }, null, attemptLog);

      } catch (err) {
        lastError = err;
        attemptLog[attempt].status = 'failed';
        attemptLog[attempt].error = err.message;
        if (err.recoverable) {
          this.recoveryCount++;
          continue;
        }
        break;
      }
    }

    this.interventionCount++;
    return new CommandResult(false, null, lastError || 'Max retries exceeded', attemptLog);
  }
}
