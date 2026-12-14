import re, os

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# find all img src and data-lightbox
srcs = re.findall(r'src=["\']([^"\']+)["\']', html)
lightboxes = re.findall(r'data-lightbox=["\']([^"\']+)["\']', html)

all_referenced = set(srcs + lightboxes)
print("=== REFERENCED IN index.html ===")
for r in sorted(all_referenced):
    if r.startswith('assets/'):
        exists = os.path.exists(r)
        print(f"  {r}: {'EXISTS' if exists else '>>> MISSING <<<'}")

print("\n=== ACTUAL FILES IN assets/ ===")
for f in sorted(os.listdir('assets')):
    print(f"  assets/{f} ({os.path.getsize(os.path.join('assets', f))} bytes)")
