<script setup lang="ts">
    import { computed, onMounted } from "vue";
    import LoggedInLayout from "../../../js/layouts/LoggedInLayout.vue";
    import UserOverview from "../components/UserOverview.vue"
    import { userStore } from "../store";
    import type { User } from "../types";
    import { useForm } from "../../../js/composables/useForm";
    import FieldError from "../../../js/components/FieldError.vue";

    const { errors, saving: deleting, submit, clearError } = useForm();

    // Read the state
    const users = computed<User[]>(() =>
        Object.values(userStore.getters.all.value)
        .sort((a, b) => a.first_name.localeCompare(b.first_name))
    );

    /**
     * Asks for confirmation and deletes the selected user.
     *
     * Validation errors are handled by submit().
     * General request messages are handled by the Axios interceptor.
     *
     * @param user - The user selected for deletion.
     */
    async function deleteUser(user: User): Promise<void> {
        if (deleting.value) return;

        const confirmed = window.confirm(
            `Delete "${user.name}"? This cannot be undone.`
        );

        if (!confirmed) return;

        await submit(() => userStore.actions.delete(user.id));
    }

    onMounted(async () => {
        // Fetch users and put them into state
        await userStore.actions.getAll();
    }); 
</script>

<template>

    <LoggedInLayout>
        <div class="user-page-background">
            <FieldError
                :errors="errors.user"
                @dismiss="clearError('user')"
            />
            <UserOverview 
                :users="users"
                :deleting="deleting"
                @delete="deleteUser"
            /> 
        </div> 
    </LoggedInLayout>

</template>

<style scoped>

    .user-page-background {
        min-height: 100%;
        background-color: var(--bg-color-dark-blue);
        padding: 1rem;
    }

     @media (min-width: 1200px) {

        .User-page-background {
            padding: 1.5rem;
        }
    }

</style>