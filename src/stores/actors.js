import { defineStore } from "pinia";
import { ref } from "vue";
import { fetchTrendingActors, fetchActorMovies } from "@/services/actorsService.js";
import { useSearchMoviesStore } from "./searchMovies";

export const useActorStore = defineStore("actors", () => {
  const trendingActors = ref([]);
  const isLoadingTrending = ref(false);

  const selectedActor = ref(null);
  const actorMovies = ref([]);
  const isLoadingActorMovies = ref(false);

  const searchStore = useSearchMoviesStore();
  let activeRequestId = 0;

  async function loadTrendingActors() {
    if (trendingActors.value.length > 0 || isLoadingTrending.value) return;

    isLoadingTrending.value = true;
    try {
      trendingActors.value = await fetchTrendingActors();
    } catch (error) {
      console.error("Erro ao carregar atores em alta:", error);
    } finally {
      isLoadingTrending.value = false;
    }
  }

  async function selectActor(actor) {
    searchStore.clearSearch();

    if (selectedActor.value?.id === actor.id) {
      clearSelectedActor();
      return;
    }

    const requestId = ++activeRequestId;
    selectedActor.value = actor;
    actorMovies.value = [];
    isLoadingActorMovies.value = true;

    try {
      const movies = await fetchActorMovies(actor.id);
      if (requestId !== activeRequestId) return;
      actorMovies.value = movies;
    } catch (error) {
      if (requestId === activeRequestId) {
        console.error("Erro ao carregar filmes do ator:", error);
      }
    } finally {
      if (requestId === activeRequestId) isLoadingActorMovies.value = false;
    }
  }

  function clearSelectedActor() {
    activeRequestId++;
    selectedActor.value = null;
    actorMovies.value = [];
    isLoadingActorMovies.value = false;
  }

  return {
    trendingActors,
    isLoadingTrending,
    selectedActor,
    actorMovies,
    isLoadingActorMovies,
    loadTrendingActors,
    selectActor,
    clearSelectedActor,
  };
});