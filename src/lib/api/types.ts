export type PlayerId = 0 | 1;

export type Phase = 'NotStarted' | 'PreFlop' | 'Flop' | 'Showdown';

export type Suit = 'Clubs' | 'Diamonds' | 'Hearts' | 'Spades';

export type Rank =
  | 'Two'
  | 'Three'
  | 'Four'
  | 'Five'
  | 'Six'
  | 'Seven'
  | 'Eight'
  | 'Nine'
  | 'Ten'
  | 'Jack'
  | 'Queen'
  | 'King'
  | 'Ace';

export type PowerUp =
  | 'IncreaseRank'
  | 'DecreaseRank'
  | 'AutoAce'
  | 'PocketPair'
  | 'ReDeal';

export type ActionName = 'fold' | 'check_or_call' | 'bet';

/** Rust serde format of Action inside PlayerPublicInfo.last_action */
export type WireAction = 'Fold' | 'CheckOrCall' | { Bet: number };

export interface PlayingCard {
  rank: Rank;
  suit: Suit;
}

export interface Hand {
  playing_cards: [PlayingCard, PlayingCard];
  power_up: PowerUp | null;
}

export interface PlayerPublicInfo {
  name: string;
  chips: number;
  current_bet: number;
  last_action: WireAction | null;
}

/** Rust serde format of HandRank (numeric rank values: 2..14, where 14 = Ace) */
export type HandRank =
  | { HighCard: [number, number, number, number, number] }
  | { Pair: [number, number, number, number] }
  | { TwoPair: [number, number, number] }
  | { ThreeOfAKind: [number, number, number] }
  | { Straight: number }
  | { Flush: [number, number, number, number, number] }
  | { FullHouse: [number, number] }
  | { FourOfAKind: [number, number] }
  | { StraightFlush: number }
  | { FiveOfAKind: number };

/** Rust serde format of ShowdownResult */
export type ShowdownResult = { Winner: PlayerId } | 'SplitPot';

export interface ShowdownSummary {
  result: ShowdownResult;
  pot: number;
  hands: [Hand, Hand];
  hand_ranks: [HandRank, HandRank];
  community_cards: PlayingCard[];
  played_power_ups: [PowerUp | null, PowerUp | null];
}

export interface PlayerViewResponse {
  round: number;
  phase: Phase;
  community_cards: PlayingCard[] | null;
  pot: number;
  active_player: PlayerId;
  your_hand: Hand | null;
  opponent_hand: Hand | null;
  played_power_ups: [PowerUp | null, PowerUp | null];
  players: [PlayerPublicInfo, PlayerPublicInfo];
  game_winner: PlayerId | null;
  last_showdown: ShowdownSummary | null;
}

export interface CreateNewGameRequest {
  player_1_name: string;
  player_2_name: string;
}

export interface PlayerActionRequest {
  action: ActionName;
  bet_size?: 1 | 2 | null;
  use_power_up?: boolean;
  card_chosen_idx?: 0 | 1 | null;
}

export interface TurnResponse {
  requested_player_view: PlayerViewResponse;
  other_player_view: PlayerViewResponse;
  result_text: string;
}

export interface ShowdownResponse {
  player_0_view: PlayerViewResponse;
  player_1_view: PlayerViewResponse;
  result: ShowdownResult;
}

/** Raw Rust GameState from GET /games/full-state (for Debug Inspector) */
export interface FullGameState {
  round: number;
  phase: Phase;
  players: [
    {
      name: string;
      chips: number;
      current_bet: number;
      hand: Hand | null;
      last_action: WireAction | null;
    },
    {
      name: string;
      chips: number;
      current_bet: number;
      hand: Hand | null;
      last_action: WireAction | null;
    },
  ];
  pot: number;
  active_player: PlayerId;
  acts_first_this_hand: PlayerId;
  community_cards: PlayingCard[] | null;
  card_deck: { cards: PlayingCard[] };
  power_up_deck: { cards: PowerUp[] };
  played_power_ups: [PowerUp | null, PowerUp | null];
  game_winner: PlayerId | null;
  last_showdown: ShowdownSummary | null;
}

export type PlayMode = 'hotseat' | 'splitscreen';
