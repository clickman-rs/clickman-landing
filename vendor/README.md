# Portable demo and collection packages

The dashboard demo uses `clickman-dashboard-0.5.0.tgz` built from public
clickman-server commit `c9b0040e4c8a51d91e5d1b44f7243585837de3a5`, with SHA-256
`f8c6429d6410d53358bde8aa7ac2c1b5754dfe25fdd4f1176f1476d396f4a59e`.
The fixture's standard event definitions in `src/content/standard-events.json`
come from `protocol/standard-events.json` in that revision.

The downloadable browser SDK is `clickman-js-0.1.1.tgz` from SDK commit
`38e0424425e97abd69e600f8caec42a1b5541ae7`, with SHA-256
`09c11053d8b5c350b975cb6c2951d09cd84e527c7ef728232f76759e84fc7ffa`.

Registry publication is deferred. Build preparation extracts the SDK's browser
bundles to ignored static assets. The demo contains fictional readonly data and
uses the actual shared workspace without a backend. Update archives and lockfile
together; frozen install, Astro/build and browser checks must pass.
