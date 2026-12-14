#!/usr/bin/env python3
"""Validate and package the exact, hash-pinned public Foundry 1.1.0 file set."""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[2]
INVENTORY = ROOT / "docs/provenance/FOUNDRY-1.1.0-PUBLIC.sha256"
PACKAGE_ID = "earthdawn-infravision"
EXPECTED_VERSION = "1.1.0"
PUBLIC_REPOSITORY_URL = "https://github.com/jdryannou-ux/Earthdawn-Infravision-p"
EXPECTED_MANIFEST_URL = (
    "https://raw.githubusercontent.com/"
    "jdryannou-ux/Earthdawn-Infravision-p/main/module.json"
)
EXPECTED_DOWNLOAD_URL = (
    "https://github.com/jdryannou-ux/Earthdawn-Infravision-p/"
    "releases/download/v1.1.0/earthdawn-infravision-1.1.0.zip"
)

EXPECTED_PATHS = {
    "LICENSE",
    "module.json",
    "src/lang/en.json",
    "src/lang/fr.json",
    "src/scripts/compat/foundry-api.js",
    "src/scripts/core/constants.js",
    "src/scripts/core/diagnostic.js",
    "src/scripts/core/log.js",
    "src/scripts/core/registry.js",
    "src/scripts/core/startup.js",
    "src/scripts/features/index.js",
    "src/scripts/features/infravision-capability/capability.js",
    "src/scripts/features/thermal-ambient-light-config.js",
    "src/scripts/features/thermal-ambient-light-reader.js",
    "src/scripts/features/thermal-ambient-light-renderer.js",
    "src/scripts/features/thermal-detection/heat-source.js",
    "src/scripts/features/thermal-detection/index.js",
    "src/scripts/features/thermal-detection/thermal-mode.js",
    "src/scripts/features/thermal-gradient/filter-cache.js",
    "src/scripts/features/thermal-gradient/palette.js",
    "src/scripts/features/thermal-gradient/selector.js",
    "src/scripts/features/thermal-settings.js",
    "src/scripts/features/thermal-token-config.js",
    "src/scripts/main.js",
    "src/scripts/README.md",
}


def fail(message: str) -> None:
    print(f"ERREUR: {message}", file=sys.stderr)
    raise SystemExit(1)


def load_inventory() -> list[tuple[str, str]]:
    if not INVENTORY.is_file():
        fail(f"inventaire absent: {INVENTORY.relative_to(ROOT)}")

    entries = []
    for line_number, raw in enumerate(
        INVENTORY.read_text(encoding="utf-8").splitlines(), 1
    ):
        if not raw.strip():
            continue
        parts = raw.split(maxsplit=1)
        if len(parts) != 2 or len(parts[0]) != 64:
            fail(f"ligne {line_number} invalide dans l'inventaire")

        digest, rel = parts[0].lower(), parts[1].strip()
        if any(char not in "0123456789abcdef" for char in digest):
            fail(f"SHA-256 invalide à la ligne {line_number}")
        if rel.startswith("./"):
            rel = rel[2:]

        path = PurePosixPath(rel)
        if path.is_absolute() or ".." in path.parts or "\\" in rel:
            fail(f"chemin interdit dans l'inventaire: {rel}")
        if any(existing == rel for _, existing in entries):
            fail(f"chemin dupliqué dans l'inventaire: {rel}")
        entries.append((digest, rel))

    actual_paths = {rel for _, rel in entries}
    if actual_paths != EXPECTED_PATHS:
        fail(
            "liste de fichiers différente de la liste publique attendue; "
            f"manquants={sorted(EXPECTED_PATHS - actual_paths)}, "
            f"supplémentaires={sorted(actual_paths - EXPECTED_PATHS)}"
        )
    if len(entries) != 25:
        fail(f"25 fichiers attendus dans l'inventaire, {len(entries)} trouvés")
    return entries


def validate_files(entries: list[tuple[str, str]]) -> None:
    for expected_hash, rel in entries:
        path = ROOT / rel
        if not path.is_file():
            fail(f"fichier absent: {rel}")
        actual_hash = hashlib.sha256(path.read_bytes()).hexdigest()
        if actual_hash != expected_hash:
            fail(
                f"SHA-256 différent pour {rel}: "
                f"attendu {expected_hash}, obtenu {actual_hash}"
            )
    print("OK: 25/25 fichiers présents et SHA-256 conformes.")


def validate_manifest(entries: list[tuple[str, str]]) -> None:
    try:
        manifest = json.loads((ROOT / "module.json").read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        fail(f"module.json invalide: {exc}")

    checks = {
        "id": PACKAGE_ID,
        "type": "module",
        "version": EXPECTED_VERSION,
        "url": PUBLIC_REPOSITORY_URL,
        "manifest": EXPECTED_MANIFEST_URL,
        "download": EXPECTED_DOWNLOAD_URL,
    }
    for key, expected in checks.items():
        actual = manifest.get(key)
        if actual != expected:
            fail(f"module.json: {key} attendu {expected!r}, reçu {actual!r}")

    compatibility = manifest.get("compatibility", {})
    if compatibility.get("minimum") != "14" or compatibility.get("verified") != "14.371":
        fail("compatibility doit être minimum=14 et verified=14.371")

    allowed = {rel for _, rel in entries}
    declared = []
    for key in ("esmodules", "scripts", "styles"):
        declared.extend(manifest.get(key, []))
    declared.extend(item.get("path", "") for item in manifest.get("languages", []))
    for rel in declared:
        if not rel or rel not in allowed or not (ROOT / rel).is_file():
            fail(f"chemin déclaré absent/invalide: {rel!r}")

    license_path = manifest.get("license")
    if license_path and (
        license_path not in allowed or not (ROOT / license_path).is_file()
    ):
        fail(f"licence déclarée absente de la liste blanche: {license_path}")

    print(
        "OK: module.json valide (identité, version, compatibilité, "
        "URL publiques et chemins déclarés)."
    )


def build_zip(entries: list[tuple[str, str]], output: Path) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    if output.exists():
        output.unlink()

    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for _, rel in entries:
            archive.write(ROOT / rel, f"{PACKAGE_ID}/{rel}")

    expected = {f"{PACKAGE_ID}/{rel}" for _, rel in entries}
    with zipfile.ZipFile(output, "r") as archive:
        actual = set(archive.namelist())
        if actual != expected:
            fail(
                "ZIP différent de la liste blanche; "
                f"manquants={sorted(expected - actual)}, "
                f"supplémentaires={sorted(actual - expected)}"
            )
        bad = archive.testzip()
        if bad:
            fail(f"CRC ZIP invalide pour {bad}")

    print(f"OK: ZIP vérifié, exactement {len(entries)} fichiers: {output}")
    print(f"Racine attendue après extraction: {PACKAGE_ID}/module.json")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output", type=Path, help="chemin du ZIP de contrôle à générer"
    )
    args = parser.parse_args()

    entries = load_inventory()
    validate_files(entries)
    validate_manifest(entries)

    if args.output:
        output = args.output if args.output.is_absolute() else ROOT / args.output
        build_zip(entries, output)
    else:
        print(
            "Validation terminée ; aucun ZIP généré "
            "(utiliser --output pour le construire)."
        )


if __name__ == "__main__":
    main()
