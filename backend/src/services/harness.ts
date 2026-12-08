import { getSystemPrompt } from "../prompts";
import { DESIGN_GUIDELINES, FOLLOW_UP_RULES, PLAN_SYSTEM_PROMPT, RESPONSE_SHAPE, fixRequest, planInjection, projectSnapshot } from "../harnessPrompts";
import { ChatMessage, HarnessMode, ModelId } from "../types/ai.types";
import { Emit, generate } from "./streamService";
import { verifyOutput } from "./verify";

export interface HarnessInput {
  messages: ChatMessage[];
  mode: HarnessMode;
  model: ModelId;
  /** A plan the user already approved (Plan mode, then "Build this plan"). */
  plan?: string;
  /** Paths of files that exist before this turn. */
  files: string[];
  packageJson?: string;
  /** Latest content of every project file (follow-up turns). */
  snapshot?: Record<string, string>;
}

const OMITTED = "(contents omitted: the latest version is in <current_project>)";

/**
 * On a follow-up, the model must work from the files as they are now, not
 * piece them together from old artifacts. Older file bodies are collapsed and
 * the live snapshot is appended to the newest user message.
 */
function withSnapshot(messages: ChatMessage[], snapshot?: Record<string, string>): { messages: ChatMessage[]; followUp: boolean } {
  const followUp = Boolean(snapshot && Object.keys(snapshot).length && messages.some((m) => m.role === "assistant"));
  if (!followUp) return { messages, followUp };
  const last = messages.length - 1;
  return {
    followUp,
    messages: messages.map((m, i) => {
      if (i === last) return { ...m, content: m.content + projectSnapshot(snapshot!) };
      return {
        ...m,
        content: m.content.replace(/(<boltAction\b[^>]*type="file"[^>]*>)[\s\S]*?(<\/boltAction>)/g, `$1${OMITTED}$2`),
      };
    }),
  };
}

const MAX_FIX_ROUNDS = 2;
const BUILD_SYSTEM = () => getSystemPrompt() + DESIGN_GUIDELINES + RESPONSE_SHAPE;

/**
 * plan -> build -> test -> fix, like a coding agent:
 *  - plan:   a short written plan (design direction, files, checks). Plan mode stops here for approval.
 *  - build:  the full artifact, streamed, with the plan injected into the system prompt.
 *  - test:   static checks on the output (imports, packages, icons, JSON, exports, truncation).
 *  - fix:    if checks fail, the model gets the issues and streams a corrective artifact, then re-test.
 * Manual mode builds directly and reports the checks without auto-fixing.
 */
export async function runHarness(input: HarnessInput, emit: Emit, signal: AbortSignal) {
  const { mode, model } = input;
  const { messages, followUp } = withSnapshot(input.messages, input.snapshot);
  let plan = input.plan?.trim() || "";

  /* ------------------------------- plan ------------------------------- */
  if (mode === "plan" || (mode === "auto" && !plan)) {
    emit({ type: "phase", phase: "plan", state: "start" });
    plan = await generate(messages, PLAN_SYSTEM_PROMPT + (followUp ? "\nThis is a change to an existing project (see <current_project>): plan only the change, keep everything else.\n" : ""), emit, signal, {
      model,
      thinkingBudget: mode === "plan" ? 2048 : 1024,
      onText: (text) => emit({ type: "plan", text }),
    });
    if (signal.aborted) return;
    emit({ type: "phase", phase: "plan", state: "done" });
    if (mode === "plan") return;
  } else {
    emit({ type: "phase", phase: "plan", state: "skip", detail: plan ? "Using the approved plan" : "Manual mode" });
  }

  /* ------------------------------- build ------------------------------- */
  emit({ type: "phase", phase: "build", state: "start" });
  const system = BUILD_SYSTEM() + (followUp ? FOLLOW_UP_RULES : "") + (plan ? planInjection(plan) : "");
  let output = await generate(messages, system, emit, signal, {
    model,
    onText: (text) => emit({ type: "text", text }),
  });
  if (signal.aborted) return;
  emit({ type: "phase", phase: "build", state: "done" });

  /* ---------------------------- test + fix ---------------------------- */
  let transcript = output;
  for (let round = 1; round <= MAX_FIX_ROUNDS + 1; round++) {
    emit({ type: "phase", phase: "test", state: "start" });
    const issues = verifyOutput(transcript, input.files, input.packageJson);
    emit({ type: "check", round, ok: issues.length === 0, issues });
    emit({ type: "phase", phase: "test", state: "done", detail: issues.length ? `${issues.length} issue${issues.length > 1 ? "s" : ""}` : "All checks passed" });
    if (!issues.length || mode === "manual" || round > MAX_FIX_ROUNDS) break;

    emit({ type: "phase", phase: "fix", state: "start", detail: `Round ${round}` });
    emit({ type: "text", text: "\n\n" });
    const fixMessages: ChatMessage[] = [
      ...messages,
      { role: "assistant", content: transcript },
      { role: "user", content: fixRequest(issues) },
    ];
    output = await generate(fixMessages, system, emit, signal, {
      model,
      thinkingBudget: 1024,
      onText: (text) => emit({ type: "text", text }),
    });
    if (signal.aborted) return;
    transcript += `\n\n${output}`;
    emit({ type: "phase", phase: "fix", state: "done" });
  }
}
