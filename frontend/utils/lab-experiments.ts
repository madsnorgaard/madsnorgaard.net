export interface LabExperiment {
  n: string
  to: string
  /** Earlier path, kept as a 301 and as the share card's name under /og/lab/. */
  card: string
  title: string
  desc: string
}

export const LAB_EXPERIMENTS: LabExperiment[] = [
  {
    n: '01',
    to: '/lab/south-africa-drawn-by-circles',
    card: 'fourier-south-africa',
    title: 'South Africa, drawn by circles',
    desc: 'Fourier epicycles with a hole in the middle. Two chains of spinning arms, one for the border and one for Lesotho.',
  },
  {
    n: '02',
    to: '/lab/denmark-needs-fifteen-machines',
    card: 'fourier-denmark',
    title: 'Denmark needs fifteen machines',
    desc: 'One Fourier series per landmass, all drawing at once from a single hub.',
  },
  {
    n: '03',
    to: '/lab/how-long-is-denmark',
    card: 'coastline-paradox',
    title: 'How long is Denmark?',
    desc: 'The coastline paradox with an adjustable ruler. Denmark shrinks fast. South Africa barely notices.',
  },
  {
    n: '04',
    to: '/lab/born-here-won-there',
    card: 'nobel-lines',
    title: 'Born here, won there',
    desc: 'Every Nobel laureate as a line from birth country to the country they won from. Plus five Peace Prizes, one country.',
  },
  {
    n: '05',
    to: '/lab/draw-it-then-let-the-circles-draw-it',
    card: 'draw',
    title: 'Draw it, then let the circles draw it',
    desc: 'Your own shape, traced back by a chain of spinning circles. Share the drawing as a link.',
  },
]

export const LAB_MOVES: Record<string, string> = Object.fromEntries(
  LAB_EXPERIMENTS.map(e => [`/lab/${e.card}`, e.to]),
)
