export const onboarding = [
  {
    key: 'signup',
    day: 'Signup',
    channel: 'In-app',
    title: 'Welcome the new user',
    subject: 'Welcome to your workspace',
    message:
      'Create your first project to give your ideas a home. You can start with a blank canvas or pick a template.',
    onlyBeforeFirstProject: false,
  },
  {
    key: 'day-3',
    day: 'Day 3',
    channel: 'Email',
    title: 'Send a getting-started guide',
    subject: 'A little help with your first project',
    message:
      'Your workspace is ready. Here’s a short guide to picking a template and saving your first project.',
    onlyBeforeFirstProject: true,
  },
  {
    key: 'day-7',
    day: 'Day 7',
    channel: 'Email',
    title: 'Offer a project checklist',
    subject: 'Three steps to your first project',
    message:
      'Pick a template, add one idea and save your work. That’s enough to get your first project off the ground.',
    onlyBeforeFirstProject: true,
  },
  {
    key: 'day-10',
    day: 'Day 10',
    channel: 'Email',
    title: 'Ask for feedback',
    subject: 'How was your first week?',
    message:
      'What worked well, and where did you get stuck? Just reply to this email. Our product team reads every response.',
    onlyBeforeFirstProject: false,
  },
] as const;
