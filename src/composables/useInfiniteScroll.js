import { onMounted, onUnmounted } from "vue";

export function useInfiniteScroll(callback, threshold = 200) {
  function handleScroll() {
    const { scrollHeight } = document.documentElement;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const distanceToBottom = scrollHeight - scrollTop - window.innerHeight;

    if (distanceToBottom < threshold) callback();
  }

  onMounted(() => window.addEventListener("scroll", handleScroll));
  onUnmounted(() => window.removeEventListener("scroll", handleScroll));
}
