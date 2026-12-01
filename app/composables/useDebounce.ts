import { onScopeDispose, ref, watch } from 'vue'
import type { Ref } from 'vue'

/** Keep the last committed value until the user pauses typing. */
export function useDebounce<T>(source: Ref<T>, delay = 350) {
  const debounced = ref<T>(source.value)
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(source, (value) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
      timer = undefined
    }, delay)
  })

  onScopeDispose(() => {
    if (timer) clearTimeout(timer)
  })
  return debounced
}
