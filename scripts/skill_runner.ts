import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "232",
  "slug": "aut-regex-pattern-builder-tester",
  "title": "Writing Maintainable Regular Expressions Without ReDoS Vulnerabilities",
  "description": "Crafts readable, anchored, and ReDoS-safe regular expressions with named capture groups, verbose comments, and adversarial backtracking tests across JavaScript, Python, PCRE, and RE2 engines.",
  "category": "Workflow Automation & Scripting",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Target Engine & Language",
      "detail": "Regex flavor (JS ES2018+, Python `re`, PCRE2, RE2/Go, or grep/sed BRE/ERE) and flags (`i`, `m`, `s`, `u`)."
    },
    {
      "field": "Match Specification",
      "detail": "Exact syntax rules, allowed characters, length bounds, and fields to extract via named groups."
    },
    {
      "field": "Positive & Negative Examples",
      "detail": "At least 5 valid strings and 5 invalid/edge-case strings (including adversarial long inputs)."
    },
    {
      "field": "Security & Performance Budget",
      "detail": "Whether inputs come from untrusted external users and maximum allowed input length."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Decide Whether Regex Is the Right Tool",
      "actions": [
        "Verify the grammar is regular: if parsing nested HTML, JSON, balanced parentheses, or CSV with quotes, use a proper parser instead.",
        "Define exact start/end anchors (`^...$` or `\\A...\\Z`) for full-string validation vs. word boundaries (`\\b`) for extraction."
      ]
    },
    {
      "stepTitle": "Construct Linear-Time Pattern Structure",
      "actions": [
        "Replace `.*` and `.+?` with specific negated character classes (e.g., `[^,\\r\\n]*`) to eliminate ambiguity.",
        "Use non-capturing groups `(?:...)` for grouping and named capture groups for extracted values; avoid backreferences if targeting RE2."
      ]
    },
    {
      "stepTitle": "Audit for ReDoS and Engine Quirks",
      "actions": [
        "Inspect every alternation (`A|B`) and quantifier (`+`, `*`, `{m,n}`) to ensure branches are mutually exclusive at their first character.",
        "Where supported (PCRE/Python `regex`/Java), consider possessive quantifiers (`++`) or atomic groups (`(?>...)`); in JS/Python `re`, restructure to eliminate overlap."
      ]
    },
    {
      "stepTitle": "Document with Verbose Mode and Bounds",
      "actions": [
        "Format complex patterns using `re.VERBOSE` (`re.X`) with inline `#` comments, or assemble named sub-patterns in code.",
        "Enforce an explicit max-length check on untrusted strings before running the regex."
      ]
    },
    {
      "stepTitle": "Run Positive, Negative, and Adversarial Tests",
      "actions": [
        "Test all positive cases, negative cases, Unicode/newline edge cases, and empty strings.",
        "Run an adversarial 50,000-character near-match input (e.g. `'a' * 50000 + '!'`) and verify evaluation completes in under 5ms."
      ]
    }
  ],
  "rules": [
    "Python anchor rule: `$` in Python `re` matches before a trailing `\\n`; use `\\A...\\Z` for strict full-string validation.",
    "ReDoS red flag: any pattern matching `(X+)+`, `(X*)*`, `(X|X)+`, or `(.*X.*){2,}` on untrusted input must be rewritten.",
    "Input length guard: reject or truncate untrusted input above a sensible bound (e.g. 4 KB) before regex matching.",
    "Pre-compile once: compile regexes at module/startup scope (`re.compile`, top-level `const RE = /.../`) rather than inside loops."
  ],
  "pitfalls": [
    "Using `.` expecting it to match newlines without the `s` (dotall) flag, or forgetting `^`/`$` with `m` (multiline) flag.",
    "Using unescaped `.` when matching literal dots in domains, IPs, or filenames.",
    "Writing a regex to parse nested JSON, XML, or HTML tags instead of using `jq`, `xml.etree`, or an HTML parser."
  ],
  "checklist": [
    "Documented, anchored regex pattern tailored to the exact target engine.",
    "Zero nested overlapping quantifiers or ReDoS-vulnerable alternations.",
    "Pre-match input length bound for untrusted inputs.",
    "Verified test suite covering valid, invalid, boundary, and 50k-char adversarial inputs."
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
