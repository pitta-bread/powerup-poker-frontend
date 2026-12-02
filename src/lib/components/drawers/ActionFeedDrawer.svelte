<script lang="ts">
  import { historyStore, type ActionFeedItem } from '../../state/historyStore.svelte';

  interface Props {
    open: boolean;
    onClose: () => void;
  }

  let { open, onClose }: Props = $props();

  $effect(() => {
    if (open) {
      historyStore.markFeedRead();
    }
  });

  const grouped = $derived.by(() => {
    const map = new Map<number, ActionFeedItem[]>();
    for (const item of historyStore.feed) {
      const list = map.get(item.round) ?? [];
      list.push(item);
      map.set(item.round, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  });

  function badgeColor(kind: ActionFeedItem['kind']): string {
    switch (kind) {
      case 'hand':
        return 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/40';
      case 'phase':
        return 'bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/40';
      case 'fold':
        return 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40';
      case 'showdown':
      case 'victory':
        return 'bg-[#FACC15]/15 text-[#FACC15] border-[#FACC15]/40';
      default:
        return 'bg-[#1C2333] text-[#94A3B8] border-[#263042]';
    }
  }
</script>

{#if open}
  <div class="fixed inset-0 z-40 flex justify-end bg-[#090C11]/70 backdrop-blur-[2px]">
    <button
      type="button"
      aria-label="Close Action Feed"
      onclick={onClose}
      class="flex-1 cursor-default"
    ></button>

    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="feed-heading"
      class="animate-drawer-in flex h-full w-full max-w-sm flex-col border-l border-[#263042] bg-[#141923] shadow-2xl"
    >
      <div class="flex items-center justify-between border-b border-[#263042] px-5 py-4">
        <h2 id="feed-heading" class="font-display text-lg font-bold tracking-wider text-[#F4F6FA] uppercase">
          Action Feed
        </h2>
        <button
          type="button"
          onclick={onClose}
          aria-label="Close Action Feed"
          class="flex h-8 w-8 items-center justify-center rounded-lg border border-[#263042] text-[#94A3B8] hover:border-[#22D3EE] hover:text-[#F4F6FA]"
        >
          ×
        </button>
      </div>

      <div class="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
        {#if grouped.length === 0}
          <div class="py-12 text-center text-xs text-[#94A3B8]">
            No actions logged yet for this match.
          </div>
        {:else}
          {#each grouped as [roundNum, items] (roundNum)}
            <div class="flex flex-col gap-1.5">
              <div class="sticky top-0 z-10 bg-[#141923]/95 py-1 font-display text-xs font-bold tracking-widest text-[#22D3EE] uppercase">
                Round {roundNum}
              </div>
              {#each items as item (item.id)}
                <div class="rounded-xl border border-[#263042] bg-[#0E1117] px-3 py-2 text-xs">
                  <div class="flex items-start gap-2">
                    <span class="mt-0.5 shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase {badgeColor(item.kind)}">
                      {item.kind}
                    </span>
                    <div class="min-w-0">
                      <div class="font-medium text-[#F4F6FA]">{item.text}</div>
                      {#if item.subtext}
                        <div class="mt-0.5 font-mono-tabular text-[11px] text-[#94A3B8]">
                          {item.subtext}
                        </div>
                      {/if}
                    </div>
                  </div>
                </div>
              {/each}
            </div>
          {/each}
        {/if}
      </div>
    </div>
  </div>
{/if}
