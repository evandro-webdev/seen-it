<script setup>
import LoadingSpinner from "@/components/ui/LoadingSpinner.vue";
import MovieCard from "../cards/MovieCard.vue";
import { ArrowLeft } from "@lucide/vue";
import { useMovieDetailsStore } from "@/stores/movieDetails.js";

defineProps({
  grid: { type: Object, required: true },
});

const movieDetailsStore = useMovieDetailsStore();
</script>

<template>
  <div class="pt-2 space-y-4">
    <div class="flex items-center gap-2">
      <button v-if="grid.showBackButton" @click="grid.back()" class="p-1 text-gray-500">
        <ArrowLeft class="w-5 h-5" />
      </button>
      <h2 class="font-bold text-[#10355E] dark:text-[#B0D5FE] text-base">
        {{ grid.title }}
      </h2>
    </div>

    <LoadingSpinner v-if="grid.isLoading" full-screen />

    <template v-else>
      <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
        <MovieCard
          v-for="movie in grid.movies"
          :key="movie.id"
          :movie="movie"
          @click="movieDetailsStore.openModal(movie.id)"
        />
      </div>
      <LoadingSpinner v-if="grid.isLoadingMore" size="sm" />
    </template>
  </div>
</template>
