<script setup>
import { onMounted, onUnmounted, ref, watch, computed } from "vue";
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
import ResultsCount from "@/components/ui/ResultsCount.vue";

const discoverMoviesStore = useDiscoverMoviesStore();
const genreMoviesStore = useGenreMoviesStore();
const searchMoviesStore = useSearchMoviesStore();

const isOnline = useOnline();
const searchQuery = ref("");

const { activeGrid, isBusy, resetGrid } = useDiscoverGrid();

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

function handleSearch() {
  resetGrid();
  searchMoviesStore.searchForMovies(searchQuery.value);
}

watch(searchQuery, (query) => {
  if (!query.trim()) searchMoviesStore.clearSearch();
});

const showResultsCount = computed(
  () =>
    searchMoviesStore.isSearching &&
    !searchMoviesStore.isLoading &&
    searchMoviesStore.searchResults.length > 0,
);

const showGenres = computed(() => {
  const gridType = activeGrid.value?.type ?? null;

  return (
    isOnline.value &&
    !searchMoviesStore.isSearching &&
    !genreMoviesStore.isLoading &&
    (gridType === null || gridType === "genre")
  );
});

onMounted(() => {
  discoverMoviesStore.loadDiscover();
  genreMoviesStore.loadGenres();
});

onUnmounted(() => {
  searchMoviesStore.clearSearch();
});
</script>

<template>
  <div>
    <div class="my-1 lg:py-14 space-y-3">
      <SearchBar
        v-model:search-query="searchQuery"
        @search="handleSearch"
      />

      <ResultsCount
        v-if="showResultsCount"
        :count="searchMoviesStore.searchResults.length"
      />

      <MoviesGenres v-if="showGenres" />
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
        :grid="activeGrid"
      />

      <DiscoverHomeSection v-else />
    </div>
  </div>
</template>
