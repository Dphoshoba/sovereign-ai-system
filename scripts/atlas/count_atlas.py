#!/usr/bin/env python3
"""Count atlas-suite pass/fail in a vitest JSON report. Usage: count_atlas.py <suite.json>"""
import json, sys
d = json.load(open(sys.argv[1]))
p = f = 0
for tr in d["testResults"]:
    if "biblical-atlas" in tr["name"]:
        for a in tr.get("assertionResults", []):
            p += a["status"] == "passed"
            f += a["status"] == "failed"
print(f"atlas: {p} passed, {f} failed")
