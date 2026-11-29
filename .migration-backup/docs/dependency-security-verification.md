# Dependency security verification

Verified on 2026-11-29.

## Inventory and package managers

A filesystem walk from the project root, including untracked files, pruned
`node_modules`, `.git`, `vendor`, `.venv`, `venv`, `target`, `dist`, `build`,
`.next`, and `.cache` before descending into directories.

| Manifest | Package manager / result |
| --- | --- |
| `package.json` + `package-lock.json` | npm; ran `npm audit fix`, then upgraded Next.js to `^15.5.29` and regenerated the lockfile. |
| `android-app/build.gradle` | Gradle Android project; none of the reported npm dependencies is declared here. Gradle has no built-in vulnerability auto-fix. |
| `android-app/app/build.gradle` | Same Gradle project; AndroidX/Material dependencies only, with no reported npm dependencies. |
| `.local/skills/replit-auth/templates/lib/replit-auth-web/package.json` | Supplied workspace template, not an installed application. No lockfile or workspace root. `npm audit fix` reports `ENOLOCK`; attempting lockfile generation reports `EUNSUPPORTEDPROTOCOL` for the unresolved `workspace:*` reference. It also uses `catalog:`. No reported package is declared. Do not rewrite these template placeholders into application dependencies. |
| `.local/skills/winui-apps/templates/app/MyApp.csproj` | Supplied NuGet/Windows template; only Windows SDK references, no reported npm dependencies. NuGet has no built-in vulnerability auto-fix. |

## Remediation

The checkout already contained updated NextAuth, Nodemailer, PostCSS, Nano ID,
Browserslist, selector parser, source maps, browser baseline mapping, and related
transitive pins. These were checked rather than assumed to have survived earlier
work.

Next.js 15.5.29 fixes the additional advisories
GHSA-7qx7-33qx-rqx2, GHSA-f3mh-rxg3-f5g2, and GHSA-pc58-hwjq-p385.
The update stays on the existing Next.js 15 / React 18 stack.

Preserved the scoped NextAuth/Nodemailer peer override; peer checking is not
disabled globally.

## Withdrawn advisory exception

`braces@3.0.3` remains in the development dependency tree through Tailwind CSS
(`chokidar` and `micromatch`). The advisory
[GHSA-vfj7-8cjw-p6xm](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm)
was withdrawn on 2026-10-23 because it is **not a practically exploitable
vulnerability**. GitHub lists no patched version, and 3.0.3 is still the latest
published version.

There are no direct application imports of braces or micromatch. These tools
process the repository's build/watch glob configuration, not request-provided
patterns. Replacing the CSS toolchain solely to remove a withdrawn advisory is
not warranted. This is the only reported package/version pair intentionally
retained; it is not an unresolved active advisory.

## Repeatable checks

```sh
npm ci
npm audit
node scripts/test-dependency-pins.cjs
npm run build
```

The pin check walks the filesystem again with prune-style exclusions, examines
nested manifests and lockfiles, rejects the originally reported versions, and
explicitly reports the withdrawn braces exception instead of hiding it.
Lockfile checks use resolved package versions: upstream requested ranges (for
example Next.js requesting PostCSS 8.4.31) remain as npm-generated metadata but
are replaced by the root override, which resolves PostCSS to 8.5.23.
Both npm audit and the platform dependency scanner reported zero active
vulnerabilities after the update.
