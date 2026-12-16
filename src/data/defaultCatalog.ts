import {
  BlogPostItem,
  FaqItem,
  PortfolioProject,
  PricingPackage,
  ServiceItem,
  TestimonialItem,
} from '../types';

export const STUDIO_IMAGES = {
  heroStudio: '/src/assets/images/hero_agency_studio_1797398263248.jpg',
  aboutTeam: '/src/assets/images/about_strategy_team_1797398262566.jpg',
  portfolioEcommerce: '/src/assets/images/portfolio_ecommerce_growth_1797398262685.jpg',
  portfolioSaas: '/src/assets/images/portfolio_saas_launch_1797398264067.jpg',
  portfolioSocial: '/src/assets/images/portfolio_social_creative_1797398263138.jpg',
} as const;

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'svc_seo',
    title: 'Search Engine Optimization',
    slug: 'search-engine-optimization',
    summary:
      'Technical audits, high-intent keyword architecture, and authority backlinks that compound organic traffic.',
    description:
      'We build search visibility that turns non-branded discovery into qualified sales pipeline. From Core Web Vitals optimization and structured schema markup to editorial topic clusters, every campaign targets commercial-intent rankings.',
    deliverableMetric: '+140% Qualified Organic Traffic in 6 Months',
    benefits: [
      'Lower long-term customer acquisition costs compared to paid-only channels',
      'Higher visibility for commercial keywords your buyers actively search',
      'Stronger local and regional map pack authority',
      'Clean site speed and indexation health across mobile and desktop',
    ],
    includedItems: [
      '120-point technical SEO & Core Web Vitals audit',
      'Commercial keyword clustering & competitor gap analysis',
      'On-page optimization, Schema.org markup, and internal linking',
      'Monthly authority backlink outreach & rank reporting',
    ],
    targetBusinesses: 'Local service providers, B2B SaaS startups, clinics, and D2C e-commerce stores.',
    imageUrl: '',
    status: 'active',
    displayOrder: 1,
  },
  {
    id: 'svc_social',
    title: 'Social Media Marketing',
    slug: 'social-media-marketing',
    summary:
      'Channel-native creative systems and community playbooks built for attention, recall, and inbound DMs.',
    description:
      'We transform fragmented social feeds into recognizable brand media channels across Instagram, LinkedIn, and YouTube Shorts. Every asset is engineered around audience hooks, retention pacing, and measurable lead capture.',
    deliverableMetric: '3.2x Average Engagement Growth in 90 Days',
    benefits: [
      'Consistent brand voice and unmistakable visual identity across feeds',
      'Higher organic reach through short-form video hooks and carousel storytelling',
      'Direct inbound conversations from decision-makers and consumers',
      'Faster trust-building before prospects ever visit your pricing page',
    ],
    includedItems: [
      'Monthly content calendar & creative art direction',
      '12–20 custom reels, carousels, and LinkedIn executive posts',
      'Hashtag/topic positioning & community DM engagement workflows',
      'Monthly audience growth and conversion attribution review',
    ],
    targetBusinesses: 'Consumer lifestyle brands, founders, personal brands, hospitality, and B2B teams.',
    imageUrl: STUDIO_IMAGES.portfolioSocial,
    status: 'active',
    displayOrder: 2,
  },
  {
    id: 'svc_content',
    title: 'Content Creation',
    slug: 'content-creation',
    summary:
      'Conversion-focused copywriting, case studies, and visual brand storytelling that earn buyer trust.',
    description:
      'Great distribution fails without sharp messaging. Our editorial and design unit crafts landing page copy, customer case studies, whitepapers, and campaign creatives grounded in real customer research.',
    deliverableMetric: '+48% Landing Page Scroll-to-Lead Conversion',
    benefits: [
      'Messaging clarity that articulates your value in under 5 seconds',
      'Reusable sales assets that help close inbound leads faster',
      'Search-optimized long-form articles that establish category authority',
      'Higher click-through rates across paid and organic campaigns',
    ],
    includedItems: [
      'Brand messaging hierarchy & tone-of-voice playbook',
      'High-converting landing page & email sequence copywriting',
      '4–8 researched SEO blog articles or case studies monthly',
      'Video scripting and ad hook creative briefs',
    ],
    targetBusinesses: 'Startups launching new products, consulting firms, and growing B2B/D2C companies.',
    imageUrl: '',
    status: 'active',
    displayOrder: 3,
  },
  {
    id: 'svc_webdev',
    title: 'Website Development',
    slug: 'website-development',
    summary:
      'Fast, responsive, conversion-engineered web experiences built with clean modern engineering.',
    description:
      'Your website is your highest-leverage sales asset. We design and engineer custom React, Next.js, and e-commerce storefronts with sub-second load times, crisp typography, and frictionless lead capture.',
    deliverableMetric: '98+ Lighthouse Performance & +62% Form Submissions',
    benefits: [
      'Mobile-first speed that reduces bounce rates from paid ads',
      'Conversion-focused page flows guiding visitors directly to action',
      'Clean technical SEO structure built into every route and heading',
      'Reliable cloud hosting, forms, and WhatsApp/CRM integrations',
    ],
    includedItems: [
      'Custom UI/UX wireframing and responsive design system',
      'React / Next.js or storefront engineering with clean accessibility',
      'Lead capture forms, analytics pixels, and WhatsApp routing',
      'Post-launch performance testing and 30-day optimization support',
    ],
    targetBusinesses: 'Businesses outgrowing generic templates, SaaS teams, and D2C storefronts.',
    imageUrl: STUDIO_IMAGES.portfolioEcommerce,
    status: 'active',
    displayOrder: 4,
  },
  {
    id: 'svc_paid_ads',
    title: 'Paid Advertising',
    slug: 'paid-advertising',
    summary:
      'Disciplined Google Search, Meta, and LinkedIn media buying focused strictly on net-positive ROAS.',
    description:
      'We eliminate wasted ad spend through granular audience segmentation, weekly creative testing sprints, and server-side conversion tracking across Meta, Google Ads, and LinkedIn.',
    deliverableMetric: '3.4x Average Blended Return on Ad Spend',
    benefits: [
      'Immediate pipeline velocity while organic SEO compounds',
      'Strict cost-per-lead controls with daily budget pacing',
      'Continuous ad creative iteration to prevent audience fatigue',
      'Clear revenue attribution showing which ads drive real customers',
    ],
    includedItems: [
      'Google Search, Shopping & Performance Max campaign architecture',
      'Meta & LinkedIn ad creative production and split-testing',
      'Server-side Conversion API & UTM event tracking setup',
      'Weekly CPA, CAC, and ROAS optimization reports',
    ],
    targetBusinesses: 'E-commerce brands, high-ticket service firms, clinics, and funded startups.',
    imageUrl: STUDIO_IMAGES.portfolioSaas,
    status: 'active',
    displayOrder: 5,
  },
  {
    id: 'svc_ai_marketing',
    title: 'AI-Powered Marketing',
    slug: 'ai-powered-marketing',
    summary:
      'Automated lead qualification, predictive audience scoring, and personalized lifecycle workflows.',
    description:
      'We integrate practical AI systems into your marketing stack—accelerating creative iteration, automating CRM enrichment, and personalizing email and WhatsApp follow-up without losing human brand nuance.',
    deliverableMetric: '65% Faster Campaign Production & Lead Response',
    benefits: [
      'Instant 24/7 response to visitor questions and lead qualification',
      'Higher lead-to-meeting conversion via automated follow-up sequences',
      'Rapid ad variation testing powered by structured performance data',
      'Leaner marketing operations without expanding headcount',
    ],
    includedItems: [
      'Custom AI website customer assistant & lead capture routing',
      'Automated WhatsApp & email nurture workflows',
      'Lead scoring rules and CRM pipeline enrichment',
      'AI-assisted creative testing and performance summary dashboards',
    ],
    targetBusinesses: 'Growth-stage startups, high-volume lead businesses, and lean marketing teams.',
    imageUrl: '',
    status: 'active',
    displayOrder: 6,
  },
];

export const DEFAULT_PORTFOLIO: PortfolioProject[] = [
  {
    id: 'prj_aurora_home',
    title: 'Omnichannel Storefront & Shopping Scale',
    clientName: 'Aurora Home Living',
    category: 'Web Development',
    outcomeMetric: '+215% Online Revenue in 5 Months',
    description:
      'Rebuilt Aurora Home’s storefront from a slow legacy theme into a custom mobile-first shopping experience paired with Google Shopping and Meta retargeting funnels.',
    challenge:
      'Aurora Home suffered from a 5.4-second mobile page load time and a 74% cart abandonment rate, causing paid social traffic to convert poorly.',
    strategy:
      'We engineered a sub-second responsive product experience, simplified checkout to two steps, and segmented Meta dynamic catalog ads by high-margin categories.',
    execution:
      'Deployed a custom React storefront, rebuilt product taxonomy with structured JSON-LD schema, and launched 14 studio product creatives across Meta and Google Shopping.',
    isDemo: true,
    imageUrl: STUDIO_IMAGES.portfolioEcommerce,
    featured: true,
  },
  {
    id: 'prj_nexus_saas',
    title: 'B2B Pipeline & Paid Search Engine',
    clientName: 'Kinetix Cloud Analytics',
    category: 'Paid Ads',
    outcomeMetric: '3.8x Pipeline ROAS · -38% CAC',
    description:
      'Restructured high-intent Google Search campaigns and built dedicated demo landing pages with automated CRM routing, lowering cost per qualified demo by 38%.',
    challenge:
      'Broad-match Google Ads and generic homepage traffic were burning monthly budget on student and non-buyer clicks with minimal demo bookings.',
    strategy:
      'Isolated bottom-of-funnel competitor and integration search terms, paired each ad group with intent-matched comparison landing pages.',
    execution:
      'Implemented server-side conversion tracking, pruned 400+ negative keywords weekly, and integrated instant calendar booking directly on landing pages.',
    isDemo: true,
    imageUrl: STUDIO_IMAGES.portfolioSaas,
    featured: true,
  },
  {
    id: 'prj_verve_social',
    title: 'Visual Identity & Social Launch System',
    clientName: 'Verve Studio Collective',
    category: 'Social Media',
    outcomeMetric: '1.9M Organic Reach in 90 Days',
    description:
      'Created a cohesive modular social grid, founder storytelling cadence, and short-form video playbook that scaled inbound partnership enquiries across India and Singapore.',
    challenge:
      'Verve lacked a consistent visual language and posted sporadically without a repeatable content format or clear call-to-action.',
    strategy:
      'Designed a three-pillar editorial matrix—behind-the-craft reels, breakdown carousels, and founder point-of-view posts—anchored around weekly lead magnets.',
    execution:
      'Produced a complete design system, scripted 36 short-form videos, and implemented DM keyword automation to qualify partnership enquiries.',
    isDemo: true,
    imageUrl: STUDIO_IMAGES.portfolioSocial,
    featured: true,
  },
  {
    id: 'prj_medcore_seo',
    title: 'Regional Healthcare Search Authority',
    clientName: 'MedCore Diagnostics',
    category: 'SEO',
    outcomeMetric: '+178% Organic Appointment Bookings',
    description:
      'Executed technical schema cleanup, city-specific service pages, and medical editorial hubs that secured top-3 Google positions across 42 high-intent diagnostic terms.',
    challenge:
      'Patients searching for local diagnostic tests found aggregator directories instead of MedCore’s own booking pages.',
    strategy:
      'Built localized clinic landing pages with MedicalClinic schema and authoritative physician-reviewed prep guides.',
    execution:
      'Fixed 280+ crawl/canonical errors, optimized Google Business Profiles across 9 locations, and published 24 structured diagnostic guides.',
    isDemo: true,
    imageUrl: '',
    featured: false,
  },
  {
    id: 'prj_finpulse_ai',
    title: 'Automated Lifecycle & Lead Nurture',
    clientName: 'FinPulse Advisory',
    category: 'AI Marketing',
    outcomeMetric: '2.6x Demo Show-Up Rate',
    description:
      'Deployed instant WhatsApp and email qualification workflows with dynamic intent scoring, cutting sales response latency from 4 hours to under 90 seconds.',
    challenge:
      'Advisors followed up manually hours after form submissions, resulting in cold prospects and missed consultation slots.',
    strategy:
      'Connected website forms to an AI-assisted qualification assistant and automated calendar confirmation reminders on WhatsApp.',
    execution:
      'Built multi-step intake scoring, instant personalised welcome messages, and pre-call briefing packets delivered automatically.',
    isDemo: true,
    imageUrl: '',
    featured: false,
  },
  {
    id: 'prj_craft_content',
    title: 'Editorial Authority & Conversion Copy',
    clientName: 'CraftRoast Specialty',
    category: 'Content',
    outcomeMetric: '+54% Subscription Checkout Rate',
    description:
      'Overhauled product storytelling, retention email sequences, and educational brewing guides to convert one-time buyers into recurring coffee subscribers.',
    challenge:
      'Strong first-time orders failed to convert into predictable monthly subscriptions due to unclear tasting notes and weak post-purchase follow-up.',
    strategy:
      'Rewrote product pages around flavor profiles and roast cadence, supported by a 5-part post-delivery email onboarding flow.',
    execution:
      'Published interactive brew guides, restructured subscription comparison copy, and ran A/B headline tests across top SKUs.',
    isDemo: true,
    imageUrl: '',
    featured: false,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'tst_rohan_mehta',
    clientName: 'Rohan Mehta',
    role: 'Co-Founder & CEO',
    businessName: 'Kinetix Cloud Analytics',
    quote:
      'Before LeadSparks, our paid search budget was bringing clicks that never booked demos. Within 90 days they rebuilt our landing pages and search intent structure, cutting cost per qualified demo by 38%.',
    outcome: '38% lower cost per qualified demo',
    rating: 5,
    approved: true,
  },
  {
    id: 'tst_ananya_kapoor',
    clientName: 'Ananya Kapoor',
    role: 'Founder',
    businessName: 'Aurora Home Living',
    quote:
      'LeadSparks redesigned our entire storefront and aligned our Meta catalog campaigns with actual margin winners. Revenue more than doubled in five months without inflating ad spend.',
    outcome: '+215% online revenue in 5 months',
    rating: 5,
    approved: true,
  },
  {
    id: 'tst_david_lin',
    clientName: 'David Lin',
    role: 'Head of Growth',
    businessName: 'Verve Studio Collective',
    quote:
      'What sets LeadSparks apart is clarity. Every sprint comes with creative rationale, clean execution, and transparent attribution so we always know which channel is driving real pipeline.',
    outcome: '1.9M organic reach in one quarter',
    rating: 5,
    approved: true,
  },
  {
    id: 'tst_priya_nair',
    clientName: 'Dr. Priya Nair',
    role: 'Managing Director',
    businessName: 'MedCore Diagnostics',
    quote:
      'Our clinics struggled to rank outside paid ads. LeadSparks fixed our site architecture and local SEO presence, and organic appointment bookings now outpace paid channels.',
    outcome: '+178% organic appointment bookings',
    rating: 5,
    approved: true,
  },
];

export const DEFAULT_BLOG_POSTS: BlogPostItem[] = [
  {
    id: 'blog_seo_intent_2026',
    title: 'How High-Intent SEO Outperforms Broad Traffic for Startups',
    slug: 'high-intent-seo-for-startups',
    category: 'SEO',
    excerpt:
      'Why targeting 50 commercial comparison and solution keywords beats chasing 50,000 top-of-funnel blog clicks.',
    content:
      'Most early-stage startups measure SEO success by raw organic sessions. Yet 10,000 informational visitors rarely convert into demos if they are still weeks away from buying.\n\nAt LeadSparks, we flip the traditional SEO calendar upside down. In Month 1, we focus exclusively on bottom-of-funnel architecture: comparison pages, industry-specific landing pages, local authority schemas, and technical speed fixes.\n\nOnce commercial pages begin capturing high-intent pipeline, we expand outward into supporting editorial clusters that reinforce topical authority and lower your blended cost per acquisition over time.',
    readTimeMinutes: 5,
    authorName: 'LeadSparks Strategy Team',
    published: true,
  },
  {
    id: 'blog_ai_lead_response',
    title: 'Cutting Lead Response Time Under 90 Seconds With AI Workflows',
    slug: 'ai-lead-response-workflows',
    category: 'AI Strategy',
    excerpt:
      'Practical ways small businesses combine AI assistants, WhatsApp routing, and CRM scoring to double consultation bookings.',
    content:
      'Speed-to-lead remains one of the highest-leverage conversion multipliers in digital marketing. Prospects who enquire across multiple agencies typically book with the first team that gives them a clear, helpful response.\n\nInstead of replacing human strategists, smart AI workflows handle instant triage: answering baseline pricing and timeline questions, capturing project context, and offering immediate calendar slots or WhatsApp escalation.\n\nWhen implemented thoughtfully, your sales team starts every discovery call with complete context rather than chasing cold form submissions.',
    readTimeMinutes: 4,
    authorName: 'LeadSparks Automation Desk',
    published: true,
  },
  {
    id: 'blog_roas_creative_testing',
    title: 'Creative Testing Frameworks That Stabilize Meta & Google ROAS',
    slug: 'creative-testing-frameworks-roas',
    category: 'Paid Media',
    excerpt:
      'A repeatable two-week sprint structure for testing hooks, proof angles, and landing page variations without wasting budget.',
    content:
      'Rising ad auction CPMs make creative fatigue the number-one threat to paid media profitability. Running one static campaign set for months guarantees declining click-through rates.\n\nWe organize ad testing into disciplined two-week sprints: 70% of budget stays in proven winning ad sets, while 30% tests distinct messaging hooks—pain-point agitation, customer proof, and direct product demonstrations.\n\nWinning hooks graduate into evergreen scaling campaigns, keeping blended return on ad spend predictable even as spend scales.',
    readTimeMinutes: 6,
    authorName: 'LeadSparks Performance Unit',
    published: true,
  },
];

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'pkg_starter',
    audienceTitle: 'For local businesses & early startups',
    name: 'Starter Growth',
    monthlyUsd: '$650',
    monthlyInr: '₹49,000',
    summary:
      'Establish search visibility, clean conversion tracking, and consistent monthly lead flow on one primary channel.',
    deliverables: [
      '1 core channel (Technical SEO or Social Media)',
      'Landing page conversion audit & copy refresh',
      'Google Analytics 4 & WhatsApp lead tracking',
      'Monthly strategy review & KPI report',
    ],
    recommendedService: 'Search Engine Optimization',
  },
  {
    id: 'pkg_scale',
    audienceTitle: 'For growing D2C & B2B brands',
    name: 'Scale Engine',
    monthlyUsd: '$1,450',
    monthlyInr: '₹1,15,000',
    summary:
      'Combine compounding organic search with disciplined Paid Ads or Social creative sprints to accelerate pipeline.',
    featured: true,
    deliverables: [
      '2 integrated channels (SEO + Paid Ads or Social Media)',
      'Bi-weekly ad creative & copy testing sprints',
      'Server-side conversion tracking & CRM routing',
      'Dedicated strategist with bi-weekly growth calls',
    ],
    recommendedService: 'Paid Advertising',
  },
  {
    id: 'pkg_ai_partner',
    audienceTitle: 'For scaling teams seeking full-funnel velocity',
    name: 'Full-Funnel AI Partner',
    monthlyUsd: '$2,800',
    monthlyInr: '₹2,25,000',
    summary:
      'Your complete outsourced growth unit uniting web engineering, multi-channel media, content, and AI automation.',
    deliverables: [
      'All core disciplines: SEO, Paid Ads, Content & Web CRO',
      'Custom AI lead assistant & WhatsApp nurture flows',
      'Weekly experimentation sprints & live KPI dashboard',
      'Priority engineering & landing page build support',
    ],
    recommendedService: 'AI-Powered Marketing',
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    question: 'How quickly can LeadSparks launch our first campaign?',
    answer:
      'Once we complete our kickoff discovery call and account access checklist, initial technical audits, tracking verification, and first campaign launches typically go live within 10 to 14 business days.',
  },
  {
    question: 'Do we retain ownership of our ad accounts, website code, and analytics?',
    answer:
      'Yes, 100%. Every ad account, Google Analytics property, domain, and custom codebase we build or manage remains directly under your business ownership from day one.',
  },
  {
    question: 'How long does Search Engine Optimization (SEO) take to show measurable results?',
    answer:
      'Technical fixes and local Google Business optimizations often lift impressions within 4–6 weeks, while competitive commercial keyword rankings and compounding organic lead growth typically accelerate between months 3 and 6.',
  },
  {
    question: 'Can we start with a single service before committing to a full-funnel package?',
    answer:
      'Absolutely. Many clients begin with a focused Website Development sprint, a Paid Advertising audit, or Starter SEO package and expand into multi-channel retainers once ROI is proven.',
  },
  {
    question: 'What is included in the Free SEO & Website Audit?',
    answer:
      'Our strategists review your Core Web Vitals speed, on-page search structure, mobile conversion friction, and top competitor keyword gaps—delivering an actionable 5-point priority checklist within 48 business hours.',
  },
  {
    question: 'Do you work with businesses outside India?',
    answer:
      'Yes. While our team operates across major Indian tech hubs, we actively partner with startups, e-commerce stores, and service businesses in North America, the UK, Singapore, and the Middle East.',
  },
];
