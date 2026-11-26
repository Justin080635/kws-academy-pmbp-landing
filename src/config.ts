export interface AudienceCardConfig {
  id: string;
  label: string;
  /** Optional relative or absolute path to an approved photo; leave empty to show the placeholder slot */
  photoPath: string;
  photoAlt: string;
  photoPlaceholderLabel: string;
  /** Optional caption/role override when swapping in approved alumni content later */
  caption?: string;
  tiltDeg: number;
  offsetY: number;
}

export interface DevelopmentAreaConfig {
  number: string;
  title: string;
}

export interface ProgrammeAttributeConfig {
  label: string;
  value: string;
  tabular?: boolean;
}

export const siteConfig = {
  brand: {
    name: 'KWS Academy',
    programme: 'Professional Marketing & Brand Communications Programme (PMBP)',
    programmeShort: 'PMBP',
    /** Mark-only transparent dark-plum logo for light sticky nav pill */
    logoMarkPath: '/kws-logo-mark.png',
    /** Full transparent dark-plum logo (cap + beard + THE KWS ACADEMY) for light footer card */
    logoFullPath: '/kws-logo-full.png',
    logoAlt: 'THE KWS ACADEMY',
    logoPlaceholderLabel: 'Replace with KWS logo',
  },

  theme: {
    colors: {
      inkPlum: 'var(--ink-plum)',
      deepPlum: 'var(--deep-plum)',
      berry: 'var(--berry)',
      orchid: 'var(--orchid)',
      blush: 'var(--blush)',
      offwhite: 'var(--offwhite)',
      nearBlack: 'var(--near-black)',
    },
    fonts: {
      display: '"Jost", ui-sans-serif, system-ui, -apple-system, sans-serif',
      body: '"Inter", ui-sans-serif, system-ui, -apple-system, sans-serif',
    },
  },

  header: {
    navLinks: [
      { label: 'About', href: '#about' },
      { label: 'Programme', href: '#programme' },
      { label: 'Interest', href: '#interest' },
    ],
    ctaLabel: 'EXPRESS YOUR INTEREST',
  },

  heroImage: '/images/hero.jpg',
  heroImagePosition: '84% 20%',

  hero: {
    headline: 'Build Brands. Drive Marketing Performance. Lead Communications.',
    supportingText:
      "A 3-month professional development programme equipping ambitious individuals with the strategic, creative and practical capabilities to build brands, drive marketing performance and lead communications in today's business environment.",
    ctaLabel: 'EXPRESS YOUR INTEREST',
    photoPath: '/images/hero.jpg',
    photoAlt:
      'Illustrative photo: two professionals discussing a strategy chart on a whiteboard in a bright office',
    photoPlaceholderLabel: 'Replace with KWS photo',
    detailCards: [
      { label: 'January 2027 Cohort' },
      { label: '3 Months' },
      { label: 'In-person' },
      { label: 'Ikeja, Lagos' },
    ],
  },

  about: {
    heading: 'More Than Training. A Professional Development Experience.',
    paragraphs: [
      'PMBP is designed for ambitious individuals seeking to develop their capabilities and advance professionally in marketing, brand strategy, media and communications.',
      'Through structured learning, practical projects, mentorship and professional development, participants will develop capabilities they can apply in real business and industry environments.',
    ],
    audienceHeading: 'Who is it for?',
    audienceCards: [
      {
        id: 'marketing-digital',
        label: 'Marketing and digital marketing professionals.',
        photoPath: '/images/who-marketing.webp',
        photoAlt: 'Illustrative photo: marketing professional',
        photoPlaceholderLabel: 'Replace with KWS photo',
        tiltDeg: -52,
        offsetY: 0,
      },
      {
        id: 'social-content',
        label: 'Social media and content professionals.',
        photoPath: '/images/who-social.webp',
        photoAlt: 'Illustrative photo: social media and content professional',
        photoPlaceholderLabel: 'Replace with KWS photo',
        tiltDeg: -31.2,
        offsetY: 0,
      },
      {
        id: 'brand-comms',
        label: 'Brand and communications professionals.',
        photoPath: '/images/who-brand.webp',
        photoAlt: 'Illustrative photo: brand and communications professional',
        photoPlaceholderLabel: 'Replace with KWS photo',
        tiltDeg: -10.4,
        offsetY: 0,
      },
      {
        id: 'creative-freelance',
        label: 'Creative professionals and freelancers.',
        photoPath: '/images/who-creative.webp',
        photoAlt: 'Illustrative photo: creative professional and freelancer',
        photoPlaceholderLabel: 'Replace with KWS photo',
        tiltDeg: 10.4,
        offsetY: 0,
      },
      {
        id: 'aspiring',
        label: 'Aspiring marketing and communications professionals.',
        photoPath: '/images/who-aspiring.webp',
        photoAlt:
          'Illustrative photo: aspiring marketing and communications professional',
        photoPlaceholderLabel: 'Replace with KWS photo',
        tiltDeg: 31.2,
        offsetY: 0,
      },
      {
        id: 'entrepreneurs',
        label: 'Entrepreneurs and business owners.',
        photoPath: '/images/who-entrepreneur.webp',
        photoAlt: 'Illustrative photo: entrepreneur and business owner',
        photoPlaceholderLabel: 'Replace with KWS photo',
        tiltDeg: 52,
        offsetY: 0,
      },
    ] as AudienceCardConfig[],
    cohortHeadline: 'Join the January 2027 cohort',
    ctaLabel: 'EXPRESS YOUR INTEREST',
    developHeading: 'What will you develop?',
    developItems: [
      { number: '01', title: 'Brand Strategy and Development.' },
      { number: '02', title: 'Marketing Strategy and Performance.' },
      { number: '03', title: 'Strategic Communications and Storytelling.' },
      { number: '04', title: 'Digital Content and Media.' },
      { number: '05', title: 'Campaign Planning and Execution.' },
      { number: '06', title: 'Professional Development and Industry Readiness.' },
    ] satisfies DevelopmentAreaConfig[],
  },

  keywordStrip: {
    items: ['Brand', 'Marketing', 'Communications'],
    separator: '✦',
  },

  programmeInfo: {
    heading: 'Programme Information',
    details: [
      { label: 'Programme', value: 'PMBP' },
      { label: 'Duration', value: '3 Months', tabular: true },
      { label: 'Cohort', value: 'January 2027', tabular: true },
      { label: 'Location', value: 'Ikeja, Lagos' },
      { label: 'Delivery', value: 'In-person' },
    ] satisfies ProgrammeAttributeConfig[],
    enquiry: {
      heading: 'Interested in the January 2027 Cohort?',
      supportingText:
        'Get in touch with our team to receive programme details, discuss suitability and learn about the enrolment process.',
      ctaLabel: 'Enquire About the Programme',
    },
  },

  interestForm: {
    heading: 'Take the Next Step.',
    supportingText:
      'Interested in joining PMBP? Complete the form below to express your interest. Our Programmes Team will contact you to discuss your professional goals, programme suitability and next steps.',
    nextStepsTitle: 'What happens next',
    nextSteps: [
      { step: '1.', text: 'Submit your interest.' },
      { step: '2.', text: 'The Programmes Team contacts you.' },
      { step: '3.', text: 'Discuss your goals, programme suitability and next steps.' },
    ],
    totalSteps: 3,
    submitLabel: 'SUBMIT MY INTEREST',
    submittingLabel: 'Submitting...',
    backLabel: 'Back',
    nextLabel: 'Next',
    errorBannerText:
      'We could not submit your response right now. Please try again.',
    successMessage:
      "Thank you for expressing interest in KWS Academy's Professional Marketing & Brand Communications Programme (PMBP). Your response has been received. A member of our Programmes Team will contact you regarding the programme and the next steps.",
    fields: {
      fullName: {
        label: 'Full Name',
        required: true,
      },
      whatsapp: {
        label: 'WhatsApp Phone Number',
        required: true,
      },
      email: {
        label: 'Email Address',
        required: true,
      },
      location: {
        label: 'Where are you currently based?',
        options: ['Lagos', 'Outside Lagos'],
      },
      status: {
        label: 'Which best describes your current professional status?',
        options: [
          'Employed professional',
          'Freelancer',
          'Independent professional',
          'Business owner',
          'Entrepreneur',
          'Student',
          'Recent graduate',
          'Aspiring marketing or creative professional',
          'Currently transitioning into the industry',
          'Other',
        ],
      },
      area: {
        label:
          'Which area of marketing, media or communications are you currently involved in or interested in?',
        options: [
          'Marketing and Digital Marketing',
          'Brand Strategy and Management',
          'Social Media and Content Management',
          'Content Creation and Media Production',
          'Communications and Public Relations',
          'Advertising and Creative Services',
          'Other',
          'Still exploring',
        ],
      },
      goals: {
        label:
          'What would you most like to achieve through PMBP? (Select all that apply.)',
        options: [
          'Develop stronger marketing and brand strategy capabilities.',
          'Become more effective at driving marketing performance.',
          'Develop my communications and storytelling skills.',
          'Move from executing tasks to taking on strategic responsibilities.',
          'Advance my career or qualify for greater professional opportunities.',
          'Build a stronger portfolio and practical experience.',
          'Transition into the marketing, media or communications industry.',
          'Strengthen my freelance or business capabilities.',
          'Other.',
        ],
      },
      readiness: {
        label:
          'The programme is 3 months and delivered in person in Ikeja. Which best describes your current readiness?',
        options: [
          'I am ready to invest and would like to discuss enrolment.',
          'I am interested but would like to understand the payment options.',
          'I need more information about the programme before deciding.',
          'I am interested but not currently financially ready.',
        ],
      },
    },
  },

  whatsapp: {
    number: '2349041251642',
    displayNumber: '+234 904 125 1642',
    message:
      "Hello, I'm interested in the KWS Academy Professional Marketing & Brand Communications Programme (PMBP), January 2027 cohort. Please share more information.",
    floatingLabel: 'Chat on WhatsApp (+234 904 125 1642)',
    footerLabel: 'WhatsApp',
  },

  footer: {
    programmeTitle: 'Professional Marketing & Brand Communications Programme (PMBP)',
    copyrightName: 'KWS Academy',
  },
} as const;
