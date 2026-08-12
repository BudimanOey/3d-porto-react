import portfolio from '../content/portfolio.json';
import type { PortfolioContent } from '../content/types';

export const content = portfolio as unknown as PortfolioContent;
export const tokens = content.tokens;

export const nodeColor = (key: keyof typeof tokens.nodeColors) => tokens.nodeColors[key];
