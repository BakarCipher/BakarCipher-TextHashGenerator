"""
hash_generator.py
-----------------
Core hashing utility for the Text Hash Generator.

Created by : Malik Abubakar Ali
Project    : BakarCipher — Text Hash Generator
Website    : www.bakarcipher.com
© BakarCipher. All rights reserved.
"""

import hashlib


# Supported encoding labels → Python codec names
ENCODINGS = {
    "utf-8": "utf-8",
    "utf-16": "utf-16",
    "ascii": "ascii",
}

# Ordered list of algorithms to expose
ALGORITHMS = [
    ("md5",    "MD5"),
    ("sha1",   "SHA-1"),
    ("sha224", "SHA-224"),
    ("sha256", "SHA-256"),
    ("sha384", "SHA-384"),
    ("sha512", "SHA-512"),
]


def encode_text(text: str, encoding: str) -> bytes:
    """
    Encode a Unicode string into bytes using the requested encoding.
    Falls back to UTF-8 on error and returns the raw bytes.
    """
    codec = ENCODINGS.get(encoding.lower(), "utf-8")
    try:
        return text.encode(codec)
    except (UnicodeEncodeError, LookupError):
        return text.encode("utf-8", errors="replace")


def generate_hashes(text: str, encoding: str = "utf-8") -> dict:
    """
    Generate all supported cryptographic hashes for the given text.

    Parameters
    ----------
    text     : The input string to hash.
    encoding : Character encoding to use before hashing (utf-8 / utf-16 / ascii).

    Returns
    -------
    A dict with algorithm keys and metadata:
    {
        "md5":    { "label": "MD5",    "digest": "...", "length": 32 },
        "sha1":   { "label": "SHA-1",  "digest": "...", "length": 40 },
        ...
        "encoding": "utf-8",
        "char_count": 11,
        "word_count": 2,
    }
    """
    data = encode_text(text, encoding)
    result: dict = {}

    for key, label in ALGORITHMS:
        h = hashlib.new(key, data)
        digest = h.hexdigest()
        result[key] = {
            "label":  label,
            "digest": digest,
            "length": len(digest),
        }

    result["encoding"]   = encoding.lower()
    result["char_count"] = len(text)
    result["word_count"] = len(text.split()) if text.strip() else 0

    return result


def compare_hashes(generated: str, expected: str) -> bool:
    """
    Case-insensitive, whitespace-trimmed hash comparison.
    Uses hmac.compare_digest to be timing-safe.
    """
    import hmac
    a = generated.strip().lower()
    b = expected.strip().lower()
    # compare_digest accepts ASCII strings. Hash digests are ASCII.
    if not a.isascii() or not b.isascii() or len(a) != len(b):
        return False
    return hmac.compare_digest(a, b)
