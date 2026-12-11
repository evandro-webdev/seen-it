<script setup>
import { onMounted, onUnmounted, ref, watch } from "vue";
import { useOnline } from "@vueuse/core";
import { useDiscoverMoviesStore } from "@/stores/discoverMovies.js";
import { useSearchMoviesStore } from "@/stores/searchMovies.js";
import { useGenreMoviesStore } from "@/stores/genreMovies.js";
import { useDiscoverGrid } from "@/composables/useDiscoverGrid.js";
import { useInfiniteScroll } from "@/composables/useInfiniteScroll.js";

import SearchBar from "@/components/movies/SearchBar.vue";
import MoviesGenres from "@/components/movies/discover/MoviesGenres.vue";
import DiscoverHomeSection from "@/components/movies/discover/DiscoverHomeSection.vue";
import MoviesSearchResults from "@/components/movies/discover/MoviesSearchResults.vue";
import MoviesGrid from "@/components/movies/list/MoviesGrid.vue";
import NotInternetConnection from "@/components/movies/ui/messages/NotInternetConnection.vue";

const discoverMoviesStore = useDiscoverMoviesStore();
const genreMoviesStore = useGenreMoviesStore();
const searchMoviesStore = useSearchMoviesStore();

const isOnline = useOnline();
const searchQuery = ref("");
const { activeGrid, isBusy } = useDiscoverGrid();

useInfiniteScroll(() => {
  if (searchMoviesStore.isSearching) {
    if (!searchMoviesStore.isLoading && !searchMoviesStore.isLoadingMore) {
      searchMoviesStore.loadMoreMovies();
    }
    return;
  }

  if (activeGrid.value && !isBusy.value) {
    activeGrid.value.loadMore?.();
  }
});

onMounted(() => {
  discoverMoviesStore.loadDiscover();
  genreMoviesStore.loadGenres();
});

onUnmounted(() => {
  searchQuery.value = "";
  searchMoviesStore.clearSearch();
});

watch(searchQuery, (query) => {
  if (!query.trim()) searchMoviesStore.clearSearch();
});
</script>

<template>
  <div>
    <div class="my-1 lg:py-14 space-y-3">
      <SearchBar
        v-model:search-query="searchQuery"
        @search="searchMoviesStore.searchForMovies(searchQuery)"
      />

      <div
        v-if="
          searchMoviesStore.isSearching &&
          !discoverMoviesStore.isLoading &&
          searchMoviesStore.searchResults.length
        "
        class="flex justify-end"
      >
        <span class="text-xs font-medium text-gray-500 dark:text-gray-400">
          {{ searchMoviesStore.searchResults.length }} filmes encontrados
        </span>
      </div>

      <MoviesGenres
        v-if="
          isOnline &&
          !searchMoviesStore.isSearching &&
          !activeGrid &&
          !genreMoviesStore.isLoading
        "
      />
    </div>

    <NotInternetConnection v-if="!isOnline" />

    <div
      v-else
      class="h-full pt-2 flex flex-col"
    >
      <MoviesSearchResults
        v-if="searchMoviesStore.isSearching"
        :search-query="searchQuery"
        @clear-search="searchQuery = ''"
      />

      <MoviesGrid
        v-else-if="activeGrid"
        :key="`${activeGrid.type}-${activeGrid.title}`"
        :title="activeGrid.title"
        :movies="activeGrid.movies"
        :is-loading="activeGrid.isLoading"
        :is-loading-more="activeGrid.isLoadingMore"
        :show-back-button="activeGrid.showBackButton"
        @back="activeGrid.back()"
      />

      <DiscoverHomeSection v-else />
    </div>
  </div>
</template>