# External SSD APFS Migration Guide (macOS)

Step-by-step guide for migrating an external SSD from exFAT to APFS on macOS, using a 4 TB Samsung T9 as the worked example. Also covers why APFS matters for Xcode, video editing, and VMs stored directly on the drive, plus a repeatable migration runbook and an APFS performance baseline.

> **Warning:** Erasing a disk destroys all data on it. Never run `diskutil eraseDisk` until the backup has been verified and you have confirmed the target disk identifier. Disk numbers change between reboots and when drives are plugged in.

> **Placeholders:** `diskX` stands for the whole-disk identifier shown by `diskutil list`; the number varies by machine and boot. `/Volumes/Backup` is an example backup volume — substitute your own. Always confirm the real identifier before running any erase command.

## Before / After

| | Before | After |
|---|---|---|
| Device | `/dev/diskX` (USB, external) | same physical disk |
| Partition | Microsoft Basic Data, volume name `T9` | GPT with an APFS container and volume |
| Filesystem | exFAT | **APFS** |
| Volume name / mount | `T9` · `/Volumes/T9` | `T9` · `/Volumes/T9` (unchanged) |
| Size / free space | drive capacity minus used space | same capacity, empty |
| Encryption | none | none (or APFS Encrypted) |
| Backup | — | `/Volumes/Backup/ssd-backup`, verified |

Disk and container identifiers are machine- and boot-specific; confirm them with `diskutil list` and `diskutil apfs list`.

## Why APFS for Xcode, video editing, and VMs on T9

exFAT is an interchange filesystem made for SD cards, cameras, and moving files between Windows and macOS. It is fine for a transfer drive or a media dump, but it is a poor working disk for macOS tasks because it lacks the metadata features macOS and its apps rely on.

Large file size is **not** the issue — exFAT handles files well over 4 GB. The problem is metadata, crash safety, and SSD-friendly features:

| Capability | exFAT | APFS |
|---|---|---|
| Crash safety | No journaling — unplugging or a kernel panic mid-write can corrupt directories | Copy-on-write metadata, checkpoints, and checksums |
| Permissions and ownership | Not stored by the filesystem; macOS synthesizes them | Full POSIX permissions, ACLs, ownership |
| Symlinks and hard links | Not supported | Supported |
| Extended attributes (xattrs) | AppleDouble `._*` sidecar files | Native xattrs, Finder tags, FinderInfo |
| Sparse files | No — sparse/dynamic files allocate full blocks | Yes |
| Clones and snapshots | No | Yes — instant clones and APFS snapshots |
| Encryption / metadata checksums | No native volume encryption; no metadata checksums | Optional volume encryption; metadata checksums |
| Time Machine / Spotlight | Time Machine not supported; Spotlight is limited | Native |

### Xcode and dev tooling

- **Symlinks and executable bits are everywhere.** SwiftPM checkouts, `node_modules/.bin`, Python virtualenvs, git hooks, Homebrew layouts, and build scripts all depend on symlinks or `+x` permissions. exFAT can store neither, so these break or need workarounds.
- **Xcode build products rely on APFS metadata.** `DerivedData`, simulator runtimes, and code-signed app bundles use symlinks, xattrs, and atomic metadata operations. On exFAT these cause failed builds, signing errors, and stray `._*` files. Simulator runtimes are particularly unhappy on exFAT.
- **Git works properly again.** APFS supports executable bits, so `core.filemode` can stay enabled. On exFAT repos, `core.filemode false` was often required; now set it back to `true` per repo.
- **Mount path stability matters.** Keeping the volume name `T9` preserves `/Volumes/T9`, which can be embedded in Xcode debug info, build scripts, and project references.
- **Practical placement:** APFS makes the T9 viable for project folders, repos, and asset catalogs directly. `DerivedData`, SwiftPM caches, and simulator runtimes are still fastest on the internal SSD; leave them there for daily work unless the T9 is the specific target.

### Video editing

- **Final Cut Pro libraries require APFS or HFS+**, not exFAT. Libraries are package/bundle directories containing many small files, symlinks, xattrs, and render caches.
- **Long writes need crash safety.** A 30-minute export interrupted by a bumped cable or a panic is exactly when exFAT corrupts its directory structure. APFS is crash-safe by design and recovers much more gracefully.
- **APFS features help editors:** sparse files for caches, instant clones for duplicating libraries/projects, snapshots for point-in-time copies, and optional native encryption.
- **USB is still the bottleneck.** APFS does not make the T9 faster than the internal NVMe. For editing directly from T9, leave a healthy free margin (roughly 10–20%) and avoid unplugging during ingest, render, or proxy generation.
- Optional: exclude large media or cache folders from Spotlight if background indexing competes with editing I/O.

### VMs stored directly on T9

- **VM bundles need sparse files, symlinks, xattrs, and permissions.** A VM is a package containing a large disk image, snapshot deltas, config, and NVRAM. On exFAT, thin-provisioned disks can inflate to their full configured size, and snapshots or saved states can fail because the filesystem lacks the required features.
- **Crash safety matters even more.** A VM does constant random writes. An unplug or panic on exFAT can corrupt both the virtual disk and the directory metadata. APFS's crash-safe copy-on-write metadata is much safer.
- **APFS is the native choice.** Parallels, VMware Fusion, and UTM all work with VM bundles stored on APFS volumes, including external ones.
- **Caveat:** USB SSDs are slower than internal NVMe for random I/O, and are easier to accidentally disconnect. APFS fixes filesystem features, not USB latency. Shut the VM down cleanly before ejecting, and keep independent backups (a snapshot on the same disk is not a backup).

### Where tasks fit on T9

| Task | Store directly on T9? | Notes |
|---|---|---|
| Xcode projects, repos, asset catalogs | Yes | Keep DerivedData/SwiftPM caches/simulators internal for speed |
| Video projects, media, FCP libraries | Yes | FCP libraries need APFS or HFS+; keep free space |
| VM bundles (Parallels/VMware/UTM) | Yes | Works, but slower than internal; shut down before eject |
| Time Machine | Only if dedicated | Formatting for Time Machine erases the disk; not part of this setup |

## Migrating from exFAT to APFS, step by step

exFAT cannot be converted to APFS in place: the migration is **backup → verify → erase → verify → restore → fix metadata → validate**. The steps below keep the backup safe and keep the mount path `/Volumes/T9` unchanged. Treat size comparisons loosely because `du`, `df`, Finder, and decimal/binary units all differ — the checks below are the source of truth.

Plan enough uninterrupted time for roughly two full copies plus verification. Keep the Mac on power, and run long copies with `caffeinate -dimsu` in a second Terminal tab if you want to prevent sleep.

### 0. Preflight

```bash
df -h /Volumes/T9 /Volumes/Backup
diskutil list external
diskutil info /Volumes/T9 | grep -E 'Device Identifier|Parent Whole Disk|File System Personality|Protocol|Disk Size|Volume Free Space'
```

- Confirm the backup destination (`/Volumes/Backup`) has more free space than the T9 currently uses.
- Confirm the backup path is **not** on the T9 itself. Backing up to the same disk being erased destroys the backup.
- The backup destination should be APFS or HFS+ (the internal Mac volume is APFS).
- Quit Xcode, editors, VMs, Docker/OrbStack, and any Terminal window whose working directory is under `/Volumes/T9`.

### 1. Back up the T9

```bash
mkdir -p /Volumes/Backup/ssd-backup

# Trailing slash on source copies the contents of T9, not the T9 folder itself.
rsync -av --progress \
  --exclude '.Spotlight-V100' \
  --exclude '.fseventsd' \
  --exclude '.Trashes' \
  /Volumes/T9/ /Volumes/Backup/ssd-backup/
```

- The built-in macOS 15 `rsync` (openrsync) supports these flags.
- The copy is resumable: if it is interrupted, rerun the same command until it exits with status 0.
- The `.Spotlight-V100`, `.fseventsd`, and `.Trashes` system folders do not need backing up.
- Treat the reported size as accounting, not proof — verify the backup in the next step.
- Alternative: Finder or `ditto` also work, but `rsync` gives progress and resumes.

### 2. Verify the backup before erasing anything

```bash
du -sh /Volumes/T9 /Volumes/Backup/ssd-backup

# File counts (ignoring excluded system folders, AppleDouble stubs, and .DS_Store)
count_files() {
  find "$1" -type f \
    ! -path '*/.Spotlight-V100/*' \
    ! -path '*/.fseventsd/*' \
    ! -path '*/.Trashes/*' \
    ! -name '._*' ! -name '.DS_Store' | wc -l
}
count_files /Volumes/T9
count_files /Volumes/Backup/ssd-backup

# Dry-run diff of source against backup: should list nothing missing
rsync -avn \
  --exclude '.Spotlight-V100' \
  --exclude '.fseventsd' \
  --exclude '.Trashes' \
  /Volumes/T9/ /Volumes/Backup/ssd-backup/
```

- Sizes should be close; small differences are expected from unit rounding, block accounting, and `._*` stubs. Investigate any large gap.
- File counts should match, allowing for excluded system folders and metadata stubs.
- Open or play a few large or important files from the backup to spot-check them.
- **Do not continue until the backup is verifiably complete.** This backup is also the rollback plan.

### 3. Confirm the target disk

```bash
diskutil list external
diskutil info /Volumes/T9 | grep -E 'Device Identifier|Parent Whole Disk|File System Personality|Protocol|Disk Size|Volume Free Space'
```

Expected shape of the output:

- `Device Identifier`: the external volume's partition (for a typical GPT layout, a slice such as `diskXs2`)
- `Parent Whole Disk`: the whole-disk identifier (`diskX`)
- `File System Personality: ExFAT`
- `Protocol: USB` (or whatever interface the drive is using)

Match the **name, size, and parent whole disk**. If the identifier is not the drive you intend to erase, stop and use the correct one. Disk numbers can change between reboots and plug-ins.

### 4. Stop all writers and unmount the disk

```bash
# Recursive open-file check (can take a while on a large volume)
sudo lsof +D /Volumes/T9 | head

diskutil unmountDisk /dev/diskX
```

- `unmountDisk` unmounts all volumes on the physical disk. If it reports "Resource busy", close whatever is still using `/Volumes/T9` and retry. A quick check is `lsof | grep /Volumes/T9`.
- If you only want to pause, `diskutil mountDisk /dev/diskX` remounts it. Otherwise continue to erase.

### 5. Erase the whole disk to APFS

```bash
# DESTROYS ALL DATA ON /dev/diskX — replace diskX with the confirmed identifier from step 3
diskutil eraseDisk APFS "T9" GPT /dev/diskX
```

- Confirm the identifier before pressing Enter; do not copy the command blindly. If `diskutil` reports a permissions error, rerun with `sudo`.
- The volume name `T9` preserves the mount path `/Volumes/T9`, which matters because Xcode and build tools can embed absolute paths.
- The default `APFS` format is case-insensitive and case-preserving, which is the safe choice for Xcode. Use `APFSX` (case-sensitive) only if a project truly requires it; many macOS tools misbehave on case-sensitive volumes.
- Optional: use APFS Encrypted instead of APFS if you want the volume encrypted. Keep the passphrase somewhere safe; it cannot be recovered.
- If Windows access is still needed, add a separate exFAT partition — either during erase or later by shrinking the APFS container. Windows cannot read APFS natively, and a second partition is not part of this single-volume setup.

### 6. Verify the new APFS volume

```bash
diskutil list external
diskutil info /Volumes/T9 | grep -E 'File System Personality|Protocol|Disk Size|Volume Free Space|Read-Only'
df -h /Volumes/T9

# Write test
touch /Volumes/T9/.write-test && rm /Volumes/T9/.write-test && echo "write OK"
```

Expected:

- `File System Personality: APFS` (previously ExFAT)
- Volume on an APFS container (check container and volume with `diskutil apfs list`)
- Capacity matches the drive (a 4 TB drive reports roughly 4.0 TB raw; see the capacity section below)
- Mounted at `/Volumes/T9` and writable

### 7. Restore the files

```bash
rsync -av --progress /Volumes/Backup/ssd-backup/ /Volumes/T9/
```

- Trailing slashes: copy the **contents** of the backup into the root of the new volume.
- Resumable: rerun until it exits 0. Expect roughly the same time as the backup.
- Finder drag-and-drop or `ditto` also work, but `rsync` gives progress and resumes.
- The backup stays untouched in `/Volumes/Backup/ssd-backup` until validation in step 10.

### 8. Fix permissions and metadata

The old exFAT volume never stored POSIX ownership, permissions, ACLs, symlinks, hard links, or native xattrs, so those cannot be recovered. Fix ownership and modes for the new APFS volume:

```bash
# Only if ownership is wrong (usually unnecessary on a single-user external volume)
sudo chown -R "$(id -u):$(id -g)" /Volumes/T9

# Give yourself read/write on everything and execute on directories / already-executable files
chmod -R u+rwX /Volumes/T9

# Remove AppleDouble stubs and Finder litter from the exFAT round-trip
# (skip or adjust if you have legitimate files whose names start with ._)
find /Volumes/T9 -name '._*' -type f -delete
find /Volumes/T9 -name '.DS_Store' -type f -delete
```

Restore executable bits and git state:

```bash
# Fix scripts that should be executable
chmod +x /Volumes/T9/path/to/script.sh

# In each repo previously cloned/used on exFAT
cd /Volumes/T9/path/to/repo
git config core.filemode true
git status
git diff --summary   # review mode changes; fix files that should be +x
```

- New symlinks, hard links, executable bits, and xattrs now work properly on T9 going forward.
- Native xattrs from the old volume (Finder tags, quarantine flags, custom icons) were never stored by exFAT as real xattrs; any metadata held in `._*` sidecars is not reattached by `rsync`. Reapply what you need.
- Xcode: DerivedData, SwiftPM caches, and simulator runtimes are still fastest on the internal APFS disk. APFS makes them technically usable on T9 if you choose to move them, but that is optional.

### 9. Performance test (APFS baseline, 2026-12-31)

After migrating, the new APFS volume was benchmarked on an Intel Mac. This is an **APFS baseline**, not an exFAT comparison — no pre-migration benchmark was recorded. Temporary benchmark files and build outputs were deleted afterward.

**Test setup**

- Intel Mac, Core i5-8279U @ 2.40 GHz, 16 GB RAM, macOS 15.8.5
- Samsung PSSD T9, 4 TB, firmware 1.00
- USB 3.1 Gen 2 link negotiated at **10 Gb/s**
- APFS volume at `/Volumes/T9`, volume encryption off, ~3.3 TiB free
- Xcode 26.3 open during testing
- Custom C microbenchmarks using `F_NOCACHE` and `F_FULLFSYNC` on temporary files in `/Volumes/T9` (2 GiB file); Xcode builds with `xcodebuild` and fresh DerivedData paths

**Results**

| Test | Result |
|---|---|
| Sequential read, best (8 MB blocks) | **824 MB/s** |
| Sequential write, best (8 MB blocks) | **885 MB/s** |
| Sequential 1 MB blocks (3 runs) | 676–688 MB/s read · 717–734 MB/s write |
| Copy internal → T9 (2 GiB) | **~902 MB/s** (2.27 s) |
| Copy T9 → internal (2 GiB) | **~767 MB/s** (2.67 s) |
| Random 4K read, QD1 | ~3,700 IOPS / 14.5 MB/s |
| Random 4K read, QD8 | **~25,200 IOPS / 98.5 MB/s** |
| Random 4K write, QD1–8 | ~20,000–23,000 IOPS / 80–90 MB/s |
| Xcode clean build — project + fresh DerivedData on T9 | **18.87 s** |
| Xcode clean build — project on T9, DerivedData internal (warm caches) | 19.16 s |
| Xcode incremental no-op rebuild | 3.21 s |

**What it means**

- **The Mac's USB link is the bottleneck.** 10 Gb/s USB 3.1 Gen 2 negotiates to roughly 820–900 MB/s practical throughput here; the T9's 20 Gb/s capability is unused on this Intel Mac. This is close to the practical ceiling, not a slow SSD.
- **Sequential throughput is good for media and archives.** Large-block writes reach 885 MB/s and real-world copies ~770–900 MB/s — solid for video footage, photo/video libraries, exports, archives, and backups.
- **Small random I/O is the weak spot.** 4K reads at QD1 are only ~14.5 MB/s and random writes stay around 80–90 MB/s. Keep latency-sensitive data on the internal NVMe: Xcode DerivedData/module caches, simulator devices, `$TMPDIR`, video editor caches/render scratch, and active VM disks where speed matters.
- **Xcode build placement barely mattered for this project.** The tiny demo app built in ~19 s whether DerivedData was on T9 or internal; the first 35.64 s clean build was cold compiler/module caches, not T9. Source on T9 adds no measurable build cost here.
- **Where to put things:** project source, footage/proxies, exports, and archives on T9; DerivedData, simulator data, editor caches, and scratch on the internal disk. This matches the placement table above.

### 10. Validate, then retire the backup

Run the performance test in step 9 (optional) and the checks below before deleting anything:

| Area | Check |
|---|---|
| Volume | `diskutil verifyVolume /Volumes/T9`, `df -h /Volumes/T9`, write test passes |
| Xcode | Open a project from `/Volumes/T9`, resolve packages, build, run tests; check `git status` |
| Video | Open a library/project, play media, export a short test clip; relink anything missing |
| VM | Create/start a VM on T9, take and restore a snapshot, shut down cleanly, restart |
| Eject | `diskutil eject /Volumes/T9` succeeds without "disk in use"; replug mounts at `/Volumes/T9` |

Keep `/Volumes/Backup/ssd-backup` until all checks pass. Only then delete it to reclaim the space.

Rollback if something critical fails: erase the T9 back to exFAT (`diskutil eraseDisk ExFAT "T9" GPT /dev/diskX`, destructive) and restore from the backup. Remember that exFAT will drop permissions, symlinks, and xattrs again.

## Why a 4 TB drive shows as 3.6 T

Not hidden data and not lost space — it is decimal TB vs binary TiB:

- Drive is sold as **4.0 TB** decimal: 4,000,000,000,000 bytes.
- macOS `df -h` and Finder display binary units (TiB, shown as `Ti`): 4,000,000,000,000 / 1024⁴ ≈ **3.638 TiB**, shown as `3.6Ti`.
- The small gap from 3.638 to 3.6 is the EFI partition (~209.7 MB) and `df` rounding.
- The extra ~577 MB over 4.0 TB is partition alignment.

To see decimal units instead:

```bash
df -H /Volumes/T9
```

`diskutil info` confirms the full raw size. The old exFAT layout also reported `3.6Ti`, so capacity did not change with APFS.

## Optional: skip Samsung Magician

`Magician Launcher.app` (macOS stub) and `Magician Launcher.exe` (Windows) shipped with the T9 do not need to be copied back:

- `Magician Launcher.exe` is Windows-only (firmware updates, health/SMART, benchmark, secure erase).
- `Magician Launcher.app` is a stub that prompts to download the full app; full Samsung Magician is still Windows-only.
- On macOS use `diskutil`, Disk Utility, and optionally `smartctl` (smartmontools via Homebrew) for health/SMART. Firmware updates need Windows.

Keep the launchers in the backup if you ever need them.

## Quick reference

| Task | Command |
|---|---|
| List external disks | `diskutil list external` |
| Inspect volume | `diskutil info /Volumes/T9` |
| Back up T9 (resumable) | `rsync -av --progress /Volumes/T9/ /Volumes/Backup/ssd-backup/` |
| Dry-run backup check | `rsync -avn --exclude '.Spotlight-V100' --exclude '.fseventsd' --exclude '.Trashes' /Volumes/T9/ /Volumes/Backup/ssd-backup/` |
| Unmount all volumes on disk | `diskutil unmountDisk /dev/diskX` |
| Erase to APFS (destructive) | `diskutil eraseDisk APFS "T9" GPT /dev/diskX` |
| Restore files | `rsync -av --progress /Volumes/Backup/ssd-backup/ /Volumes/T9/` |
| Remove AppleDouble stubs | `find /Volumes/T9 -name '._*' -type f -delete` |
| Fix permissions after restore | `chmod -R u+rwX /Volumes/T9/<folder>` |
| Check space (binary) | `df -h /Volumes/T9` |
| Check space (decimal) | `df -H /Volumes/T9` |
| Eject safely | `diskutil eject /Volumes/T9` |

Replace `diskX` with the confirmed whole-disk identifier and `/Volumes/Backup` with your backup volume.
