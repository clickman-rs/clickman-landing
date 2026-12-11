# Portable demo and collection packages

The dashboard demo uses `clickman-dashboard-0.6.0-review.10.tgz`, packed from
the local clickman-server dashboard review sources based on
`c9b0040e4c8a51d91e5d1b44f7243585837de3a5`. Its SHA-256 is
`e9b020f20b875cd645e6d17b50593be6e9bae9e1cd3d17ff0a0e64eeb7265603`.
From that checkout, run `pnpm --filter @clickman/dashboard pack --pack-destination /absolute/output/directory`.
The portable archive includes the Campaigns and Templates editors used by the
landing demo. The fixture's standard event definitions come from the core's
`protocol/standard-events.json`.

The downloadable browser SDK is `clickman-js-0.1.1.tgz` from SDK commit
`38e0424425e97abd69e600f8caec42a1b5541ae7`, with SHA-256
`09c11053d8b5c350b975cb6c2951d09cd84e527c7ef728232f76759e84fc7ffa`.

Registry publication is deferred. Build preparation extracts the SDK's browser
bundles to ignored static assets. The demo contains fictional readonly data and
uses the actual shared workspace without a backend. Update archives and lockfile
together; frozen install, Astro/build and browser checks must pass.
