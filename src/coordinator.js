import { CommandRequest } from './domain.js';

export class Coordinator {
  constructor(skillManager, telemetry, mode) {
    this.skillManager = skillManager;
    this.telemetry = telemetry;
    this.mode = mode;
    this.totalCommands = 0;
    this.failedCommands = 0;
    this.totalLatency = 0;
  }

  async process(request) {
    this.totalCommands++;
    this.telemetry.recordEvent(this.mode, {
      type: 'command_start',
      commandType: request.type,
    });

    const start = Date.now();
    const result = await this.skillManager.execute('commit', request);
    const elapsed = Date.now() - start;
    this.totalLatency += elapsed;

    if (!result.success) {
      this.failedCommands++;
    }

    this.telemetry.recordEvent(this.mode, {
      type: 'command_end',
      commandType: request.type,
      success: result.success,
      latency: elapsed,
    });

    return result;
  }

  async runWorkload(commands) {
    console.log(`\n🚀 Running ${this.mode} workload (${commands.length} commands)...`);
    const results = [];
    for (let i = 0; i < commands.length; i++) {
      const cmd = commands[i];
      const result = await this.process(cmd);
      results.push(result);
      const icon = result.success ? '✅' : '❌';
      console.log(`  ${icon} [${i + 1}/${commands.length}] ${cmd.type}: ${cmd.payload?.message || cmd.payload?.action || 'no message'}`);
    }
    return results;
  }

  getStats() {
    const avgLatency = this.totalCommands > 0 ? (this.totalLatency / this.totalCommands) : 0;
    return {
      totalCommands: this.totalCommands,
      failedCommands: this.failedCommands,
      successRate: this.totalCommands > 0
        ? ((1 - this.failedCommands / this.totalCommands) * 100).toFixed(1)
        : '0.0',
      avgLatencyMs: avgLatency.toFixed(0),
      interventions: this.skillManager.interventionCount || 0,
    };
  }
}
