#!/usr/bin/env python3
"""Write the page body in the form the Artifact tool wants (no doctype, html, head or body tags).
Usage: make_fragment.py out.html
"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
h = (root / 'index.html').read_text(encoding='utf8')
head = re.search(r'<head>(.*?)</head>', h, re.S).group(1)
body = re.search(r'<body>(.*?)</body>', h, re.S).group(1)
head = head.replace('<meta charset="utf-8">\n', '').replace('<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n', '')
pathlib.Path(sys.argv[1]).write_text(head.strip() + '\n' + body.strip() + '\n', encoding='utf8')
print('wrote', sys.argv[1])
