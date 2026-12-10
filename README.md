# kumnuanLowCarbon — SciPSU Low Carbon Event Wizard

Guided Low Carbon Event wizard web app for SciPSU (Faculty of Science, Prince of Songkla University) event organizers. Answer 9 straightforward steps instead of filling out 92 raw BAU/Low Carbon table rows manually, then export a ready-to-import `SciPSU-LCE-2` JSON file.

**Live App:** https://kumnuan-lowcarbon.vercel.app

## Features

- **Adaptive 9-step Q&A wizard** supporting 1-day, multi-day continuous, and non-consecutive multi-day events with per-day participant counts.
- **2-layer UX:** Simple multi-select cards (food/tableware + vendor booths, multi-zone electrical equipment, travel presets) with expandable manual numeric overrides.
- **25-item Sustainability Checklist:** Auto-evaluated from answers with quick filters, per-item social/Drive evidence link inputs, and 1-click bulk Google Drive link fill.
- **SciPSU-LCE-2 JSON Import & Export:** Load an existing draft from SciPSU to preserve `event.id` and selected EF IDs, and see a clear checklist of any remaining EF dropdowns to pick after importing.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
