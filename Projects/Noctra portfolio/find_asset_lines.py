import re

with open('index.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if '<img' in line or 'data-lightbox' in line or 'assets/' in line:
        print(f"Line {i+1}: {line.strip()[:140]}")
