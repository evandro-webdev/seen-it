import { defineStore } from "pinia";
import { ref } from "vue";
import { getPopularMovies, getMovieWithCredits, getPersonMovies } from "@/services/tmdb.js";

export const useTrendingPeopleStore = defineStore("trendingPeople", () => {
  const trendingActors = ref([]);
  const isLoadingActors = ref(false);

  const selectedActor = ref(null);
  const actorMovies = ref([]);
  const isLoadingActorMovies = ref(false);

  async function loadTrendingPeople() {
    if (trendingActors.value.length > 0) return;

    isLoadingActors.value = true;
    try {
      const popularData = await getPopularMovies();
      const topMovies = (popularData.results || []).slice(0, 9);

      const moviesWithCredits = await Promise.all(
        topMovies.map((movie) =>
          getMovieWithCredits(movie.id).catch(() => null),
        ),
      );

      const uniqueActors = new Map();

      for (const movie of moviesWithCredits) {
        const cast = movie?.credits?.cast || [];

        for (const actor of cast.slice(0, 4)) {
          if (
            actor.known_for_department === "Acting" &&
            !actor.adult &&
            actor.profile_path &&
            !uniqueActors.has(actor.id)
          ) {
            uniqueActors.set(actor.id, actor);
          }
        }
      }

      trendingActors.value = Array.from(uniqueActors.values()).slice(0, 19);
    } catch (error) {
      console.error("Erro ao carregar atores em alta:", error);
    } finally {
      isLoadingActors.value = false;
    }
  }

  async function selectActor(actor) {
    if (selectedActor.value?.id === actor.id) {
      clearSelectedActor();
      return;
    }

    selectedActor.value = actor;
    actorMovies.value = [];
    isLoadingActorMovies.value = true;

    try {
      const data = await getPersonMovies(actor.id);
      const castMovies = (data.cast || [])
        .filter((movie) => movie.poster_path)
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

      const uniqueMovies = new Map();
      for (const movie of castMovies) {
        if (!uniqueMovies.has(movie.id)) {
          uniqueMovies.set(movie.id, movie);
        }
      }

      actorMovies.value = Array.from(uniqueMovies.values());
    } catch (error) {
      console.error("Erro ao carregar filmes do ator:", error);
    } finally {
      isLoadingActorMovies.value = false;
    }
  }

  function clearSelectedActor() {
    selectedActor.value = null;
    actorMovies.value = [];
    isLoadingActorMovies.value = false;
  }

  return {
    trendingActors,
    isLoadingActors,
    selectedActor,
    actorMovies,
    isLoadingActorMovies,
    loadTrendingPeople,
    selectActor,
    clearSelectedActor
  };
});
