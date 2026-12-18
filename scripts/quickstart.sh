#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="232"
SKILL_SLUG="aut-regex-pattern-builder-tester"
REPO_URL="https://github.com/vbc-official/aut-regex-pattern-builder-tester.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Target Engine & Language" "Regex flavor (JS ES2018+, Python `re`, PCRE2, RE2/Go, or grep/sed BRE/ERE) and flags (`i`, `m`, `s`, `u`)."
  printf '  - %s: %s\n' "Match Specification" "Exact syntax rules, allowed characters, length bounds, and fields to extract via named groups."
  printf '  - %s: %s\n' "Positive & Negative Examples" "At least 5 valid strings and 5 invalid/edge-case strings (including adversarial long inputs)."
  printf '  - %s: %s\n' "Security & Performance Budget" "Whether inputs come from untrusted external users and maximum allowed input length."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Documented, anchored regex pattern tailored to the exact target engine."
  printf '%s\n' "2. [ ] Zero nested overlapping quantifiers or ReDoS-vulnerable alternations."
  printf '%s\n' "3. [ ] Pre-match input length bound for untrusted inputs."
  printf '%s\n' "4. [ ] Verified test suite covering valid, invalid, boundary, and 50k-char adversarial inputs."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
