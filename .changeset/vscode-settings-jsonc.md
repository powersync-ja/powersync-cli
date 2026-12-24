---
'powersync': patch
---

Keep existing settings and comments in `.vscode/settings.json` when running `powersync configure ide`. Files with comments or trailing commas are now edited in place, and a file that cannot be parsed is left unchanged with instructions for adding `yaml.customTags` manually.
