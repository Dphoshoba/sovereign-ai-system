#!/usr/bin/env python3
"""
EV-ATLAS-03 — Genealogy dataset builder.

Parses the committed KJV snapshots (content/biblical-atlas/sources/kjv/*.json,
fetched from bible-api.com) into typed datasets:

  content/biblical-atlas/genealogies/matthew-1.ts   Matthew 1:1-17 lineage
  content/biblical-atlas/genealogies/luke-3.ts      Luke 3:23-38 lineage
  content/biblical-atlas/genealogies/sources.ts     fetch provenance (url/date/sha256)

Names, order and notes come only from the KJV text; nothing is added, renamed
or harmonised. Editorial qualifications are recorded on the datasets.
Re-run after re-fetching the snapshots; then review the git diff.
"""
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
SRC = REPO / "content" / "biblical-atlas" / "sources" / "kjv"
OUT = REPO / "content" / "biblical-atlas" / "genealogies"

FETCH_URLS = {
    "matthew": "https://bible-api.com/matthew+1:1-17?translation=kjv",
    "luke": "https://bible-api.com/luke+3:23-38?translation=kjv",
}


def ts(value) -> str:
    return json.dumps(value, ensure_ascii=False, indent=2)


def norm(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def parse_matthew(data):
    persons = []
    lineage = []  # (name, verse_ref, note)
    for v in data["verses"][1:]:  # verse 1 is the title line
        text = norm(v["text"])
        ref = f"Matthew {v['chapter']}:{v['verse']}"
        # Capture the lineage head once ("Abraham begat Isaac" — verse 2).
        # Children are captured by the begat-child pattern alone because a
        # title may sit between name and verb ("David the king begat Solomon").
        if not lineage:
            head = re.search(r"\b([A-Z]\w+) begat\b", text)
            if head:
                lineage.append((head.group(1), ref, ""))
        for m in re.finditer(r"\bbegat ([A-Z]\w+)([^;.,]*)", text):
            child, rest = m.group(1), m.group(2)
            note = ""
            if "and his brethren" in rest:
                note = "and his brethren (KJV)"
            for mother in ("of Thamar", "of Rachab", "of Ruth"):
                if mother in rest:
                    note = (note + "; " if note else "") + mother + " (KJV)"
            if "wife of Urias" in rest:
                note = (note + "; " if note else "") + "of her that had been the wife of Urias (KJV)"
            if "husband of Mary" in rest:
                note = (note + "; " if note else "") + "'the husband of Mary' (KJV)"
            lineage.append((child, ref, note))
        if "of whom was born Jesus" in text:
            lineage.append((
                "Jesus",
                ref,
                "born of Mary, 'who is called Christ' (KJV); Joseph identified as 'the husband of Mary'",
            ))

    # Three sets per Matthew 1:17 (anchors David and Jechonias counted in both
    # adjacent sets; the KJV names 41 persons Abraham→Jesus — recorded, not adjusted).
    sets = [("set-1-abraham-to-david", 0, 14),
            ("set-2-david-to-carrying-away", 14, 28),
            ("set-3-carrying-away-to-christ", 28, len(lineage))]
    for i, (name, ref, note) in enumerate(lineage):
        segment = next(seg for seg, lo, hi in sets if lo <= i < hi)
        pos = i + 1
        slug = name.lower().replace(" ", "-")
        parent = f"matthew-{i:02d}-{lineage[i-1][0].lower()}" if i > 0 else None
        persons.append({
            "id": f"matthew-{pos:02d}-{slug}",
            "name": name,
            "list": "matthew-1",
            "position": pos,
            "segment": segment,
            "verse": ref,
            "parentId": parent,
            **({"note": note} if note else {}),
        })
    return persons


def parse_luke(data):
    persons = []
    verse_of = []
    for v in data["verses"]:
        text = norm(v["text"])
        names = re.findall(r"(?:the )?son of ([A-Z]\w+)", text)
        verse_of.extend([f"Luke {v['chapter']}:{v['verse']}"] * len(names))
        if v["verse"] == 23 and "as was supposed" in text:
            pass  # qualification recorded on Joseph below
    # Jesus is the subject of Luke 3:23, not a "son of" entry.
    persons.append({
        "id": "luke-00-jesus",
        "name": "Jesus",
        "list": "luke-3",
        "position": 0,
        "segment": "jesus-to-david-nathan-line",
        "verse": "Luke 3:23",
        "parentId": None,
        "note": "'Jesus himself began to be about thirty years of age, being (as was supposed) the son of Joseph' (KJV)",
    })
    segments = [("jesus-to-david-nathan-line", 1, 42),
                ("david-to-abraham-shared", 42, 55),
                ("abraham-to-adam", 55, 76)]
    names = [n for n in _luke_names(data) if n != "God"]
    # "God" closes Luke 3:38 ('Adam, which was the son of God') and is
    # recorded as Adam's note, not as a person node.
    for i, name in enumerate(names):
        pos = i + 1
        slug = name.lower().replace(" ", "-")
        segment = next(seg for seg, lo, hi in segments if lo <= pos < hi)
        note = None
        if pos == 1:
            note = "Luke's wording: Jesus 'being (as was supposed) the son of Joseph, which was the son of Heli' — sonship language is qualified by Luke himself"
        if name == "Adam":
            note = "'which was the son of God' (Luke 3:38, KJV)"
        persons.append({
            "id": f"luke-{pos:02d}-{slug}",
            "name": name,
            "list": "luke-3",
            "position": pos,
            "segment": segment,
            "verse": verse_of[i] if i < len(verse_of) else "Luke 3:38",
            "parentId": None,
            **({"note": note} if note else {}),
        })
    # Luke lists each man as "the son of" the NEXT entry: the father of the
    # person at position p is the person at position p+1. Adam closes the list
    # ("son of God" is recorded as his note, not a person node).
    for p in range(1, len(persons) - 1):
        persons[p]["parentId"] = persons[p + 1]["id"]
    return persons


def _luke_names(data):
    full = norm(" ".join(v["text"] for v in data["verses"]))
    return re.findall(r"(?:the )?son of ([A-Z]\w+)", full)


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    retrieved = datetime.now(timezone.utc).isoformat(timespec="seconds")
    matthew_data = json.loads((SRC / "matthew-1_1-17-kjv.json").read_text())
    luke_data = json.loads((SRC / "luke-3_23-38-kjv.json").read_text())
    assert matthew_data["translation_name"] == "King James Version"
    assert luke_data["translation_name"] == "King James Version"

    matthew_persons = parse_matthew(matthew_data)
    luke_persons = parse_luke(luke_data)
    # drop the terminal "God" entry from persons; recorded as qualification
    luke_persons = [p for p in luke_persons if p["name"] != "God"]

    gen_note = (
        "GENERATED by scripts/atlas/build_genealogies.py — do not edit by hand.\n"
        " * Source: committed KJV snapshot in content/biblical-atlas/sources/kjv/\n"
        " * (bible-api.com, King James Version). Names and order are the KJV text;\n"
        " * nothing is added or harmonised.\n"
    )

    matthew_list = {
        "id": "matthew-1",
        "title": "Matthew 1:1–17 — the genealogy of Jesus Christ (KJV)",
        "source": {
            "kind": "scripture-fetch",
            "reference": "Matthew 1:1-17",
            "translation": "KJV",
            "url": FETCH_URLS["matthew"],
            "retrievedAt": retrieved,
            "sha256": sha256(SRC / "matthew-1_1-17-kjv.json"),
        },
        "complete": True,
        "qualifications": [
            "Matthew 1:17 states three sets of fourteen generations; the KJV names 41 persons from Abraham to Jesus. The set counts treat David and Jechonias as anchors of adjacent sets. No person has been added or removed to force the count.",
            "The KJV moves directly from Joram to Ozias (Matthew 1:8–9); 2 Kings records Ahaziah, Joash and Amaziah between them (2 Kings 8:25; 11:2; 14:1). The genealogy is selective — names may be omitted; it is not a record of consecutive generations. (Editorial note developed for EV-ATLAS-03; draft, unverified.)",
            "Matthew 1:16 explicitly identifies Joseph as 'the husband of Mary, of whom was born Jesus, who is called Christ.'",
            "Four women are named in the lineage: Thamar, Rachab, Ruth, and her that had been the wife of Urias (Matthew 1:3, 5–6).",
        ],
        "persons": matthew_persons,
        "editorialStatus": "draft",
        "scriptureVerification": "unverified",
        "provenance": "Parsed from the committed KJV snapshot (see source.sha256) by scripts/atlas/build_genealogies.py for EV-ATLAS-03. Draft; unverified.",
    }

    luke_list = {
        "id": "luke-3",
        "title": "Luke 3:23–38 — the lineage of Jesus (KJV)",
        "source": {
            "kind": "scripture-fetch",
            "reference": "Luke 3:23-38",
            "translation": "KJV",
            "url": FETCH_URLS["luke"],
            "retrievedAt": retrieved,
            "sha256": sha256(SRC / "luke-3_23-38-kjv.json"),
        },
        "complete": True,
        "qualifications": [
            "Luke 3:23 preserves the phrase 'being (as was supposed) the son of Joseph' — the sonship language is qualified by Luke himself.",
            "Luke names Joseph as 'the son of Heli' (Luke 3:23). The view that this records Mary's ancestry through Joseph as son-in-law is a traditional interpretation, not an explicit statement of the text; Luke's wording does not literally say 'son-in-law'.",
            "The list closes: 'Adam, which was the son of God' (Luke 3:38).",
            f"{len(luke_persons) - 1} named ancestors between Joseph and Adam; no generation count is claimed.",
            "Duplicate names (Joseph, Mattathias, Melchi, Matthat, Levi, Juda, Cainan) are distinct individuals, disambiguated by position.",
        ],
        "persons": luke_persons,
        "editorialStatus": "draft",
        "scriptureVerification": "unverified",
        "provenance": "Parsed from the committed KJV snapshot (see source.sha256) by scripts/atlas/build_genealogies.py for EV-ATLAS-03. Draft; unverified.",
    }

    (OUT / "matthew-1.ts").write_text(
        f"""/**
 * {gen_note} * Matthew 1:1–17 lineage.
 */
import type {{ AtlasGenealogyList }} from "../../../lib/biblical-atlas/types"

const matthewGenealogy: AtlasGenealogyList = {ts(matthew_list)}

export default matthewGenealogy
""",
        encoding="utf8",
    )
    (OUT / "luke-3.ts").write_text(
        f"""/**
 * {gen_note} * Luke 3:23–38 lineage.
 */
import type {{ AtlasGenealogyList }} from "../../../lib/biblical-atlas/types"

const lukeGenealogy: AtlasGenealogyList = {ts(luke_list)}

export default lukeGenealogy
""",
        encoding="utf8",
    )
    sources_ts = {
        "translation": "King James Version (public domain)",
        "fetchedFrom": "bible-api.com",
        "retrievedAt": retrieved,
        "snapshots": [
            {"file": "matthew-1_1-17-kjv.json", "sha256": sha256(SRC / "matthew-1_1-17-kjv.json"), "url": FETCH_URLS["matthew"]},
            {"file": "luke-3_23-38-kjv.json", "sha256": sha256(SRC / "luke-3_23-38-kjv.json"), "url": FETCH_URLS["luke"]},
        ],
    }
    (OUT / "sources.ts").write_text(
        f"""/**
 * {gen_note} * KJV genealogy snapshot provenance (EV-ATLAS-03 §3/§12).
 */
import type {{ AtlasGenealogySources }} from "../../../lib/biblical-atlas/types"

const genealogySources: AtlasGenealogySources = {ts(sources_ts)}

export default genealogySources
""",
        encoding="utf8",
    )

    print(f"matthew persons: {len(matthew_persons)} (expect 41)")
    print(f"luke persons: {len(luke_persons)} (Jesus + {len(luke_persons)-1} ancestors, expect 75)")
    print("matthew:", " > ".join(p["name"] for p in matthew_persons))
    print("luke:", " > ".join(p["name"] for p in luke_persons))


if __name__ == "__main__":
    sys.exit(main())
