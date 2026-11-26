export type SectorId = "telecom" | "cloud" | "consultancy" | "fintech";
export type IconName = SectorId | "arrow" | "chevron" | "check" | "menu" | "close" | "globe" | "pause" | "play" | "spark" | "shield";
export type Service = {
  slug: string;
  title: string;
  group: string;
  description: string;
  features: string[];
};
export type Sector = {
  id: SectorId;
  number: string;
  name: string;
  shortName: string;
  tagline: string;
  headline: string;
  description: string;
  summary: string;
  tags: string[];
  services: Service[];
};

export const sectors: Sector[] = [
  {
    id: "telecom", number: "01", name: "Telecom", shortName: "Telecom",
    tagline: "Every connection. More possibility.",
    headline: "Connections that mean business.",
    description: "From the SIM in your phone to the network behind your enterprise. Bring people, devices and places together with connectivity built around you.",
    summary: "People. Devices. Businesses. Better connected.",
    tags: ["IoT & M2M", "Mobility", "Business internet"],
    services: [
      { slug: "consumer-plans", title: "Consumer postpaid plans", group: "Postpaid mobility", description: "Find a postpaid connection that fits your everyday calls, data and travel.", features: ["Discuss individual and family requirements", "Compare available data and calling allowances", "Review roaming, billing and porting options"] },
      { slug: "enterprise-mobility", title: "Enterprise mobility", group: "Postpaid mobility", description: "Keep your team connected with business mobile connections and a clear approach to account management.", features: ["Team connection and data requirements", "Business billing and onboarding coordination", "New connections and number portability"] },
      { slug: "vanity-numbers", title: "Vanity numbers", group: "Postpaid mobility", description: "Make your business easier to remember with a distinctive mobile number, subject to availability.", features: ["Share a preferred pattern or number", "Check operator inventory and availability", "Confirm pricing and KYC before activation"] },
      { slug: "sip-pri", title: "SIP trunks & PRI lines", group: "Business voice", description: "Connect your business phone system to the conversations that matter.", features: ["Assess concurrent calling capacity", "Review PBX compatibility and integration", "Plan number migration and service activation"] },
      { slug: "iot-m2m", title: "IoT & M2M SIMs", group: "Connected devices", description: "Connect your fleet, meters, equipment and devices with an IoT connectivity plan suited to your deployment.", features: ["Device, coverage and data-use assessment", "SIM provisioning and rollout planning", "Connectivity for telemetry and machine-to-machine use"] },
      { slug: "toll-free", title: "Toll-free numbers", group: "Cloud telephony", description: "Give customers a straightforward way to reach your business through a dedicated toll-free number.", features: ["Number availability and setup guidance", "Call routing requirements", "Usage and commercial review"] },
      { slug: "cloud-telephony", title: "Cloud telephony services", group: "Cloud telephony", description: "Bring incoming calls, IVR and business conversations into a connected telephony setup.", features: ["IVR and call-flow planning", "Team routing and reporting requirements", "Integration and deployment consultation"] },
      { slug: "broadband", title: "Broadband", group: "Internet services", description: "Find the right internet connection for your home office, workplace or growing team.", features: ["Location-based feasibility check", "Bandwidth and usage assessment", "Available plans and installation guidance"] },
      { slug: "leased-lines", title: "Internet leased lines", group: "Internet services", description: "Explore dedicated connectivity for business-critical workloads and multiple locations.", features: ["Site feasibility and bandwidth planning", "Discuss available service-level commitments", "Implementation and last-mile coordination"] }
    ]
  },
  {
    id: "cloud", number: "02", name: "Cloud Services", shortName: "Cloud",
    tagline: "Built for your next big thing.",
    headline: "Your ambition. Without the ceiling.",
    description: "Move from what is possible to what is next. Explore cloud infrastructure and everyday collaboration tools with guidance that keeps your business needs at the centre.",
    summary: "More agility. Less complexity. Room to grow.",
    tags: ["AWS", "Google Cloud", "Google Workspace"],
    services: [
      { slug: "aws", title: "Amazon Web Services", group: "Cloud platforms", description: "Plan an AWS environment around your workloads, budget and operational needs.", features: ["Compute, storage and workload discovery", "Migration and architecture planning", "Usage-based cost and support review"] },
      { slug: "google-cloud", title: "Google Cloud", group: "Cloud platforms", description: "Explore Google Cloud infrastructure for applications, data and connected operations.", features: ["Workload and platform assessment", "Cloud migration and deployment planning", "Access, cost and ongoing operations guidance"] },
      { slug: "google-workspace", title: "Google Workspace", group: "Productivity", description: "Bring business email, documents, meetings and teamwork together. Formerly known as G Suite.", features: ["Business email and domain setup planning", "Compare current Workspace editions", "User onboarding and migration requirements"] },
      { slug: "cloud-advisory", title: "Cloud planning & migration", group: "Cloud advisory", description: "Create a practical path from your current infrastructure to a cloud-ready business.", features: ["Current systems and dependency review", "Migration sequencing and risk planning", "Budget, governance and handover discussion"] }
    ]
  },
  {
    id: "consultancy", number: "03", name: "Consultancy", shortName: "Consultancy",
    tagline: "Great people. Greater potential.",
    headline: "The right people change everything.",
    description: "Build stronger teams and brighter careers. Connect talent, training and business needs with a practical, people-first approach.",
    summary: "Connecting the right talent to the right opportunity.",
    tags: ["Job placements", "Career training", "Advisory"],
    services: [
      { slug: "job-placements", title: "Job placements", group: "Talent", description: "Connect hiring requirements with candidates looking for their next opportunity.", features: ["Role and candidate requirement discovery", "Candidate sourcing and interview coordination", "Hiring-process and onboarding guidance"] },
      { slug: "placement-training", title: "Placement training", group: "Training", description: "Prepare for your next career step with focused guidance and job-readiness training.", features: ["CV and interview preparation", "Communication and workplace readiness", "Training scoped to target roles"] },
      { slug: "business-advisory", title: "Business advisory", group: "Advisory", description: "Turn an operational challenge into a clear, actionable brief.", features: ["Discuss your business challenge", "Define the right scope and expertise", "Agree deliverables and a practical next step"] }
    ]
  },
  {
    id: "fintech", number: "04", name: "Banking & Fintech", shortName: "Banking & Fintech",
    tagline: "A clearer path to your financial goals.",
    headline: "Move forward. With more clarity.",
    description: "Understand your options for loans, insurance and credit cards, with a guided enquiry journey built around your needs.",
    summary: "Financial choices, made easier to navigate.",
    tags: ["Loans", "Insurance", "Credit cards"],
    services: [
      { slug: "two-wheeler-loans", title: "Two-wheeler loans", group: "Loans", description: "Explore financing options for your next two-wheeler.", features: ["Vehicle and funding requirement discussion", "Review lender eligibility and documentation", "Compare available tenure, fees and repayments"] },
      { slug: "four-wheeler-loans", title: "Four-wheeler loans", group: "Loans", description: "Take a considered approach to financing your next car.", features: ["Share your vehicle and budget preferences", "Review available lender terms", "Understand down payment and repayment commitments"] },
      { slug: "personal-loans", title: "Personal loans", group: "Loans", description: "Understand personal financing options before you make a commitment.", features: ["Discuss the amount and intended tenure", "Review lender eligibility requirements", "Understand interest, fees and total repayment"] },
      { slug: "insurance", title: "Insurance", group: "Protection", description: "Start with the protection you need and explore suitable policy options.", features: ["Identify your coverage requirements", "Review exclusions, premiums and policy terms", "Discuss the insurer's application process"] },
      { slug: "credit-cards", title: "Credit cards", group: "Everyday finance", description: "Explore credit card options against your spending needs and repayment preferences.", features: ["Compare relevant benefits and annual fees", "Understand interest and repayment terms", "Review issuer eligibility before applying"] }
    ]
  }
];

export function getSector(id: string) {
  return sectors.find((sector) => sector.id === id);
}

export function enquiryHref(sector: SectorId, service?: string) {
  const params = new URLSearchParams({ sector });
  if (service) params.set("service", service);
  return `/contact?${params.toString()}`;
}

export const financialNotice = "Financial products are subject to the provider's eligibility criteria, approval, availability and terms. IK Dynamic Connect is not presented as a bank, lender, insurer or regulated financial adviser. Provider relationships and authorisations must be confirmed before any application. No approval or return is guaranteed.";
