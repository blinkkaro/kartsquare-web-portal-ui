/** Copy for /pricing. Prices are the owner's. No ratings, counts, "verified" or competitor figures: none are backed by data. */
export const PRICING_UPDATED_ISO = "2026-12-09";
export const PRICING_UPDATED_LABEL = "9 December 2026";

export interface Plan {
  id: string;
  name: string;
  tagline: string;
  amount: number;
  unit: string;
  note: string;
  perks: string[];
  cta: string;
  featured?: boolean;
  badge?: string;
}

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free month",
    tagline: "Try Kartsquare with no payment.",
    amount: 0,
    unit: "for 1 month",
    note: "Your first month, on us.",
    perks: [
      "Business profile page",
      "List your services",
      "Post photos and reels",
      "Receive enquiries",
    ],
    cta: "Start free month",
    badge: "Start here",
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "Keep your listing live after the free month.",
    amount: 6000,
    unit: "for 3 months",
    note: "Works out to ₹2,000 a month.",
    perks: [
      "Everything in the free month",
      "Bookings and schedule dashboard",
      "Working hours and availability",
      "Performance analytics",
    ],
    cta: "Get Growth",
    featured: true,
    badge: "After free month",
  },
  {
    id: "listing",
    name: "Platform listing",
    tagline: "Get your business onto the platform.",
    amount: 1000,
    unit: "listing fee",
    note: "Charged for the listing itself.",
    perks: [
      "Your business on Kartsquare",
      "Shareable mini-website link",
      "Found in city and category search",
      "Contact options you choose",
    ],
    cta: "List my business",
  },
];

export const PRICE_TABLE = [
  { plan: "Free month", price: "₹0", covers: "First month", monthly: "₹0" },
  { plan: "Growth", price: "₹6,000", covers: "3 months", monthly: "₹2,000" },
  { plan: "Platform listing", price: "₹1,000", covers: "Listing fee", monthly: "Not monthly" },
] as const;

/** Self-contained answer block (GEO): reads on its own when an AI answer or snippet quotes it. */
export const DEFINITION = {
  q: "What is a Kartsquare business listing?",
  a: "A Kartsquare business listing puts your service business in front of people in Jaipur who are looking for it. Kartsquare is a local-services marketplace: customers describe what they need, compare providers nearby and contact them. Your listing gives you a public profile page, a list of your services, photos and reels of your work, and a dashboard for enquiries, bookings and working hours. Your first month is free. After that, Growth costs ₹6,000 for three months, which is ₹2,000 a month. The platform listing fee is ₹1,000. Nothing is sent to a customer who has not asked for it.",
} as const;

export const AUDIENCE = [
  "Electricians and plumbers",
  "AC repair and appliance service",
  "Salons and beauty",
  "Packers and movers",
  "Photographers and event services",
  "Suppliers and B2B sellers",
] as const;

export const STEPS = [
  { title: "Create your account", body: "Sign up as a service provider or supplier." },
  {
    title: "Add your business",
    body: "Enter business details, your services, photos and working hours.",
  },
  {
    title: "Go live",
    body: "Your profile appears for customers searching in your city and category.",
  },
] as const;

export const FAQ = [
  {
    q: "How much does it cost to list my business on Kartsquare?",
    a: "Your first month is free. After that, Growth is ₹6,000 for three months, which is ₹2,000 a month. The platform listing fee is ₹1,000.",
  },
  {
    q: "What do I get in the free month?",
    a: "A business profile page, your list of services, photo and reel posts, and enquiries from people nearby, for one month and without payment.",
  },
  {
    q: "What happens after the free month ends?",
    a: "To keep your listing live you take the Growth plan: ₹6,000 for three months.",
  },
  {
    q: "What is the platform listing fee?",
    a: "It is ₹1,000 and is the fee for listing your business on the Kartsquare platform.",
  },
  {
    q: "Which businesses can list on Kartsquare?",
    a: "Local service providers such as electricians, AC repair, salons, packers and movers and photographers, and suppliers who sell products. Kartsquare starts in Jaipur.",
  },
  {
    q: "Does Kartsquare charge a commission on my jobs?",
    a: "This page lists only the three prices above. Ask us at contact-us if you need more detail before you start.",
  },
  {
    q: "Will Kartsquare contact my customers?",
    a: "No. Outreach is opt-in only, so nothing is sent to anyone who has not asked for it.",
  },
  {
    q: "How do customers find my business?",
    a: "Through search and category pages for your city, your public profile link, and Kart AI, where customers describe what they need in plain words.",
  },
] as const;
