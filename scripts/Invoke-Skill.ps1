<#
.SYNOPSIS
PowerShell runner for standalone skill repository aut-regex-pattern-builder-tester.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/aut-regex-pattern-builder-tester'
)

$ErrorActionPreference = 'Stop'
$SkillId = '232'
$SkillSlug = 'aut-regex-pattern-builder-tester'
$RepoUrl = 'https://github.com/vbc-official/aut-regex-pattern-builder-tester.git'

$RequiredInputs = @(
    @{ Field = 'Target Engine & Language'; Detail = 'Regex flavor (JS ES2018+, Python `re`, PCRE2, RE2/Go, or grep/sed BRE/ERE) and flags (`i`, `m`, `s`, `u`).' },
    @{ Field = 'Match Specification'; Detail = 'Exact syntax rules, allowed characters, length bounds, and fields to extract via named groups.' },
    @{ Field = 'Positive & Negative Examples'; Detail = 'At least 5 valid strings and 5 invalid/edge-case strings (including adversarial long inputs).' },
    @{ Field = 'Security & Performance Budget'; Detail = 'Whether inputs come from untrusted external users and maximum allowed input length.' }
)
$Checklist = @(
    'Documented, anchored regex pattern tailored to the exact target engine.',
    'Zero nested overlapping quantifiers or ReDoS-vulnerable alternations.',
    'Pre-match input length bound for untrusted inputs.',
    'Verified test suite covering valid, invalid, boundary, and 50k-char adversarial inputs.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Writing Maintainable Regular Expressions Without ReDoS Vulnerabilities'
            Category = 'Workflow Automation & Scripting'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
