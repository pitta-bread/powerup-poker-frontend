import { describe, expect, it } from 'vitest';
import {
  checkChipConservation,
  computePowerUpPreview,
  formatHandRank,
  getLegalActions,
} from './poker';
import type { Hand, PlayerPublicInfo } from '../api/types';

describe('formatHandRank', () => {
  it('formats FiveOfAKind as top tier', () => {
    const res = formatHandRank({ FiveOfAKind: 14 });
    expect(res.fullLabel).toBe('Five of a Kind — Aces!');
    expect(res.tier).toBe('five-of-a-kind');
  });

  it('distinguishes Royal Flush from regular Straight Flush', () => {
    expect(formatHandRank({ StraightFlush: 14 }).fullLabel).toBe('Royal Flush!');
    expect(formatHandRank({ StraightFlush: 14 }).tier).toBe('royal');
    expect(formatHandRank({ StraightFlush: 9 }).fullLabel).toBe('Straight Flush — 9 High');
  });

  it('formats FourOfAKind, FullHouse, Flush, and Wheel Straight', () => {
    expect(formatHandRank({ FourOfAKind: [12, 13] }).fullLabel).toBe(
      'Four of a Kind — Queens (K kicker)',
    );
    expect(formatHandRank({ FullHouse: [13, 7] }).fullLabel).toBe(
      'Full House — Kings full of 7s',
    );
    expect(formatHandRank({ Flush: [14, 11, 9, 5, 2] }).fullLabel).toBe(
      'Flush — Ace High',
    );
    expect(formatHandRank({ Straight: 5 }).fullLabel).toBe('Straight — 5 High (Wheel)');
    expect(formatHandRank({ Straight: 10 }).fullLabel).toBe('Straight — 10 High');
  });

  it('formats Trips, TwoPair, Pair, and HighCard', () => {
    expect(formatHandRank({ ThreeOfAKind: [6, 14, 11] }).fullLabel).toBe(
      'Three of a Kind — 6s',
    );
    expect(formatHandRank({ TwoPair: [14, 11, 9] }).fullLabel).toBe(
      'Two Pair — Aces & Jacks',
    );
    expect(formatHandRank({ Pair: [10, 13, 8, 4] }).fullLabel).toBe('Pair of 10s');
    expect(formatHandRank({ HighCard: [13, 10, 8, 5, 2] }).fullLabel).toBe(
      'High Card — King',
    );
  });
});

describe('getLegalActions', () => {
  const makePlayer = (chips: number, current_bet = 0): PlayerPublicInfo => ({
    name: 'Test',
    chips,
    current_bet,
    last_action: null,
  });

  it('allows Check, Bet 1, Bet 2 when facing no bet with >= 3 chips', () => {
    const a = getLegalActions(makePlayer(14, 0), makePlayer(14, 0));
    expect(a.checkOrCallLabel).toBe('Check');
    expect(a.canBet1).toBe(true);
    expect(a.bet1Label).toBe('Bet 1');
    expect(a.canBet2).toBe(true);
    expect(a.bet2Label).toBe('Bet 2');
  });

  it('handles 1-chip short stack with All-In (1) and disables Bet 2', () => {
    const a = getLegalActions(makePlayer(1, 0), makePlayer(27, 0));
    expect(a.canBet1).toBe(true);
    expect(a.bet1Label).toBe('All-In (1)');
    expect(a.canBet2).toBe(false);
  });

  it('handles 0-chip stack by disabling both bets', () => {
    const a = getLegalActions(makePlayer(0, 0), makePlayer(28, 0));
    expect(a.canBet1).toBe(false);
    expect(a.canBet2).toBe(false);
    expect(a.canCheckOrCall).toBe(true);
  });

  it('disables betting when facing an opponent bet and computes short-stack All-In Call', () => {
    const normal = getLegalActions(makePlayer(10, 0), makePlayer(12, 2));
    expect(normal.canBet1).toBe(false);
    expect(normal.canBet2).toBe(false);
    expect(normal.checkOrCallLabel).toBe('Call 2');

    const short = getLegalActions(makePlayer(1, 0), makePlayer(25, 2));
    expect(short.checkOrCallLabel).toBe('All-In Call (1)');
  });
});

describe('computePowerUpPreview', () => {
  const hand: Hand = {
    playing_cards: [
      { rank: 'Ace', suit: 'Spades' },
      { rank: 'Two', suit: 'Hearts' },
    ],
    power_up: 'IncreaseRank',
  };

  it('warns on IncreaseRank Ace no-op and computes normal increase', () => {
    const noop = computePowerUpPreview('IncreaseRank', hand, 0);
    expect(noop.isNoOp).toBe(true);
    expect(noop.ready).toBe(true);
    expect(noop.text).toContain('no effect');

    const ok = computePowerUpPreview('IncreaseRank', hand, 1);
    expect(ok.isNoOp).toBe(false);
    expect(ok.text).toBe('2♥ → 3♥');
  });

  it('warns on DecreaseRank Two no-op and computes normal decrease', () => {
    const noop = computePowerUpPreview('DecreaseRank', hand, 1);
    expect(noop.isNoOp).toBe(true);
    const ok = computePowerUpPreview('DecreaseRank', hand, 0);
    expect(ok.isNoOp).toBe(false);
    expect(ok.text).toBe('A♠ → K♠');
  });

  it('handles AutoAce, PocketPair, and ReDeal (no target)', () => {
    expect(computePowerUpPreview('AutoAce', hand, 1).text).toBe('2♥ → A♥');
    expect(computePowerUpPreview('AutoAce', hand, 0).isNoOp).toBe(true);
    expect(computePowerUpPreview('PocketPair', hand, 0).text).toContain('Keep A♠');
    expect(computePowerUpPreview('PocketPair', hand, null).ready).toBe(false);
    expect(computePowerUpPreview('ReDeal', hand, null).ready).toBe(true);
  });
});

describe('checkChipConservation', () => {
  it('verifies 30-chip invariant', () => {
    const p0: PlayerPublicInfo = { name: 'A', chips: 12, current_bet: 2, last_action: null };
    const p1: PlayerPublicInfo = { name: 'B', chips: 14, current_bet: 0, last_action: null };
    expect(checkChipConservation([p0, p1], 2)).toEqual({ total: 30, valid: true });
    expect(checkChipConservation([p0, p1], 4)).toEqual({ total: 32, valid: false });
  });
});
