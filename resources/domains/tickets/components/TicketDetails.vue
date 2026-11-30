<script setup lang="ts">
    import { ref, watch, computed, onMounted } from "vue";
    import CheckTime from "../../../js/components/CheckTime.vue";
    import FieldError from "../../../js/components/FieldError.vue";
    import { useForm } from "../../../js/composables/useForm";
    import { ticketStore } from "../store";
    import { userStore } from "../../users/store";
    import { authStore } from "../../auth/store";
    import type { Ticket, TicketStatus} from "../types";
    import TicketStatusPill from "../../../js/components/TicketStatusPill.vue";

    /** The ticket loaded by the parent page. */
    const props = defineProps<{
        ticket: Ticket;
    }>();

    const { errors, saving, submit, clearError } = useForm();

    /** The selected status, kept separate until saving succeeds. */
    const selectedStatus = ref<TicketStatus>(props.ticket.status);
    /** Keeps the selection aligned with the saved ticket status. */
    watch(
        () => props.ticket.status,
        (status) => {
            selectedStatus.value = status;
        }
    );
    
    const selectedAssigned = ref<number | "">(
        props.ticket.assigned_to_id ?? ""
    );
    /** Keeps the selection aligned with the saved ticket assignee. */
    watch(
        () => props.ticket.assigned_to_id,
        (assigneeId) => {
            selectedAssigned.value = assigneeId ?? "";
        }
    );

    const admins = computed(() =>
        Object.values(userStore.getters.all.value)
            .filter(user => user.is_admin)
            .sort((a, b) => a.name.localeCompare(b.name))
    );

    /**
     * Saves the selected status through the ticket store.
     *
     * @returns A promise that resolves after handling submission.
     */
    async function saveStatus(): Promise<void> {
        if (
            !props.ticket.can_change_status ||
            selectedStatus.value === props.ticket.status
        ) {
            return;
        }

        await submit(() =>
            ticketStore.actions.updateStatus(
                props.ticket.id,
                selectedStatus.value
            )
        );
    }

    /**
     * Saves the selected assigned admin through the ticket store.
     *
     * @returns A promise that resolves after handling submission.
     */
    async function saveAssigned(): Promise<void> {
        if (
            !props.ticket.can_change_assigned ||
            selectedAssigned.value === props.ticket.assigned_to_id
        ) {
            return;
        }

            await submit(() =>
            ticketStore.actions.updateAssigned(
                props.ticket.id,
                selectedAssigned.value === ""
                    ? null
                    : selectedAssigned.value
            )
        );
    }
    
    onMounted(async () => {
        if (props.ticket.can_change_assigned) {
            await userStore.actions.getAdmins();
        }
    });

    /** Clears the validation messages for the status field. */
    function clearStatusError(): void {
        clearError("status");
    }

    function clearAssignedError(): void {
        clearError("assigned_to_id");
    }
</script>

<template>
    <div class="ticketdetail-section">
        <div :key="ticket.id">
            <div class="ticket-nav">
                <RouterLink :to="{ name: 'tickets-overview' }">
                    Tickets
                </RouterLink>
                > #{{ String(ticket.id).padStart(4, '0') }}
            </div>
            <section class="ticket-summary"> 
                <header class="ticket-summary-header">
                    <div class="ticket-summary-number">
                        <div class="ticket-number">
                            <span>Ticket</span>
                            <strong>#{{ String(ticket.id).padStart(3, '0') }}</strong>
                        </div>
                    </div>
                    <RouterLink v-if="ticket.can_update" :to="{ name: 'edit-ticket', params: { id: ticket.id } }" class="btn edit">
                        > Edit Ticket
                    </RouterLink>
                </header>
                <div class="ticket-subject">
                    <h3>{{ ticket.title }}</h3>
                </div>
                <dl class="ticket-summary-meta">
                    
                    <div class="meta-item">
                        <dt>Category</dt>
                        <dd>{{ ticket.category?.title }}</dd>
                    </div>

                    <div class="meta-item">
                        <dt>Created by</dt>
                        <dd>{{ ticket.created_by.name }}</dd>
                    </div>

                    <div class="meta-item">
                        <dt>Created</dt>
                        <dd>
                            <CheckTime :date="ticket.created_at" />
                        </dd>
                    </div>

                    <div class="meta-item">
                        <dt>Last updated</dt>
                        <dd>
                            <CheckTime :date="ticket.updated_at" />
                        </dd>
                    </div>

                    <div class="meta-item">
                        <dt>Assigned to</dt>
                        <dd>{{ ticket.assigned_to?.name ?? "Not assigned yet" }}</dd>
                    </div>
                </dl>
                <section class="ticket-status-section" aria-labelledby="ticket-status-heading">
                    <div class="ticket-status-heading-row">
                        <h4 id="ticket-status-heading">
                            <svg
                                class="status-heading-icon"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="12" r="9" />
                                <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
                            </svg>
                            Status:
                        </h4>

                        <TicketStatusPill :status="ticket.status" />
                    </div>
                    <form
                        v-if="ticket.can_change_status"
                        class="ticket-management-form"
                        @submit.prevent="saveStatus"
                    >
                        <div class="ticket-management-controls">
                            <label for="ticket-status">Change status</label>

                            <select
                                class="management-select"
                                id="ticket-status"
                                v-model="selectedStatus"
                                :disabled="saving"
                                @change="clearStatusError"
                            >
                                <option value="pending">Pending</option>
                                <option value="open">Open</option>
                                <option value="closed">Closed</option>
                            </select>

                            <button
                                class="btn management"
                                type="submit"
                                :disabled="saving || selectedStatus === ticket.status"
                            >
                                <span v-if="saving">Saving...</span>
                                <span v-else>Save status</span>
                            </button>
                        </div>

                        <FieldError
                            :errors="errors.status"
                            @dismiss="clearStatusError"
                        />
                    </form>
                    <!-- Assigned -->
                     <form
                        v-if="ticket.can_change_assigned"
                        class="ticket-management-form"
                        @submit.prevent="saveAssigned"
                    >
                        <div class="ticket-management-controls">
                            <label for="ticket-assigned">Change Assignee</label>
                            <select
                                class="management-select"
                                id="ticket-assigned"
                                v-model="selectedAssigned"
                                :disabled="saving"
                                @change="clearAssignedError"
                            >
                                <option value="">Unassigned</option>

                                <option
                                    v-for="admin in admins"
                                    :key="admin.id"
                                    :value="admin.id"
                                >
                                    {{ admin.id === authStore.user?.id
                                        ? `Me (${admin.name})`
                                        : admin.name
                                    }}
                                </option>
                            </select>
                            <button
                                class="btn management"
                                type="submit"
                                :disabled="saving || selectedAssigned === (ticket.assigned_to_id ?? '')"
                            >
                                <span v-if="saving">Saving...</span>
                                <span v-else>Save Assignee</span>
                            </button>
                        </div>
                        <FieldError
                            :errors="errors.assigned_to_id"
                            @dismiss="clearAssignedError"
                        />
                    </form>   
                </section>
                <div class="ticket-summary-description">
                    <h4>Description</h4>
                    <p>{{ ticket.description }}</p>
                </div>  
            </section>
        </div>
    </div>
</template>

<style scoped>

    .ticketdetail-section {
        --card-border: #3b68a5;
        --ticket-card-border-dark: #597db1;
        --bg-ticket-card: #2d5690;
    }

    .ticket-nav {
        padding: 0.75rem 0.5rem;
        color: var(--font-color-medium-light);
    }

    .ticket-nav a {
        color: var(--font-color-title-light);
    }

    .ticket-nav:hover a {
        color: var(--color-yellow);
    }

    .ticket-summary {
        --gap: 1.35rem;
        --border-color-inside: #c7cbd4;
        --border-color-outside: #c0c2d2;

        overflow: hidden;
        border-radius: 0.6rem;
        background-color: var(--bg-color-card-dark);
        border: 1px solid var(--card-border);
        box-shadow: 0 0.25rem 0.5rem rgba(15, 29, 51, 0.05);
    }

    .ticket-summary-header {
        background-color: var(--bg-ticket-card);
        background: linear-gradient(
            110deg,
            #1b4682,
            #244e88 50%,
            #2d5690 100%
        );
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: var(--gap);
        padding-inline: 1.5rem;
    }

    .ticket-summary-number {
        position: relative;
        z-index: 1;
        padding: 1.1rem 1.5rem;
        background: var(--bg-ticket-card);
        font-size: 1.35rem;
        font-weight: 700;
        transform: translateY(1rem);
    }

     .ticket-number {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 0.1rem;
        padding: 0.25rem 1rem;
        border-left: 0.25rem solid var(--color-blue);
    }
    
    .ticket-number span {
        color: var(--font-color-medium-light);
        font-size: 0.75rem;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.06em;
    }

    .ticket-number strong {
        color: var(--font-color-medium-light);
        font-size: 1.25rem;
        font-weight: 700;
    }

    .ticket-subject {
        background: var(--bg-ticket-card);
        display: flex;
        align-items: center;
        gap: var(--gap);
        flex-wrap: wrap;
        padding: 1.25rem;
        padding-top: 1.5rem;
    }

    .ticket-subject h3 {
        color: var(--color-yellow);
        font-size: 1.4rem;
    }

    .ticket-summary-meta {
        display: grid;
        justify-content: center;
        grid-template-columns:
            auto
            auto;
        column-gap: 2rem;
        row-gap: 0.75rem;
        padding: 1rem;
    }

    .meta-item {
        padding: 0.25rem;
    }

    .meta-item dt {
        color: var(--font-color-medium-dark);
        font-size: var(--text-caption);
    }

    .meta-item dd {
        margin: 0.25rem 0 0;
        color: var(--font-color-dark);
        font-weight: 500;
        font-size: var(--text-body);
    }

    .ticket-summary-description {
        min-height: 8rem;
        padding: 1.75rem;
        background: var(--bg-color-card);
    }

    .ticket-summary-description p {
        margin-block: 0.3rem;
        line-height: 1.6;
    }

    .ticket-status-section {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 1.25rem;
        align-items: center;
        border-top: 1px solid var(--border-color-outside);
        background-color: color-mix(
            in srgb,
            var(--bg-color-blue) 3%,
            transparent
        );
    }

    .ticket-status-heading-row {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .ticket-status-heading-row h4 {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        color: var(--font-color-medium-dark);
    }

    .status-heading-icon {
        width: 1rem;
        height: 1rem;
        flex-shrink: 0;
    }

    .ticket-status-heading-row .status-pill {
        align-self: auto;
    }

    .ticket-management-form {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        padding: 0.3rem;
    }

    .ticket-management-controls {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.75rem;
    }

    .management-select {
        font-size: var(--text-label);
        color: var(--font-color-medium-dark);
        padding: 0.5rem 0.75rem;
    }

    .btn.management {
        padding: 0.5rem 0.75rem;
    }

</style>