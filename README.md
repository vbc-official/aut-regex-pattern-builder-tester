# Writing Maintainable Regular Expressions Without ReDoS Vulnerabilities (Viết biểu thức chính quy (Regex) dễ bảo trì và an toàn trước lỗ hổng ReDoS)

> **Category / Danh mục:** Workflow Automation & Scripting | **Repository:** `vbc-official/aut-regex-pattern-builder-tester` | **License:** MIT

- **EN:** Crafts readable, anchored, and ReDoS-safe regular expressions with named capture groups, verbose comments, and adversarial backtracking tests across JavaScript, Python, PCRE, and RE2 engines.
- **VI:** **Viết biểu thức chính quy (Regex) dễ bảo trì và an toàn trước lỗ hổng ReDoS** - Xây dựng biểu thức chính quy dễ đọc, neo đầu cuối chuẩn và chống tấn công ReDoS với nhóm bắt tên, chú thích rõ ràng và kiểm thử quay lui trên JS, Python, PCRE và RE2.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Writing Maintainable Regular Expressions Without ReDoS Vulnerabilities** (**Viết biểu thức chính quy (Regex) dễ bảo trì và an toàn trước lỗ hổng ReDoS**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Writing validation, log parsing, or text extraction regexes that must handle untrusted user input safely.
- Diagnosing CPU spikes or hung workers caused by catastrophic backtracking (ReDoS) in nested quantifiers.
- Refactoring unreadable one-line regexes into documented, verbose (`re.VERBOSE` / `x` flag) patterns with unit tests.
- Porting regexes between engines (PCRE, Python `re`/`regex`, JS RegExp, Go/RE2) with different feature support.

**Sample Prompts (EN / VI):**
- *"Use `aut-regex-pattern-builder-tester` to execute Writing Maintainable Regular Expressions Without ReDoS Vulnerabilities for my current project."*
- *"Áp dụng skill `aut-regex-pattern-builder-tester` (Viết biểu thức chính quy (Regex) dễ bảo trì và an toàn trước lỗ hổng ReDoS) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Writing Maintainable Regular Expressions Without ReDoS Vulnerabilities."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Never nest quantifiers on overlapping character classes (e.g., `(a+)+`, `([a-zA-Z]+)*`, `(.*a){10}`); this causes exponential backtracking.
- Always anchor validation regexes (`^...$` or `\A...\Z` in Python/Ruby where `$` matches before a trailing newline).
- Use negated character classes (`[^"\n]+`) instead of lazy wildcards (`.*?`) whenever a delimiter is known.
- Keep patterns readable with named capture groups (`(?P<name>...)` or `(?<name>...)`) and verbose mode where supported.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Target Engine & Language** | Regex flavor (JS ES2018+, Python `re`, PCRE2, RE2/Go, or grep/sed BRE/ERE) and flags (`i`, `m`, `s`, `u`). |
| **Match Specification** | Exact syntax rules, allowed characters, length bounds, and fields to extract via named groups. |
| **Positive & Negative Examples** | At least 5 valid strings and 5 invalid/edge-case strings (including adversarial long inputs). |
| **Security & Performance Budget** | Whether inputs come from untrusted external users and maximum allowed input length. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Target Engine & Language": "<Regex flavor (JS ES2018+, Python `re`, PCRE2, RE>",
  "Match Specification": "<Exact syntax rules, allowed characters, length b>",
  "Positive & Negative Examples": "<At least 5 valid strings and 5 invalid/edge-case>",
  "Security & Performance Budget": "<Whether inputs come from untrusted external user>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Decide Whether Regex Is the Right Tool
  - Verify the grammar is regular: if parsing nested HTML, JSON, balanced parentheses, or CSV with quotes, use a proper parser instead.
  - Define exact start/end anchors (`^...$` or `\A...\Z`) for full-string validation vs. word boundaries (`\b`) for extraction.

### Step 2: Construct Linear-Time Pattern Structure
  - Replace `.*` and `.+?` with specific negated character classes (e.g., `[^,\r\n]*`) to eliminate ambiguity.
  - Use non-capturing groups `(?:...)` for grouping and named capture groups for extracted values; avoid backreferences if targeting RE2.

### Step 3: Audit for ReDoS and Engine Quirks
  - Inspect every alternation (`A|B`) and quantifier (`+`, `*`, `{m,n}`) to ensure branches are mutually exclusive at their first character.
  - Where supported (PCRE/Python `regex`/Java), consider possessive quantifiers (`++`) or atomic groups (`(?>...)`); in JS/Python `re`, restructure to eliminate overlap.

### Step 4: Document with Verbose Mode and Bounds
  - Format complex patterns using `re.VERBOSE` (`re.X`) with inline `#` comments, or assemble named sub-patterns in code.
  - Enforce an explicit max-length check on untrusted strings before running the regex.

### Step 5: Run Positive, Negative, and Adversarial Tests
  - Test all positive cases, negative cases, Unicode/newline edge cases, and empty strings.
  - Run an adversarial 50,000-character near-match input (e.g. `'a' * 50000 + '!'`) and verify evaluation completes in under 5ms.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Python anchor rule: `$` in Python `re` matches before a trailing `\n`; use `\A...\Z` for strict full-string validation.
- ReDoS red flag: any pattern matching `(X+)+`, `(X*)*`, `(X|X)+`, or `(.*X.*){2,}` on untrusted input must be rewritten.
- Input length guard: reject or truncate untrusted input above a sensible bound (e.g. 4 KB) before regex matching.
- Pre-compile once: compile regexes at module/startup scope (`re.compile`, top-level `const RE = /.../`) rather than inside loops.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Using `.` expecting it to match newlines without the `s` (dotall) flag, or forgetting `^`/`$` with `m` (multiline) flag.
- [!] Using unescaped `.` when matching literal dots in domains, IPs, or filenames.
- [!] Writing a regex to parse nested JSON, XML, or HTML tags instead of using `jq`, `xml.etree`, or an HTML parser.

### Verification Checklist
- [ ] Documented, anchored regex pattern tailored to the exact target engine.
- [ ] Zero nested overlapping quantifiers or ReDoS-vulnerable alternations.
- [ ] Pre-match input length bound for untrusted inputs.
- [ ] Verified test suite covering valid, invalid, boundary, and 50k-char adversarial inputs.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/aut-regex-pattern-builder-tester.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\aut-regex-pattern-builder-tester` (Windows) or `~/.gemini/config/plugins/aut-regex-pattern-builder-tester` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/aut-regex-pattern-builder-tester/` into `.agents/skills/aut-regex-pattern-builder-tester` or `.claude/skills/aut-regex-pattern-builder-tester`.

### Repository Layout / Cấu trúc tệp
```text
aut-regex-pattern-builder-tester/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/aut-regex-pattern-builder-tester/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
