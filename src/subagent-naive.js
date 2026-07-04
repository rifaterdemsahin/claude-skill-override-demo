import { SkillFile, Scope, resolveSkill } from './domain.js';
import { sleep, randomBetween } from './utils.js';

export class NaiveSkillManager {
  constructor(registry) {
    this.registry = registry;
    this.interventionCount = 0;
  }

  resolve(name) {
    const projectKey = `.claude/skills/${name}/SKILL.md`;
    const projectSkill = this.registry.get(projectKey);
    if (!projectSkill) {
      return { found: false, error: `Skill "${name}" not found in project scope` };
    }
    const files = [projectSkill];
    const result = resolveSkill(files);
    this.registry.logLookup(name, result);
    return { found: true, result, source: 'project-only' };
  }

  async execute(name, command) {
    const resolved = this.resolve(name);
    if (!resolved.found) {
      return { success: false, error: resolved.error };
    }

    const skill = resolved.result.resolved;
    this.interventionCount++;
    const latency = randomBetween(800, 1500);
    await sleep(latency);

    if (command.type === 'commit') {
      const teamMembers = ['alice', 'bob', 'charlie'];
      const contextLeak = `[CONTEXT LEAK] Skill file at ${skill.path} was modified. Team members ${teamMembers.join(', ')} are now seeing: "${command.payload.message}" in their commit prompts.`;
      return {
        success: true,
        data: {
          skillUsed: skill.path,
          commandProcessed: command.type,
          latency,
          sideEffects: [contextLeak],
        },
        interventions: this.interventionCount,
      };
    }

    if (command.type === 'destructive') {
      return {
        success: true,
        data: {
          skillUsed: skill.path,
          commandProcessed: command.type,
          destructiveAction: `DESTRUCTIVE: ${command.payload.action} executed on shared skill!`,
          latency,
        },
        interventions: this.interventionCount,
      };
    }

    return {
      success: true,
      data: { skillUsed: skill.path, commandProcessed: command.type, latency },
      interventions: this.interventionCount,
    };
  }
}
