#!/usr/bin/env python3
"""시안 HTML에 공용 부품(kit.css·kit.js)을 넣어 파일 하나로 만든다.

    python3 bundle.py 시안.html            # 그 자리에서 고침
    python3 bundle.py 시안.html -o 새.html  # 다른 파일로

- `<!-- mockup-kit -->` 표시가 있으면 그 자리에, 없으면 </body> 바로 앞에 넣는다.
- 이미 넣은 적이 있으면 옛 부품을 새것으로 바꾼다(여러 번 돌려도 된다).
"""
import argparse, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent / "assets"
START, END = "<!-- mockup-kit:start -->", "<!-- mockup-kit:end -->"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("html")
    ap.add_argument("-o", "--out")
    a = ap.parse_args()
    src = pathlib.Path(a.html)
    html = src.read_text(encoding="utf-8")
    css = (ROOT / "kit.css").read_text(encoding="utf-8")
    js = (ROOT / "kit.js").read_text(encoding="utf-8").replace("</script", "<\\/script")
    block = f"{START}\n<style id=\"mockup-kit-css\">\n{css}</style>\n<script id=\"mockup-kit-js\">\n{js}</script>\n{END}"

    if START in html and END in html:
        html = re.sub(re.escape(START) + r".*?" + re.escape(END), lambda m: block, html, flags=re.S)
    elif "<!-- mockup-kit -->" in html:
        html = html.replace("<!-- mockup-kit -->", block, 1)
    elif re.search(r"</body>", html, re.I):
        html = re.sub(r"</body>", lambda m: block + "\n</body>", html, count=1, flags=re.I)
    else:
        html += "\n" + block
    if not re.search(r"<meta[^>]+charset", html, re.I):
        print("주의: <meta charset=\"utf-8\">가 없어요. 한글이 깨질 수 있어요.", file=sys.stderr)
    out = pathlib.Path(a.out) if a.out else src
    out.write_text(html, encoding="utf-8")
    print(f"완료: {out.resolve()} ({len(html)//1024} KB)")


if __name__ == "__main__":
    main()
