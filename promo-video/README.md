# promo-video — skill do Claude Code

Skill, z którym Claude Code robi film demo / promo Twojej strony lub aplikacji:
przejazd kamerą po stronie w oknie przeglądarki, podświetlenia, dymki z opisem, kursor,
makiety laptop/tablet/telefon, intro i outro, lektor z ElevenLabs zsynchronizowany ze scenami,
muzyka w tle i oszczędne efekty dźwiękowe. Wszystko w Remotion (React → MP4).

## Instalacja

**Claude Code (CLI / desktop):** rozpakuj folder `promo-video` do `~/.claude/skills/`
(albo do `.claude/skills/` w swoim projekcie).

**claude.ai:** Ustawienia → Capabilities / Skills → *Upload skill* → wybierz plik zip.

## Czego potrzebujesz

- Node.js 18+ i Python 3
- klucz API ElevenLabs w zmiennej środowiskowej `ELEVENLABS_API_KEY`
  (nigdy nie wklejaj klucza do czatu ani do repo)
- Chrome/Chromium (Remotion i zrzuty ekranu przez Playwright)

## Jak użyć

Napisz do Claude np.:

> Zrób mi 60-sekundowe demo mojej strony https://moja-strona.pl z polskim lektorem.

Claude zrobi zrzuty stron (`scripts/capture.js`), napisze tekst lektora,
wygeneruje głos (`scripts/voiceover.py`), ułoży sceny w `template/` i wyrenderuje MP4.

Pliki `*.example.json` i teksty w `template/` to neutralne przykłady („Twoja Firma”) —
podmień je na swoje.

## Licencje

- Kod skilla: MIT (plik `LICENSE`).
- Czcionka Inter (`template/public/fonts`): SIL Open Font License 1.1, © The Inter Project Authors.
- Remotion ma własną licencję — dla firm powyżej 3 osób może wymagać licencji firmowej: https://remotion.dev/license
