import type {
  Hand,
  HandRank,
  PlayerId,
  PlayerPublicInfo,
  PlayingCard,
  PowerUp,
  Rank,
  Suit,
  WireAction,
} from '../api/types';

export const RANK_ORDER: Rank[] = [
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Jack',
  'Queen',
  'King',
  'Ace',
];

export const RANK_SHORT: Record<Rank, string> = {
  Two: '2',
  Three: '3',
  Four: '4',
  Five: '5',
  Six: '6',
  Seven: '7',
  Eight: '8',
  Nine: '9',
  Ten: '10',
  Jack: 'J',
  Queen: 'Q',
  King: 'K',
  Ace: 'A',
};

export const SUIT_SYMBOL: Record<Suit, string> = {
  Spades: '♠',
  Hearts: '♥',
  Diamonds: '♦',
  Clubs: '♣',
};

export const SUIT_IS_RED: Record<Suit, boolean> = {
  Spades: false,
  Clubs: false,
  Hearts: true,
  Diamonds: true,
};

const NUM_RANK_SINGULAR: Record<number, string> = {
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'Jack',
  12: 'Queen',
  13: 'King',
  14: 'Ace',
};

const NUM_RANK_PLURAL: Record<number, string> = {
  2: '2s',
  3: '3s',
  4: '4s',
  5: '5s',
  6: '6s',
  7: '7s',
  8: '8s',
  9: '9s',
  10: '10s',
  11: 'Jacks',
  12: 'Queens',
  13: 'Kings',
  14: 'Aces',
};

export function rankNumToShort(n: number): string {
  if (n === 14) return 'A';
  if (n === 13) return 'K';
  if (n === 12) return 'Q';
  if (n === 11) return 'J';
  return String(n);
}

export function rankNumToName(n: number): string {
  return NUM_RANK_SINGULAR[n] ?? String(n);
}

export function rankNumToPlural(n: number): string {
  return NUM_RANK_PLURAL[n] ?? `${n}s`;
}

export function formatCardShort(card: PlayingCard): string {
  return `${RANK_SHORT[card.rank]}${SUIT_SYMBOL[card.suit]}`;
}

export function formatCardAria(card: PlayingCard): string {
  return `${card.rank} of ${card.suit}`;
}

export function formatWireAction(action: WireAction | null): string {
  if (!action) return '—';
  if (action === 'Fold') return 'Folded';
  if (action === 'CheckOrCall') return 'Check / Call';
  if (typeof action === 'object' && 'Bet' in action) {
    return `Bet ${action.Bet}`;
  }
  return '—';
}

export interface FormattedHandRank {
  category: string;
  detail: string;
  fullLabel: string;
  tier: 'five-of-a-kind' | 'royal' | 'premium' | 'standard' | 'high-card';
  strengthScore: number;
}

export function formatHandRank(hr: HandRank): FormattedHandRank {
  if ('FiveOfAKind' in hr) {
    const r = hr.FiveOfAKind;
    return {
      category: 'Five of a Kind',
      detail: `${rankNumToPlural(r)}!`,
      fullLabel: `Five of a Kind — ${rankNumToPlural(r)}!`,
      tier: 'five-of-a-kind',
      strengthScore: 1000 + r,
    };
  }
  if ('StraightFlush' in hr) {
    const hi = hr.StraightFlush;
    if (hi === 14) {
      return {
        category: 'Royal Flush',
        detail: 'A-K-Q-J-10',
        fullLabel: 'Royal Flush!',
        tier: 'royal',
        strengthScore: 914,
      };
    }
    return {
      category: 'Straight Flush',
      detail: `${rankNumToName(hi)} High`,
      fullLabel: `Straight Flush — ${rankNumToName(hi)} High`,
      tier: 'premium',
      strengthScore: 900 + hi,
    };
  }
  if ('FourOfAKind' in hr) {
    const [q, k] = hr.FourOfAKind;
    return {
      category: 'Four of a Kind',
      detail: `${rankNumToPlural(q)} (${rankNumToShort(k)} kicker)`,
      fullLabel: `Four of a Kind — ${rankNumToPlural(q)} (${rankNumToShort(k)} kicker)`,
      tier: 'premium',
      strengthScore: 800 + q,
    };
  }
  if ('FullHouse' in hr) {
    const [t, p] = hr.FullHouse;
    return {
      category: 'Full House',
      detail: `${rankNumToPlural(t)} full of ${rankNumToPlural(p)}`,
      fullLabel: `Full House — ${rankNumToPlural(t)} full of ${rankNumToPlural(p)}`,
      tier: 'standard',
      strengthScore: 700 + t,
    };
  }
  if ('Flush' in hr) {
    const [r1] = hr.Flush;
    return {
      category: 'Flush',
      detail: `${rankNumToName(r1)} High`,
      fullLabel: `Flush — ${rankNumToName(r1)} High`,
      tier: 'standard',
      strengthScore: 600 + r1,
    };
  }
  if ('Straight' in hr) {
    const hi = hr.Straight;
    const suffix = hi === 5 ? '5 High (Wheel)' : `${rankNumToName(hi)} High`;
    return {
      category: 'Straight',
      detail: suffix,
      fullLabel: `Straight — ${suffix}`,
      tier: 'standard',
      strengthScore: 500 + hi,
    };
  }
  if ('ThreeOfAKind' in hr) {
    const [t] = hr.ThreeOfAKind;
    return {
      category: 'Three of a Kind',
      detail: rankNumToPlural(t),
      fullLabel: `Three of a Kind — ${rankNumToPlural(t)}`,
      tier: 'standard',
      strengthScore: 400 + t,
    };
  }
  if ('TwoPair' in hr) {
    const [p1, p2] = hr.TwoPair;
    return {
      category: 'Two Pair',
      detail: `${rankNumToPlural(p1)} & ${rankNumToPlural(p2)}`,
      fullLabel: `Two Pair — ${rankNumToPlural(p1)} & ${rankNumToPlural(p2)}`,
      tier: 'standard',
      strengthScore: 300 + p1,
    };
  }
  if ('Pair' in hr) {
    const [p] = hr.Pair;
    return {
      category: 'Pair',
      detail: `Pair of ${rankNumToPlural(p)}`,
      fullLabel: `Pair of ${rankNumToPlural(p)}`,
      tier: 'standard',
      strengthScore: 200 + p,
    };
  }
  const [r1] = hr.HighCard;
  return {
    category: 'High Card',
    detail: rankNumToName(r1),
    fullLabel: `High Card — ${rankNumToName(r1)}`,
    tier: 'high-card',
    strengthScore: 100 + r1,
  };
}

export interface LegalActionsState {
  canFold: boolean;
  canCheckOrCall: boolean;
  checkOrCallLabel: string;
  isCall: boolean;
  callAmount: number;
  canBet1: boolean;
  bet1Label: string;
  canBet2: boolean;
  bet2Label: string;
  facingBet: boolean;
  betDisabledReason: string | null;
}

export function getLegalActions(
  me: PlayerPublicInfo,
  opponent: PlayerPublicInfo,
): LegalActionsState {
  const facingBet = opponent.current_bet > 0;

  let checkOrCallLabel = 'Check';
  let callAmount = 0;
  if (facingBet) {
    if (me.chips === 0) {
      checkOrCallLabel = 'Call (All-In 0)';
      callAmount = 0;
    } else if (me.chips < opponent.current_bet) {
      checkOrCallLabel = `All-In Call (${me.chips})`;
      callAmount = me.chips;
    } else {
      checkOrCallLabel = `Call ${opponent.current_bet}`;
      callAmount = opponent.current_bet;
    }
  }

  let canBet1 = false;
  let bet1Label = 'Bet 1';
  let canBet2 = false;
  let bet2Label = 'Bet 2';
  let betDisabledReason: string | null = null;

  if (facingBet) {
    betDisabledReason = 'No raising — facing opponent bet';
  } else if (me.chips <= 0) {
    betDisabledReason = 'No chips left to bet';
  } else if (me.chips === 1) {
    canBet1 = true;
    bet1Label = 'All-In (1)';
    canBet2 = false;
    betDisabledReason = 'Only 1 chip remaining';
  } else {
    canBet1 = true;
    bet1Label = 'Bet 1';
    canBet2 = true;
    bet2Label = me.chips === 2 ? 'All-In (2)' : 'Bet 2';
  }

  return {
    canFold: true,
    canCheckOrCall: true,
    checkOrCallLabel,
    isCall: facingBet,
    callAmount,
    canBet1,
    bet1Label,
    canBet2,
    bet2Label,
    facingBet,
    betDisabledReason,
  };
}

export function powerUpNeedsTarget(powerUp: PowerUp): boolean {
  return powerUp !== 'ReDeal';
}

export const POWERUP_NAMES: Record<PowerUp, string> = {
  IncreaseRank: 'Increase Rank',
  DecreaseRank: 'Decrease Rank',
  AutoAce: 'Auto-Ace',
  PocketPair: 'Pocket Pair',
  ReDeal: 'Re-Deal',
};

export interface PowerUpPreview {
  text: string;
  isNoOp: boolean;
  ready: boolean;
}

export function computePowerUpPreview(
  powerUp: PowerUp,
  hand: Hand | null,
  cardChosenIdx: 0 | 1 | null,
): PowerUpPreview {
  if (powerUp === 'ReDeal') {
    return {
      text: 'Re-Deal Armed — Will discard both hole cards & draw 2 fresh cards',
      isNoOp: false,
      ready: true,
    };
  }

  if (!hand || cardChosenIdx === null) {
    return {
      text: `${POWERUP_NAMES[powerUp]} Armed — Select hole card 1 (Q) or 2 (W)`,
      isNoOp: false,
      ready: false,
    };
  }

  const target = hand.playing_cards[cardChosenIdx];
  const other = hand.playing_cards[cardChosenIdx === 0 ? 1 : 0];
  const targetStr = formatCardShort(target);
  const otherStr = formatCardShort(other);
  const idx = RANK_ORDER.indexOf(target.rank);

  switch (powerUp) {
    case 'IncreaseRank': {
      if (target.rank === 'Ace') {
        return {
          text: `${targetStr} → ${targetStr} (already Ace — no effect)`,
          isNoOp: true,
          ready: true,
        };
      }
      const nextCard: PlayingCard = { rank: RANK_ORDER[idx + 1], suit: target.suit };
      return {
        text: `${targetStr} → ${formatCardShort(nextCard)}`,
        isNoOp: false,
        ready: true,
      };
    }
    case 'DecreaseRank': {
      if (target.rank === 'Two') {
        return {
          text: `${targetStr} → ${targetStr} (already 2 — no effect)`,
          isNoOp: true,
          ready: true,
        };
      }
      const prevCard: PlayingCard = { rank: RANK_ORDER[idx - 1], suit: target.suit };
      return {
        text: `${targetStr} → ${formatCardShort(prevCard)}`,
        isNoOp: false,
        ready: true,
      };
    }
    case 'AutoAce': {
      if (target.rank === 'Ace') {
        return {
          text: `${targetStr} → ${targetStr} (already Ace — no effect)`,
          isNoOp: true,
          ready: true,
        };
      }
      const aceCard: PlayingCard = { rank: 'Ace', suit: target.suit };
      return {
        text: `${targetStr} → ${formatCardShort(aceCard)}`,
        isNoOp: false,
        ready: true,
      };
    }
    case 'PocketPair': {
      return {
        text: `Keep ${targetStr} • Swap ${otherStr} for a ${RANK_SHORT[target.rank]} from deck (if available)`,
        isNoOp: false,
        ready: true,
      };
    }
  }
}

export function otherPlayer(id: PlayerId): PlayerId {
  return id === 0 ? 1 : 0;
}

export function checkChipConservation(
  players: [PlayerPublicInfo, PlayerPublicInfo],
  pot: number,
): { total: number; valid: boolean } {
  const total =
    players[0].chips +
    players[1].chips +
    pot +
    players[0].current_bet +
    players[1].current_bet;
  return { total, valid: total === 30 };
}
