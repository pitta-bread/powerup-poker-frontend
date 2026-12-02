<script lang="ts">
  import type { PlayingCard, Rank, Suit } from '../../api/types';
  import { formatCardAria, RANK_SHORT, SUIT_IS_RED, SUIT_SYMBOL } from '../../rules/poker';

  interface Props {
    card: PlayingCard;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    selectable?: boolean;
    selected?: boolean;
    targetBadge?: string;
    dimmed?: boolean;
    flipIn?: boolean;
    highlight?: 'none' | 'cyan' | 'gold' | 'lime';
    onclick?: () => void;
  }

  let {
    card,
    size = 'md',
    selectable = false,
    selected = false,
    targetBadge = '',
    dimmed = false,
    flipIn = false,
    highlight = 'none',
    onclick,
  }: Props = $props();

  let imgFailed = $state(false);

  // Reset fallback if card changes
  $effect(() => {
    void card.rank;
    void card.suit;
    imgFailed = false;
  });

  const isRed = $derived(SUIT_IS_RED[card.suit]);
  const inkColor = $derived(isRed ? '#E11D48' : '#111827');
  const shortRank = $derived(RANK_SHORT[card.rank]);
  const suitSym = $derived(SUIT_SYMBOL[card.suit]);
  const isCourtOrAce = $derived(
    card.rank === 'Jack' || card.rank === 'Queen' || card.rank === 'King' || card.rank === 'Ace',
  );
  const courtSrc = $derived(
    `/assets/court/${card.rank.toLowerCase()}-${card.suit.toLowerCase()}.png`,
  );

  const sizeClass: Record<NonNullable<Props['size']>, string> = {
    xs: 'w-10 rounded-md',
    sm: 'w-14 rounded-lg',
    md: 'w-[86px] sm:w-[96px] rounded-xl',
    lg: 'w-[100px] sm:w-[116px] rounded-xl',
  };

  const cornerTextClass: Record<NonNullable<Props['size']>, string> = {
    xs: 'text-[9px] leading-none',
    sm: 'text-[11px] leading-none',
    md: 'text-sm leading-none',
    lg: 'text-base leading-none',
  };

  const cornerSuitClass: Record<NonNullable<Props['size']>, string> = {
    xs: 'text-[8px] leading-none',
    sm: 'text-[10px] leading-none',
    md: 'text-xs leading-none',
    lg: 'text-sm leading-none',
  };

  // Standard pip coordinates in a 100x140 viewBox: [x, y, inverted?]
  const PIP_LAYOUTS: Partial<Record<Rank, Array<[number, number, boolean?]>>> = {
    Two: [
      [50, 34],
      [50, 106, true],
    ],
    Three: [
      [50, 32],
      [50, 70],
      [50, 108, true],
    ],
    Four: [
      [34, 34],
      [66, 34],
      [34, 106, true],
      [66, 106, true],
    ],
    Five: [
      [34, 34],
      [66, 34],
      [50, 70],
      [34, 106, true],
      [66, 106, true],
    ],
    Six: [
      [34, 34],
      [66, 34],
      [34, 70],
      [66, 70],
      [34, 106, true],
      [66, 106, true],
    ],
    Seven: [
      [34, 34],
      [66, 34],
      [50, 52],
      [34, 70],
      [66, 70],
      [34, 106, true],
      [66, 106, true],
    ],
    Eight: [
      [34, 34],
      [66, 34],
      [50, 52],
      [34, 70],
      [66, 70],
      [50, 88, true],
      [34, 106, true],
      [66, 106, true],
    ],
    Nine: [
      [34, 30],
      [66, 30],
      [34, 56],
      [66, 56],
      [50, 70],
      [34, 84, true],
      [66, 84, true],
      [34, 110, true],
      [66, 110, true],
    ],
    Ten: [
      [34, 28],
      [66, 28],
      [50, 44],
      [34, 56],
      [66, 56],
      [34, 84, true],
      [66, 84, true],
      [50, 96, true],
      [34, 112, true],
      [66, 112, true],
    ],
  };

  function suitPath(suit: Suit): string {
    switch (suit) {
      case 'Spades':
        return 'M0 -9 C0 -9 -8 -1 -8 3.5 C-8 7 -5 8.5 -2.5 7.5 C-1.5 7 -0.8 6 -0.4 5.2 L-2.2 10 H2.2 L0.4 5.2 C0.8 6 1.5 7 2.5 7.5 C5 8.5 8 7 8 3.5 C8 -1 0 -9 0 -9 Z';
      case 'Hearts':
        return 'M0 9 C0 9 -8.5 3 -8.5 -2.5 C-8.5 -6.5 -5.2 -9 -2.2 -8.2 C-0.8 -7.8 -0.2 -6.5 0 -5.5 C0.2 -6.5 0.8 -7.8 2.2 -8.2 C5.2 -9 8.5 -6.5 8.5 -2.5 C8.5 3 0 9 0 9 Z';
      case 'Diamonds':
        return 'M0 -9.5 L7.5 0 L0 9.5 L-7.5 0 Z';
      case 'Clubs':
        return 'M0 -8.5 A3.8 3.8 0 1 0 0 -0.9 A3.8 3.8 0 1 0 0 -8.5 M-4.8 -1.8 A3.8 3.8 0 1 0 -4.8 5.8 A3.8 3.8 0 1 0 -4.8 -1.8 M4.8 -1.8 A3.8 3.8 0 1 0 4.8 5.8 A3.8 3.8 0 1 0 4.8 -1.8 M-1.5 2 L-2.6 9.5 H2.6 L1.5 2 Z';
    }
  }

  const pips = $derived(PIP_LAYOUTS[card.rank] ?? []);

  const ringClass = $derived(
    selected
      ? 'ring-3 ring-[#22D3EE] -translate-y-2 shadow-[0_0_24px_rgba(34,211,238,0.6)]'
      : selectable
        ? 'card-target-pulse hover:-translate-y-1.5 cursor-pointer'
        : highlight === 'gold'
          ? 'ring-2 ring-[#FACC15] shadow-[0_0_18px_rgba(250,204,21,0.45)]'
          : highlight === 'lime'
            ? 'ring-2 ring-[#A3E635] shadow-[0_0_18px_rgba(163,230,53,0.45)]'
            : highlight === 'cyan'
              ? 'ring-2 ring-[#22D3EE] shadow-[0_0_16px_rgba(34,211,238,0.35)]'
              : 'hover:-translate-y-0.5',
  );
</script>

{#if selectable}
  <button
    type="button"
    {onclick}
    aria-label="{formatCardAria(card)}{selected ? ' (selected target)' : ' (click to target)'}"
    class="group relative aspect-[5/7] select-none bg-[#F4F6FA] border-2 border-[#0F172A] shadow-[0_6px_14px_rgba(0,0,0,0.5)] transition-all duration-150 overflow-hidden text-left focus:outline-none focus-visible:ring-3 focus-visible:ring-[#22D3EE] {sizeClass[size]} {ringClass} {dimmed ? 'opacity-60' : ''} {flipIn ? 'animate-card-flip' : ''}"
  >
    {@render cardInner()}
    {#if targetBadge}
      <span
        class="absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase font-mono-tabular shadow {selected
          ? 'bg-[#22D3EE] text-[#090C11]'
          : 'bg-[#0E1117]/90 text-[#22D3EE] border border-[#22D3EE]/60'}"
      >
        {selected ? 'TARGET' : targetBadge}
      </span>
    {/if}
  </button>
{:else}
  <div
    role="img"
    aria-label={formatCardAria(card)}
    class="relative aspect-[5/7] select-none bg-[#F4F6FA] border-2 border-[#0F172A] shadow-[0_6px_14px_rgba(0,0,0,0.48)] transition-all duration-150 overflow-hidden {sizeClass[size]} {ringClass} {dimmed ? 'opacity-60' : ''} {flipIn ? 'animate-card-flip' : ''}"
  >
    {@render cardInner()}
  </div>
{/if}

{#snippet cardInner()}
  <!-- Subtle inner border frame -->
  <div class="pointer-events-none absolute inset-[3px] rounded-[7px] border border-[#0F172A]/10"></div>

  <!-- Top-left corner index -->
  <div
    class="pointer-events-none absolute top-1 left-1.5 z-10 flex flex-col items-center font-display font-bold"
    style="color: {inkColor};"
  >
    <span class={cornerTextClass[size]}>{shortRank}</span>
    <span class={cornerSuitClass[size]}>{suitSym}</span>
  </div>

  <!-- Bottom-right inverted corner index (hidden on xs for cleanliness) -->
  {#if size !== 'xs'}
    <div
      class="pointer-events-none absolute right-1.5 bottom-1 z-10 flex rotate-180 flex-col items-center font-display font-bold"
      style="color: {inkColor};"
    >
      <span class={cornerTextClass[size]}>{shortRank}</span>
      <span class={cornerSuitClass[size]}>{suitSym}</span>
    </div>
  {/if}

  <!-- Center body -->
  {#if size === 'xs'}
    <div class="flex h-full w-full items-center justify-center pt-1.5">
      <span class="text-base font-bold leading-none" style="color: {inkColor};">{suitSym}</span>
    </div>
  {:else if isCourtOrAce}
    <div class="absolute inset-x-[13%] inset-y-[14%] flex items-center justify-center overflow-hidden rounded-md bg-[#F4F6FA]">
      {#if !imgFailed}
        <img
          src={courtSrc}
          alt=""
          class="h-full w-full object-contain mix-blend-multiply"
          onerror={() => (imgFailed = true)}
        />
      {:else}
        <!-- Stylish Carbon Voltage SVG Court / Ace Fallback -->
        <svg viewBox="0 0 80 110" class="h-full w-full" aria-hidden="true">
          <rect
            x="4"
            y="4"
            width="72"
            height="102"
            rx="6"
            fill={isRed ? '#FFF1F2' : '#F1F5F9'}
            stroke={inkColor}
            stroke-width="2"
            stroke-opacity="0.25"
          />
          {#if card.rank !== 'Ace'}
            <!-- Angular arcade crown -->
            <path
              d="M22 36 L28 22 L40 31 L52 22 L58 36 Z"
              fill={isRed ? '#E11D48' : '#111827'}
              stroke="#0F172A"
              stroke-width="1.5"
            />
            <circle cx="40" cy="28" r="2.2" fill={isRed ? '#FACC15' : '#22D3EE'} />
          {/if}
          <g transform="translate(40, {card.rank === 'Ace' ? 55 : 64}) scale({card.rank === 'Ace' ? 2.5 : 1.85})">
            <path d={suitPath(card.suit)} fill={inkColor} />
          </g>
          {#if card.rank === 'Ace'}
            <polygon
              points="42,46 36,56 41,56 38,65 46,54 41,54"
              fill={isRed ? '#FACC15' : '#22D3EE'}
            />
          {/if}
        </svg>
      {/if}
    </div>
  {:else}
    <!-- Crisp Vector Pips for 2-10 -->
    <svg viewBox="0 0 100 140" class="h-full w-full" aria-hidden="true">
      {#each pips as [x, y, inv], idx (idx)}
        <g transform="translate({x}, {y}) {inv ? 'rotate(180)' : ''} scale(1.05)">
          <path d={suitPath(card.suit)} fill={inkColor} />
        </g>
      {/each}
    </svg>
  {/if}
{/snippet}
