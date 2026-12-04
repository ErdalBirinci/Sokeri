export type Option = {
  label: string
  scores: Record<string, number>
}

export type Question = {
  id: string
  prompt: string
  hint: string
  options: Option[]
}

export const questions: Question[] = [
  {
    id: 'moment',
    prompt: 'Where does type 1 ask the most of you?',
    hint: 'Pick the moment you would fix first.',
    options: [
      { label: 'Behind the wheel', scores: { sokeripilot: 3, sokeriextension: 1 } },
      { label: 'In front of a browser', scores: { sokeriextension: 3, sokerireport: 1 } },
      { label: 'Around a training session', scores: { sokerisport: 3, sokeriquest: 1 } },
      { label: 'Three hours after a meal', scores: { sokeriplate: 3, sokerisport: 1 } },
      { label: 'In an emergency, when I cannot speak for myself', scores: { sokeriid: 3 } },
    ],
  },
  {
    id: 'goal',
    prompt: 'What would you want it to do?',
    hint: 'Not what it should measure — what it should change.',
    options: [
      { label: 'Show me one number, at a glance', scores: { sokeriextension: 3, sokeripilot: 2 } },
      { label: 'Give me a plan I can argue with', scores: { sokerisport: 3, sokeriquest: 1 } },
      { label: 'Remember what actually happened', scores: { sokeriplate: 3, sokeriquest: 1 } },
      { label: 'Hand my clinic one page', scores: { sokerireport: 3 } },
      { label: 'Help me understand why', scores: { sokeriquest: 3, sokeriplate: 1 } },
    ],
  },
  {
    id: 'device',
    prompt: 'How do you want to run it?',
    hint: 'Every one of them works without an account.',
    options: [
      { label: 'On a car screen', scores: { sokeripilot: 3 } },
      { label: 'In a browser tab', scores: { sokeriextension: 3, sokerireport: 1 } },
      { label: 'Install it like an app', scores: { sokerisport: 2, sokeriplate: 3 } },
      { label: 'Anything that works offline', scores: { sokerisport: 2, sokeriplate: 1, sokeriquest: 2, sokerireport: 1 } },
    ],
  },
]

export function scoreAnswers(answers: Array<string | null>): Record<string, number> {
  const totals: Record<string, number> = {}
  answers.forEach((answer, index) => {
    if (!answer) return
    const option = questions[index]?.options.find((entry) => entry.label === answer)
    if (!option) return
    Object.entries(option.scores).forEach(([id, value]) => {
      totals[id] = (totals[id] ?? 0) + value
    })
  })
  return totals
}

export function bestMatch(answers: Array<string | null>): { id: string; score: number } | null {
  const totals = Object.entries(scoreAnswers(answers))
  if (!totals.length) return null
  totals.sort((a, b) => b[1] - a[1])
  return { id: totals[0][0], score: totals[0][1] }
}
