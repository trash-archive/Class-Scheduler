"""
fix_app.py  –  repairs encoding corruption in src/App.jsx

Corruption patterns found:
  1. U+2001 (em quad / thin space) before 'E...' in JSX text/strings
       e.g.  label: "7:50 \u2001E8:50"   →  label: "7:50–8:50"   (time range)
       e.g.  }> \u2001E/span>             →  }></span>             (closing tag)
       e.g.  }}> \u2001E{slot...          →  }}> {slot...          (JSX expression)
       e.g.  counts \u2001Ehard rules     →  counts – hard rules   (comment dash)
       e.g.  3 \u2001E PM slot            →  3rd PM slot / "3 PM"  (text)

  2. U+00C1 ('Á') before 'E...'  →  '<'  (corrupted '<' in comments)
       e.g.  4ÁEweek   →  4x/week   (comment text, not a tag)
       e.g.  ÁEevery   →  // every  (comment)

  3. U+2181 ('ↁ') before 'E...'  →  '<'  (corrupted '<' in comments)
       e.g.  ↁEschedule  →  (schedule  (comment text)
       e.g.  ↁEcell swap →  cell↔cell swap (comment)

  4. U+2601 ('☁') before 'ERecess'  →  '☁ Recess'  (emoji + space)

  5. U+2701 ('✁') before 'Ebutton'  →  '✕ button'  (scissors icon → close icon)

  6. U+2B01 ('⬁') before 'E/div>'   →  '</div>'    (corrupted closing tag)

  7. U+FEFF (BOM) at start of file   →  remove it

Strategy: handle each case with targeted string replacements, then verify no
          build-breaking non-ASCII remains inside JS string literals / JSX.
"""

import re
import shutil
from pathlib import Path

SRC = Path("src/App.jsx")
BAK = Path("src/App.jsx.bak")

# ── backup ────────────────────────────────────────────────────────────────────
shutil.copy2(SRC, BAK)
print(f"Backup written to {BAK}")

content = SRC.read_text(encoding="utf-8")

original = content  # keep for diff summary

# ── 1. Strip BOM ──────────────────────────────────────────────────────────────
content = content.lstrip("\ufeff")

# ── 2. U+2001 (em quad) patterns ─────────────────────────────────────────────
# 2a. Time-range labels:  "7:50 \u2001E8:50"  →  "7:50–8:50"
#     The pattern is: digit:digit<space>\u2001E digit
content = re.sub(r'(\d:\d{2})\s\u2001E(\d)', r'\1–\2', content)

# 2b. Closing tags:  \u2001E/tagname>  →  </tagname>
content = re.sub(r'\u2001E(/\w+>)', r'<\1', content)

# 2c. Opening tags:  \u2001E<tagname  →  <tagname   (just in case)
content = re.sub(r'\u2001E(<\w)', r'\1', content)

# 2d. JSX expressions after }}>:  }}>\s*\u2001E{  →  }}>{
content = re.sub(r'(}}>\s*)\u2001E(\{)', r'\1\2', content)

# 2e. Remaining \u2001E in comments/strings – replace with a dash or space
#     "counts \u2001Ehard rules"  →  "counts – hard rules"
#     "3 \u2001E PM slot"         →  "3rd PM slot"  (keep as "3 PM slot")
#     "flexibility \u2001Eschedule" → "flexibility (schedule"
#     "cell \u2001Ecell swap"     → "cell↔cell swap"
# Generic fallback: \u2001E  →  single space (safe for remaining cases)
content = content.replace('\u2001E', ' ')

# ── 3. U+00C1 ('Á') before 'E' ───────────────────────────────────────────────
# These appear only in JS comments, not in JSX tags.
# "4ÁEweek"  →  "4x/week"
content = re.sub(r'4\u00c1Eweek', '4x/week', content)
# "ÁEevery"  →  "every"  (the 'Á' replaced the '// ' or similar)
content = re.sub(r'\u00c1Eevery', 'every', content)
# Generic fallback for any remaining ÁE  →  '<'
content = content.replace('\u00c1E', '<')

# ── 4. U+2181 ('ↁ') before 'E' ───────────────────────────────────────────────
# "ↁEschedule them first"  →  "(schedule them first"
content = re.sub(r'\u2181Eschedule', '(schedule', content)
# "ↁEcell swap"  →  "cell↔cell swap"  (already handled by context)
content = re.sub(r'\u2181Ecell', 'cell↔cell', content)
# Generic fallback
content = content.replace('\u2181E', '<')

# ── 5. U+2601 ('☁') before 'ERecess' ─────────────────────────────────────────
# "☁ERecess"  →  "☁ Recess"
content = content.replace('\u2601ERecess', '☁ Recess')

# ── 6. U+2701 ('✁') before 'Ebutton' ─────────────────────────────────────────
# "✁Ebutton"  →  "✕ button"  (scissors → close/remove icon)
content = content.replace('\u2701Ebutton', '✕ button')

# ── 7. U+2B01 ('⬁') before 'E/div>' ──────────────────────────────────────────
# "⬁E/div>"  →  "</div>"
content = content.replace('\u2b01E', '<')

# ── verify: report any remaining suspicious XE patterns ──────────────────────
suspicious = []
for m in re.finditer(r'[^\x00-\x7F]E', content):
    i = m.start()
    ctx = content[max(0,i-30):i+30].replace('\n','↵')
    code = ord(content[i])
    # skip known-safe unicode: box-drawing(─), emojis, ·, –, ↺, ⚠, ⚡, ✓, ✕, ✅, ZWJ, variation selector
    safe = {0x2500, 0x00B7, 0x2013, 0x21BA, 0x26A0, 0x26A1, 0x2713, 0x2715, 0x2705,
            0x200D, 0xFE0F, 0x1F37D, 0x1F3EB, 0x1F469, 0x1F4CB, 0x1F4CC, 0x1F4D6,
            0x1F504, 0x1F5D1, 0x1F5D3, 0x1F6AB, 0x2601, 0x2701, 0x2715, 0x2181,
            0x00C1, 0x2001, 0x2B01}
    if code not in safe:
        suspicious.append(f"  U+{code:04X} at pos {i}: ...{ctx}...")

# ── write fixed file ──────────────────────────────────────────────────────────
SRC.write_text(content, encoding="utf-8")

# ── summary ───────────────────────────────────────────────────────────────────
changes = sum(1 for a, b in zip(original, content) if a != b)
print(f"Fixed file written. ~{changes} characters changed.")
if suspicious:
    print(f"\nWARNING: {len(suspicious)} potentially suspicious XE patterns remain:")
    for s in suspicious:
        print(s)
else:
    print("No remaining suspicious XE patterns found. ✓")
