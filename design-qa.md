# Design QA

## Evidence

- Source visual truth: `C:/Users/Windows11/.codex/generated_images/019fe531-74f3-73c1-a0ef-a1702665adfb/exec-38a1b4ad-239d-4b2e-8f51-576bfe30b683.png`
- Implementation screenshot: `.tmp/qa-achievements-implementation-final.jpg`
- Combined comparison: `.tmp/qa-achievements-comparison-final.jpg`
- Source pixels: 852 × 2048 px; normalized to 487 px wide and cropped to the same top viewport.
- Implementation pixels: 487 × 1047 px, cropped from the WeChat DevTools iPhone 12/13 simulator.
- CSS viewport: WeChat DevTools iPhone 12/13 preset, approximately 390 px wide; screenshot density is controlled by DevTools.
- State: existing local user data with 2 of 9 achievements earned, all-achievements filter selected, top of page.

## Full-view comparison

The normalized source and implementation were inspected together in `.tmp/qa-achievements-comparison-final.jpg`. The implementation preserves the approved hierarchy: native back/title bar, avatar and earned count, progress, three filters, and a two-column achievement grid. Counts and progress intentionally use the current user's local learning data instead of the concept's sample values.

## Fidelity surfaces

- Fonts and typography: the project system-font stack is retained. Titles, metrics, descriptions, and progress labels remain readable without clipping or unintended wrapping.
- Spacing and layout rhythm: the avatar summary, segmented filters, two-column cards, border radii, and vertical gaps follow the reference structure and fit the iPhone 12/13 viewport without horizontal overflow.
- Colors and visual tokens: cream background, warm yellow progress, brown text, pale borders, and muted locked states use the established brand palette and match the reference direction.
- Image quality and asset fidelity: the existing reviewed brand avatar and scene-cover assets are reused at native resolution. No emoji, placeholders, CSS drawings, handcrafted SVGs, or stretched screenshots are used. The concept's illustrative medal artwork is treated as future P3 polish rather than adding unreviewed raster assets to the release build.
- Copy and content: the implementation uses real product terminology and live values. Achievement dates are omitted because the existing local data did not previously record unlock timestamps; no dates are invented.

## Focused-region comparison

No separate focused crop was needed: the combined comparison keeps the summary, filter controls, badge imagery, titles, descriptions, and progress states legible at one view.

## Findings

- No actionable P0, P1, or P2 visual differences remain.
- P3: purpose-built medal artwork would bring the badge imagery closer to the concept. Existing scene imagery is intentionally reused for this release to keep the package lightweight and avoid introducing unreviewed art.

## Interaction checks

- Home avatar entry: passed; opens the personal center.
- Personal center: passed; reads the current streak, learned sentences, completed lessons, favorites, reminder setting, and derived achievements from local data.
- “查看全部”: passed; opens `pages/achievements/index`.
- Achievement page: passed; all nine achievements render with earned, in-progress, and locked states and no horizontal overflow.
- Reminder entry: passed through opening the time-selection action sheet in DevTools. Writing the repeating event still requires iOS and Android real-device verification.
- DevTools reported 0 project problems and no application compile error during the checked flow.

## Comparison history

1. Initial homepage implementation: the native button wrapper stretched the avatar image into a wide oval (P2).
2. Fix: replaced the wrapper with a fixed-size accessible view control and recompiled; the header avatar returned to a circular 76rpx target.
3. Initial achievement summary: compact text-only card drifted from the reference hierarchy (P2).
4. Fix: added the real brand avatar, emphasized earned count, and aligned progress/copy in a single summary row.
5. Post-fix evidence: `.tmp/qa-achievements-implementation-final.jpg`; the final combined comparison has no remaining P0/P1/P2 finding.

## Implementation checklist

- [x] Replace the homepage overflow menu with a user-avatar personal-center entry.
- [x] Add personal stats, three-achievement preview, favorites, reminder, and return-home rows.
- [x] Add the complete nine-achievement page and functional filters.
- [x] Derive achievement status from existing local progress rather than storing duplicate state.
- [x] Add pure-logic tests and update durable project instructions.
- [ ] Verify phone-calendar authorization on one iPhone and one Android device.

final result: passed
