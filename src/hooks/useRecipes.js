// src/hooks/useRecipes.js
import { useState, useEffect, useCallback } from 'react';
import recipeService from '../services/recipeService';

// =================================================================
// CACHE LOGIC
// =================================================================
// Cache sederhana di luar komponen (in-memory)
// Kunci: recipeId, Nilai: { data: recipeObject, timestamp: Date.now() }
const recipeCache = {};
// Waktu cache: 5 menit (dalam milidetik)
const CACHE_LIFETIME = 5 * 60 * 1000; 

/**
 * Hapus cache resep tertentu (PENTING: Panggil ini setelah Edit/Delete)
 */
export const invalidateRecipeCache = (id) => {
  if (recipeCache[id]) {
    delete recipeCache[id];
    console.log(`Cache invalidated for recipe ${id}`);
  }
};
// =================================================================


/**
 * Custom hook for fetching recipes (Daftar Resep)
 * (Kita tidak cache daftar resep karena sering berubah/difilter)
 */
export function useRecipes(params = {}) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);

  const fetchRecipes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await recipeService.getRecipes(params);
      
      if (response.success) {
        setRecipes(response.data || []);
        setPagination(response.pagination || null);

        // (Opsional) Kita bisa tambahkan hasil ini ke cache individu
        (response.data || []).forEach(recipe => {
          if (!recipeCache[recipe.id]) {
            recipeCache[recipe.id] = {
              data: recipe,
              timestamp: Date.now()
            };
          }
        });

      } else {
        setError(response.message || 'Failed to fetch recipes');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while fetching recipes');
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]); // Gunakan JSON.stringify agar dependensi stabil

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  return {
    recipes,
    loading,
    error,
    pagination,
    refetch: fetchRecipes,
  };
}

/**
 * Custom hook for fetching a single recipe (Dengan Caching)
 */
export function useRecipe(id) {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ubah refetch menjadi fungsi yang stabil (tidak bergantung pada fetchRecipe)
  const refetch = useCallback(async (force = false) => {
    if (!id) {
      setLoading(false);
      return;
    }

    // 1. Cek Cache
    const cachedEntry = recipeCache[id];
    const isCacheValid = cachedEntry && (Date.now() - cachedEntry.timestamp < CACHE_LIFETIME);

    if (isCacheValid && !force) {
      setRecipe(cachedEntry.data);
      setLoading(false);
      setError(null);
      console.log(`Cache HIT for recipe ${id}`);
      return;
    }

    // 2. Jika tidak ada cache atau force=true, fetch dari API
    console.log(`Cache MISS for recipe ${id}. Fetching...`);
    try {
      setLoading(true);
      setError(null);
      const response = await recipeService.getRecipeById(id);
      
      if (response.success) {
        setRecipe(response.data);
        // Simpan ke cache
        recipeCache[id] = {
            data: response.data,
            timestamp: Date.now()
        };
      } else {
        setError(response.message || 'Failed to fetch recipe');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while fetching recipe');
      setRecipe(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    refetch(false); // Panggil saat mount
  }, [refetch]);

  return {
    recipe,
    loading,
    error,
    refetch: () => refetch(true), // Buat fungsi refetch yang selalu memaksa
  };
}