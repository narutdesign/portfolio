// Public assets resolve against the deploy base (e.g. /repo-name/ on GitHub Pages).
const img = (path: string) => `${import.meta.env.BASE_URL}${path}`

// Content imported from https://narutbyrne.framer.website/
export const profile = {
  name: 'Narut Byrne',
  title: 'UX Design Director',
  intro:
    'I am a hands-on design leader with over fifteen years of experience across fintech, healthcare, growth and branding.\n\nNow I guide global teams at Microsoft to craft AI experiences that customers value.',
  email: 'narutr@outlook.com',
  linkedin: 'https://www.linkedin.com/in/narut-byrne',
}

export const clients = [
  { name: 'Microsoft', logo: img('images/client-microsoft.png') },
  { name: 'Microsoft Copilot', logo: img('images/client-copilot.png') },
  { name: 'Citi', logo: img('images/client-citi.png') },
  { name: 'NHS', logo: img('images/client-nhs.png') },
  { name: 'Aldi', logo: img('images/client-aldi.png') },
  { name: 'LG', logo: img('images/client-lg.png') },
  // TODO: confirm client name for this logo
  { name: 'Client', logo: img('images/client-m.svg') },
]

export const whatIDo = [
  {
    title: 'Drive clarity',
    body: ['UX projects are complex. I clarify it through design visions for my team and my partners.'],
    image: img('images/what-i-do-1.png'),
  },
  {
    title: 'Build ladders',
    body: ['Each designer is unique. I shape, scale and coach teams upward. Managing people is a privilege that I embrace.'],
    image: img('images/what-i-do-2.png'),
  },
  {
    title: 'Drive quality',
    body: ['UX skills are getting broader, but design quality is still king. I drive craft, finesse and care into everything we make.'],
    image: img('images/what-i-do-3.png'),
  },
  {
    title: 'Build bridges',
    body: [
      'It is easy when design, product and engineering are aligned from the start.',
      "99% of the time it doesn't, I built bridges to get everyone there.",
    ],
    image: img('images/what-i-do-4.png'),
  },
]

export type Testimonial = { quote: string; name: string; role: string; avatar: string; linkedin?: string }

export const testimonials: Testimonial[] = [
  {
    quote:
      'Narut is a design leader whose enthusiasm for understanding and solving problems, embodies the successful products he has delivered. His extraordinary energy to see things through is admirable and something that has inspired many of his colleagues, myself included.',
    name: 'Donal Martin',
    role: 'Principal Designer | Dell',
    avatar: img('images/avatar-1.jpeg'),
  },
  {
    quote:
      "I worked with Narut for over six months on a highly challenging project for a leading global bank. His commitment to the highest standards of excellence and deep level of integrity are what I've valued most not to mention his ability to adopt new things quickly while on the go.",
    name: 'Roy Yogev',
    role: 'Executive Director | Designit',
    avatar: img('images/avatar-2.jpeg'),
    linkedin: 'https://www.linkedin.com/in/royyogev/',
  },
  {
    quote:
      'Narut is a natural leader on any project. As well as having good taste, he’s quick-witted and adaptable with a strong bias for action. Narut eats up responsibility while also ensuring that all voices on a project are heard, which made him highly valued and respected across Wipro Digital.',
    name: 'Conor Normile',
    role: 'Director | UX Design Institute',
    avatar: img('images/avatar-3.jpeg'),
  },
  {
    quote:
      'As an excellent cross-functional collaborator, Narut actively listens to understand the heart of the problems and possible constraints, from technical, regulatory to operation. He then assimilates and articulates them back successfully across the stakeholder spectrum.',
    name: 'Kieran Buckley',
    role: 'CTO | Lesapps',
    avatar: img('images/avatar-4.jpeg'),
  },
  {
    quote:
      'Narut is by far one of the best strategic focused individuals I have worked with. He has a great depth of knowledge that adds value to every scenario. He is both commercially aware with an excellent understanding of operational requirements. Narut is a true asset for any business.',
    name: 'Gary Orr',
    role: 'CCO | Perigord life science',
    avatar: img('images/avatar-5.jpeg'),
    linkedin: 'https://www.linkedin.com/in/garyorrcd',
  },
]

export type Section = { heading: string; body: string[]; image?: string }

export type CaseEvidence = {
  heading?: string
  body?: string[]
  metrics?: { value: string; label: string }[]
  image?: { src: string; alt: string; caption?: string }
  quote?: { text: string; author: string } | null
  press?: { publication: string; title: string; href: string; excerpt?: string }[]
}

export type Project = {
  slug: string
  title: string
  client: string
  years: string
  /** A short line for the homepage list. */
  summary: string
  /** The part of the summary set in bold, usually the client or product. */
  summaryStrong?: string
  sector: string
  role: string
  disciplines: string[]
  hero: string
  logo: string
  intro: Section
  sections: Section[]
  quote: { text: string; author: string } | null
  metrics: { value: string; label: string }[]
  learnt: string[]
  caseStudy?: { challenge?: CaseEvidence; impact?: CaseEvidence }
}

export const projects: Project[] = [
  {
    slug: 'frontier-design-teams',
    title: 'Frontier design teams',
    client: 'Client name',
    years: '2025–2026',
    summary: 'Turn designers into makers',
    summaryStrong: 'makers',
    sector: 'Sector',
    role: 'Design Director',
    disciplines: ['Design leadership', 'AI upskilling'],
    hero: img('images/placeholder-2.jpg'),
    logo: img('images/client-m.svg'),
    intro: {
      heading: 'Placeholder',
      body: [
        'Placeholder introduction: how a traditional design team was upskilled to be AI-forward and work at the frontier of design.',
        'A second paragraph describing the team, the programme and the approach.',
      ],
    },
    sections: [
      { heading: 'Section heading', body: ['Placeholder section copy describing a key decision or outcome.'] },
    ],
    quote: null,
    metrics: [],
    learnt: ['Placeholder reflection on what was learnt.'],
  },
  {
    slug: 'flagship',
    title: 'AI for enterprises',
    client: 'Client name',
    years: '2025–2026',
    summary: 'Unify Copilot experiences',
    summaryStrong: 'Copilot',
    sector: 'Sector',
    role: 'Design Director',
    disciplines: ['UX leadership', 'Product strategy'],
    hero: img('images/placeholder-1.jpg'),
    logo: img('images/client-m.svg'),
    intro: {
      heading: 'Placeholder',
      body: [
        'Placeholder introduction for the flagship case study. One or two sentences framing the challenge, the stakes and why it mattered.',
        'A second paragraph describing the role, the team and the approach.',
      ],
    },
    sections: [
      { heading: 'Section heading', body: ['Placeholder section copy describing a key decision or outcome.'] },
    ],
    quote: null,
    metrics: [],
    learnt: ['Placeholder reflection on what was learnt.'],
  },
  {
    "slug": "future-of-finance",
    "summary": "Automate Dynamics 365",
    "summaryStrong": "Dynamics 365",
    "title": "Future of finance",
    "client": "Microsoft AI",
    "years": "2024–2025",
    "sector": "AI for Fintech",
    "role": "Senior UX Manager",
    "disciplines": [
      "UX leadership",
      "Agentic AI"
    ],
    "hero": img('images/future-of-finance-hero.png'),
    "logo": img('images/client-microsoft.png'),
    caseStudy: {
      challenge: {
        metrics: [{ value: '1,000+', label: 'Hours of manual effort in finance operations' }],
      },
      impact: {
        heading: 'A new relationship with AI.',
        body: ['A UX strategy for autonomous finance, with transparency and trust at the centre of the experience.'],
      },
    },
    "intro": {
      "heading": "Shifting mindsets",
      "body": [
        "Modern finance departments operate more globally and interconnected than ever before. But their enterprise software still lags, requiring 1000+ hours of manual efforts.",
        "I lead a team to define our UX strategy and reimagine customers' finance operation, transform them with autonomous AI while contributing toward our Dynamics 365 ecosystem."
      ]
    },
    "sections": [
      {
        "heading": "Virtual department",
        "body": [
          "With a department of AI agents, customers' dashboard is now department’s health centric, not tasks centric. They can see their current milestone, their department’s readiness to meet it, and any key activities summary."
        ],
        "image": img('images/future-of-finance-1.png')
      },
      {
        "heading": "Self-healing system",
        "body": [
          "This is a self-healing department that continuously optimizes itself, and able to demo what it has done. In this instance, the system has created a new agent to replace part of a workflow that was handled by multiple agents before."
        ],
        "image": img('images/future-of-finance-2.png')
      },
      {
        "heading": "Contextual interaction",
        "body": [
          "Customers can get daily briefing and interact contextually with each data point, from asking further questions or setting reminder for later. Our goal here is to make these AI agents as intuitive to interact with as any employee."
        ],
        "image": img('images/future-of-finance-3.png')
      },
      {
        "heading": "Proactive workforce",
        "body": [
          "When there are changes in business status, the agents not only update relevant document or forecast. It goes further by hunting down ways to mitigate the negative effects like alternative vendors."
        ],
        "image": img('images/future-of-finance-4.png')
      }
    ],
    "quote": null,
    "metrics": [
      {
        "value": "4.1",
        "label": "NSAT"
      },
      {
        "value": "52%",
        "label": "AI trust score"
      },
      {
        "value": "4.6",
        "label": "CES score"
      }
    ],
    "learnt": [
      "Designing AI experience is a whole new ball game. AI needs a lot of parameters to get the generated output right, this is even more important when it comes to financial data. Trust in AI is still low, so we need to build in a lot of transparency along the way. This might change over time, but the key here is to earn users' trust in our product."
    ]
  },
  {
    "slug": "lifecycle-of-growth",
    "summary": "Drive Microsoft 365 adoption",
    "summaryStrong": "Microsoft 365",
    "title": "Lifecycle of growth",
    "client": "Microsoft Office",
    "years": "2021–2024",
    "sector": "Growth design",
    "role": "Senior UX Manager",
    "disciplines": [
      "Conversion",
      "Onboarding",
      "Engagement"
    ],
    "hero": img('images/lifecycle-of-growth-hero.png'),
    "logo": img('images/client-microsoft.png'),
    caseStudy: {
      challenge: {
        metrics: [
          { value: '4+', label: 'Purchase channels with fragmented experiments' },
          { value: '14+', label: 'Apps competing for customer attention' },
        ],
      },
      impact: {
        heading: 'Right value. Real growth.',
        body: ['Connected journeys from purchase to everyday use helped customers discover more of Microsoft 365.'],
      },
    },
    "intro": {
      "heading": "Right value at the right time",
      "body": [
        "Microsoft 365 subscription has tons of value, but it is too much for any customer to discover in one go.",
        "I led a team to help customers discover their suite by showing the right value at the right time along the journey from purchase, onboarding, to in-app usage."
      ]
    },
    "sections": [
      {
        "heading": "Built for experiment",
        "body": [
          "Suite discovery starts at purchase but with more than four different channels to sign up, each experiment was fragmented. I led a team to unify all transaction components under one library. The best part is that any winning experiment can be quickly reused across all channels."
        ],
        "image": img('images/lifecycle-of-growth-1.png')
      },
      {
        "heading": "Built for personalisation",
        "body": [
          "The simplest way to drive adoption is to make the feature more relevant to users' intent. We designed a component structure that allows us to swap in various contents that best match the users' profiles. This led to a 22% increase in new mobile app downloads."
        ],
        "image": img('images/lifecycle-of-growth-2.png')
      },
      {
        "heading": "Built for onboarding",
        "body": [
          "Most users just want to download Word, Excel and PowerPoint, often missing other key values. With over 14 apps on offer, we need to be selective on what we show. We increased app adoption by 10.5% by showing only the most relevant ones aligned with user intent."
        ],
        "image": img('images/lifecycle-of-growth-3.png')
      },
      {
        "heading": "Built for moments",
        "body": [
          "Disrupting user tasks is a sin so how can we help them improve their workflow. Our solution is to only show value right after each peak moment. In this scenario, the user has just shared a document so we suggested an app called Loop which can help them collaborate on documents in real time."
        ],
        "image": img('images/lifecycle-of-growth-4.png')
      }
    ],
    "quote": null,
    "metrics": [
      {
        "value": "+$41 M",
        "label": "in LTV"
      },
      {
        "value": "+22%",
        "label": "in mobile apps download"
      },
      {
        "value": "+10.5%",
        "label": "in new features adoption"
      }
    ],
    "learnt": [
      "It is never easy to drive growth, especially when you are trying to do it across a number of surfaces and scenarios. Our end-to-end vision the key cruxes that influences the C-suite to break down siloed teams and build these journeys together."
    ]
  },
  {
    "slug": "healthcare-revolution",
    "summary": "Envision a digital NHS",
    "summaryStrong": "NHS",
    "title": "Healthcare revolution",
    "client": "NHS",
    "years": "2020",
    "sector": "Digital Healthcare",
    "role": "Design Lead",
    "disciplines": [
      "Systems thinking",
      "Data Management"
    ],
    "hero": img('images/healthcare-revolution-hero.png'),
    "logo": img('images/healthcare-revolution-logo.png'),
    caseStudy: {
      impact: {
        heading: 'A vision for connected care.',
        body: ['A unified health record puts patients and care teams on the same page. Waiting-time and administration reductions below are estimates, not measured delivery outcomes.'],
      },
    },
    "intro": {
      "heading": "21st century health service",
      "body": [
        "Both UK and Irish healthcare systems face significant challenges, and this is not down to money. Ireland is ranked seventh in healthcare spending per capita the UK is ranked 17th.",
        "However, both countries are behind in their digital journey compared to other countries who are spending far less. I created this vision to show what a truly digital healthcare service could do for the NHS."
      ]
    },
    "sections": [
      {
        "heading": "Patient journey",
        "body": [
          "Through a series of interviews with patients, one fact became clear. The lack of care consistency throughout their journey. A unified health record can be the key to solve this. With it, health professionals and patients can access their complete medical history, regardless of where the treatment took place."
        ],
        "image": img('images/healthcare-revolution-1.png')
      },
      {
        "heading": "Empowerment",
        "body": [
          "With the unified health record, test results, medication details and treatment plans can be made readily accessible. We can empower patients to better manage their care from the comfort of their home."
        ],
        "image": img('images/healthcare-revolution-2.png')
      },
      {
        "heading": "Transparency",
        "body": [
          "With a unified view of the patient, consultants from different hospitals can better share knowledge and collaborate, reducing duplicate tests and related delays."
        ],
        "image": img('images/healthcare-revolution-3.png')
      },
      {
        "heading": "Take back your health (data)",
        "body": [],
        "image": img('images/healthcare-revolution-4.png')
      }
    ],
    "quote": {
      "text": "Everyone should end up with a series of records that are connected. That information should be available to healthcare professionals when they need it and importantly, available to patients also. Because it is the patient’s information, and they are entitled to understand what is happening.",
      "author": "Lorcan Birthistle, CEO of St James's Hospital"
    },
    "metrics": [
      {
        "value": "35%",
        "label": "Est. Reduction in GP waiting time"
      },
      {
        "value": "27%",
        "label": "Est. Reduction in admin tasks"
      },
      {
        "value": "4.6",
        "label": "NSAT"
      }
    ],
    "learnt": [
      "Healthcare data is siloed across different group of stakeholders. The path to delivering this experience lies in efficient data migration and consolidation. Mapping out the architecture with my technical partners was the key to convince stakeholders for initial investment."
    ]
  },
  {
    "slug": "newly-minted-bank",
    "summary": "Challenge legacy banks with Payzone",
    "summaryStrong": "Payzone",
    "title": "Newly minted bank",
    "client": "Payzone",
    "years": "2018",
    "sector": "Fintech",
    "role": "UX Product Manager",
    "disciplines": [
      "Product strategy",
      "Brand Strategy"
    ],
    "hero": img('images/newly-minted-bank-hero.png'),
    "logo": img('images/newly-minted-bank-logo.png'),
    caseStudy: {
      impact: {
        heading: 'One product. One identity.',
        body: ['Product strategy, everyday banking features and a distinctive brand brought together in Willo.'],
      },
    },
    "intro": {
      "heading": "Winning hearts and minds",
      "body": [
        "As one of the largest payment providers in Ireland, Payzone was in a unique position to launch their own digital bank before international fintech companies can gain a foothold.",
        "As the UX product manager, I translated user needs and pain points into value propositions, user stories and product life cycle for the team to design and build."
      ]
    },
    "sections": [
      {
        "heading": "How we build habits",
        "body": [
          "I used our research insights to create a set of value propositions for the product, ensuring that each feature addressed user pain points and built habits throughout the lifecycle."
        ],
        "image": img('images/newly-minted-bank-1.png')
      },
      {
        "heading": "How money flows",
        "body": [
          "As each feature gets defined, I validated them with our architect and card provider to map how the accounts would be structured with each user action."
        ],
        "image": img('images/newly-minted-bank-2.png')
      },
      {
        "heading": "How we compete",
        "body": [
          "As more fintech companies were entering the market, we had to achieve feature parity with auto-savings, financial insights, plus new for its time - sponsored credit rewards that are tied to each saving spaces."
        ],
        "image": img('images/newly-minted-bank-3.png')
      },
      {
        "heading": "How we build brand",
        "body": [
          "As an experienced brand strategist, I guided the design team and client through the branding process. From naming, logo, colours and marketing position, I provided creative direction to ensure distinctive branding from the market."
        ],
        "image": img('images/newly-minted-bank-4.png')
      }
    ],
    "quote": null,
    "metrics": [
      {
        "value": "4.2",
        "label": "NSAT Score"
      },
      {
        "value": "4.5",
        "label": "NPS Score"
      },
      {
        "value": "4.3",
        "label": "Customer effort score"
      }
    ],
    "learnt": [
      "There were lots of learning on this project. I learnt how to be an effective product manager, how to manage UX process with both internal and external stakeholders and most importantly, how product, branding and content design can be brought together holistically."
    ]
  }
]

/** Placeholder personal projects until the real ones are written up. */
const personal = (slug: string, title: string, sector: string, years: string, n: number, summary: string): Project => ({
  slug,
  title,
  client: 'Personal project',
  years,
  summary: 'Placeholder personal project summary',
  sector,
  role: 'Designer & maker',
  disciplines: [sector],
  hero: img(`images/placeholder-${n + 1}.jpg`),
  logo: img('images/client-m.svg'),
  intro: { heading: 'Placeholder', body: [summary] },
  sections: [{ heading: 'Section heading', body: ['Placeholder section copy.'] }],
  quote: null,
  metrics: [],
  learnt: ['Placeholder reflection on what was learnt.'],
})

export const personalProjects: Project[] = [
  personal('side-project-one', 'Side project one', 'Product design', '2026', 2, 'Placeholder summary for a personal project: what sparked it and what it explores.'),
  personal('side-project-two', 'Side project two', 'Type & illustration', '2025', 3, 'Placeholder summary for a personal project: the idea, the craft and what came of it.'),
  personal('side-project-three', 'Side project three', 'Creative coding', '2024', 4, 'Placeholder summary for a personal project: an experiment and what it taught me.'),
  personal('side-project-four', 'Side project four', 'Photography', '2023', 0, 'Placeholder summary for a personal project: a body of work made for the love of it.'),
]
