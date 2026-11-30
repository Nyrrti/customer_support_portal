<script setup lang="ts">
    import { computed } from "vue";
    import type { TicketStatus } from "../../domains/tickets/types";

    const props = withDefaults(defineProps<{
        status: TicketStatus;
        mode?: "pill" | "dot";
    }>(), {
        mode: "pill",
    });

    const statusLabels: Record<TicketStatus, string> = {
        pending: "Pending",
        open: "Open",
        closed: "Closed",
    };

    const statusLabel = computed(() => statusLabels[props.status]);
</script>

<template>
    <span
        v-if="mode === 'dot'"
        class="status-dot"
        :class="`status--${status}`"
    >
        <span class="status-dot-mark" aria-hidden="true"></span>
        {{ statusLabel }}
    </span>

    <span
        v-else
        class="status-pill"
        :class="`status--${status}`"
    >
        <svg
            class="status-pill-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            <template v-if="status === 'pending'">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </template>

            <template v-else-if="status === 'open'">
                <circle cx="5" cy="12" r="1" />
                <circle cx="12" cy="12" r="1" />
                <circle cx="19" cy="12" r="1" />
            </template>

            <template v-else-if="status === 'closed'">
                <path d="m5 12 4 4L19 6" />
            </template>
        </svg>

        <span>{{ statusLabel }}</span>
    </span>
</template>

<style scoped>
    .status--pending {
        --status-color: #9b7c3a;
        --status-bg: #dcd5bb;
    }

    .status--open {
        --status-color: #31906a;
        --status-bg: #bbd4ca;
    }

    .status--closed {
        --status-color: #b44f4f;
        --status-bg: #dec2be;
    }

    .status-pill {
        display: inline-flex;
        align-items: center;
        align-self: flex-start;
        gap: 0.3rem;
        padding: 0.3rem 0.7rem;
        border: 1px solid currentColor;
        border-radius: 1rem;
        color: var(--status-color);
        background-color: var(--status-bg);
        font-size: 0.8rem;
        font-weight: 600;
        line-height: 1.4;
        white-space: nowrap;
    }

    .status-pill-icon {
        display: block;
        width: 0.85rem;
        height: 0.85rem;
        flex-shrink: 0;
    }

    .status-dot {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        color: var(--status-color);
        font-size: 0.8rem;
        font-weight: 600;
        white-space: nowrap;
    }

    .status-dot-mark {
        width: 0.55rem;
        height: 0.55rem;
        flex-shrink: 0;
        border-radius: 50%;
        background-color: currentColor;
        box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 25%, transparent);
    }
</style>