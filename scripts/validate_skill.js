#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
