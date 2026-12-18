#!/usr/bin/env python3
"""Python runner and input validator for aut-regex-pattern-builder-tester."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
