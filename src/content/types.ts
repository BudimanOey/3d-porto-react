export type NodeColorKey = 'COOL' | 'WARM' | 'PALE' | 'MID' | 'DOCK';

export interface Identity {
  name: string;
  role: string;
  location: string;
  email: string;
  links: {
    github: string;
    linkedin: string;
    resume: string;
  };
}

export interface ProofStat {
  v: string;
  k: string;
}

export interface HeroContent {
  headline: string;
  headlineAccentWord: string;
  sub: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  canvasCaption: string;
  proof: ProofStat[];
}

export interface WorkMetric {
  k: string;
  v: string;
}

export interface WorkItem {
  num: string;
  kind: string;
  tint: NodeColorKey;
  title: string;
  body: string;
  metrics: WorkMetric[];
  tags: string[];
}

export interface WorkContent {
  heading: string;
  note: string;
  items: WorkItem[];
}

export interface StackTier {
  label: string;
  tint: NodeColorKey;
  items: string[];
}

export interface StackContent {
  heading: string;
  body: string;
  link: { label: string; href: string };
  tiers: StackTier[];
}

export interface PathItem {
  when: string;
  tint: NodeColorKey;
  title: string;
  org: string;
  body: string;
}

export interface PathContent {
  heading: string;
  items: PathItem[];
}

export interface ContactContent {
  kicker: string;
  heading: string;
}

export interface HomeContent {
  hero: HeroContent;
  work: WorkContent;
  stack: StackContent;
  path: PathContent;
  contact: ContactContent;
}

export type NodeShape = 'client' | 'cdn' | 'lb' | 'gate' | 'stack' | 'drum';

export interface TraceNode {
  id: string;
  label: string;
  tech: string;
  pos: [number, number, number];
  color: NodeColorKey;
  stage: number;
  shape: NodeShape;
}

export interface Stage {
  kicker: string;
  title: string;
  body: string;
  align: 'center' | 'flex-start' | 'flex-end';
}

export type Edge = [string, string];

export interface TraceRequestContent {
  wordmark: string;
  backLink: { label: string; href: string };
  statusPrefix: string;
  scrollHint: string;
  stages: Stage[];
  nodes: TraceNode[];
  requestEdges: Edge[];
  platformEdges: Edge[];
  cameraKeyframes: [number, number, number, number, number, number][];
}

export interface Tokens {
  nodeColors: Record<NodeColorKey, string>;
  accent: string;
  accentOptions: string[];
  text: { primary: string; secondary: string; muted: string; link: string };
  surface: {
    card: string;
    cardHover: string;
    cardInner: string;
    hairline: string;
    chipBorder: string;
  };
  skyGradient: string;
  traceRequestVignette: string;
  fonts: { display: string; mono: string };
  type: Record<string, string>;
}

export interface PortfolioContent {
  identity: Identity;
  home: HomeContent;
  traceRequest: TraceRequestContent;
  tokens: Tokens;
}
