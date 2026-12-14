import os, shutil

assets_dir = 'assets'
mapping = {
    'noctra-hero.png': 'noctra-hero-transparent.png',
    'hero.webp': 'noctra-hero-transparent.png',
    'research.webp': 'doodle.png',
    'persona-sree.webp': 'Sree (1).png',
    'persona-arjun.webp': 'Sara.png',
    'design-process.webp': 'doodle.png',
    'empathy-map.webp': 'user flow.png',
    'information-architecture.webp': 'user flow.png',
    'task-flow.webp': 'user flow.png',
    'wireframes.webp': 'low.png',
    'final-ui.webp': 'high.png',
    'design-system.webp': 'Ux (1).png',
    'typography.webp': 'Ux (2).png',
    'splash.webp': 'Splash (2).png',
    'onboarding.webp': 'Onboard.png',
    'home.webp': 'Home page.png',
    'search.webp': 'Ott.png',
    'movie-details.webp': 'Page.png',
    'recommendations.webp': 'AI.png',
    'subscriptions.webp': 'subs.png',
    'watch-together.webp': 'Wat.png',
    'my-list.webp': 'Chat.png',
    'settings.webp': 'Set.png',
}

for alias, src in mapping.items():
    src_path = os.path.join(assets_dir, src)
    dest_path = os.path.join(assets_dir, alias)
    if os.path.exists(src_path):
        shutil.copy2(src_path, dest_path)
        print(f"Created alias: {dest_path} -> from {src_path}")
    else:
        print(f"ERROR: {src_path} does not exist!")

print("All asset aliases created successfully!")
