# BaoCut on an Intel Mac: End-to-End Build Guide

This guide records a working source build and local app package for an Intel Mac. It covers the toolchain, native workers, app packaging, installation, FFmpeg, verification, and Intel-specific limits.

## Tested machine and result

- macOS 15.8.5, Intel x86_64, 16 GB RAM
- BaoCut 3.26.0, source commit d86312109da5b856e9742883b887f35862037e38
- Command Line Tools 16.4
- Node.js 24.24.0, CMake 4.5.2, Rust 1.101.0
- Local Intel app package created; extracted app, worker startup, CLI, WASM, and font checks passed
- FFmpeg and ffprobe 9.1 installed as x86_64 binaries

The public macOS release is Apple Silicon only. An Intel app must be built locally with the repo's Intel packaging option. Intel builds are not covered by BaoCut's release validation.

## 1. Prepare macOS developer tools

BaoCut's Intel build uses the Command Line Tools, a C++ compiler, CMake, Rust, Node.js, and the Rust WASM target. It does not need the full Xcode Metal compiler; the Apple Silicon MLX/Core ML path is not used.

If Command Line Tools are not installed, request them first:

    xcode-select --install

Check the OS, architecture, free space, and selected developer directory:

    sw_vers
    uname -m
    df -h /
    xcode-select -p

The tested machine had about 100 GB free before the build. The first Cargo build downloads and compiles many dependencies and takes substantially longer than later builds.

Check for the current Command Line Tools update:

    softwareupdate --list

On the tested Mac, 16.4 was available and installed with:

    sudo softwareupdate --install 'Command Line Tools for Xcode-16.4' --agree-to-license
    sudo xcode-select --switch /Library/Developer/CommandLineTools

Homebrew on this Intel setup warned that x86_64 is Tier 3 and stopped because the installed full Xcode was 14.2. Updating the Command Line Tools alone did not satisfy Homebrew's full-Xcode check. The user-local installs below avoid that Homebrew gate. If Homebrew works on a different machine, it can install Node, CMake, and FFmpeg; retain a Rust WASM target install.

## 2. Install a user-local toolchain

The tested setup kept tools under ~/.local/opt and used a shell PATH for the build. Rustup uses the standard ~/.cargo and ~/.rustup directories.

    mkdir -p "$HOME/.local/opt" "$HOME/.local/bin" /private/tmp/baocut-tools
    curl -fL https://nodejs.org/dist/v24.24.0/node-v24.24.0-darwin-x64.tar.gz -o /private/tmp/baocut-tools/node.tar.gz
    tar -xzf /private/tmp/baocut-tools/node.tar.gz -C "$HOME/.local/opt"
    curl -fL https://github.com/Kitware/CMake/releases/download/v4.5.2/cmake-4.5.2-macos-universal.tar.gz -o /private/tmp/baocut-tools/cmake.tar.gz
    tar -xzf /private/tmp/baocut-tools/cmake.tar.gz -C "$HOME/.local/opt"
    curl -fL https://static.rust-lang.org/rustup/dist/x86_64-apple-darwin/rustup-init -o /private/tmp/baocut-tools/rustup-init
    chmod +x /private/tmp/baocut-tools/rustup-init
    /private/tmp/baocut-tools/rustup-init -y --no-modify-path --profile minimal
    . "$HOME/.cargo/env"
    rustup default stable
    rustup target add wasm32-unknown-unknown

If Rust was already installed, rustup updates the existing stable toolchain. Add tool paths in each build shell:

    export PATH="$HOME/.local/opt/node-v24.24.0-darwin-x64/bin:$HOME/.local/opt/cmake-4.5.2-macos-universal/CMake.app/Contents/bin:$HOME/.cargo/bin:$HOME/.local/bin:$PATH"
    export DEVELOPER_DIR=/Library/Developer/CommandLineTools

Confirm versions and the WASM target:

    node --version
    npm --version
    cmake --version
    rustc --version
    cargo --version
    rustup target list --installed

BaoCut accepts Node 22.23.4+, 24.22.1+, or 26.12.1+. This guide pins the tested Node 24 line. The project currently requires macOS 14 or later for its Mac app package.

## 3. Get the source

For a new clone:

    mkdir -p "$HOME/dev/github"
    git clone git@github.com:JimLiu/baocut.git "$HOME/dev/github/baocut"
    cd "$HOME/dev/github/baocut"

For an existing checkout, use its actual repo root and inspect its branch and changes before building:

    git rev-parse --show-toplevel
    git status --short

The packaging script requires a clean, committed source tree and a new or empty output folder. Do not discard existing user changes just to satisfy this check.

## 4. Set the Intel compiler environment

On the tested Command Line Tools 16.4 installation, CMake could not find the C++ standard header array unless the SDK header directory was added explicitly. Set this for setup and packaging:

    export CPLUS_INCLUDE_PATH=/Library/Developer/CommandLineTools/SDKs/MacOSX.sdk/usr/include/c++/v1

If the build reports a missing C++ standard header such as array, confirm that it exists:

    ls /Library/Developer/CommandLineTools/SDKs/MacOSX.sdk/usr/include/c++/v1/array

## 5. Install npm dependencies and build source components

Run these from the repo root with the PATH and compiler variables above:

    npm ci
    npm run doctor
    npm run setup

Setup builds native workers and WASM, then fetches BaoCut's pinned audio.cpp engine. Intel setup skips the LiteRT-LM runtime because BaoCut does not ship that runtime for Intel macOS.

For an editable development launch instead of a packaged app:

    npm run dev

The lite development command, npm run dev:lite, skips native workers and WASM. It is not a full video editing/export setup on a fresh checkout.

## 6. Build a local Intel app package

From the repo root, use the Intel target and a fresh output directory:

    npm run package:mac -- --local --target x86_64-apple-darwin --out /private/tmp/baocut-mac-intel

The script rebuilds the desktop app, web app, and release workers. For Intel it selects x86_64 Electron, candle, and whisper.cpp with the Metal backend when the GPU supports it; otherwise Whisper can fall back to CPU. This package is ad hoc signed and not notarized. It does not create a public update feed.

Expected outputs:

- App bundle: /private/tmp/baocut-mac-intel/mac/BaoCut.app
- Verified extracted app: /private/tmp/baocut-mac-intel/verified-extraction/BaoCut.app
- DMG and ZIP: /private/tmp/baocut-mac-intel/
- Package report: /private/tmp/baocut-mac-intel/app-release.json

The first release-mode worker build takes several minutes. The packaging command checks the extracted app, native worker handshakes, bundled CLI, WASM, and fonts. The tested run passed with no package problems.

To package again, choose a new empty output path or empty the previous output only after preserving artifacts you need. Do not reuse a non-empty output directory.

## 7. Install and launch

Quit any older BaoCut app first. Install the verified bundle:

    ditto /private/tmp/baocut-mac-intel/verified-extraction/BaoCut.app /Applications/BaoCut.app
    open /Applications/BaoCut.app

Because this is a local ad hoc-signed build, macOS may display a security prompt. If that happens, use Finder's Open action for the app and review the prompt.

Register the terminal command and check the app:

    /Applications/BaoCut.app/Contents/MacOS/baocut-cli cli install
    baocut status

The CLI installer creates ~/.local/bin/baocut and reports whether ~/.local/bin is on PATH. If the terminal cannot find baocut, open a new terminal or add ~/.local/bin to PATH.

## 8. Install FFmpeg and ffprobe

FFmpeg and ffprobe are not bundled with BaoCut. The FFmpeg download page links to Evermeet's static macOS Intel builds. The versions below are the 9.1 release binaries tested on this Mac.

    mkdir -p "$HOME/.local/opt/ffmpeg-9.1/bin" "$HOME/.local/bin" /private/tmp/baocut-ffmpeg-install
    curl -fL https://evermeet.cx/ffmpeg/ffmpeg-9.1.zip -o /private/tmp/baocut-ffmpeg-install/ffmpeg.zip
    curl -fL https://evermeet.cx/ffprobe/ffprobe-9.1.zip -o /private/tmp/baocut-ffmpeg-install/ffprobe.zip
    unzip -o /private/tmp/baocut-ffmpeg-install/ffmpeg.zip -d "$HOME/.local/opt/ffmpeg-9.1/bin"
    unzip -o /private/tmp/baocut-ffmpeg-install/ffprobe.zip -d "$HOME/.local/opt/ffmpeg-9.1/bin"
    ln -sfn ../opt/ffmpeg-9.1/bin/ffmpeg "$HOME/.local/bin/ffmpeg"
    ln -sfn ../opt/ffmpeg-9.1/bin/ffprobe "$HOME/.local/bin/ffprobe"
    chmod +x "$HOME/.local/opt/ffmpeg-9.1/bin/ffmpeg" "$HOME/.local/opt/ffmpeg-9.1/bin/ffprobe"

Confirm both are Intel binaries and run:

    file "$HOME/.local/bin/ffmpeg" "$HOME/.local/bin/ffprobe"
    ffmpeg -version
    ffprobe -version
    node tools/dev-check.mjs

The tested checks reported both ffmpeg and ffprobe as OK. BaoCut detects FFmpeg from PATH. If BaoCut was already open when the binaries were added, quit and reopen it so the long-running video engine resolves the tools. The runtime can also use BAOCUT_FFMPEG and BAOCUT_FFPROBE as explicit executable paths.

## 9. Intel-specific feature limits

- The packaged Intel worker uses candle CPU inference and whisper.cpp; it does not use Apple Silicon MLX/Core ML.
- Whisper may use Metal on a compatible Intel Mac GPU; otherwise it uses CPU. Other local model workloads are CPU-bound on this machine.
- Semantic search is unsupported on Intel because LiteRT-LM has no Intel Mac runtime in this build. Space search falls back to literal text; meaning-based visual search, topic selection, and approximate translation-memory matches are unavailable.
- Local image models are large and may not fit comfortably in 16 GB RAM. Local music generation is supported by audio.cpp on Intel, but available music models can need high peak memory and run slowly on CPU.
- Online image and speech providers can avoid local model downloads after credentials are configured. BaoCut does not currently expose an online music-generation provider; generate music elsewhere and import the audio.
- A source build does not install any speech, image, embedding, or music model weights. Model downloads are separate and optional.

## 10. Troubleshooting

### Homebrew says Xcode is too old

This happened with Xcode 14.2 even after Command Line Tools 16.4 were installed. Use the direct Node/CMake/Rustup installs above, or upgrade the full Xcode app before retrying Homebrew.

### C++ header array is missing

Use the Command Line Tools SDK path in section 4. Make sure DEVELOPER_DIR points at /Library/Developer/CommandLineTools.

### doctor rejects Node

Check that the Node 24 bin directory precedes older Node installations in PATH:

    which node
    node --version

### Rust says wasm32-unknown-unknown is missing

    rustup target add wasm32-unknown-unknown

### The package command refuses to run

It checks that the source tree is clean and that the output folder is empty. Review git status and use a new output directory; preserve any changes or artifacts that matter.

### BaoCut cannot find FFmpeg after install

Check that ~/.local/bin is in the login-shell PATH, run ffmpeg -version and ffprobe -version, then restart BaoCut. The video engine keeps the tool paths it resolved at startup.

### Semantic search setup says this computer cannot run the models

That is an Intel platform limit in this BaoCut build, not a failed model download. EmbeddingGemma/LiteRT semantic search is registered only for Apple Silicon macOS and Windows x64 in the current source.

## Source references

- BaoCut source setup: [README](../../github/baocut/README.md)
- Intel package procedure: [desktop README](../../github/baocut/apps/desktop/README.md)
- Intel target selection: [macOS package plan](../../github/baocut/apps/desktop/tools/macos-package-plan.mjs)
- Intel embedding support: [embedding bundles](../../github/baocut/packages/models/src/embedding-bundles.ts)
- FFmpeg's macOS build links: [ffmpeg.org downloads](https://www.ffmpeg.org/download.html)
- Evermeet Intel builds: [FFmpeg for macOS x86_64](https://evermeet.cx/ffmpeg/)
