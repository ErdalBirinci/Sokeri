export type Preview = { src: string; caption: string }

// Public assets live under the deployed base path (/SokeriLabs/ on GitHub Pages).
const previewShot = (file: string) => `${import.meta.env.BASE_URL}preview/${file}`

export type Project = {
  id: string
  index: string
  name: string
  discipline: string
  platform: string
  tagline: string
  description: string
  features: string[]
  tags: string[]
  accent: string
  accentSoft: string
  live: string
  repo: string
  tryLink: string
  docsLink: string
  storage: string
  leavesDevice: string
  preview: Preview[]
}

export const projects: Project[] = [
  {
    id: 'sokeripilot',
    index: '01',
    name: 'SokeriPilot',
    discipline: 'Drive',
    platform: 'Android 8.0+ · Android Auto',
    tagline: 'Your glucose in sight, your eyes on the road.',
    description:
      'An Android Auto cockpit that reads the CGM app you already use — through its notification, an xDrip+ broadcast or your own Nightscout server — and puts one large, legible value beside navigation. No dosing advice, no account, and nothing uploaded unless you configure it.',
    features: [
      'Value, trend arrow, band and reading age, sized for behind the wheel',
      '“Low soon” and “High soon” from a 15-minute slope, at most once per half hour',
      'Starts when the car screen opens, stops when you unplug; urgent lows repeat until acknowledged',
    ],
    tags: ['Kotlin', 'CGM', 'Car App Library'],
    accent: '#0B7F6B',
    accentSoft: 'rgba(11, 127, 107, 0.12)',
    live: 'https://erdalbirinci.github.io/SokeriPilot/',
    repo: 'https://github.com/ErdalBirinci/SokeriPilot',
    tryLink: 'https://erdalbirinci.github.io/SokeriPilot/',
    docsLink: 'https://github.com/ErdalBirinci/SokeriPilot#readme',
    storage: 'Android storage on your phone',
    leavesDevice: 'Only if you add Nightscout',
    preview: [
      { src: previewShot('pilot-live.webp'), caption: 'The cockpit, beside the map' },
      { src: previewShot('pilot-1.webp'), caption: 'Choosing the CGM source' },
      { src: previewShot('pilot-2.webp'), caption: 'Target range settings' },
    ],
  },
  {
    id: 'sokeriextension',
    index: '02',
    name: 'SokeriExtension',
    discipline: 'Glance',
    platform: 'Chrome MV3 · Libre & Dexcom',
    tagline: 'Your sensor reading, in the browser toolbar.',
    description:
      'Two Manifest V3 extensions that bring FreeStyle Libre or Dexcom readings into the toolbar: live value, trend arrow, 3/6/12/24-hour charts, time in range and thresholds you can snooze. Your session stays in your own browser and talks only to your sensor provider’s servers.',
    features: [
      'Toolbar badge, five trend arrows and charts from three hours to seven days',
      'Snoozable alerts with repeat, night escalation and a signal-loss watch',
      'A one-page PDF report and full-tab clinic mode, generated locally',
    ],
    tags: ['Manifest V3', 'LibreView', 'Dexcom Share'],
    accent: '#1F5BB8',
    accentSoft: 'rgba(31, 91, 184, 0.12)',
    live: 'https://erdalbirinci.github.io/SokeriExtension/',
    repo: 'https://github.com/ErdalBirinci/SokeriExtension',
    tryLink: 'https://erdalbirinci.github.io/SokeriExtension/',
    docsLink: 'https://github.com/ErdalBirinci/SokeriExtension#readme',
    storage: 'chrome.storage in your browser',
    leavesDevice: 'Only your sensor provider',
    preview: [{ src: previewShot('extension-live.webp'), caption: 'Toolbar reading and chart' }],
  },
  {
    id: 'sokerisport',
    index: '03',
    name: 'SokeriSport',
    discipline: 'Train',
    platform: 'Installable PWA · works offline',
    tagline: 'Plan the blood sugar side before you put your shoes on.',
    description:
      'A pre-exercise readiness simulator. Glucose, trend arrow, active insulin, sport and intensity go through one deterministic rule engine and come back as a plan: pre-workout carbohydrate, in-session fuelling, a temporary basal and a three-hour projection.',
    features: [
      'Same input, same plan — no randomness and no hidden coefficients',
      'Active insulin converted into a projected drop with the sport’s sensitivity multiplier',
      'Plan-versus-outcome logging, plus a “what would change this?” replay',
    ],
    tags: ['Vanilla JS', 'No dependencies', 'Sport profiles'],
    accent: '#9A610F',
    accentSoft: 'rgba(154, 97, 15, 0.13)',
    live: 'https://erdalbirinci.github.io/SokeriSport/',
    repo: 'https://github.com/ErdalBirinci/SokeriSport',
    tryLink: 'https://erdalbirinci.github.io/SokeriSport/app.html',
    docsLink: 'https://erdalbirinci.github.io/SokeriSport/science.html',
    storage: 'localStorage on your device',
    leavesDevice: 'No',
    preview: [
      { src: previewShot('sport-live.webp'), caption: 'The simulator, with its 3-hour projection' },
      { src: previewShot('sport-2.webp'), caption: 'The plan' },
    ],
  },
  {
    id: 'sokeriplate',
    index: '04',
    name: 'SokeriPlate',
    discipline: 'Eat',
    platform: 'React · IndexedDB · PWA',
    tagline: 'Remember the fourth hour of your meal.',
    description:
      'A local-first journal built around the delayed rise. Log a meal, its bolus and then the 2- and 4-hour result, and repeated pairs become a personal pattern — because a high-fat dinner can look perfect at two hours and climb at three.',
    features: [
      'Delayed-rise tendency from your own paired labels, with the sample size attached',
      'Follow-up checks derived from the logs, plus an .ics file for closed tabs',
      'A printable clinical summary and CGM label import with a review step',
    ],
    tags: ['IndexedDB', 'Meal memory', 'Clinical summary'],
    accent: '#A83650',
    accentSoft: 'rgba(168, 54, 80, 0.12)',
    live: 'https://erdalbirinci.github.io/SokeriPlate/',
    repo: 'https://github.com/ErdalBirinci/SokeriPlate',
    tryLink: 'https://erdalbirinci.github.io/SokeriPlate/app/',
    docsLink: 'https://erdalbirinci.github.io/SokeriPlate/',
    storage: 'IndexedDB on your device',
    leavesDevice: 'No',
    preview: [
      { src: previewShot('plate-live.webp'), caption: 'The journal and weekly review' },
      { src: previewShot('plate-2.webp'), caption: 'History' },
    ],
  },
  {
    id: 'sokerireport',
    index: '05',
    name: 'SokeriReport',
    discipline: 'Summarise',
    platform: 'Runs in the browser · no install',
    tagline: 'A glycemic summary before your appointment.',
    description:
      'Drop in a LibreView, Dexcom Clarity or Nightscout export — CSV, JSON, or a PDF with a readings table — and get a one-page A4 report in about ten seconds: time in range, variability, GMI, the dawn phenomenon and your most frequent low hours.',
    features: [
      'Reads exports as they come from LibreView, Clarity and Nightscout',
      '14-day, 1-month and 3-month summaries on a single printable page',
      'Zero bytes uploaded, with an encrypted archive you save yourself',
    ],
    tags: ['AGP', 'TIR & GMI', 'Zero-cloud'],
    accent: '#5646BE',
    accentSoft: 'rgba(86, 70, 190, 0.13)',
    live: 'https://erdalbirinci.github.io/SokeriReport/',
    repo: 'https://github.com/ErdalBirinci/SokeriReport',
    tryLink: 'https://erdalbirinci.github.io/SokeriReport/',
    docsLink: 'https://github.com/ErdalBirinci/SokeriReport#readme',
    storage: 'Memory, cleared with the tab',
    leavesDevice: 'No',
    preview: [{ src: previewShot('report-live.webp'), caption: 'The one-page report' }],
  },
  {
    id: 'sokeriquest',
    index: '06',
    name: 'SokeriQuest',
    discipline: 'Learn',
    platform: 'Plain HTML/CSS/JS · offline',
    tagline: 'Practice the day before it happens.',
    description:
      'A browser simulation of a full day with type 1 diabetes. Seventeen scenarios — a late dinner, a fever, a night shift, a pump failure — each with its own trap, scored with clinical metrics and a debrief that names the decision behind every low.',
    features: [
      'Insulin action curves, delayed gastric emptying and counter-regulation in one model',
      'Deterministic days: replay any decision and see the counterfactual line',
      'Classroom mode, a carb-counting drill and a page on the model’s limits',
    ],
    tags: ['Simulation', 'Education', 'No dependencies'],
    accent: '#237A45',
    accentSoft: 'rgba(35, 122, 69, 0.12)',
    live: 'https://erdalbirinci.github.io/SokeriQuest/',
    repo: 'https://github.com/ErdalBirinci/SokeriQuest',
    tryLink: 'https://erdalbirinci.github.io/SokeriQuest/game.html',
    docsLink: 'https://erdalbirinci.github.io/SokeriQuest/accuracy.html',
    storage: 'localStorage on your device',
    leavesDevice: 'No',
    preview: [
      { src: previewShot('quest-live.webp'), caption: 'Choose a day' },
      { src: previewShot('quest-1.webp'), caption: 'A simulated day' },
    ],
  },
  {
    id: 'sokeriid',
    index: '07',
    name: 'SokeriID',
    discipline: 'Rescue',
    platform: 'React · Canvas · Web NFC',
    tagline: 'Your lock screen should speak for you.',
    description:
      'A studio that turns the wallpaper you already have into a medical notice a stranger can read: the insulin you take, the insulin nobody should give you while you are unconscious, and the people who can answer for you. The same record is written to an ordinary NFC tag that needs no battery, app or network.',
    features: [
      'Lock screen at your phone’s exact pixels, a wallet card and an A4 sheet of eight',
      'NFC payload fitted to NTAG213, 215 or 216 by priority, never cut mid-sentence',
      'Contrast measured on the pixels it actually painted, with a QR fallback for iPhones',
    ],
    tags: ['Canvas', 'NFC tag', 'Offline'],
    accent: '#B3261E',
    accentSoft: 'rgba(179, 38, 30, 0.12)',
    live: 'https://erdalbirinci.github.io/SokeriID/',
    repo: 'https://github.com/ErdalBirinci/SokeriID',
    // /studio and /legal are client routes served through 404.html, so GitHub Pages
    // answers them with a 404 status even though the app renders. Linking the root
    // keeps the published-link check honest.
    tryLink: 'https://erdalbirinci.github.io/SokeriID/',
    docsLink: 'https://github.com/ErdalBirinci/SokeriID#readme',
    storage: 'localStorage on your device',
    leavesDevice: 'No',
    preview: [
      { src: previewShot('id-live.webp'), caption: 'The studio, beside the lock screen it exports' },
      { src: previewShot('id-1.webp'), caption: 'The generated lock screen' },
      { src: previewShot('id-2.webp'), caption: 'The exports and the NFC tag writer' },
    ],
  },
]

export const projectById = (id: string | null | undefined) =>
  projects.find((project) => project.id === id)
