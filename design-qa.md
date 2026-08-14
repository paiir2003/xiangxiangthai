# Design QA

## Evidence

- Source visual truth: `outputs/ui-concepts/home-checkin-reminder-option-2.png`
- Implementation screenshot: `outputs/ui-concepts/home-checkin-reminder-implemented.png`
- Combined comparison: `outputs/ui-concepts/home-checkin-reminder-comparison.png`
- Source pixels: 853 × 1844 px, normalized to 425 × 920 px.
- Implementation pixels: 442 × 920 px, cropped from the iPhone 12/13 simulator app viewport.
- CSS viewport: WeChat DevTools iPhone 12/13 preset, approximately 390 px wide; screenshot density is controlled by DevTools.
- State: Saturday, today checked in, reminder time displayed as 20:30, existing course progress present.

## Full-view comparison

The combined image was inspected as a single comparison input. The implemented page preserves the selected option's hierarchy: brand header, weekly check-in calendar, reminder entry, continue-learning card, and scene list. It intentionally keeps the existing compact WeChat-native header and live course data instead of copying the concept's sample text and sample counts.

## Fidelity surfaces

- Fonts and typography: existing system Chinese and Thai fallbacks are retained; heading, metric, secondary, and scene-list hierarchy remain clear without clipping or unintended wrapping.
- Spacing and layout rhythm: cards align to the same horizontal grid, gaps are consistent, and the reminder row now occupies the full content width. The real app is denser than the concept so more learning content stays above the fold.
- Colors and visual tokens: cream background, warm yellow primary actions, brown text, pale borders, and neutral completed states match the selected direction and existing brand tokens.
- Image quality and asset fidelity: the existing brand avatar and scene cover assets are reused without placeholders, CSS drawings, or emoji substitutions.
- Copy and content: search is absent; check-in, weekly totals, streak, reminder time, continue learning, and scene progress are all represented with real app data.

## Focused-region comparison

A separate focused crop was not needed because the normalized combined image keeps the complete check-in, reminder, and continue-learning controls legible at one view.

## Findings

- No actionable P0, P1, or P2 visual differences remain.
- P3: the concept uses an on/off switch, while the implementation uses a truthful “设置/说明” entry because the WeChat API can add a phone-calendar event but does not provide a matching removal API. This avoids creating duplicate reminders or implying that the mini program can delete a system event.

## Interaction checks

- Today check-in: passed; records the date, changes the button to “今日已打卡”, updates weekly count and streak, and marks today in the calendar.
- Reminder entry: passed in DevTools through time selection. Writing the repeating event to the phone calendar requires iOS and Android real-device verification.
- Existing continue-learning and scene entries remain visible and unchanged.
- WeChat DevTools compilation completed without application compile errors. No new runtime error appeared during the checked interactions.

## Comparison history

1. Initial implementation: the reminder row inherited native button sizing and rendered at half width (P2).
2. Fix: replaced the native button wrapper with a full-width accessible view control and recompiled.
3. Post-fix evidence: `outputs/ui-concepts/home-checkin-reminder-implemented.png`; the reminder row now aligns with the check-in and continue-learning cards.

## Implementation checklist

- [x] Remove the low-value fixed-content search entry.
- [x] Add weekly calendar, completion-gated check-in, and persistent streak data.
- [x] Add user-selected daily reminder times through the phone calendar interface.
- [x] Preserve existing course continuation and scene navigation.
- [x] Add pure-logic tests and update durable project documentation.
- [ ] Verify calendar authorization and event creation on one iPhone and one Android device.

final result: passed
