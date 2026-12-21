#!/usr/bin/env python3
"""Compare vitest failure sets (baseline vs release candidate) by exact test name.

Usage: python compare_failure_sets.py <base-fails.json> <rc-fails.json>
Prints: shared (pre-existing), rc-only (regression candidates), base-only (fixed/flake).
"""
import json
import sys

base = json.load(open(sys.argv[1]))
rc = json.load(open(sys.argv[2]))
bk = {(f[0], f[1]): f[2] for f in base}
rk = {(f[0], f[1]): f[2] for f in rc}
shared = sorted(set(bk) & set(rk))
rc_only = sorted(set(rk) - set(bk))
base_only = sorted(set(bk) - set(rk))
print(f"baseline: {len(base)} failures / {len({f[0] for f in base})} files")
print(f"rc:       {len(rc)} failures / {len({f[0] for f in rc})} files")
print(f"\nSHARED (pre-existing, exact name match): {len(shared)}")
for f, t in shared:
    same = "cause-first-line identical" if bk[(f, t)].split(":")[0] == rk[(f, t)].split(":")[0] else "CAUSE DIFFERS"
    print(f"  = {f} :: {t} [{same}]")
print(f"\nRC-ONLY (regression candidates): {len(rc_only)}")
for f, t in rc_only:
    print(f"  + {f} :: {t} -> {rk[(f, t)]}")
print(f"\nBASE-ONLY (fixed or flake): {len(base_only)}")
for f, t in base_only:
    print(f"  - {f} :: {t} -> {bk[(f, t)]}")
