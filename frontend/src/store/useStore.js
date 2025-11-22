import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setAuth: (user, token) =>
        set({
          user,
          token,
          isAuthenticated: true,
        }),

      logout: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'auth-storage',
    }
  )
);

export const useContentStore = create((set) => ({
  contents: [],
  selectedDate: new Date(),
  loading: false,
  error: null,

  setContents: (contents) => set({ contents }),

  setSelectedDate: (date) => set({ selectedDate: date }),

  setLoading: (loading) => set({ loading }),

  setError: (error) => set({ error }),

  addContent: (content) =>
    set((state) => ({ contents: [...state.contents, content] })),

  updateContent: (id, updates) =>
    set((state) => ({
      contents: state.contents.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    })),

  deleteContent: (id) =>
    set((state) => ({
      contents: state.contents.filter((c) => c.id !== id),
    })),
}));
