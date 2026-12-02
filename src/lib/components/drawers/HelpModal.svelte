<script lang="ts">
  import {
    HAND_RANKINGS_LADDER,
    KEYBOARD_SHORTCUTS,
    POWERUP_CODEX,
  } from '../../rules/referenceData';
  import PlayingCard from '../cards/PlayingCard.svelte';
  import PowerUpCard from '../cards/PowerUpCard.svelte';

  interface Props {
    open: boolean;
    onClose: () => void;
  }

  let { open, onClose }: Props = $props();

  type HelpTab = 'rules' | 'powerups' | 'rankings' | 'shortcuts';
  let activeTab = $state<HelpTab>('rules');
</script>

{#if open}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-[#090C11]/80 p-4 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-labelledby="help-modal-title"
  >
    <!-- Backdrop click area -->
    <button
      type="button"
      aria-label="Close Help"
      onclick={onClose}
      class="fixed inset-0 cursor-default"
    ></button>

    <div class="animate-modal-pop relative z-10 flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#263042] bg-[#141923] shadow-2xl">
      <!-- Header -->
      <div class="flex items-center justify-between border-b border-[#263042] px-6 py-4">
        <div>
          <h2 id="help-modal-title" class="font-display text-xl font-bold tracking-wider text-[#F4F6FA] uppercase">
            PowerUp Poker — Field Manual
          </h2>
          <p class="text-xs text-[#94A3B8]">
            Authoritative rules, Power-Up codex, hand ladder & keyboard controls
          </p>
        </div>
        <button
          type="button"
          onclick={onClose}
          aria-label="Close Help modal"
          class="flex h-8 w-8 items-center justify-center rounded-lg border border-[#263042] text-[#94A3B8] hover:border-[#22D3EE] hover:text-[#F4F6FA]"
        >
          ×
        </button>
      </div>

      <!-- Tab Bar -->
      <div class="flex flex-wrap gap-1 border-b border-[#263042] bg-[#0E1117] px-6 py-2">
        {#each [
          { id: 'rules', label: 'Full Rules' },
          { id: 'powerups', label: '⚡ Power-Up Codex' },
          { id: 'rankings', label: 'Hand Rankings' },
          { id: 'shortcuts', label: 'Shortcuts' },
        ] as tab (tab.id)}
          <button
            type="button"
            onclick={() => (activeTab = tab.id as HelpTab)}
            class="rounded-lg px-3.5 py-1.5 font-display text-xs font-bold tracking-wider uppercase transition-colors {activeTab === tab.id
              ? 'bg-[#22D3EE] text-[#090C11]'
              : 'text-[#94A3B8] hover:bg-[#1C2333] hover:text-[#F4F6FA]'}"
          >
            {tab.label}
          </button>
        {/each}
      </div>

      <!-- Body -->
      <div class="flex-1 overflow-y-auto px-6 py-5 text-sm leading-relaxed text-[#F4F6FA]">
        {#if activeTab === 'rules'}
          <!-- At-a-Glance Strip -->
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-5">
            {#each [
              ['2 Players', '15 starting chips each (30 total)'],
              ['1-Chip Ante', 'Posted automatically every hand'],
              ['2 Betting Rounds', 'Pre-Flop & Flop only'],
              ['Max 2 Chips / Round', 'Check, Bet 1, Bet 2, Call, or Fold'],
              ['No Raising', 'Once opponent bets, Call or Fold'],
              ['Max Pot: 10 Chips', '2 ante + 4 Pre-Flop + 4 Flop'],
            ] as [title, sub]}
              <div class="rounded-xl border border-[#263042] bg-[#0E1117] p-3">
                <div class="font-display text-xs font-bold text-[#22D3EE] uppercase">{title}</div>
                <div class="mt-0.5 text-xs text-[#94A3B8]">{sub}</div>
              </div>
            {/each}
          </div>

          <div class="space-y-4 text-[#94A3B8]">
            <section>
              <h3 class="font-display text-base font-bold text-[#F4F6FA] uppercase">
                1. Structure of a Hand
              </h3>
              <ol class="mt-1.5 list-decimal space-y-1.5 pl-5">
                <li>
                  <strong class="text-[#F4F6FA]">Ante & Deal:</strong> Both players post a 1-chip ante into the pot. Each player is dealt <strong class="text-[#F4F6FA]">2 private hole cards</strong> from a fresh shuffled 52-card deck and <strong class="text-[#A3E635]">1 private Power-Up card</strong> from a fresh shuffled 20-card Power-Up deck.
                </li>
                <li>
                  <strong class="text-[#F4F6FA]">Pre-Flop Betting:</strong> First-to-act alternates every hand. Power-Ups are locked during Pre-Flop.
                </li>
                <li>
                  <strong class="text-[#F4F6FA]">Flop + Power-Up Window:</strong> Three community cards are dealt face-up. A second betting round begins — this is the <strong class="text-[#A3E635]">only window to activate your Power-Up</strong>!
                </li>
                <li>
                  <strong class="text-[#F4F6FA]">Turn, River & Showdown:</strong> Once Flop betting finishes without a fold, the Turn (4th) and River (5th) community cards are dealt automatically with no further betting. Both hands and any played Power-Ups are revealed, and the best 5-card hand out of 7 wins the pot.
                </li>
              </ol>
            </section>

            <section>
              <h3 class="font-display text-base font-bold text-[#F4F6FA] uppercase">
                2. Betting & All-In Rules
              </h3>
              <ul class="mt-1.5 list-disc space-y-1.5 pl-5">
                <li>When no bet has been made in the current round, you may <strong class="text-[#F4F6FA]">Check</strong>, <strong class="text-[#F4F6FA]">Bet 1</strong>, or <strong class="text-[#F4F6FA]">Bet 2</strong>.</li>
                <li>Once your opponent bets, <strong class="text-[#F4F6FA]">raising is prohibited</strong> — you may only <strong class="text-[#F4F6FA]">Call</strong> or <strong class="text-[#F4F6FA]">Fold</strong>.</li>
                <li>If you have fewer chips than the opponent's bet, calling puts you <strong class="text-[#FACC15]">All-In</strong> and automatically refunds any unmatched excess chips back to your opponent.</li>
                <li>Folding immediately forfeits the pot and ends the hand without revealing hole cards or Power-Ups.</li>
              </ul>
            </section>

            <section>
              <h3 class="font-display text-base font-bold text-[#F4F6FA] uppercase">
                3. Power-Up Rules & Winning the Match
              </h3>
              <ul class="mt-1.5 list-disc space-y-1.5 pl-5">
                <li>Power-Ups can only be activated during the <strong class="text-[#A3E635]">Flop</strong> and must be paired with a <strong class="text-[#F4F6FA]">non-fold</strong> action (Check, Call, or Bet).</li>
                <li>Because Power-Ups mutate ranks directly, <strong class="text-[#A3E635]">duplicate cards and Five of a Kind</strong> are completely legal!</li>
                <li>Played Power-Ups remain secret until Showdown, where they are revealed alongside both hands.</li>
                <li>The match continues hand after hand until one player holds all <strong class="text-[#FACC15]">30 chips</strong> (and the opponent reaches 0).</li>
              </ul>
            </section>
          </div>
        {:else if activeTab === 'powerups'}
          <p class="mb-4 text-xs text-[#94A3B8]">
            A fresh 20-card Power-Up deck is reshuffled every hand. Each player receives 1 secret Power-Up card that unlocks on the Flop.
          </p>
          <div class="grid grid-cols-1 gap-3">
            {#each POWERUP_CODEX as entry (entry.key)}
              <div class="flex items-start gap-4 rounded-xl border border-[#263042] bg-[#0E1117] p-3.5">
                <div class="shrink-0">
                  <PowerUpCard powerUp={entry.key} size="sm" state="display" />
                </div>
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <h3 class="font-display text-base font-bold text-[#A3E635] uppercase">
                      {entry.name}
                    </h3>
                    <span class="rounded-full border border-[#263042] bg-[#141923] px-2 py-0.5 font-mono-tabular text-[11px] text-[#22D3EE]">
                      {entry.deckCount} / {entry.deckTotal} in deck
                    </span>
                    <span class="rounded-full bg-[#1C2333] px-2 py-0.5 text-[10px] font-semibold text-[#94A3B8] uppercase">
                      {entry.needsTarget ? 'Targets 1 Hole Card' : 'No Target Needed'}
                    </span>
                  </div>
                  <p class="mt-1.5 text-xs text-[#F4F6FA]">{entry.fullRule}</p>
                  <p class="mt-1 text-xs text-[#FACC15]/90">
                    <strong>Edge Case:</strong> {entry.edgeCase}
                  </p>
                </div>
              </div>
            {/each}
          </div>
        {:else if activeTab === 'rankings'}
          <p class="mb-4 text-xs text-[#94A3B8]">
            Ranked from strongest (#1) to weakest (#10). Best 5-card hand from your 2 hole cards + 5 community cards wins.
          </p>
          <div class="flex flex-col gap-2.5">
            {#each HAND_RANKINGS_LADDER as tier (tier.rankNumber)}
              <div
                class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3 {tier.highlight === 'five-of-a-kind'
                  ? 'border-[#A3E635] bg-[#A3E635]/8'
                  : tier.highlight === 'royal'
                    ? 'border-[#FACC15]/70 bg-[#FACC15]/8'
                    : 'border-[#263042] bg-[#0E1117]'}"
              >
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono-tabular text-xs font-bold text-[#94A3B8]">
                      #{tier.rankNumber}
                    </span>
                    <span class="font-display text-sm font-bold text-[#F4F6FA] uppercase">
                      {tier.name}
                    </span>
                    {#if tier.badge}
                      <span
                        class="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase {tier.highlight === 'five-of-a-kind'
                          ? 'bg-[#A3E635] text-[#090C11]'
                          : tier.highlight === 'royal'
                            ? 'bg-[#FACC15] text-[#090C11]'
                            : 'bg-[#22D3EE]/20 text-[#22D3EE]'}"
                      >
                        {tier.badge}
                      </span>
                    {/if}
                  </div>
                  <p class="mt-0.5 text-xs text-[#94A3B8]">{tier.description}</p>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  {#each tier.example as card, idx (idx)}
                    <PlayingCard {card} size="xs" />
                  {/each}
                </div>
              </div>
            {/each}
          </div>
        {:else}
          <p class="mb-4 text-xs text-[#94A3B8]">
            Shortcuts work on the Table screen and automatically pause while typing in an input or viewing a modal (except <kbd class="rounded bg-[#0E1117] px-1.5 py-0.5 font-mono-tabular text-[#F4F6FA]">Esc</kbd>).
          </p>
          <div class="overflow-hidden rounded-xl border border-[#263042]">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#0E1117] text-[#94A3B8] uppercase font-display">
                <tr>
                  <th class="px-4 py-2.5 w-36">Key</th>
                  <th class="px-4 py-2.5">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#263042]/70 bg-[#141923]">
                {#each KEYBOARD_SHORTCUTS as sc, idx (idx)}
                  <tr>
                    <td class="px-4 py-2.5">
                      <div class="flex flex-wrap gap-1.5">
                        {#each sc.keys as k (k)}
                          <kbd class="rounded-md border border-[#263042] bg-[#0E1117] px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#22D3EE]">
                            {k}
                          </kbd>
                        {/each}
                      </div>
                    </td>
                    <td class="px-4 py-2.5 text-[#F4F6FA]">{sc.action}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      </div>
    </div>
  </div>
{/if}
