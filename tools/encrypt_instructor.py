#!/usr/bin/env python3
"""Encrypt the instructor files for georgejpappas.org/book/instructors/.

Usage:  INSTRUCTOR_PASSWORD='...' python3 tools/encrypt_instructor.py FILE [FILE ...]

Each FILE is encrypted with AES-256-GCM under a key derived from the password
(PBKDF2-HMAC-SHA256, 600,000 iterations, random salt per file) and written to
book/instructors/<name>.enc; book/instructors/files.json lists them for the page.
The page decrypts in the visitor's browser (Web Crypto) when they type the password.
Never commit the unencrypted files or the password. To change the password, run this
again with the new password on the same files; old .enc files are replaced.
"""
import json, os, sys, secrets
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "book", "instructors")
ITER = 600_000
LABELS = {".pdf": "Instructor’s edition (PDF, with solutions)", ".zip": "Slide sources (LaTeX, all 26 lectures)"}


def main():
    pw = os.environ.get("INSTRUCTOR_PASSWORD")
    if not pw or len(sys.argv) < 2:
        sys.exit(__doc__)
    os.makedirs(OUT, exist_ok=True)
    for old in os.listdir(OUT):
        if old.endswith(".enc"):
            os.remove(os.path.join(OUT, old))
    files = []
    for path in sys.argv[1:]:
        name = os.path.basename(path)
        data = open(path, "rb").read()
        salt, iv = secrets.token_bytes(16), secrets.token_bytes(12)
        key = PBKDF2HMAC(hashes.SHA256(), 32, salt, ITER).derive(pw.encode("utf-8"))
        blob = b"LST1" + salt + iv + AESGCM(key).encrypt(iv, data, None)
        with open(os.path.join(OUT, name + ".enc"), "wb") as f:
            f.write(blob)
        mb = len(data) / 1e6
        files.append({"name": name, "enc": name + ".enc", "label": LABELS.get(os.path.splitext(name)[1], name),
                      "size": ("%.1f MB" % mb) if mb >= 1 else ("%d KB" % round(len(data) / 1e3)),
                      "type": "application/pdf" if name.endswith(".pdf") else "application/zip"})
        print("encrypted", name, len(data), "->", len(blob))
    with open(os.path.join(OUT, "files.json"), "w", encoding="utf-8") as f:
        json.dump({"iterations": ITER, "files": files}, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
