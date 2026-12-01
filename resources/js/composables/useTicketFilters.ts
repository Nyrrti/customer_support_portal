import { ref, computed, type Ref } from "vue";
import type { Ticket } from "../../domains/tickets/types";

export function useTicketFilters(tickets: Ref<Ticket[]>) {

    const search = ref("");
    const sortOrder = ref("newest");

    const filteredTickets = computed(() => {
        const query = search.value.toLowerCase().trim();

        const result = tickets.value.filter(ticket => {
            return (
                ticket.title.toLowerCase().includes(query) ||
                ticket.description.toLowerCase().includes(query) ||
                ticket.created_by.name.toLowerCase().includes(query) ||
                ticket.assigned_to?.name?.toLowerCase().includes(query) ||
                ticket.category.title.toLowerCase().includes(query) ||
                
                // Search for unassigned tickets
                (!ticket.assigned_to && "unassigned".includes(query))
            );
        });

        return result.sort((a, b) => {
            switch (sortOrder.value) {
                case "oldest":
                    return a.created_at.localeCompare(b.created_at);

                case "updated":
                    return b.updated_at.localeCompare(a.updated_at);

                case "newest":
                default:
                    return b.created_at.localeCompare(a.created_at);
            }
        });
    });

    return {
        search,
        sortOrder,
        filteredTickets
    };
}