import { watch } from "vue";
import { useAuthStore } from "@/stores/auth";
import { useGroupsStore } from "@/stores/groups";
import { useNotificationsStore } from "@/stores/notifications";
import { useSavedMoviesStore } from "@/stores/savedMovies";
import { useWatchedMoviesStore } from "@/stores/watchedMovies";

export function useSessionListeners() {
  const authStore = useAuthStore();

  const stores = [
    useGroupsStore(),
    useSavedMoviesStore(),
    useWatchedMoviesStore(),
    useNotificationsStore(),
  ];

  watch(
    () => authStore.user?.uid,
    (newUid, oldUid) => {
      if (newUid) stores.forEach((s) => s.setupListeners());
      else if (oldUid) stores.forEach((s) => s.stopListeners());
    },
    { immediate: true },
  );
}
