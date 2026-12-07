# Songtuan / 松团 — Offline Virtual Pet for Browser and ESP32-S3

Songtuan is an offline virtual pet prototype. Shared experiences can change what the pet independently chooses to do next. No account, telemetry, cloud backend, or pet death. This public version replaces the household artwork with simple SVG illustrations.

松团是一个离线单机电子宠物原型。同一个房间里，孩子和松团经历过不同的事，松团下次可能会自己选不同的休息位置。当前公开的是浏览器试玩版；ESP32-S3 是目标硬件，不是已交付的固件。

## Try the browser prototype / 快速试玩

1. Install Node.js 22 or newer.
2. Run `node serve.cjs` in this directory.
3. Open [localhost port 31961](http://127.0.0.1:31961/) in a recent Edge or Chrome. Tap the egg to begin.

After the first successful load, the service worker caches the app. The server only listens on the local computer. Progress is stored in IndexedDB for this browser and address. Clearing site data also clears progress.

The browser build has 18 activities across the room, outdoor areas, and games. It targets a 368 × 448 touch screen. An ESP32-S3 port is a goal, not included firmware or a validated hardware release. The Chinese interface uses only the included static resources.

## What to try first

Hatch the pet, then explore the garden or change where the room feels comfortable. The project tests whether earlier experiences change later autonomous choices under the same room layout. Browser replay tests cover the game logic; real-world play and an ESP32-S3 hardware release still need validation.

## Develop and test

- `life.cpp`, `room.cpp`, `games.inc`: C++17 simulation and C ABI for the browser.
- `ui.mjs`, `games.mjs`: touch and pointer interactions; `storage.mjs`: local saves.
- `node replay.mjs`: tests the six games and the deterministic save digest with the provided WebAssembly binary.
- `node build.mjs native`: builds and runs the C++ tests using `g++` (override with `CXX`).
- `node build.mjs wasm`: rebuilds WebAssembly with Zig 0.14.1 on PATH (override with `ZIG`); then rerun the replay test.

Please include reproduction steps and what you expected the pet to do when opening an issue. Do not attach a child's data or a household save.

## License

Songtuan's original source and public replacement illustrations are available under MIT; see [LICENSE](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for Digipet attribution.

