<script lang="ts">
  import { gameStore } from '../../state/gameStore.svelte';
  import { historyStore } from '../../state/historyStore.svelte';

  const view0 = $derived(gameStore.views?.[0] ?? null);
  const winnerId = $derived(view0?.game_winner ?? null);
  const winnerName = $derived(winnerId !== null && view0 ? view0.players[winnerId].name : '');
  const p0Name = $derived(view0?.players[0].name ?? 'Player 1');
  const p1Name = $derived(view0?.players[1].name ?? 'Player 2');
  const stats = $derived(historyStore.stats);
</script>

{#if view0 && winnerId !== null}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-[#090C11]/85 p-4 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-labelledby="victory-title"
  >
    <div class="animate-modal-pop w-full max-w-lg rounded-2xl border-2 border-[#FACC15] bg-[#141923] p-6 shadow-[0_0_50px_-10px_rgba(250,204,21,0.45)]">
      <div class="text-center">
        <div class="inline-flex items-center gap-2 rounded-full border border-[#FACC15]/50 bg-[#FACC15]/15 px-3.5 py-1 text-xs font-bold tracking-widest text-[#FACC15] uppercase">
          🏆 Match Complete
        </div>
        <h2
          id="victory-title"
          class="mt-3 font-display text-3xl sm:text-4xl font-bold italic tracking-wide text-[#F4F6FA] uppercase"
        >
          {winnerName} <span class="text-[#FACC15]">Wins!</span>
        </h2>
        <p class="mt-1 font-mono-tabular text-sm text-[#22D3EE]">
          Final Stack: 30 – 0 Chips
        </p>
      </div>

      <!-- Session Stats Grid -->
      <div class="mt-6 grid grid-cols-2 gap-3">
        <div class="rounded-xl border border-[#263042] bg-[#0E1117] p-3">
          <div class="text-[11px] font-semibold tracking-wider text-[#94A3B8] uppercase">
            Hands Played
          </div>
          <div class="mt-1 font-mono-tabular text-2xl font-bold text-[#F4F6FA]">
            {Math.max(stats.handsPlayed, view0.round)}
          </div>
        </div>

        <div class="rounded-xl border border-[#263042] bg-[#0E1117] p-3">
          <div class="text-[11px] font-semibold tracking-wider text-[#94A3B8] uppercase">
            Power-Ups Used
          </div>
          <div class="mt-1 font-mono-tabular text-sm font-bold text-[#A3E635]">
            {p0Name}: {stats.powerUpsUsed[0]} &nbsp;·&nbsp; {p1Name}: {stats.powerUpsUsed[1]}
          </div>
        </div>

        <div class="rounded-xl border border-[#263042] bg-[#0E1117] p-3">
          <div class="text-[11px] font-semibold tracking-wider text-[#94A3B8] uppercase">
            Showdowns Won
          </div>
          <div class="mt-1 font-mono-tabular text-sm font-bold text-[#22D3EE]">
            {p0Name}: {stats.showdownsWon[0]} &nbsp;·&nbsp; {p1Name}: {stats.showdownsWon[1]}
          </div>
        </div>

        <div class="rounded-xl border border-[#263042] bg-[#0E1117] p-3">
          <div class="text-[11px] font-semibold tracking-wider text-[#94A3B8] uppercase">
            Fold Wins
          </div>
          <div class="mt-1 font-mono-tabular text-sm font-bold text-[#F4F6FA]">
            {p0Name}: {stats.foldWins[0]} &nbsp;·&nbsp; {p1Name}: {stats.foldWins[1]}
          </div>
        </div>
      </div>

      {#if stats.bestHand}
        <div class="mt-3 rounded-xl border border-[#A3E635]/40 bg-[#A3E635]/10 px-3.5 py-2.5 text-center">
          <div class="text-[10px] font-bold tracking-widest text-[#A3E635] uppercase">
            Best Hand of Match
          </div>
          <div class="mt-0.5 text-sm font-bold text-[#F4F6FA]">
            {stats.bestHand.label}
            <span class="font-normal text-[#94A3B8]">by {stats.bestHand.playerName}</span>
          </div>
        </div>
      {/if}

      <div class="mt-6 flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          disabled={gameStore.busy}
          onclick={() => gameStore.rematch()}
          class="arcade-btn flex-1 rounded-xl bg-[#22D3EE] px-5 py-3 font-display text-sm font-bold tracking-wider text-[#090C11] uppercase hover:bg-[#38E0F9]"
        >
          Rematch (Same Players)
        </button>
        <button
          type="button"
          onclick={() => gameStore.returnToLobby()}
          class="rounded-xl border border-[#263042] bg-[#1C2333] px-5 py-3 font-display text-sm font-bold tracking-wider text-[#F4F6FA] uppercase hover:border-[#94A3B8]"
        >
          Back to Lobby
        </button>
      </div>
    </div>
  </div>
{/if}
