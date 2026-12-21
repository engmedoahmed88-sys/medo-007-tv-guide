# MEDO 007 TV Guide — Release V1.0.0 (Baseline Milestone)

- **App Name:** MEDO 007 TV Guide
- **Version:** `1.0.0`
- **Android Package:** `com.medo007.tvguide`
- **Release Date:** 2026-12-20
- **GitHub Repository:** https://github.com/engmedoahmed88-sys/medo-007-tv-guide
- **Live Cloud EPG Feed:** https://raw.githubusercontent.com/engmedoahmed88-sys/medo-007-tv-guide/main/public/epg-live.json

---

## Core Capabilities Locked in V1.0.0

1. **27 Channels Organized by Package:**
   - **MBC:** MBC 2
   - **beIN Movies & Star:** beIN Movies 1, 2, 3, 4, Star Movies, Star Action
   - **OSN Movies + TCM:** OSN Movies Premiere, Action, Hollywood, Family, Comedy, TCM
   - **Mix & 5:** Mix Movies, Mix One, Mix Hollywood, 5 Movies
   - **Kids:** Spacetoon, MBC 3, Cartoon Network, 5 Kids, Baraem, Jeem TV, Cartoonito
   - **Documentaries:** National Geographic AD, Al Jazeera Documentary, Discovery Channel
2. **21 Verified Live EPG Channels (Auto-Updated Every 6 Hours via GitHub Actions):**
   - Powered by `scripts/fetch_epg.py` + `.github/workflows/update-epg.yml` (`bein.com` `+03:00` Doha/Mecca corrected + `sat.tv` + `elCinema` + `iptv-epg.org`, all anchored to `Africa/Cairo`).
   - Honest UI: zero fabricated demo movies on the 6 channels without a public free EPG.
3. **UI/UX & Motion Graphics:**
   - Custom **MEDO 007 TV GUIDE** official Android/Web icons, splash screen, and header emblem.
   - Dynamic Brand Themes & Logos (beIN Red & White, OSN, MBC, Mix & 5, Kids, Docs).
   - **Now & Next** side-by-side channel cards (LIVE NOW + UP NEXT with start time & 1-tap bell).
   - **24-Hour Interactive Timeline** with pulsing red Now-Line, Auto-Scroll, and Jump-to-Now.
   - Instant Bilingual **`ع` | `EN`** toggle (RTL ↔ LTR) keeping original show titles intact.
   - Direction-aware **`MarqueeText`** for long titles + **Light / Dark Mode**.
   - **Safe-Area Android Tab Bar** (`My Watchlist`) & full-height scrollable filter bars.
4. **In-App 15-Minute Reminders:**
   - 1-tap app notifications (`expo-notifications`) + animated **`InAppNotificationBanner`** (no Calendar clutter) + full Android 12–15 permissions in `app.json`.
5. **Automated Android APK Pipeline:**
   - `.github/workflows/build-apk.yml` builds signed installable `MEDO-007-TV-Guide-APK` directly on GitHub Actions.
