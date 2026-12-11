export interface ExampleStep {
  key: string;
  moment: string;
  trigger: 'entry' | 'project_created' | 'subscription_started';
  delayDays: number;
  channel: 'In-app' | 'Email';
  title: string;
  subject: string;
  message: string;
  onlyBeforeFirstProject?: boolean;
}

export interface CampaignExample {
  id: string;
  key: string;
  name: string;
  timing: string;
  entryEvent: string;
  steps: ExampleStep[];
}

export const examples: CampaignExample[] = [
  {
    id: '33333333-3333-4333-8333-333333333333',
    key: 'milestones',
    name: 'Project milestones',
    timing: 'Event triggers',
    entryEvent: 'account_created',
    steps: [
      {
        key: 'first-project',
        moment: 'First project',
        trigger: 'project_created',
        delayDays: 0,
        channel: 'In-app',
        title: 'Show sharing tools',
        subject: 'Your first project is ready',
        message: 'Invite a teammate to review your project. Open the project and choose Share.',
      },
      {
        key: 'subscribed',
        moment: 'Subscription',
        trigger: 'subscription_started',
        delayDays: 0,
        channel: 'Email',
        title: 'Send team setup tips',
        subject: 'Set up your team workspace',
        message:
          'Your subscription is active. Invite teammates and choose who can edit each project.',
      },
    ],
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    key: 'onboarding',
    name: 'New user onboarding',
    timing: 'Timed follow-ups',
    entryEvent: 'account_created',
    steps: [
      {
        key: 'signup',
        moment: 'Signup',
        trigger: 'entry',
        delayDays: 0,
        channel: 'In-app',
        title: 'Welcome the new user',
        subject: 'Welcome to your workspace',
        message:
          'Create your first project to give your ideas a home. You can start with a blank canvas or pick a template.',
      },
      {
        key: 'day-3',
        moment: 'Day 3',
        trigger: 'entry',
        delayDays: 3,
        channel: 'Email',
        title: 'Send a getting-started guide',
        subject: 'A little help with your first project',
        message:
          'Your workspace is ready. Here’s a short guide to picking a template and saving your first project.',
        onlyBeforeFirstProject: true,
      },
      {
        key: 'day-7',
        moment: 'Day 7',
        trigger: 'entry',
        delayDays: 7,
        channel: 'Email',
        title: 'Offer a project checklist',
        subject: 'Three steps to your first project',
        message:
          'Pick a template, add one idea and save your work. That’s enough to get your first project off the ground.',
        onlyBeforeFirstProject: true,
      },
      {
        key: 'day-10',
        moment: 'Day 10',
        trigger: 'entry',
        delayDays: 10,
        channel: 'Email',
        title: 'Ask for feedback',
        subject: 'How was your first week?',
        message:
          'What worked well, and where did you get stuck? Just reply to this email. Our product team reads every response.',
      },
    ],
  },
];

export const emailSettings = {
  providers: [{ key: 'postmark', source: 'environment' }],
  streams: [
    {
      key: 'product-updates',
      name: 'Product updates',
      class: 'marketing',
      adapter: 'postmark',
      external_id: 'broadcast',
    },
  ],
};

function templateKey(example: CampaignExample, step: ExampleStep) {
  return example.key + '-' + step.key;
}

export const campaignWorkspace = {
  email: emailSettings,
  actions: [],
  host_events: {},
  sample: { recipient: { name: 'Alex' } },
  campaigns: examples.map((example) => ({
    id: example.id,
    key: example.key,
    name: example.name,
    state: 'active',
    occupied: 2,
    entry_trigger: 'event:' + example.entryEvent,
    maximum: null,
    include_history: false,
    steps: example.steps.map((step) => ({
      key: step.key,
      trigger: step.trigger === 'entry' ? 'entry' : 'event:' + step.trigger,
      delay_seconds: step.delayDays * 86400,
      frequency: 'once',
      condition: step.onlyBeforeFirstProject ? 'no_first_project' : null,
      actions: [
        {
          id: 'message',
          template: templateKey(example, step),
          channel: step.channel === 'Email' ? 'email' : 'in_app',
          settings: {},
          after: null,
          action: null,
        },
      ],
    })),
  })),
  templates: examples.flatMap((example) =>
    example.steps.map((step) => ({
      key: templateKey(example, step),
      version: 1,
      definition: {
        ...(step.channel === 'Email'
          ? {
              type: 'email',
              from: 'team@example.com',
              reply_to: 'feedback@example.com',
              stream: 'product-updates',
              subject: step.subject,
            }
          : { type: 'in_app', presentation: 'modal', title: step.subject }),
        text: 'Hi {{ recipient.name }},\n\n' + step.message,
        html: '<p>Hi {{ recipient.name }},</p><p>' + step.message + '</p>',
      },
    })),
  ),
};
