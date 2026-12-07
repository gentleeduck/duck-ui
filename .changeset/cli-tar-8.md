---
'@gentleduck/cli': patch
---

`init --template` unpacks the template with tar 8, which fixes the advisories open against tar 7, among them links that escape the target folder and PAX headers that forge an entry. A link, an absolute path or a `..` in the archive is still refused.
