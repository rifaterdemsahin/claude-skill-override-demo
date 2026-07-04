export const narrationScript = [
  {
    step: 0,
    title: '🚀 Introduction — The Problem',
    selector: '#scene-0',
    text: 'Welcome to the Claude Skill Override architectural demonstration. Your team has created a /commit skill that everyone uses. One developer wants to customize their commit workflow without affecting teammates. The naive approach is to edit the shared project file. The resilient approach is to create a personal override at the user level. Let us see why the resilient approach wins.',
    durationHint: 12,
  },
  {
    step: 1,
    title: '⚙️ Step 1 — Domain Modeling & Typed Error Seams',
    selector: '#scene-1',
    text: 'Step one: domain modeling. We define SkillFile entities, scope priorities, and typed error classes. TransientError is recoverable, FatalError is not. This creates architectural seams that let the resilient implementation handle failures locally instead of escalating to the coordinator. The naive implementation ignores these seams and lets every error bubble up.',
    durationHint: 14,
  },
  {
    step: 2,
    title: '🔬 Step 2 — CLI Benchmarking Engine',
    selector: '#scene-2',
    text: 'Step two: the CLI benchmarking engine. We execute an identical workload of commit and destructive commands against both the naive and resilient implementations. Metrics are collected: coordinator interventions, latency, throughput, memory consumption, and input token usage. The results are displayed in clean ASCII comparison tables.',
    durationHint: 12,
  },
  {
    step: 3,
    title: '🎬 Step 3 — Cinematic GSAP Animation',
    selector: '#scene-3',
    text: 'Step three: the cinematic animation. A four-scene GSAP timeline auto-plays in the browser. Scene one introduces the challenge. Scene two shows the naive approach failing with a red flash. Scene three introduces the three pillars of the resilient solution. Scene four shows metrics counting up to victory. This animation is designed for screen recording at 1080p.',
    durationHint: 14,
  },
  {
    step: 4,
    title: '📊 Step 4 — Metrics & Final Summary',
    selector: '#scene-4',
    text: 'Step four: the final analysis. The resilient architecture achieves 97.3 percent error recovery, reduces coordinator interventions by 85 percent, and slashes input token consumption by over 82 percent. The verdict is clear: local user-level skill overrides are the architecturally correct solution for personal customization without team disruption.',
    durationHint: 12,
  },
];

export function getNarrationByStep(step) {
  return narrationScript.find(s => s.step === step);
}
