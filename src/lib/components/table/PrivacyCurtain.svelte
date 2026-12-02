<script lang="ts">
  import CardBack from '../cards/CardBack.svelte';

  interface Props {
    nextPlayerName: string;
    recap: string;
    onReveal: () => void;
  }

  let { nextPlayerName, recap, onReveal }: Props = $props();
</script>

<div
  class="relative overflow-hidden rounded-2xl border-2 border-[#22D3EE]/70 bg-[#141923]/95 p-6 shadow-[0_0_32px_-10px_rgba(34,211,238,0.35)]"
>
  <div class="flex flex-col items-center gap-4 text-center">
    {#if recap}
      <div class="rounded-full border border-[#263042] bg-[#0E1117] px-3.5 py-1 text-xs font-semibold text-[#94A3B8]">
        {recap}
      </div>
    {/if}

    <!-- Face-down cards preview -->
    <div class="flex items-center justify-center gap-3 opacity-90">
      <CardBack size="sm" label="Hidden hole card 1" />
      <CardBack size="sm" label="Hidden hole card 2" />
      <div class="h-12 w-px bg-[#263042] mx-1"></div>
      <CardBack size="sm" powerUpStyle={true} label="Hidden power-up card" />
    </div>

    <div>
      <div class="text-xs font-bold tracking-widest text-[#22D3EE] uppercase">
        Hotseat Privacy Curtain
      </div>
      <h2 class="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#F4F6FA] uppercase">
        Pass to <span class="text-[#22D3EE]">{nextPlayerName}</span>
      </h2>
      <p class="mt-1 text-xs text-[#94A3B8]">
        Community board & pot remain visible above. Make sure only {nextPlayerName} is looking.
      </p>
    </div>

    <button
      type="button"
      onclick={onReveal}
      class="arcade-btn mt-1 rounded-xl bg-[#22D3EE] px-7 py-3 font-display text-sm sm:text-base font-bold tracking-wider text-[#090C11] uppercase hover:bg-[#38E0F9]"
    >
      Reveal {nextPlayerName}'s Hand <span class="ml-1.5 opacity-75 font-mono-tabular text-xs">(Space)</span>
    </button>
  </div>
</div>
