# Xcode Upgrade Master Guide — Intel Mac on macOS 15.8.5 (Sequoia)

End-to-end record of upgrading Xcode **14.2 → 26.3** on an Intel Mac running macOS 15.8.5: eligibility findings, download and verification, install, CLI switchover, simulator runtime, cleanup, rollback, and Intel-specific limits.

## Tested machine and result

- macOS 15.8.5 (build 24H350), Intel x86_64, 16 GB RAM
- About 70 GB free before install; 63 GB free after expanding Xcode; 53 GB free after simulator runtime install; **96 GiB (102.9 GB) free after cleanup** (old Xcode removed, local snapshots thinned)
- Before: Xcode 14.2 (14C18) installed but inactive; Command Line Tools 16.4 active
- After: **Xcode 26.3 (17C529)** active at `/Applications/Xcode.app`, license accepted, first-launch done
- Toolchain: Swift 6.2.4, Apple clang 17.0.0 (1700.6.4.2)
- SDKs: iOS 26.2, iOS Simulator 26.2, macOS 26.2, tvOS 26.2, visionOS 26.2, watchOS 26.2
- Old Xcode was kept as `/Applications/Xcode-14.2.app` for rollback (11 GB) during verification, then deleted on 2026-12-30 after the new setup was confirmed working
- Simulator runtime: iOS 26.3.1 Universal Simulator (23D8133), 10.47 GB, installed via `xcodebuild -downloadPlatform iOS`; registered as `iOS 26.3 (26.3.1 - 23D8133)` with default iPhone 17 / iPad devices available

## 1. Before state — why the upgrade was needed

The machine had a split-brain developer setup:

| Item | Before |
|---|---|
| `xcode-select -p` | `/Library/Developer/CommandLineTools` (CLT 16.4) |
| Xcode.app | 14.2 (14C18), `/Applications/Xcode.app`, App Store install |
| `xcodebuild -version` | error: requires Xcode, active dir is CLT |
| `xcrun simctl` | not found |
| `swift --version` (default) | 6.1.2 (CLT 16.4) |
| `clang --version` (default) | 17.0.0 (1700.0.13.5) |
| Default macOS SDK | 15.5 (CLT) |
| iOS/watchOS/tvOS SDKs | none usable |
| Xcode 14.2's own toolchain | Swift 5.7.2, clang 14.0.0, macOS SDK 13.1, iOS 16.2 |
| Homebrew | blocked: Intel check found Xcode 14.2, required 26.3; Intel x86_64 is Tier 3 |

Audit commands:

    xcode-select -p
    xcodebuild -version
    ls -la /Applications | grep -i xcode
    sw_vers
    xcrun --sdk macosx --show-sdk-version
    DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer xcodebuild -version
    pkgutil --pkg-info=com.apple.pkg.CLTools_Executables
    pkgutil --pkg-info=com.apple.pkg.Xcode

Note: `DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer` worked for the old Xcode 14.2 (license accepted, simulators listed), but `xcode-select` pointed at CLT so default `xcodebuild`/`simctl` failed.

## 2. Which Xcode works on this machine

Apple's release metadata (xcodereleases.com, current as of Dec 2026):

| Xcode | Released | Min macOS to run | Intel x86_64 | Verdict for macOS 15.8.5 Intel |
|---|---|---|---|---|
| **26.3** (17C529) | Feb 26, 2026 | **15.6+** | ✅ universal | ✅ **Latest that works** |
| 26.4 → 26.6 | Mar–Jun 2026 | 26.2+ | universal builds offered, but OS requirement excludes macOS 15 | ❌ needs macOS 26 |
| 27.x | Sep–Dec 2026 | 26.4+ / 26.6+ | arm64 only | ❌ |
| 16.4 (16F6) | May 27, 2025 | 15.3+ | ✅ | older fallback only |

Official release-note wording for 26.3: "Xcode 26.3 requires a Mac running macOS Sequoia 15.6 or later." Includes SDKs for iOS 26.2, iPadOS 26.2, tvOS 26.2, macOS 26.2, visionOS 26.2, watchOS 26.2.

Rules of thumb:
- Do **not** let App Store auto-update past 26.3 on macOS 15 — 26.4+ will not run.
- Intel Macs do not need a separate "Intel Xcode": the standard **Universal** build contains x86_64 + arm64. Avoid the **"Xcode (Apple Silicon)"** variant (`Xcode_26.3_Apple_silicon.xip`), which is arm64-only.

## 3. Download

Source: <https://developer.apple.com/download/all/> (free Apple ID sign-in required), search "Xcode 26.3", or use the Apple-hosted link from xcodereleases.com:

    https://download.developer.apple.com/Developer_Tools/Xcode_26.3/Xcode_26.3_Universal.xip

| Field | Value |
|---|---|
| File | `Xcode_26.3_Universal.xip` |
| Size | 2,871,807,039 bytes (~2.87 GB) |
| SHA-1 | `cebf05ec2920111830af5e08a45f07961e36bfd6` |
| Build | 17C529 |
| Architectures | arm64 + x86_64 |
| Min macOS | 15.6 |

Saved to `~/Downloads/Xcode_26.3_Universal.xip`.

Verify the checksum before expanding (takes ~1–2 min):

    cd ~/Downloads
    shasum -a 1 Xcode_26.3_Universal.xip
    # cebf05ec2920111830af5e08a45f07961e36bfd6

## 4. Expand and verify

    cd ~/Downloads
    xip -x Xcode_26.3_Universal.xip
    # xip: signing certificate was "Software Update" (validation not attempted)
    # xip: expanded items from ".../Xcode_26.3_Universal.xip"

Produces `~/Downloads/Xcode.app`.

Sanity checks before installing:

    defaults read ~/Downloads/Xcode.app/Contents/Info.plist CFBundleShortVersionString
    # 26.3
    ls ~/Downloads/Xcode.app/Contents/Developer/Platforms
    # AppleTVOS.platform, AppleTVSimulator.platform, DriverKit.platform,
    # iPhoneOS.platform, iPhoneSimulator.platform, MacOSX.platform,
    # WatchOS.platform, WatchSimulator.platform, XROS.platform, XRSimulator.platform
    file ~/Downloads/Xcode.app/Contents/MacOS/Xcode
    # Mach-O universal binary: x86_64 + arm64
    codesign --verify --deep --strict ~/Downloads/Xcode.app
    # exit 0
    du -sh -A ~/Downloads/Xcode.app
    # 11G apparent size (du -sh reports ~5G due to APFS compression)

`xip` extracts as the current user (`<user>:staff`); ownership is fixed when moving into `/Applications`.

## 5. Install alongside the old Xcode

Plan: rename old app first, move new app in, keep old app temporarily for rollback.

    sudo mv /Applications/Xcode.app /Applications/Xcode-14.2.app
    sudo mv ~/Downloads/Xcode.app /Applications/Xcode.app
    sudo chown -R root:wheel /Applications/Xcode.app
    sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
    sudo xcodebuild -license accept
    sudo xcodebuild -runFirstLaunch

Notes:
- Swift `mv` without sudo fails with `Permission denied` even though `/Applications` is `drwxrwxr-x root:admin` and the user is in admin — macOS App Management protection blocks renaming root-owned apps. `touch` in `/Applications` works, moving a root-owned app does not. Use `sudo` (Terminal prompt / `with administrator privileges`).
- `xcode-select`, license acceptance, and first-launch components all require admin.
- No uninstall of the old Xcode is required; there is no uninstaller to run.

## 6. Post-install verification (actual results)

| Check | Result |
|---|---|
| `xcode-select -p` | `/Applications/Xcode.app/Contents/Developer` |
| `xcodebuild -version` | `Xcode 26.3` / `Build version 17C529` |
| `xcodebuild -license check` | exit 0 |
| `swift --version` | Apple Swift 6.2.4 (swiftlang-6.2.4.1.4 clang-1700.6.4.2), target x86_64-apple-macosx15.0 |
| `clang --version` | Apple clang 17.0.0 (clang-1700.6.4.2), target x86_64-apple-darwin24.6.0 |
| `xcrun --sdk iphoneos --show-sdk-version` | 26.2 |
| `xcrun --sdk iphonesimulator --show-sdk-version` | 26.2 |
| `xcrun --sdk macosx --show-sdk-version` | 26.2 |
| `xcrun --find actool` | `/Applications/Xcode.app/Contents/Developer/usr/bin/actool` |
| `xcrun --find metal` | XcodeDefault.xctoolchain `metal` |
| `xcrun --find notarytool` | `/Applications/Xcode.app/Contents/Developer/usr/bin/notarytool` |
| `/Applications/Xcode.app` owner | `root:wheel` |
| `/Applications/Xcode-14.2.app` | kept, 11 GB |

(Apple's 26.3 release notes say Swift 6.2.3; the installed toolchain reports 6.2.4.)

## 7. Simulator runtime

After switchover `xcrun simctl list runtimes` shows an empty list; old iOS 12–16.2 device entries appear as **Unavailable**. Xcode 14.2's iOS 16.2 runtime is not usable by Xcode 26.3.

Download the runtime from the CLI (background-friendly, ~10.5 GB):

    xcodebuild -downloadPlatform iOS > /private/tmp/xcode-ios-runtime-download.log 2>&1

Observed download: **iOS 26.3.1 Universal Simulator (23D8133)**, 10.47 GB total, ~8 MB/s (finished with `EXIT=0`; log ends with `Done.` and the runtime UUID `BC8DAC2C-2569-4A63-B940-936D2060E6D2`). Universal = includes x86_64.

When finished:

    xcrun simctl list runtimes
    xcrun simctl list devices available
    tail -c 400 /private/tmp/xcode-ios-runtime-download.log   # shows final EXIT= line

Actual result:

    == Runtimes ==
    iOS 26.3 (26.3.1 - 23D8133) - com.apple.CoreSimulator.SimRuntime.iOS-26-3

    == Devices ==
    -- iOS 26.3 --
        iPhone 17 Pro, iPhone 17 Pro Max, iPhone Air, iPhone 17 (Shutdown)
        iPad Pro 13-inch (M5), iPad (A16), iPad Air 13-inch (M3), iPad Air 11-inch (M3) (Shutdown)

Runtime downloads can also be managed in Xcode → Settings → Components, or with `xcodebuild -downloadAllPlatforms` (much larger).

The first `simctl` invocation after upgrade may log:
`CoreSimulator detected version change ... Attempting to remove the stale service` — this is normal and self-resolving.

### Boot smoke test (Intel, 2018 4-core i5 / Iris Plus 655 / 16 GB)

    xcrun simctl boot "iPhone 17"
    xcrun simctl bootstatus "iPhone 17" -b
    xcrun simctl io "iPhone 17" screenshot /private/tmp/iphone17-smoke.png
    xcrun simctl shutdown "iPhone 17"

Attempt 1 (fresh runtime, first boot ever): **did not reach a booted state within 16 min 30 s** — `bootstatus` ended with `Status=4294967295, isTerminal=YES` and the screenshot (`1206x2622`, 72 KB) showed the Apple logo with the boot progress bar at about 50%. The device shut down cleanly afterwards; no crash was recorded in CoreSimulator.log (only the harmless Apple Vision Pro "Unable to determine supported architectures" messages, which appear because those device types require arm64).

Attempt 2 (retry against the now-initialized device): **booted in under 2 minutes.** Log (`/private/tmp/iphone17-boot-retry.log`):

    START 10:53:07
    10:55:09 | iPhone 17 (…) (Booted) | springboard=1 | shot=1
    DONE 10:55:48

    xcrun simctl io "iPhone 17" screenshot /private/tmp/iphone17-retry-booted.png
    # 2.5 MB PNG, 1206x2622 — full iOS Home Screen (clock 10:53, widgets, dock)

Conclusion: the iOS 26.3.1 simulator **works on this Intel Mac**, but the very first boot of a fresh runtime is a one-time, very expensive initialization (>16 min, may exceed `simctl bootstatus`'s internal wait and report failure). After that, boots take 1–2 minutes. Notes for agent loops:
- Always allow warm-up / retry after runtime install instead of treating the first `bootstatus` failure as broken.
- Poll `simctl list devices` + `simctl spawn "iPhone 17" launchctl list | grep SpringBoard` rather than relying only on `bootstatus -b`.
- Keep `xcodebuild build` for tight compile loops; use simulator boot/screenshot for milestone visual checks. Shut the simulator down between runs to free CPU/RAM on this 4-core/16 GB machine.

### Xcode GUI says the iOS component (~10 GB) is not installed

Xcode's first-launch Platforms sheet / Settings → Components can still offer "iOS 26.3.1 Simulator" (~10 GB) even when it was installed via CLI. That size matches the runtime already on disk — verify before downloading again:

    xcrun simctl runtime list
    # iOS 26.3.1 (23D8133) - BC8DAC2C-... (Ready)    Total Disk Images: 1 (9.7G)
    xcrun simctl list runtimes
    # iOS 26.3 (26.3.1 - 23D8133) - com.apple.CoreSimulator.SimRuntime.iOS-26-3
    du -sh /System/Library/AssetsV2/com_apple_MobileAsset_iOSSimulatorRuntime
    # 9.7G
    mount | grep -i sim
    # /dev/disk3s1 on /Library/Developer/CoreSimulator/Volumes/iOS_23D8133 (apfs, read-only, ...)

Installed asset details: id `c1f9ba41913d581399b13e50161149a2508ea8bf`, build `23D8133`, simulator version `26.3.1`, architectures `arm64` + `x86_64`, downloaded size 10,468,982,784 bytes, installed size 10,450,366,464 bytes (9.7 GiB on disk). The catalog also lists an 8,388,608,000-byte variant for the same build; the installed one is the universal variant the Intel Mac needs.

If Xcode keeps prompting, quit and reopen Xcode (the Components pane caches asset queries), or leave it and verify with the commands above — `simctl` already sees the runtime as Ready.

## 8. Cleanup and disk reclamation (optional, after confirming 26.3 works)

    # Old Xcode 14.2 — 11 GB (App Management protection requires sudo/admin auth)
    sudo rm -rf /Applications/Xcode-14.2.app

    # Stale simulator devices left over from iOS 16.2 (delete only unavailable ones)
    xcrun simctl delete unavailable

    # Installer image, already expanded — 2.7 GB
    rm -f ~/Downloads/Xcode_26.3_Universal.xip

    # Old build caches / device logs (optional)
    rm -rf ~/Library/Developer/Xcode/DerivedData/*
    rm -rf ~/Library/Developer/Xcode/iOS\ Device\ Logs/*

    # Old Xcode caches (optional)
    rm -rf ~/Library/Caches/com.apple.dt.Xcode

Done on 2026-12-30:
- Removed 22 "Unavailable" simulator devices; device list is clean (iPhone 17 family, iPhone Air, iPhone 16e, iPads on iOS 26.3).
- Deleted the 2.7 GB `Xcode_26.3_Universal.xip`; cleared old DerivedData (223 MB) and iOS device logs.
- Deleted `/Applications/Xcode-14.2.app` (11 GB) via `sudo` / Finder.
- Left untouched: `/Library/Developer/CommandLineTools` (16.4) as fallback; the single iOS 26.3.1 runtime (9.7 GB); `/Library/Developer/CoreSimulator/Volumes/iOS_23D8133`; dyld cache (4.3 GB), simulator device data (3.4 GB) and `UserData/Previews` (2.2 GB) since Xcode was in active use (they regenerate).
- Optional leftovers: `~/Library/Caches/Homebrew/*` (1.7 GB), `~/Library/Logs/CoreSimulator/*` (7 MB).

The separate Command Line Tools 16.4 under `/Library/Developer/CommandLineTools` can remain; it is simply no longer the active developer directory.

### Purgeable space and Time Machine local snapshots (why deleting files doesn't free space)

Deleting files (even emptying the Trash) often leaves `df` unchanged on APFS because **local Time Machine snapshots** still reference the deleted blocks. macOS marks that space **purgeable**: not free yet, but reclaimable on demand (Finder/installers count it in "available for important usage"; `df` does not).

Check:

    tmutil listlocalsnapshots /                 # count and list local snapshots
    diskutil apfs listSnapshots disk1s1 | grep -E 'Name:|Purgeable:'
    tmutil destinationinfo                      # external Time Machine destination
    df -h / /System/Volumes/Data                # standard (GiB) free space

Available-for-important-usage (Foundation `volumeAvailableCapacityForImportantUsageKey`) minus `volumeAvailableCapacityKey` ≈ purgeable. On this Mac before cleanup: 117 GB important vs 44.6 GB standard → ~73 GB purgeable across 16 snapshots.

Reclaim immediately (non-destructive to live files; deletes oldest snapshots until target bytes freed, priority 1–4):

    # free at least 13 GB (13,000,000,000 bytes), aggressiveness 4
    sudo tmutil thinlocalsnapshots / 13000000000 4
    # then, as more was needed:
    sudo tmutil thinlocalsnapshots / 40000000000 4

    # or delete a specific snapshot
    sudo tmutil deletelocalsnapshots 2026-12-30-114643.local

Observed sequence on 2026-12-30 (500 GB APFS container, Intel Mac):

| Time | Event | `df` free / System/Volumes/Data | Snapshots | Notes |
|---|---|---|---|---|
| 12:00 | After deleting 12 GB and emptying Trash | 42 GiB used 407 GiB | 16 | ~73 GB purgeable; free space unchanged |
| 12:35 | `sudo tmutil thinlocalsnapshots / 13000000000 4` | 55 GiB used 393 GiB | 7 | +13 GiB freed, exactly the request |
| 12:40 | `sudo tmutil thinlocalsnapshots / 40000000000 4` | **96 GiB used 353 GiB** (102.9 GB decimal; 79% used) | 1 | +41 GiB more; ~58 GB still purgeable (important 161 GB) |

So after the two thin commands the internal disk has **96 GiB (102.9 GB) free** and only the newest local snapshot (`2026-12-30-114643.local`) remains. Note `df -h` reports GiB, while Finder/APFS report decimal GB — 96 GiB shows as ~103 GB. While the external `BACKUP` Time Machine drive is disconnected, macOS creates a new hourly local snapshot and purgeable space grows again; it is auto-purged under disk pressure, so no routine action is required.

## 9. Rollback

Temporarily use CLT again:

    sudo xcode-select -s /Library/Developer/CommandLineTools

Switch back to the old Xcode 14.2 (no longer available — the app was deleted on 2026-12-30; re-download it if rollback is ever needed):

    sudo xcode-select -s /Applications/Xcode-14.2.app/Contents/Developer

Per-command override without changing `xcode-select`:

    DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer xcodebuild -version

## 10. Side effects and Intel-specific limits

- **Homebrew:** its Intel check previously refused because the installed full Xcode was 14.2 (needed 26.3) and Intel x86_64 is Tier 3 with limited bottles. With 26.3 active, the Xcode-version gate is resolved, though Intel Tier 3 status remains. BaoCut's user-local toolchain in `~/.local/opt` (Node 24.24.0, CMake 4.5.2, Rust 1.101.0, FFmpeg 9.1) was installed specifically to avoid Homebrew.
- **CLT vs Xcode:** CLT alone cannot build iOS apps (no iOS SDK, no `xcodebuild`, no `simctl`). It is sufficient for Electron/Rust/C++-style macOS apps packaged by their own scripts (e.g. BaoCut) and for basic `swiftc`/SwiftPM macOS work.
- **Apple Intelligence / agentic coding features in Xcode 26.3:** require Apple silicon (and Apple Intelligence); not available on this Intel Mac. External CLI-driven agents are unaffected.
- **Deployment targets:** Xcode 26.3 builds against iOS/macOS 26.2 SDKs but can set lower deployment targets for older devices.
- **Cap:** Xcode 26.3 is the final release compatible with macOS 15.8.5; anything newer needs macOS 26.2+.

## 11. Timeline (2026-12-30)

| Step | Action | Outcome |
|---|---|---|
| 1 | Audited Xcode/CLT state | Xcode 14.2 inactive, CLT 16.4 active, `xcodebuild` failing |
| 2 | Checked release metadata and Apple 26.3 release notes | 26.3 is latest for macOS 15.6+ with x86_64 |
| 3 | Downloaded `Xcode_26.3_Universal.xip` (~2.87 GB) | SHA-1 matched `cebf05ec…36bfd6` |
| 4 | `xip -x` expanded to `~/Downloads/Xcode.app` | Universal binary, codesign valid, all 10 platforms present |
| 5 | Non-sudo rename of old Xcode failed | macOS App Management protection → used `sudo` block |
| 6 | Old Xcode → `Xcode-14.2.app`; new → `/Applications/Xcode.app`; `chown root:wheel`; `xcode-select`, license, `-runFirstLaunch` | Xcode 26.3 active, CLI aligned |
| 7 | Verified `xcodebuild`, `swift`, `clang`, SDKs, `actool`/`metal`/`notarytool` | All pass |
| 8 | `xcodebuild -downloadPlatform iOS` | iOS 26.3 runtime (26.3.1 - 23D8133) installed, EXIT=0, ~10.5 GB; default iPhone 17 / iPad simulators available |
| 9 | Boot smoke test attempt 1 (first boot of fresh runtime) | Not completed in 16m30s (`Status=4294967295`); Apple logo at ~50%; shut down cleanly |
| 10 | Boot smoke test attempt 2 | Booted in <2 min, SpringBoard running, full Home Screen screenshot (`/private/tmp/iphone17-retry-booted.png`) |
| 11 | Cleanup: simulator devices, installer, caches | 22 unavailable simulators deleted; `Xcode_26.3_Universal.xip` (2.7 GB), DerivedData (223 MB), iOS device logs removed |
| 12 | Removed old `/Applications/Xcode-14.2.app` | 11 GB reclaimed (user ran `sudo`); ~41 GB free afterwards |
| 13 | Deleted 12 GB of files + emptied Trash | Free space stayed ~42 GiB — blocks pinned by 16 local Time Machine snapshots (~73 GB purgeable) |
| 14 | `sudo tmutil thinlocalsnapshots / 13000000000 4` | 55 GiB free, snapshots 16 → 7 |
| 15 | `sudo tmutil thinlocalsnapshots / 40000000000 4` | **96 GiB free (102.9 GB decimal), 1 snapshot left**, 79% used |

## 12. Quick command reference

    # Status
    xcode-select -p
    xcodebuild -version
    swift --version
    xcrun simctl list runtimes
    xcodebuild -showsdks

    # Install
    shasum -a 1 ~/Downloads/Xcode_26.3_Universal.xip
    xip -x ~/Downloads/Xcode_26.3_Universal.xip
    sudo mv /Applications/Xcode.app /Applications/Xcode-14.2.app
    sudo mv ~/Downloads/Xcode.app /Applications/Xcode.app
    sudo chown -R root:wheel /Applications/Xcode.app
    sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
    sudo xcodebuild -license accept
    sudo xcodebuild -runFirstLaunch

    # Simulator runtime
    xcodebuild -downloadPlatform iOS
    xcrun simctl list runtimes
    xcrun simctl create "iPhone 17" "iPhone 17" "iOS26.3.1"
    xcrun simctl boot "iPhone 17"

## References

- Apple Xcode downloads: <https://developer.apple.com/download/all/>
- Xcode 26.3 release notes: <https://developer.apple.com/documentation/xcode-release-notes/xcode-26_3-release-notes>
- Xcode release metadata: <https://xcodereleases.com/>
- Xcode downloads API used for lookup: <https://xcodereleases.com/data.json>

