"""Build the two public archives and, optionally, a private illustrated copy."""

import argparse
import hashlib
import json
import re
import stat
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZIP_STORED, BadZipFile, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
PREFIX = "My-AI-Universe-1.1.0-"
NODE_ARCHIVE = "node-v24.24.0-win-x64"
NODE_SHA256 = "97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc"
ROLES = "claude deepseek gemini glm gpt grok kimi qwen".split()
COVERS = {
    "selector/city-skyline.webp", "selector/cyber-home-cover.webp",
    "selector/moonsea-home-cover.webp", "selector/starry-home-cover.webp", "thumbnail.jpg",
}
ART = (
    COVERS | {"starry/images/home.png", "moonsea/art/group.jpg", "cyber/city.png"}
    | {f"starry/loops/{role}.{ext}" for role in ROLES + ["study"] for ext in ("png", "mp4")}
    | {f"moonsea/art/{role}.{ext}" for role in ROLES for ext in ("jpg", "mp4")}
    | {f"cyber/{variant}{role}.png" for variant in ("", "alt/") for role in ROLES}
    | {f"cyber/{variant}thumbs/{role}.webp" for variant in ("", "alt/") for role in ROLES}
)
WALLPAPER = COVERS | set("""
    ASSETS.md PROJECT_ID LivelyInfo.json index.html official.js universe.js constellations.js edition.js
    cyber/city.css cyber/city.js cyber/index.html
    moonsea/app.js moonsea/index.html moonsea/style.css
    selector/courier-shuttle.webp selector/daylight.css selector/daylight.js
    selector/nebula-and-ringed-planet.webp selector/observatory.css selector/patrol-starship.png
    selector/selector.css selector/selector.js selector/silver-arrow.png selector/silver-hand.png
    selector/theme-cursor.css selector/world-return.css selector/world-return.js
    starry/encounters.css starry/encounters.js starry/index.html starry/launcher-config.js
    starry/motion.js starry/wallpaper.css starry/wallpaper.js
""".split()) | {
    f"starry/icons/{icon}.svg" for icon in ROLES + ["antigravity", "chatglm", "opencode", "study"]
}
LAUNCHER = {f"launcher/{name}" for name in """
    README.md apps.mjs cli.mjs launcher.test.mjs pairing.mjs server.mjs
    setup.cmd start.cmd uninstall.cmd
""".split()} | {"wallpaper/official.js"}
DEFAULTS = {
    "starry/launcher-config.js": "window.wallpaperLauncher = null;",
    "edition.js": "window.MYU_ART = false;",
    "PROJECT_ID": "my-ai-universe-public-v1",
}


def read(root: Path, name: str) -> bytes:
    """Only fixed, archive-relative paths and regular files. Never follow links inside a tree."""
    path = root
    if root.is_symlink() or getattr(root.lstat(), "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT:
        raise ValueError(f"Linked source directory: {root}")
    for part in name.split("/"):
        if not re.fullmatch(r"[A-Za-z0-9_-][A-Za-z0-9_.-]*", part):
            raise ValueError(f"Unsafe archive path: {name}")
        path /= part
        info = path.lstat()
        if stat.S_ISLNK(info.st_mode) or getattr(info, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT:
            raise ValueError(f"Linked source: {path}")
    if not stat.S_ISREG(info.st_mode) or not info.st_size:
        raise ValueError(f"Expected a nonempty regular file: {path}")
    data = path.read_bytes()
    signatures = {
        ".jpg": data.startswith(b"\xff\xd8\xff"),
        ".png": data.startswith(b"\x89PNG\r\n\x1a\n"),
        ".webp": data.startswith(b"RIFF") and data[8:12] == b"WEBP",
        ".mp4": data[4:8] == b"ftyp",
    }
    if path.suffix in signatures:
        if not signatures[path.suffix]:
            raise ValueError(f"Media header does not match extension: {path}")
    else:
        text = data.decode("utf-8-sig").strip()
        if not text or "\x00" in text:
            raise ValueError(f"Invalid text file: {path}")
        if name in DEFAULTS and text != DEFAULTS[name]:
            raise ValueError(f"Restore the default unpaired source before building: {name}")
        if name == "LivelyInfo.json":
            meta = json.loads(text)
            if meta.get("FileName") != "index.html" or meta.get("IsAbsolutePath") is not False:
                raise ValueError("LivelyInfo.json must use the local index.html entry point")
    return data


def build(folder: Path, edition: str, art: Path | None = None) -> Path:
    launcher = edition == "Launcher"
    root = ROOT if launcher else ROOT / "wallpaper"
    names = LAUNCHER if launcher else WALLPAPER
    if art is not None:
        names = names | ART
    license_name = "launcher/LICENSE" if launcher else "LICENSE"
    target = folder / f"{PREFIX}{edition}.zip"
    with ZipFile(target, "w") as archive:
        for name in sorted(names | {license_name}):
            if name == license_name:
                data = read(ROOT, "LICENSE")
            elif art is not None and name in ART:
                data = read(art, name)
            else:
                data = read(root, name)
                if art is not None and name == "edition.js":
                    data = b"window.MYU_ART = true;\n"
            if name.endswith(".cmd"):
                data = data.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
            # Stable metadata, without local timestamps or filesystem permissions.
            entry = ZipInfo(name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            method = ZIP_STORED if name.endswith((".webp", ".png", ".jpg", ".mp4")) else ZIP_DEFLATED
            archive.writestr(entry, data, compress_type=method)
    with ZipFile(target) as archive:
        if archive.namelist() != sorted(names | {license_name}):
            raise ValueError(f"Invalid archive manifest: {target.name}")
        bad = archive.testzip()
        if bad is not None:
            raise BadZipFile(f"CRC failed: {target.name}/{bad}")
    return target


def windows_bundle(folder: Path, runtime: Path, lively: Path, launcher: Path) -> Path:
    """Offline x64 quick start. Preserve upstream Node binaries and notices verbatim."""
    if hashlib.sha256(runtime.read_bytes()).hexdigest() != NODE_SHA256:
        raise ValueError(f"Expected the official {NODE_ARCHIVE}.zip")
    dest = folder / f"{PREFIX}Windows-x64.zip"
    with ZipFile(runtime) as node, ZipFile(launcher) as tools, ZipFile(dest, "w") as out:
        for entry in tools.infolist():
            out.writestr(entry, tools.read(entry))
        for file in ("node.exe", "LICENSE"):
            out.writestr(ZipInfo("launcher/runtime/" + file),
                         node.read(NODE_ARCHIVE + "/" + file), compress_type=ZIP_DEFLATED)
        out.writestr(ZipInfo(lively.name), lively.read_bytes())
        out.writestr(ZipInfo("START-HERE.txt"), read(ROOT, "tools/START-HERE.txt"))
    with ZipFile(dest) as archive:
        if archive.testzip() is not None:
            raise BadZipFile("Windows bundle failed CRC verification.")
    return dest


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT / "dist", help="Output directory (default: dist)")
    parser.add_argument("--art-dir", type=Path, help="Also build Illustrated using the media layout in docs/artwork.md")
    parser.add_argument("--node-zip", type=Path, help=f"Build Windows bundle using official {NODE_ARCHIVE}.zip")
    args = parser.parse_args()
    out = args.out.resolve()
    try:
        art = args.art_dir.resolve(strict=True) if args.art_dir else None
        out.mkdir(parents=True, exist_ok=True)
        with TemporaryDirectory(dir=out) as staging:
            folder = Path(staging)
            public = [build(folder, edition) for edition in ("Lively", "Launcher")]
            if args.node_zip:
                public.append(windows_bundle(folder, args.node_zip, *public))
            sums = folder / "SHA256SUMS.txt"
            sums.write_text("".join(
                f"{hashlib.sha256(file.read_bytes()).hexdigest()}  {file.name}\n" for file in public
            ), encoding="ascii", newline="\n")
            files = public + [sums]
            if art is not None:
                files.append(build(folder, "Illustrated", art))
            for file in files:
                print(file.replace(out / file.name))
    except (OSError, ValueError, BadZipFile) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
