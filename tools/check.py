#!/usr/bin/env python3
"""表示が壊れていないか確認するスクリプト。編集のあと `python3 tools/check.py` で実行。

main.js が作る HTML で使っている class に、CSS の指定がちゃんとあるかを調べます。
（デザインを書き換えたときに、別の場所のデザインを消してしまう事故を防ぐため）
"""
import glob, re, sys, os

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
css = "".join(open(f, encoding="utf-8").read() for f in glob.glob(os.path.join(root, "assets", "*.css")))
js = open(os.path.join(root, "assets", "main.js"), encoding="utf-8").read()

used = set()
for m in re.finditer(r'class="([^"$`]*(?:\$\{[^}]*\}[^"$`]*)*)"', js):
    for c in re.split(r"[\s]+", re.sub(r"\$\{[^}]*\}", " ", m.group(1))):
        if re.fullmatch(r"[a-z][\w-]*", c):
            used.add(c)

# 見た目の指定がなくても良いもの（JS の目印・状態など）
allow = {"zoomable", "noimg", "is-past", "no-media", "media", "live", "gs", "s-dev", "s-plan", "s-done",
         "game", "lb-close", "lightbox"}
missing = sorted(c for c in used if f".{c}" not in css and c not in allow)

# 主要なページの部品が CSS にあるか
required = [".rmap", ".rst", ".cname", ".cd-avatar", ".pill-x", ".creator-tabs", ".prow", ".filters", ".news-card",
            ".game-band", ".alist", ".discord-big", ".lightbox"]
missing += [r for r in required if r not in css]

# content.js の書き間違い（Node.js があれば）
import shutil, subprocess
if shutil.which("node"):
    r = subprocess.run(["node", "--check", os.path.join(root, "content.js")], capture_output=True, text=True)
    if r.returncode != 0:
        print("NG: content.js に書き間違いがあります\n" + r.stderr.strip())
        sys.exit(1)
    print("OK: content.js の書き方は正しいです")

if missing:
    print("NG: 次の部品の CSS が見つかりません ->", ", ".join(dict.fromkeys(missing)))
    sys.exit(1)
print(f"OK: {len(used)} 個の class すべてに CSS があります")
