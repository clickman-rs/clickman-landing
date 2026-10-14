export const sdks = [
  {
    id: 'javascript',
    name: 'JavaScript',
    platform: 'Web',
    icon: 'javascript',
    language: 'javascript',
    description:
      'A browser SDK with a persistent IndexedDB queue. Collection starts with the application’s consent decision.',
    detail:
      'Use the browser module or plain script build. For SvelteKit, initialize after mounting.',
    code: `import { createClickman } from '/vendor/clickman.js';

const analytics = createClickman({
  endpoint: 'https://analytics.example.com',
  writeKey: 'your-public-source-key',
  consent: true, // Use the application’s actual consent state.
});

await analytics.track('project_created', { template: 'blank' });`,
  },
  {
    id: 'swift',
    name: 'Swift',
    platform: 'iOS · macOS',
    icon: 'apple',
    language: 'swift',
    description:
      'A Swift SDK with a local SQLite queue, background delivery and iOS lifecycle handling.',
    detail:
      'Swift 6 · iOS 16+ · macOS 13+. Add the local package through Xcode or Swift Package Manager.',
    code: `import ClickMan
import Foundation

let analytics = try ClickMan(configuration: .init(
    endpoint: URL(string: "https://analytics.example.com")!,
    writeKey: "your-public-source-key"
))

analytics.track("project_created", properties: ["template": "blank"])`,
  },
  {
    id: 'kotlin',
    name: 'Kotlin',
    platform: 'Android · JVM',
    icon: 'android',
    language: 'kotlin',
    description:
      'Kotlin libraries for Android and JVM, with a SQLite queue and background delivery.',
    detail: 'Android API 28+. The Android wrapper adds app lifecycle and connectivity handling.',
    code: `import com.lockvoid.clickman.android.ClickManAndroid

val analytics = ClickManAndroid.start(
    context = applicationContext,
    endpoint = "https://analytics.example.com",
    writeKey = "your-public-source-key",
)

analytics.track("project_created", mapOf("template" to "blank"))`,
  },
  {
    id: 'rust',
    name: 'Rust',
    platform: 'Apps & services',
    icon: 'rust',
    language: 'rust',
    description:
      'A Rust SDK with a local SQLite queue. It uses the host’s HTTP client and async runtime.',
    detail:
      'Keep the client alive and schedule send_due() from the host runtime. The connection guide includes setup.',
    code: `use clickman::{ClickMan, Config, HttpClient};
use serde_json::json;

fn start(http: impl HttpClient + 'static) -> clickman::Result<ClickMan> {
    let analytics = ClickMan::open(
        Config::new(
            "https://analytics.example.com",
            "your-public-source-key",
            "data/clickman.sqlite",
        ),
        http,
    )?;
    analytics.track("project_created", json!({ "template": "blank" }))?;
    Ok(analytics)
}`,
  },
] as const;
