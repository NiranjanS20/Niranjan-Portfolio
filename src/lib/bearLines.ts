export type BearMood =
  | 'idle'
  | 'happy'
  | 'curious'
  | 'sleepy'
  | 'surprised'
  | 'annoyed'
  | 'dizzy'
  | 'in-love'
  | 'sad'

export type BearLineId =
  | 'first-pet'
  | 'purr'
  | 'grumble'
  | 'yawn'
  | 'wake'
  | 'idle'
  | 'curious'
  | 'dizzy'
  | 'hello'
  | 'love'
  | 'brr'
  | 'bye'
  | 'back'
  | 'resume-hover'
  | 'resume-click'
  | 'contact-enter'
  | 'contact-hover'
  | 'contact-sent'
  | 'contact-error'
  | 'projects-enter'
  | 'project-qidre'
  | 'project-gridmitra'
  | 'project-moil'
  | 'project-delphi'
  | 'project-general'

export interface BearLine {
  id: BearLineId
  file: string
  text: string
  mood: BearMood
  hoverBased?: boolean
}

export const BEAR_LINES: Record<BearLineId, BearLine> = {
  'first-pet': {
    id: 'first-pet',
    file: 'voice-first-pet.mp3',
    mood: 'surprised',
    text: 'Oh! Hello there. That tickles.',
  },
  purr: {
    id: 'purr',
    file: 'voice-purr.mp3',
    mood: 'happy',
    text: "Mmm, keep going. That's nice.",
  },
  grumble: {
    id: 'grumble',
    file: 'voice-grumble.mp3',
    mood: 'annoyed',
    text: 'Okay, okay. Give me a break.',
  },
  yawn: {
    id: 'yawn',
    file: 'voice-yawn.mp3',
    mood: 'sleepy',
    text: 'Ahhh... sorry. Long day.',
  },
  wake: {
    id: 'wake',
    file: 'voice-wake.mp3',
    mood: 'surprised',
    text: "Oh! I wasn't sleeping. Just resting my eyes.",
  },
  idle: {
    id: 'idle',
    file: 'voice-idle.mp3',
    mood: 'idle',
    text: 'Still here, if you need me.',
  },
  curious: {
    id: 'curious',
    file: 'voice-curious.mp3',
    mood: 'curious',
    text: "Ooh, what's that?",
  },
  dizzy: {
    id: 'dizzy',
    file: 'voice-dizzy.mp3',
    mood: 'dizzy',
    text: "Whoa. Too fast. Everything's spinning.",
  },
  hello: {
    id: 'hello',
    file: 'voice-hello.mp3',
    mood: 'happy',
    text: 'Hi! Polly here. Nice to meet you.',
  },
  love: {
    id: 'love',
    file: 'voice-love.mp3',
    mood: 'in-love',
    text: "You're my favorite visitor today.",
  },
  brr: {
    id: 'brr',
    file: 'voice-brr.mp3',
    mood: 'surprised',
    text: "Brrr! Cold in here, isn't it?",
  },
  bye: {
    id: 'bye',
    file: 'voice-bye.mp3',
    mood: 'sad',
    text: "Okay, I'll go nap somewhere else.",
  },
  back: {
    id: 'back',
    file: 'voice-back.mp3',
    mood: 'happy',
    text: "I'm back! Did you miss me?",
  },
  'resume-hover': {
    id: 'resume-hover',
    file: 'voice-resume-hover.mp3',
    mood: 'curious',
    text: 'Looking for my resume? Good choice.',
    hoverBased: true,
  },
  'resume-click': {
    id: 'resume-click',
    file: 'voice-resume-click.mp3',
    mood: 'happy',
    text: 'Here you go. Enjoy the read!',
  },
  'contact-enter': {
    id: 'contact-enter',
    file: 'voice-contact-enter.mp3',
    mood: 'happy',
    text: 'Want to work together? Say hello.',
  },
  'contact-hover': {
    id: 'contact-hover',
    file: 'voice-contact-hover.mp3',
    mood: 'curious',
    text: "Don't be shy. I read every message.",
    hoverBased: true,
  },
  'contact-sent': {
    id: 'contact-sent',
    file: 'voice-contact-sent.mp3',
    mood: 'happy',
    text: 'Got it! Thanks for reaching out.',
  },
  'contact-error': {
    id: 'contact-error',
    file: 'voice-contact-error.mp3',
    mood: 'sad',
    text: "Oops, that didn't go through. Try again?",
  },
  'projects-enter': {
    id: 'projects-enter',
    file: 'voice-projects-enter.mp3',
    mood: 'happy',
    text: "Here's what I've been building.",
  },
  'project-qidre': {
    id: 'project-qidre',
    file: 'voice-qidre.mp3',
    mood: 'happy',
    text: 'QIDRE routes fleets smarter. It cut route distance by twelve percent.',
    hoverBased: true,
  },
  'project-gridmitra': {
    id: 'project-gridmitra',
    file: 'voice-gridmitra.mp3',
    mood: 'curious',
    text: 'GridMitra predicts microgrid power, and its confidence intervals hit the target.',
    hoverBased: true,
  },
  'project-moil': {
    id: 'project-moil',
    file: 'voice-moil.mp3',
    mood: 'curious',
    text: 'MOIL helps mining teams plan production with data.',
    hoverBased: true,
  },
  'project-delphi': {
    id: 'project-delphi',
    file: 'voice-delphi.mp3',
    mood: 'happy',
    text: 'DelphiMinds reads resumes and suggests where to grow next.',
    hoverBased: true,
  },
  'project-general': {
    id: 'project-general',
    file: 'voice-project-general.mp3',
    mood: 'curious',
    text: "Take a look at this one. There's more to explore.",
    hoverBased: true,
  },
}
