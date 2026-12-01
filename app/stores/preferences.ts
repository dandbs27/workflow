import { defineStore } from 'pinia'

export type Density = 'comfortable' | 'compact'
interface PreferencesState {
  density: Density
  showTimeline: boolean
}

const STORAGE_KEY = 'workflow-ui-preferences'

export const usePreferencesStore = defineStore('preferences', {
  state: (): PreferencesState => ({ density: 'comfortable', showTimeline: true }),
  actions: {
    hydrate() {
      if (!import.meta.client) return
      try {
        const saved = localStorage.getItem(STORAGE_KEY)
        if (!saved) return
        const parsed = JSON.parse(saved) as Partial<PreferencesState>
        if (parsed.density === 'comfortable' || parsed.density === 'compact') this.density = parsed.density
        if (typeof parsed.showTimeline === 'boolean') this.showTimeline = parsed.showTimeline
      } catch {
        // Ignore invalid local preferences and keep safe defaults.
      }
    },
    persist() {
      if (!import.meta.client) return
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        density: this.density,
        showTimeline: this.showTimeline
      }))
    },
    setDensity(value: Density) {
      this.density = value
      this.persist()
    },
    setShowTimeline(value: boolean) {
      this.showTimeline = value
      this.persist()
    }
  }
})
