with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

ids = [
  'topProgress','currentSlideNum','totalSlidesNum','speakerNotesDrawer','speakerNotesText',
  'notesToggleBtn','closeNotesBtn','fullscreenToggleBtn','prevSlideBtn','nextSlideBtn','brandLogoBtn',
  'btnPersonaSree','btnPersonaArjun','cardPersonaSree','cardPersonaArjun',
  'stageDescPanel','phoneStageDeck','screenBadgeText','screenTitleText','screenDescText',
  'carouselDotsRow','coverflowPrevBtn','coverflowNextBtn','coverflowViewport',
  'lightboxModal','lightboxImg','lightboxCaption','closeLightboxBtn'
]

missing = []
for i in ids:
    if f'id="{i}"' in html or f"id='{i}'" in html:
        pass
    else:
        missing.append(i)

print("MISSING IDs:", missing)
