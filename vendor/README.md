# Portable demo and collection packages

The dashboard demo uses `clickman-dashboard-0.2.2.tgz` from Clickman core commit
`5f0adac`, with SHA-256
`75e70b8b1db07e4473f2924158b6ca0c0ad3a21dfa445365e398b970bb2c2d1f`.

The downloadable browser SDK is `clickman-js-0.1.1.tgz` from SDK commit
`dde2ad6`, with SHA-256
`a9d2017c845f8f44a75ba5292910bb7c20d1fc574a37706da72601f1c88a293b`.

Registry publication is deferred. Build preparation extracts the SDK's browser
bundles to ignored static assets. The demo contains fictional readonly data and
uses the actual shared workspace without a backend. Update archives and lockfile
together; frozen install, Astro/build and browser checks must pass.
