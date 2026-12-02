<script lang="ts">
  interface Props {
    pot: number;
    p0Bet: number;
    p1Bet: number;
    statusText?: string;
    compact?: boolean;
  }

  let { pot, p0Bet, p1Bet, statusText = '', compact = false }: Props = $props();

  const totalOnTable = $derived(pot + p0Bet + p1Bet);
</script>

<div class="flex flex-wrap items-center justify-center gap-3">
  <div
    class="inline-flex items-center gap-2.5 rounded-full border-2 border-[#FACC15]/60 bg-[#0E1117]/95 shadow-[0_0_24px_-8px_rgba(250,204,21,0.45)] {compact
      ? 'px-3.5 py-1'
      : 'px-4 py-1.5'}"
  >
    <span
      class="inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-dashed border-[#090C11] bg-[#FACC15] text-[10px] font-black text-[#090C11]"
      aria-hidden="true"
    >
      $
    </span>
    <span class="font-display text-xs font-bold tracking-widest text-[#94A3B8] uppercase">
      Pot
    </span>
    <span class="font-mono-tabular text-base sm:text-lg font-bold text-[#FACC15]">
      {pot}
    </span>
    {#if p0Bet > 0 || p1Bet > 0}
      <span class="rounded-full bg-[#1C2333] px-2 py-0.5 font-mono-tabular text-[11px] text-[#22D3EE]">
        +{p0Bet + p1Bet} live ({totalOnTable} total)
      </span>
    {/if}
  </div>

  {#if statusText}
    <span class="rounded-full border border-[#263042] bg-[#141923] px-3 py-1 text-xs font-semibold text-[#94A3B8]">
      {statusText}
    </span>
  {/if}
</div>
