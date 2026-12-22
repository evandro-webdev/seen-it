import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { searchMoviesWithCredits } from "@/services/tmdb.js";

export const useSearchMoviesStore = defineStore("searchMovies", () => {
  const searchResults = ref([]);
  const isSearching = ref(false);
  const isLoading = ref(false);
  const isLoadingMore = ref(false);

  const currentPage = ref(1);
  const totalPages = ref(1);
  const lastQuery = ref("");

  let activeRequestId = 0;

  const hasMorePages = computed(() => currentPage.value < totalPages.value);
  const isStale = (requestId) => requestId !== activeRequestId;

  function resetResults() {
    searchResults.value = [];
    currentPage.value = 1;
    totalPages.value = 1;
    isLoading.value = false;
    isLoadingMore.value = false;
  }

  async function searchForMovies(query) {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    if (
      trimmedQuery === lastQuery.value &&
      isSearching.value &&
      searchResults.value.length > 0
    ) {
      return;
    }

    const requestId = ++activeRequestId;

    resetResults();
    lastQuery.value = trimmedQuery;
    isSearching.value = true;
    isLoading.value = true;

    try {
      const { movies, totalPages: pages } = await searchMoviesWithCredits(
        trimmedQuery,
        1,
      );
      if (isStale(requestId)) return;

      searchResults.value = movies;
      totalPages.value = pages;
    } catch (error) {
      if (!isStale(requestId)) console.error("Erro ao buscar filmes:", error);
    } finally {
      if (!isStale(requestId)) isLoading.value = false;
    }
  }

  async function loadMoreMovies() {
    if (
      isLoading.value ||
      isLoadingMore.value ||
      !hasMorePages.value ||
      !lastQuery.value
    ) {
      return;
    }

    const requestId = activeRequestId;
    const nextPage = currentPage.value + 1;
    isLoadingMore.value = true;

    try {
      const { movies, totalPages: pages } = await searchMoviesWithCredits(
        lastQuery.value,
        nextPage,
      );
      if (isStale(requestId)) return;

      const existingIds = new Set(searchResults.value.map((m) => m.id));
      const newMovies = movies.filter((m) => !existingIds.has(m.id));

      searchResults.value = [...searchResults.value, ...newMovies];
      totalPages.value = pages;
      currentPage.value = nextPage;
    } catch (error) {
      if (!isStale(requestId))
        console.error("Erro ao carregar mais filmes:", error);
    } finally {
      if (!isStale(requestId)) isLoadingMore.value = false;
    }
  }

  function clearSearch() {
    activeRequestId++;
    resetResults();
    isSearching.value = false;
    lastQuery.value = "";
  }

  return {
    searchResults,
    isSearching,
    isLoading,
    isLoadingMore,
    searchForMovies,
    loadMoreMovies,
    clearSearch,
  };
});
