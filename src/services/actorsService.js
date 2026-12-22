import {
  getPopularMovies,
  getMovieWithCredits,
  getPersonMovies,
} from "@/services/tmdb.js";

const CACHE_TTL = 1000 * 60 * 60 * 6;
const CACHE_PREFIX = "trending_actors_v1";

const isValidActor = (actor) =>
  actor.known_for_department === "Acting" && !actor.adult && actor.profile_path;

function readCache(key) {
  try {
    const cached = JSON.parse(localStorage.getItem(key));
    if (cached && Date.now() - cached.savedAt < CACHE_TTL) return cached.data;
  } catch {
    localStorage.removeItem(key);
  }
  return null;
}

function writeCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
  }
}

export async function fetchTrendingActors({
  moviesCount = 9,
  castPerMovie = 4,
  limit = 20,
} = {}) {
  const cacheKey = `${CACHE_PREFIX}:${moviesCount}-${castPerMovie}-${limit}`;

  const cached = readCache(cacheKey);
  if (cached) return cached;

  const popular = await getPopularMovies();
  const topMovies = (popular.results || []).slice(0, moviesCount);

  const movies = await Promise.all(
    topMovies.map((m) => getMovieWithCredits(m.id).catch(() => null)),
  );

  const castLists = movies.map(
    (movie) => movie?.credits?.cast?.slice(0, castPerMovie) ?? [],
  );

  const unique = new Map();
  for (let rank = 0; rank < castPerMovie; rank++) {
    for (const cast of castLists) {
      const actor = cast[rank];
      if (actor && isValidActor(actor) && !unique.has(actor.id)) {
        unique.set(actor.id, actor);
      }
    }
  }

  const actors = [...unique.values()].slice(0, limit);

  if (actors.length > 0) writeCache(cacheKey, actors);

  return actors;
}

export async function fetchActorMovies(actorId) {
  const data = await getPersonMovies(actorId);

  const sorted = (data.cast || [])
    .filter((movie) => movie.poster_path)
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

  const unique = new Map();
  for (const movie of sorted) {
    if (!unique.has(movie.id)) unique.set(movie.id, movie);
  }

  return [...unique.values()];
}
