import { useAuthStore } from "@/stores/auth";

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
