"""
app.py
------
Flask application entry point for the Text Hash Generator.

Created by : Malik Abubakar Ali
Project    : BakarCipher — Text Hash Generator
Website    : www.bakarcipher.com
© BakarCipher. All rights reserved.
"""

import json
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from utils.hash_generator import generate_hashes, compare_hashes

app = Flask(__name__)
CORS(app)  # Allow same-origin and local dev requests


# ---------------------------------------------------------------------------
# Main page
# ---------------------------------------------------------------------------

@app.route("/")
def index():
    """Serve the single-page UI."""
    return render_template("index.html")


# ---------------------------------------------------------------------------
# API — Hash Generation
# ---------------------------------------------------------------------------

def read_json_object():
    body = request.get_json(silent=True)
    return body if isinstance(body, dict) else None


@app.route("/api/hash", methods=["POST"])
def api_hash():
    """
    POST /api/hash
    Body (JSON): { "text": "...", "encoding": "utf-8" }

    Returns all six hash digests plus metadata.
    """
    body = read_json_object()
    if body is None:
        return jsonify({"error": "Expected a JSON object."}), 400
    text     = body.get("text", "")
    encoding = body.get("encoding", "utf-8")

    if not isinstance(text, str):
        return jsonify({"error": "Field 'text' must be a string."}), 400

    if encoding not in ("utf-8", "utf-16", "ascii"):
        return jsonify({"error": f"Unsupported encoding '{encoding}'."}), 400

    result = generate_hashes(text, encoding)
    return jsonify(result), 200


# ---------------------------------------------------------------------------
# API — Hash Comparison
# ---------------------------------------------------------------------------

@app.route("/api/compare", methods=["POST"])
def api_compare():
    """
    POST /api/compare
    Body (JSON): { "generated": "...", "expected": "..." }

    Returns { "match": true/false }
    """
    body = read_json_object()
    if body is None:
        return jsonify({"error": "Expected a JSON object."}), 400
    generated = body.get("generated", "")
    expected  = body.get("expected", "")

    if not isinstance(generated, str) or not isinstance(expected, str):
        return jsonify({"error": "Both 'generated' and 'expected' must be strings."}), 400

    match = compare_hashes(generated, expected)
    return jsonify({"match": match}), 200


# ---------------------------------------------------------------------------
# API — Export
# ---------------------------------------------------------------------------

@app.route("/api/export", methods=["POST"])
def api_export():
    """
    POST /api/export
    Body (JSON): { "text": "...", "encoding": "utf-8", "format": "txt" | "json" }

    Returns the formatted export file content as a string (client triggers download).
    """
    body = read_json_object()
    if body is None:
        return jsonify({"error": "Expected a JSON object."}), 400
    text     = body.get("text", "")
    encoding = body.get("encoding", "utf-8")
    fmt      = body.get("format", "txt")

    if not isinstance(text, str) or not isinstance(fmt, str):
        return jsonify({"error": "Fields 'text' and 'format' must be strings."}), 400
    fmt = fmt.lower()

    if encoding not in ("utf-8", "utf-16", "ascii"):
        return jsonify({"error": f"Unsupported encoding '{encoding}'."}), 400

    hashes = generate_hashes(text, encoding)

    if fmt == "json":
        export_data = {
            "tool":     "BakarCipher — Text Hash Generator",
            "author":   "Malik Abubakar Ali",
            "website":  "www.bakarcipher.com",
            "input": {
                "text":       text,
                "encoding":   encoding,
                "characters": hashes["char_count"],
                "words":      hashes["word_count"],
            },
            "hashes": {
                key: {"label": val["label"], "digest": val["digest"], "length": val["length"]}
                for key, val in hashes.items()
                if key not in ("encoding", "char_count", "word_count")
            },
        }
        content = json.dumps(export_data, indent=2)
    else:
        # Plain text
        lines = [
            "BakarCipher — Text Hash Generator",
            "Created by : Malik Abubakar Ali",
            "Website    : www.bakarcipher.com",
            "=" * 60,
            f"Input Text : {text[:80]}{'...' if len(text) > 80 else ''}",
            f"Encoding   : {encoding}",
            f"Characters : {hashes['char_count']}",
            f"Words      : {hashes['word_count']}",
            "=" * 60,
        ]
        for key, _ in [("md5",""), ("sha1",""), ("sha224",""), ("sha256",""), ("sha384",""), ("sha512","")]:
            if key in hashes:
                h = hashes[key]
                lines.append(f"{h['label']:10s}  ({h['length']} chars)")
                lines.append(h["digest"])
                lines.append("")
        lines.append("=" * 60)
        lines.append("© BakarCipher. All rights reserved.")
        content = "\n".join(lines)

    return jsonify({"content": content, "format": fmt}), 200


# ---------------------------------------------------------------------------
# Run
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
