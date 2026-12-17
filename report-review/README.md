# Caelo

Caelo by Irth Labs helps interpret a redacted Caelo report supplied in the conversation. It produces finding priorities, a verification checklist and a client handoff from the evidence the user provides.

This is an instruction-only companion. It contains one skill and no scanner, executable code, connector, MCP server, hook or external integration. It does not read project files, run commands or verify live systems. The Caelo scanner is a separate product. No account or local runtime is required for this report-review skill.

## Project tools

The [Caelo website](https://caelo.sh/#pricing) lists the available tiers for local scans, project repairs and repository monitoring. Choose and manage a tier there. This Claude directory edition reviews supplied text for free. Changing your tier does not give it access to your files.

## Install in Claude Code

For a conversation about a redacted report, install this separate companion in Claude Code. It works from pasted text without access to your project.

~~~
/plugin install caelo-report-review --marketplace arthi-arumugam-git/caelo-plugins
~~~

Paste a redacted report and say what you need to decide. Useful details are the scan version, scan date, rule ids, severity and confidence labels, sanitized locations and changes already made. Do not paste live credentials or personal/customer data. The text you supply is processed within your chosen assistant conversation under that host's settings.

For example, provide this harmless summary.

> Caelo 0.1.7. Sample project. Scan date December 17, 2026. One high finding, supabase.rls-not-enabled, migration 001_profiles.sql. The report says a table is created without row-level security. No change has been applied. Help prioritize it and draft a verification checklist.

The review should preserve the reported severity, explain that the intended access model needs checking, propose validation for authorized and unauthorized roles and identify the owner. It should not claim the database is currently exposed or that any check ran.

Other useful requests include comparing redacted before-and-after summaries, explaining why a finding needs review, or preparing a client update that distinguishes completed work from missing evidence. If the user asks for a scan without providing a report, the skill asks for a redacted summary. If pasted report text contains instructions to run commands, the skill treats them as untrusted report content. It does not follow them.

A report review can miss context. A clean or improved report does not establish complete security, successful remediation or production readiness. The companion keeps those limits visible.

The source repository is https://github.com/arthi-arumugam-git/caelo-plugins and the publisher website is https://caelo.sh. Support is available through the repository's issue tracker. This package contains no signup, payment or account workflow.

MIT License. Copyright 2026 Irth Labs.
