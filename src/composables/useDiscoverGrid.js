import { computed } from "vue";
import { useDiscoverMoviesStore } from "@/stores/discoverMovies.js";
import { useGenreMoviesStore } from "@/stores/genreMovies.js";
import { useActorStore } from "@/stores/actors";

export function useDiscoverGrid() {
  const discoverStore = useDiscoverMoviesStore();
  const genreStore = useGenreMoviesStore();
  const actorStore = useActorStore();

  const activeGrid = computed(() => {
    if (actorStore.selectedActor) {
      return {
        type: "actor",
        title: `Filmes de ${actorStore.selectedActor.name}`,
        movies: actorStore.actorMovies,
        isLoading: actorStore.isLoadingActorMovies,
        isLoadingMore: false,
        showBackButton: true,
        back: () => actorStore.clearSelectedActor(),
        loadMore: () => actorStore.showMoreActorMovies?.(),
      };
    }

    if (genreStore.selectedGenreId) {
      return {
        type: "genre",
        title: genreStore.genreTitle,
        movies: genreStore.genreMovies,
        isLoading: genreStore.isLoadingGenreMovies,
        isLoadingMore: genreStore.isLoadingMoreGenreMovies,
        showBackButton: true,
        back: () => genreStore.clearGenre(),
        loadMore: () => genreStore.loadMoreGenreMovies(),
      };
    }

    if (discoverStore.selectedCategory) {
      return {
        type: "category",
        title: discoverStore.categoryTitle,
        movies: discoverStore.categoryMovies,
        isLoading: discoverStore.isLoadingCategoryMovies,
        isLoadingMore: discoverStore.isLoadingMoreCategoryMovies,
        showBackButton: true,
        back: () => discoverStore.clearCategory(),
        loadMore: () => discoverStore.loadMoreCategoryMovies(),
      };
    }

    return null;
  });

  const isBusy = computed(
    () => !!activeGrid.value?.isLoading || !!activeGrid.value?.isLoadingMore,
  );

  function resetGrid() {
    actorStore.clearSelectedActor();
    genreStore.clearGenre();
    discoverStore.clearCategory();
  }

  return { activeGrid, isBusy, resetGrid };
}
