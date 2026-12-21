"""Reconcile regenerated 94-slide master deck against original approved deck.
Usage: compare_decks.py <original.pptx> <regenerated.pptx> <out.json>
Dumps per-slide text+notes from both, matches by section heading, lists
original slides whose teaching content is absent from the regenerated deck."""
import json, re, sys
from pptx import Presentation

def norm(s):
    s = s.lower()
    s = re.sub(r"[^\w\s]", "", s)
    return " ".join(s.split())

def slides_of(path):
    prs = Presentation(path)
    out = []
    for i, sl in enumerate(prs.slides, 1):
        texts = []
        for sh in sl.shapes:
            if sh.has_text_frame:
                t = sh.text_frame.text.strip()
                if t:
                    texts.append(t)
        notes = sl.notes_slide.notes_text_frame.text.strip() if sl.has_notes_slide else ""
        out.append({"n": i, "texts": texts, "notes": notes})
    return out

orig = slides_of(sys.argv[1])
regen = slides_of(sys.argv[2])
print(f"original slides: {len(orig)} | regenerated slides: {len(regen)}")

# every normalized word-sequence (4-grams) present in regen deck = coverage set
regen_words = set()
for s in regen:
    for t in s["texts"] + [s["notes"]]:
        w = norm(t).split()
        regen_words.update(tuple(w[i:i+4]) for i in range(len(w) - 3))

unmatched = []
for s in orig:
    all_text = " ".join(s["texts"]) + " " + s["notes"]
    w = norm(all_text).split()
    if not w:
        continue
    grams = [tuple(w[i:i+4]) for i in range(len(w) - 3)] or [tuple(w)]
    cov = sum(1 for g in grams if g in regen_words) / len(grams)
    if cov < 0.5:
        unmatched.append({"n": s["n"], "coverage": round(cov, 3), "texts": s["texts"], "notes": s["notes"]})

print(f"original slides with <50% 4-gram coverage in regenerated deck: {len(unmatched)}")
json.dump({"original_count": len(orig), "regen_count": len(regen), "unmatched": unmatched},
          open(sys.argv[3], "w"), indent=1)
for u in unmatched:
    head = (u["texts"][0][:90] if u["texts"] else "(no text)")
    print(f"  slide {u['n']} cov={u['coverage']} | {head}")
