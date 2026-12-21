#!/usr/bin/env python3
"""Extract failed test names/files/first-message from a vitest JSON report.

Usage: python extract_vitest_failures.py <suite.json> <repo-prefix> <out.json>
"""
import json
import sys

src, prefix, out = sys.argv[1], sys.argv[2], sys.argv[3]
d = json.load(open(src))
fails = []
for tr in d["testResults"]:
    name = tr["name"].split(prefix)[-1]
    for a in tr.get("assertionResults", []):
        if a["status"] == "failed":
            msg = (a.get("failureMessages") or [""])[0].split("\n")[0][:200]
            fails.append([name, a["fullName"], msg])
fails.sort()
json.dump(fails, open(out, "w"), indent=1)
files = sorted({f[0] for f in fails})
print(f"failed tests: {len(fails)} in {len(files)} files")
for f in files:
    print(" FILE:", f)
for f in fails:
    print("  *", f[1], "->", f[2])
