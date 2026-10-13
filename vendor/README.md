# Portable demo and collection packages

The dashboard demo uses `clickman-dashboard-0.2.1.tgz` from Clickman core commit
`c696f3b`, with SHA-256
`1696800fa8fa17a49b80730aeaf3a95fc237aeaf76784217e52e231f19075081`.

The downloadable browser SDK is `clickman-js-0.1.0.tgz` from SDK commit
`38c28a2`, with SHA-256
`094838eb10f39d620b7ab395b73f072d5eee2a70e606abf67d35c83e3d94fb4b`.

Registry publication is deferred. Build preparation extracts the SDK's browser
bundles to ignored static assets. The demo contains fictional readonly data and
uses the actual shared workspace without a backend. Update archives and lockfile
together; frozen install, Astro/build and browser checks must pass.
