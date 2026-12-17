# Security

Please report vulnerabilities privately, not in an issue or the Discord server:

1. **GitHub private vulnerability reporting** (preferred): [report a vulnerability](https://github.com/haruhimemoe/train.haruhime.moe/security/advisories/new) on this repository.
2. **Email**: haruhime@haruhime.moe, if you can't use GitHub.

Include steps to reproduce and the impact you expect. You'll get a reply within 7 days.

In scope: this repository and the live site at https://train.haruhime.moe, how it reads the haruhime.moe session (`/api/session`, `src/lib/auth.ts`; sign-in itself is the hub's), the notes route (`/api/adjustments`), train data deletion (`/api/account`), the hub's account fan-out (`/api/internal/account`), and the profile pages (`/me`, `/u/<username>`), including how they fetch .osu files from osu.ppy.sh. Only the current `main` branch and the live site are supported.

The `@haruhimemoe` packages train uses have their own repositories and SECURITY.md files; report problems with them there. Report problems in third-party services (osu!) to those services.
