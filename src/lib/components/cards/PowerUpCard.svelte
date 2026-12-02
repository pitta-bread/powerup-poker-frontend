<script lang="ts">
  import type { PowerUp } from '../../api/types';
  import { POWERUP_BY_KEY } from '../../rules/referenceData';

  interface Props {
    powerUp: PowerUp;
    state?: 'locked' | 'ready' | 'armed' | 'display';
    size?: 'sm' | 'md' | 'lg';
    onclick?: () => void;
  }

  let {
    powerUp,
    state: cardState = 'display',
    size = 'md',
    onclick,
  }: Props = $props();

  let imgFailed = $state(false);
  let nudging = $state(false);

  const meta = $derived(POWERUP_BY_KEY[powerUp]);
  const artSrc = $derived(`/assets/powerups/${meta.slug}.png`);

  $effect(() => {
    void powerUp;
    imgFailed = false;
  });

  const sizeClass: Record<NonNullable<Props['size']>, string> = {
    sm: 'w-[74px] rounded-lg',
    md: 'w-[94px] sm:w-[106px] rounded-xl',
    lg: 'w-[108px] sm:w-[122px] rounded-xl',
  };

  function handleClick() {
    if (cardState === 'locked') {
      nudging = true;
      window.setTimeout(() => (nudging = false), 260);
      return;
    }
    onclick?.();
  }

  const interactive = $derived(cardState === 'ready' || cardState === 'armed' || cardState === 'locked');

  const frameClass = $derived(
    cardState === 'armed'
      ? 'border-[#A3E635] powerup-armed-pulse -translate-y-2'
      : cardState === 'ready'
        ? 'border-[#A3E635]/80 hover:border-[#A3E635] hover:-translate-y-1.5 shadow-[0_0_18px_-4px_rgba(163,230,53,0.4)] cursor-pointer'
        : cardState === 'locked'
          ? 'border-[#263042] opacity-75 cursor-not-allowed'
          : 'border-[#A3E635]/60',
  );
</script>

{#if interactive}
  <button
    type="button"
    onclick={handleClick}
    aria-label="{meta.name} power-up card — {cardState === 'locked' ? 'Unlocks on Flop' : cardState === 'armed' ? 'Armed, click to disarm' : 'Click to arm'}"
    aria-pressed={cardState === 'armed'}
    class="group relative aspect-[5/7] overflow-hidden select-none border-2 bg-[#0E1117] text-left transition-all duration-150 focus:outline-none focus-visible:ring-3 focus-visible:ring-[#A3E635] {sizeClass[size]} {frameClass} {nudging ? 'animate-nudge' : ''}"
  >
    {@render powerInner()}
  </button>
{:else}
  <div
    role="img"
    aria-label="{meta.name} power-up card"
    class="relative aspect-[5/7] overflow-hidden select-none border-2 bg-[#0E1117] {sizeClass[size]} {frameClass}"
  >
    {@render powerInner()}
  </div>
{/if}

{#snippet powerInner()}
  <!-- Art background -->
  {#if !imgFailed}
    <img
      src={artSrc}
      alt=""
      class="absolute inset-0 h-full w-full object-cover"
      onerror={() => (imgFailed = true)}
    />
  {:else}
    <!-- Fallback Circuit SVG Art -->
    <svg viewBox="0 0 100 140" class="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect width="100" height="140" fill="#0E1117" />
      <rect x="4" y="4" width="92" height="132" rx="6" fill="none" stroke="#A3E635" stroke-opacity="0.45" stroke-width="1.5" />
      <path d="M12 18 H28 L34 26 M88 18 H72 L66 26 M12 96 H26 M88 96 H74" stroke="#A3E635" stroke-opacity="0.55" stroke-width="1.5" fill="none" />
      <circle cx="12" cy="18" r="2" fill="#22D3EE" />
      <circle cx="88" cy="18" r="2" fill="#22D3EE" />
      {#if powerUp === 'IncreaseRank'}
        <polygon points="50,26 70,56 58,56 58,82 42,82 42,56 30,56" fill="#A3E635" stroke="#090C11" stroke-width="2" />
      {:else if powerUp === 'DecreaseRank'}
        <polygon points="50,84 70,54 58,54 58,28 42,28 42,54 30,54" fill="#EF4444" stroke="#090C11" stroke-width="2" />
      {:else if powerUp === 'AutoAce'}
        <path d="M36 32 L44 22 L50 28 L56 22 L64 32 Z" fill="#FACC15" />
        <text x="50" y="74" text-anchor="middle" fill="#22D3EE" font-size="38" font-weight="800" font-family="Chakra Petch, sans-serif">A</text>
      {:else if powerUp === 'PocketPair'}
        <rect x="24" y="34" width="24" height="36" rx="4" fill="#1C2333" stroke="#22D3EE" stroke-width="2" />
        <rect x="52" y="42" width="24" height="36" rx="4" fill="#1C2333" stroke="#A3E635" stroke-width="2" />
        <path d="M44 54 L56 58" stroke="#FACC15" stroke-width="2.5" />
      {:else}
        <path d="M32 54 A18 18 0 1 1 56 72" fill="none" stroke="#22D3EE" stroke-width="4" stroke-linecap="round" />
        <polygon points="56,64 66,73 53,79" fill="#A3E635" />
        <path d="M68 56 A18 18 0 1 1 44 38" fill="none" stroke="#A3E635" stroke-width="4" stroke-linecap="round" />
        <polygon points="44,46 34,37 47,31" fill="#22D3EE" />
      {/if}
    </svg>
  {/if}

  <!-- Top status pill -->
  <div class="relative z-10 flex items-center justify-between px-1.5 pt-1.5">
    {#if cardState === 'armed'}
      <span class="rounded bg-[#A3E635] px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-[#090C11] uppercase shadow">
        ⚡ ARMED
      </span>
    {:else if cardState === 'ready'}
      <span class="rounded bg-[#090C11]/85 border border-[#A3E635]/70 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-[#A3E635] uppercase">
        ⚡ ARM (P)
      </span>
    {:else if cardState === 'locked'}
      <span class="rounded bg-[#090C11]/90 border border-[#263042] px-1.5 py-0.5 text-[8px] font-semibold tracking-wide text-[#94A3B8] uppercase">
        Flop Only
      </span>
    {:else}
      <span class="rounded bg-[#090C11]/85 border border-[#A3E635]/50 px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-[#A3E635] uppercase">
        ⚡ POWER
      </span>
    {/if}
  </div>

  <!-- Bottom title gradient strip -->
  <div class="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#090C11] via-[#090C11]/92 to-transparent px-1.5 pt-5 pb-1.5">
    <div class="font-display text-[11px] leading-tight font-bold tracking-wide text-[#F4F6FA] uppercase">
      {meta.name}
    </div>
    {#if size !== 'sm'}
      <div class="mt-0.5 text-[9px] leading-tight text-[#94A3B8] line-clamp-2">
        {meta.shortDesc}
      </div>
    {/if}
  </div>
{/snippet}
