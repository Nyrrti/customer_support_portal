<script setup lang="ts">
    import CheckTime from '../../../js/components/CheckTime.vue';
    import type { Ticket, TicketStatus } from '../types';
    import TicketStatusPill from '../../../js/components/TicketStatusPill.vue';

    /** Display labels for the API's status values. */
    const statusLabels: Record<TicketStatus, string> = {
        pending: "Pending",
        open: "Open",
        closed: "Closed"
    };

    defineProps<{
        tickets: Ticket[];
    }>();

    const formatDate = (date: string) => {
        if (!date) return '';

        return new Date(date).toLocaleDateString('en-GB').replace(/\//g, '-');
    };
</script>

<template>
    <div class="ticket-list">
    <div v-for="ticket in tickets" :key="ticket.id" class="ticket-card">
        <div class="card-header">
            <div class="ticket-number">
                <span>TICKET</span>
                <strong> 
                    #{{ String(ticket.id).padStart(3, '0') }}
                </strong>
            </div>
        </div>
        <div class="card-content">
                <RouterLink
                    class="ticket-link"
                    :to="{
                        name: 'ticket-detail',
                        params: { id: ticket.id },
                    }"
                >
                    {{ ticket.title }}
                </RouterLink>
               <div class="ticket-update-section content-border pb-3">
                    <TicketStatusPill :status="ticket.status" />
                    <div class="ticket-dates pt-1">
                        <div class="date-item">
                            <span class="date-label">Created</span>
                            <span class="date-value">
                                {{ formatDate(ticket.created_at) }}
                            </span>
                        </div>

                        <div class="date-item">
                            <span class="date-label">Updated</span>
                            <span class="date-value">
                                <CheckTime :date="ticket.updated_at" />
                            </span>
                        </div>
                    </div>
                </div>
            
            <div class="ticket-category mt-1 ">
                <svg class="category-icon" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7Z" />
                </svg>

                <div class="category-text">
                    <span>Category</span>
                    <strong>
                        {{ ticket.category.title }}
                    </strong>
                </div>
            </div>
        </div>
         <div class="card-footer">
            <div class="users-row">
                <span
                    class="users-icon person-icon"
                    aria-hidden="true"
                >
                    <svg class="users-icon" viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="12" cy="7" r="4" />
                        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
                    </svg>
                </span>

                <div class="users-text">
                    <span class="users-label">Created by</span>
                    <span class="users-name">
                        {{ ticket.created_by.name }}
                    </span>
                </div>
            </div>

            <div class="users-row">
                <span
                    class="users-icon person-icon"
                    aria-hidden="true"
                >
                    <svg class="users-icon" viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="9" cy="7" r="4" />
                        <path d="M2 21v-2a7 7 0 0 1 11-5.7" />
                        <path d="m15 18 2 2 5-6" />
                    </svg>
                </span>

                <div class="users-text">
                    <span class="users-label">Assigned to</span>
                    <span class="users-name">
                        {{ ticket.assigned_to?.name ?? "Not assigned yet" }}
                    </span>
                </div>
            </div>
        </div>
    </div>
    </div>
</template>

<style scoped>
    .ticket-card {
        --card-border: #4c6c9b;
        --ticket-card-border-dark: #597db1;
        --bg-ticket-card: #2d5690;
        --bg-footer: #c7cfdb;
    
        width: 100%;
        max-width: 800px;
        min-width: 0;
        box-sizing: border-box;
        border: 1px solid var(--card-border);
        border-radius: 1.25rem;
        color: var(--font-color-medium-dark);
        background-color: var(--bg-ticket-card);
    }

    
    .card-header {
        position: relative;
        height: 2.1rem;
        border-radius: 1.25rem 1.25rem 0rem 0rem;
        background: linear-gradient(
            110deg,
            #234e8b 30%,
            transparent 75%
        );
    }

    .ticket-number {
        position: absolute;
        top: 1rem;
        left: 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 0.13rem;
        align-items: center;
        min-width: 5.75rem;
        box-sizing: border-box;
        padding: 0.62rem 0.75rem;
        background-color: var(--bg-ticket-card);
        color: var(--font-color-medium-light)
    }

    .ticket-number span {
        font-size: 0.7rem;
        font-weight: 600;
    }

    .ticket-number strong {
        font-size: var(--text-caption);
    }

    .card-content {
        display: grid;
        gap: 0.8rem;
        padding: 1.5rem;
        padding-top: 1.8rem;
    }

    .ticket-link {
        color: var(--color-yellow);
        text-decoration: none;
        padding-block: 0.65rem;
        font-weight: 500;
    }

    .ticket-link:hover {
        text-decoration: underline;
    }

    .users-row {
        display: flex;
        align-items: center;
        gap: 0.9rem;
    }

    .users-text {
        display: flex;
        flex-direction: column;
        gap: 0.13rem;
        min-width: 0;
    }

    .users-label {
        color: var(--font-color-medium-dark);
        font-size: var(--text-caption);
        line-height: 1.3;
    }

    .users-name {
        font-size: var(--text-label);
        color: var(--font-color-medium-dark);
        font-weight: 600;
        line-height: 1.25;
        overflow-wrap: anywhere;
    }

    .users-icon {
        width: 1.55rem;
        height: 1.55rem;
        flex-shrink: 0;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.7;
        stroke-linecap: round;
        stroke-linejoin: round;
        color: var(--color-grey);
    }

    .category-icon {
        flex-shrink: 0;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.8;
        stroke-linecap: round;
        stroke-linejoin: round;
        color: var(--font-color-medium-light);
    }

    .ticket-category {
        display: flex;
        align-items: center;
        gap: 0.95rem;
    }

    .category-icon {
        width: 1.9rem;
        height: 1.9rem;
    }

    .category-text {
        display: flex;
        flex-direction: column;
        gap: 0.13rem;
    }

    .category-text span {
        color: var(--font-color-medium-light);
        font-size: var(--text-caption);
    }

    .category-text strong {
        color: var(--font-color-light);
        font-weight: 700;
        font-size: var(--text-label);
    }

    .card-footer {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 1.2rem 1.5rem;
        border-top: 1px dashed var(--ticket-card-border-dark);
        border-radius: 0 0 calc(1.25rem - 1px) calc(1.25rem - 1px);
        background: var(--bg-footer);
    }

    .content-border {
        border-bottom: 1px dashed var(--ticket-card-border-dark);
    }

    .ticket-update-section {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.75rem 1rem;
    }

    .ticket-dates {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem 1.5rem;
        padding-left: 1rem;
    }

    .date-item {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
    }

    .date-label {
        color: var(--font-color-medium-light);
        font-size: var(--text-caption);
    }

    .date-value {
        color: var(--font-color-medium-light);
        font-size: var(--text-label);
        font-weight: 600;
    }

    .date-item:first-child {
        padding-right: 1.5rem;
        border-right: 1px solid var(--card-border);
    }

    .ticket-list {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
        width: 100%;
        justify-content: center;
        align-items: center;
    }

    @media (min-width: 400px) {
        .card-footer {
            flex-direction: row;
            align-items: flex-start;
        }

        .users-row {
            flex: 1;
        }
    }

    .card-content > h4 {
        margin: 0;
        overflow-wrap: anywhere;
    }

    .users-row {
        min-width: 0;
    }

    /* Medium screens */
    @media (min-width: 768px) {
        .card-content {
            grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
            grid-template-areas:
                "title title"
                "updates category";
            align-items: center;
            gap: 1rem;
        }

        .card-content > h4 {
            grid-area: title;
            padding-top: 0.25rem;
        }

        .ticket-update-section {
            grid-area: updates;
            min-width: 0;
            border-bottom: 0;
            padding-bottom: 0;
        }

        .ticket-category {
            grid-area: category;
            min-width: 0;
            margin-top: 0;
        }

        .category-text {
            min-width: 0;
            overflow-wrap: anywhere;
        }

        .card-footer {
            gap: var(--space-4);
        }
    }


</style>