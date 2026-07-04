export class SkillFile {
  constructor(path, content, scope) {
    this.path = path;
    this.content = content;
    this.scope = scope;
  }

  describe() {
    const emoji = this.scope === 'user' ? '👤' : '📁';
    return `${emoji} [${this.scope}] ${this.path}`;
  }
}

export class ResolutionResult {
  constructor(resolved, source, overriddenFiles = []) {
    this.resolved = resolved;
    this.source = source;
    this.overriddenFiles = overriddenFiles;
  }

  describe() {
    const lines = [];
    lines.push(`✅ Resolved: ${this.resolved.path}`);
    lines.push(`   Source scope: ${this.source}`);
    if (this.overriddenFiles.length > 0) {
      lines.push(`   🔄 Overridden: ${this.overriddenFiles.map(f => f.path).join(', ')}`);
    }
    return lines.join('\n');
  }
}

export class CommandRequest {
  constructor(type, payload, metadata = {}) {
    this.type = type;
    this.payload = payload;
    this.metadata = metadata;
    this.timestamp = Date.now();
  }
}

export class CommandResult {
  constructor(success, data, error = null, attemptLog = []) {
    this.success = success;
    this.data = data;
    this.error = error;
    this.attemptLog = attemptLog;
  }
}

export class TransientError extends Error {
  constructor(message, recoverable = true, context = {}) {
    super(message);
    this.name = 'TransientError';
    this.recoverable = recoverable;
    this.context = context;
  }
}

export class FatalError extends Error {
  constructor(message, recoverable = false, context = {}) {
    super(message);
    this.name = 'FatalError';
    this.recoverable = recoverable;
    this.context = context;
  }
}

export const Scope = Object.freeze({
  USER: 'user',
  PROJECT: 'project',
  SYSTEM: 'system',
});

export const ScopePriority = Object.freeze({
  [Scope.USER]: 0,
  [Scope.PROJECT]: 1,
  [Scope.SYSTEM]: 2,
});

export function resolveSkill(files) {
  const sorted = [...files].sort((a, b) => {
    const pa = ScopePriority[a.scope] ?? 99;
    const pb = ScopePriority[b.scope] ?? 99;
    return pa - pb;
  });
  const resolved = sorted[0];
  const overridden = sorted.slice(1).filter(f => f.path === resolved.path);
  return new ResolutionResult(resolved, resolved.scope, overridden);
}
