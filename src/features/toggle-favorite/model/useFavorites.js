import { useSyncExternalStore } from 'react'

import {
  FAVORITES_STORAGE_KEY,
  FAVORITES_UPDATED_EVENT,
} from '../../../shared/lib/constants.js'

const isBrowser = typeof window !== 'undefined'
const EMPTY_FAVORITES = []
let cachedRawValue = null
let cachedFavoriteIds = EMPTY_FAVORITES

const readFavoriteIds = () => {
  if (!isBrowser) {
    return EMPTY_FAVORITES
  }

  const rawValue = window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? ''

  if (rawValue === cachedRawValue) {
    return cachedFavoriteIds
  }

  cachedRawValue = rawValue

  if (!rawValue) {
    cachedFavoriteIds = EMPTY_FAVORITES
    return cachedFavoriteIds
  }

  try {
    const parsed = JSON.parse(rawValue)

    if (!Array.isArray(parsed)) {
      cachedFavoriteIds = EMPTY_FAVORITES
      return cachedFavoriteIds
    }

    cachedFavoriteIds = parsed.map(Number).filter(Number.isFinite)
    return cachedFavoriteIds
  } catch {
    cachedFavoriteIds = EMPTY_FAVORITES
    return cachedFavoriteIds
  }
}

const subscribe = (callback) => {
  if (!isBrowser) {
    return () => {}
  }

  const handleChange = () => callback()

  window.addEventListener('storage', handleChange)
  window.addEventListener(FAVORITES_UPDATED_EVENT, handleChange)

  return () => {
    window.removeEventListener('storage', handleChange)
    window.removeEventListener(FAVORITES_UPDATED_EVENT, handleChange)
  }
}

const persistFavoriteIds = (favoriteIds) => {
  if (!isBrowser) {
    return
  }

  const normalizedFavoriteIds = favoriteIds.map(Number).filter(Number.isFinite)
  const nextRawValue = JSON.stringify(normalizedFavoriteIds)

  cachedRawValue = nextRawValue
  cachedFavoriteIds = normalizedFavoriteIds

  window.localStorage.setItem(FAVORITES_STORAGE_KEY, nextRawValue)
  window.dispatchEvent(new Event(FAVORITES_UPDATED_EVENT))
}

export function useFavorites() {
  const favoriteIds = useSyncExternalStore(
    subscribe,
    readFavoriteIds,
    () => EMPTY_FAVORITES
  )

  const toggleFavorite = (recipeId) => {
    const normalizedId = Number(recipeId)
    const nextFavoriteIds = favoriteIds.includes(normalizedId)
      ? favoriteIds.filter((id) => id !== normalizedId)
      : [...favoriteIds, normalizedId]

    persistFavoriteIds(nextFavoriteIds)
  }

  const clearFavorites = () => {
    persistFavoriteIds([])
  }

  return {
    favoriteIds,
    favoritesCount: favoriteIds.length,
    isFavorite: (recipeId) => favoriteIds.includes(Number(recipeId)),
    toggleFavorite,
    clearFavorites,
  }
}



