import { create } from 'zustand'
import { authAPI } from './services/api'

export const useStore = create((set, get) => ({
  user:       null,
  token:      localStorage.getItem('sf_token'),
  todayCount: 0,

  login: async (email, password) => {
    const { data } = await authAPI.login(email, password)
    localStorage.setItem('sf_token', data.access_token)
    set({
      token: data.access_token,
      user: {
        name: data.name,
        credits: data.credits,
        tier: data.tier,
        profile_photo_url: data.profile_photo_url,
      }

    })
  },

  register: async (email, password, name) => {
    const { data } = await authAPI.register(email, password, name)
    localStorage.setItem('sf_token', data.access_token)
    set({
      token: data.access_token,
      user: { name: data.name, credits: data.credits, tier: data.tier }

    })
  },

  logout: () => {
    localStorage.removeItem('sf_token')
    set({ token: null, user: null, todayCount: 0 })
  },

  fetchMe: async () => {
    try {
      const { data } = await authAPI.me()
      set({ user: data })
    } catch {
      get().logout()
    }
  },

  updateCredits: (n) =>
    set(s => ({ user: s.user ? { ...s.user, credits: n } : null })),

  setProfilePhoto: (url) =>
    set(s => ({ user: s.user ? { ...s.user, profile_photo_url: url } : null })),

  setTodayCount: (n) => set({ todayCount: n }),
}))
