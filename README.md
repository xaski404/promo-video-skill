# promo-video: skill do Claude Code

Skill, z którym Claude Code robi **film demo / promo Twojej strony lub aplikacji**:
przejazd kamerą po stronie w oknie przeglądarki, podświetlenia i dymki z opisem, kursor,
makiety laptop/tablet/telefon, intro i outro, **lektor z ElevenLabs** zsynchronizowany ze scenami,
muzyka w tle i oszczędne efekty dźwiękowe. Wszystko w **Remotion** (React → MP4).

## Instalacja

**Claude Code (CLI / aplikacja desktop):**

```bash
git clone https://github.com/xaski404/promo-video-skill
cp -r promo-video-skill/promo-video ~/.claude/skills/
```

Na Windowsie skopiuj folder `promo-video` do `C:\Users\<Ty>\.claude\skills\`.

**claude.ai:** spakuj folder `promo-video` do zip → Ustawienia → Capabilities / Skills → *Upload skill*.

## Czego potrzebujesz

- Node.js 18+ i Python 3
- klucz API ElevenLabs w zmiennej środowiskowej `ELEVENLABS_API_KEY`
  (nigdy nie wklejaj klucza do czatu ani do repo)
- Chrome/Chromium (Remotion i zrzuty stron przez Playwright)

## Jak użyć

Napisz do Claude, np.:

> /promo-video Zrób film demo mojej apki https://moja-strona.pl, około 50 sekund, polski lektor. Najpierw pokaż mi scenariusz do akceptacji.

Claude zrobi zrzuty stron, napisze scenariusz, wygeneruje lektora, złoży sceny i wyrenderuje MP4.

## Co jest w środku

| Ścieżka | Co to jest |
|---|---|
| `promo-video/SKILL.md` | Instrukcja dla Claude: kolejność pracy i lekcje z prawdziwych projektów (muzyka, wymowa, efekty, QA) |
| `promo-video/scripts/` | Zrzuty stron (Playwright), generowanie lektora z czasami słów, render |
| `promo-video/template/` | Gotowy projekt Remotion: okno przeglądarki z ruchem kamery, dymki, kursor, urządzenia, intro/outro |

## Licencje

- Kod skilla: MIT (`LICENSE`).
- Czcionka Inter (`promo-video/template/public/fonts`): SIL Open Font License 1.1.
- Remotion ma własną licencję. Firmy powyżej 3 osób mogą potrzebować licencji firmowej: https://remotion.dev/license
