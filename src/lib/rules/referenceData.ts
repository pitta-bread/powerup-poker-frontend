import type { PlayingCard, PowerUp } from '../api/types';

export interface PowerUpCodexEntry {
  key: PowerUp;
  slug: string;
  name: string;
  deckCount: number;
  deckTotal: number;
  needsTarget: boolean;
  shortDesc: string;
  fullRule: string;
  edgeCase: string;
}

export const POWERUP_CODEX: PowerUpCodexEntry[] = [
  {
    key: 'IncreaseRank',
    slug: 'increase-rank',
    name: 'Increase Rank',
    deckCount: 5,
    deckTotal: 20,
    needsTarget: true,
    shortDesc: '+1 rank to a chosen hole card',
    fullRule:
      'Choose 1 of your 2 hole cards. Its rank increases by 1 while keeping the same suit (e.g. K♠ → A♠). Can create duplicate cards and even Five of a Kind!',
    edgeCase: 'An Ace stays an Ace (no wrap-around).',
  },
  {
    key: 'DecreaseRank',
    slug: 'decrease-rank',
    name: 'Decrease Rank',
    deckCount: 5,
    deckTotal: 20,
    needsTarget: true,
    shortDesc: '-1 rank to a chosen hole card',
    fullRule:
      'Choose 1 of your 2 hole cards. Its rank decreases by 1 while keeping the same suit (e.g. 6♥ → 5♥). Great for completing straights, pairs, or quads.',
    edgeCase: 'A Two (2) stays a Two (no wrap-around).',
  },
  {
    key: 'AutoAce',
    slug: 'auto-ace',
    name: 'Auto-Ace',
    deckCount: 2,
    deckTotal: 20,
    needsTarget: true,
    shortDesc: 'Upgrade a chosen hole card to an Ace',
    fullRule:
      'Choose 1 of your 2 hole cards. Its rank immediately transforms into an Ace of the same suit (e.g. 7♦ → A♦).',
    edgeCase: 'Targeting an Ace leaves it as an Ace.',
  },
  {
    key: 'PocketPair',
    slug: 'pocket-pair',
    name: 'Pocket Pair',
    deckCount: 2,
    deckTotal: 20,
    needsTarget: true,
    shortDesc: 'Match your chosen card from the deck',
    fullRule:
      'Choose the hole card you want to keep. Your other hole card is swapped with the first remaining card of the same rank found in the deck (different suit).',
    edgeCase:
      'If no matching-rank cards remain in the deck (all dealt or on board), your hand stays unchanged.',
  },
  {
    key: 'ReDeal',
    slug: 're-deal',
    name: 'Re-Deal',
    deckCount: 6,
    deckTotal: 20,
    needsTarget: false,
    shortDesc: 'Discard both hole cards & draw 2 fresh ones',
    fullRule:
      'No target card required. Discards both of your hole cards and draws 2 brand-new cards from the top of the deck.',
    edgeCase: 'Always replaces both hole cards simultaneously.',
  },
];

export const POWERUP_BY_KEY: Record<PowerUp, PowerUpCodexEntry> = Object.fromEntries(
  POWERUP_CODEX.map((e) => [e.key, e]),
) as Record<PowerUp, PowerUpCodexEntry>;

export interface HandRankingTier {
  rankNumber: number;
  name: string;
  badge?: string;
  description: string;
  example: PlayingCard[];
  highlight?: 'five-of-a-kind' | 'royal' | 'wheel';
}

export const HAND_RANKINGS_LADDER: HandRankingTier[] = [
  {
    rankNumber: 1,
    name: 'Five of a Kind',
    badge: 'POWER-UP SPECIAL',
    description: 'Five cards of the same rank — possible via rank-mutating Power-Ups. Beats everything!',
    highlight: 'five-of-a-kind',
    example: [
      { rank: 'Ace', suit: 'Spades' },
      { rank: 'Ace', suit: 'Hearts' },
      { rank: 'Ace', suit: 'Diamonds' },
      { rank: 'Ace', suit: 'Clubs' },
      { rank: 'Ace', suit: 'Spades' },
    ],
  },
  {
    rankNumber: 2,
    name: 'Straight Flush / Royal Flush',
    badge: 'ROYAL = A-HIGH',
    description: 'Five sequential cards of the same suit. Ace-high (10-J-Q-K-A) is a Royal Flush.',
    highlight: 'royal',
    example: [
      { rank: 'Ten', suit: 'Spades' },
      { rank: 'Jack', suit: 'Spades' },
      { rank: 'Queen', suit: 'Spades' },
      { rank: 'King', suit: 'Spades' },
      { rank: 'Ace', suit: 'Spades' },
    ],
  },
  {
    rankNumber: 3,
    name: 'Four of a Kind',
    description: 'Four cards of the same rank plus the highest remaining kicker.',
    example: [
      { rank: 'Queen', suit: 'Spades' },
      { rank: 'Queen', suit: 'Hearts' },
      { rank: 'Queen', suit: 'Diamonds' },
      { rank: 'Queen', suit: 'Clubs' },
      { rank: 'King', suit: 'Hearts' },
    ],
  },
  {
    rankNumber: 4,
    name: 'Full House',
    description: 'Three of a kind combined with a pair.',
    example: [
      { rank: 'King', suit: 'Spades' },
      { rank: 'King', suit: 'Hearts' },
      { rank: 'King', suit: 'Diamonds' },
      { rank: 'Seven', suit: 'Clubs' },
      { rank: 'Seven', suit: 'Spades' },
    ],
  },
  {
    rankNumber: 5,
    name: 'Flush',
    description: 'Any five cards of the same suit, not in sequence.',
    example: [
      { rank: 'Ace', suit: 'Hearts' },
      { rank: 'Jack', suit: 'Hearts' },
      { rank: 'Nine', suit: 'Hearts' },
      { rank: 'Five', suit: 'Hearts' },
      { rank: 'Two', suit: 'Hearts' },
    ],
  },
  {
    rankNumber: 6,
    name: 'Straight',
    badge: 'A-2-3-4-5 WHEEL VALID',
    description: 'Five sequential cards of mixed suits. Ace can play high (10-A) or low (A-2-3-4-5 Wheel).',
    highlight: 'wheel',
    example: [
      { rank: 'Ace', suit: 'Clubs' },
      { rank: 'Two', suit: 'Diamonds' },
      { rank: 'Three', suit: 'Hearts' },
      { rank: 'Four', suit: 'Spades' },
      { rank: 'Five', suit: 'Clubs' },
    ],
  },
  {
    rankNumber: 7,
    name: 'Three of a Kind',
    description: 'Three cards of the same rank plus two kickers.',
    example: [
      { rank: 'Nine', suit: 'Spades' },
      { rank: 'Nine', suit: 'Hearts' },
      { rank: 'Nine', suit: 'Clubs' },
      { rank: 'Ace', suit: 'Diamonds' },
      { rank: 'Four', suit: 'Spades' },
    ],
  },
  {
    rankNumber: 8,
    name: 'Two Pair',
    description: 'Two different pairs plus one kicker.',
    example: [
      { rank: 'Jack', suit: 'Hearts' },
      { rank: 'Jack', suit: 'Spades' },
      { rank: 'Eight', suit: 'Diamonds' },
      { rank: 'Eight', suit: 'Clubs' },
      { rank: 'Ace', suit: 'Spades' },
    ],
  },
  {
    rankNumber: 9,
    name: 'Pair',
    description: 'Two cards of the same rank plus three kickers.',
    example: [
      { rank: 'Ten', suit: 'Diamonds' },
      { rank: 'Ten', suit: 'Spades' },
      { rank: 'King', suit: 'Clubs' },
      { rank: 'Six', suit: 'Hearts' },
      { rank: 'Three', suit: 'Diamonds' },
    ],
  },
  {
    rankNumber: 10,
    name: 'High Card',
    description: 'When no other hand is made, the highest card plays.',
    example: [
      { rank: 'Ace', suit: 'Diamonds' },
      { rank: 'Queen', suit: 'Clubs' },
      { rank: 'Eight', suit: 'Hearts' },
      { rank: 'Five', suit: 'Spades' },
      { rank: 'Three', suit: 'Clubs' },
    ],
  },
];

export const KEYBOARD_SHORTCUTS = [
  { keys: ['F'], action: 'Fold (active player)' },
  { keys: ['C'], action: 'Check or Call (active player)' },
  { keys: ['1'], action: 'Bet 1 chip (when legal)' },
  { keys: ['2'], action: 'Bet 2 chips (when legal)' },
  { keys: ['P'], action: 'Toggle / Arm Power-Up (Flop only)' },
  { keys: ['Q', 'W'], action: 'Select Hole Card 1 or 2 when Power-Up is armed' },
  {
    keys: ['Space', 'Enter'],
    action: 'Reveal Hotseat curtain / Dismiss Glimpse / Skip Showdown beat / Deal Next Hand',
  },
  { keys: ['M'], action: 'Toggle Hotseat ↔ Splitscreen mode' },
  { keys: ['?'], action: 'Toggle Help & Rules modal' },
  { keys: [','], action: 'Toggle Settings drawer' },
  { keys: ['Esc'], action: 'Disarm Power-Up or close active Drawer / Modal' },
];
