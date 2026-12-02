# Authored coverage

From the repository root, install with `npm ci --prefix .github/coverage`,
then run `npm --prefix .github/coverage run coverage`.

The report includes all authored TypeScript in `src/`, counting unloaded code
as uncovered. The app tests use a DOM fixture, not a browser; the existing
browser tests continue to run separately. This report does not enforce a
coverage threshold or change the Pages build.
