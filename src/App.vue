<script setup>
import Header from "./components/layout/Header.vue";
import NavigationBar from "./components/layout/NavigationBar.vue";
import MovieModal from "./components/movies/modal/MovieModal.vue";
import GroupsModal from "./components/groups/GroupsModal.vue";
import NotificationsModal from "./components/notifications/NotificationsModal.vue";
import ToastContainer from "./components/ui/ToastContainer.vue";

import { useSessionListeners } from "./composables/useSessionListeners.js";

useSessionListeners();
</script>

<template>
  <Header />

  <main class="w-full max-w-7xl mx-auto flex-1 pb-20 px-4">
    <RouterView v-slot="{ Component }">
      <Transition
        name="fade-tab"
        mode="out-in"
      >
        <component :is="Component" />
      </Transition>
    </RouterView>
  </main>

  <MovieModal />
  <GroupsModal />
  <NotificationsModal />
  <ToastContainer />

  <NavigationBar />
</template>
