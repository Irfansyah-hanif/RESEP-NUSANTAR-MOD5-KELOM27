// src/components/profile/FavoriteRecipesSection.jsx
import { Clock, Star, ChefHat, Heart, Loader, AlertCircle } from 'lucide-react';
import FavoriteButton from '../common/FavoriteButton';
import { getDifficultyColor } from '../../utils/helpers';
import { useFavorites } from '../../hooks/useFavorites';

/**
 * Section untuk menampilkan daftar resep favorit pengguna
 */
export default function FavoriteRecipesSection({ onRecipeClick }) {
  // Hook ini akan mengambil user_identifier dari userService
  // dan mem-fetch resep favorit dari API
  const { favorites: favoriteRecipes, loading, error } = useFavorites();

  if (loading) {
    return (
      <section className="mt-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Resep Favorit</h2>
        <div className="text-center py-12 bg-white/60 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-white/40">
          <Loader className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Memuat resep favorit...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mt-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Resep Favorit</h2>
        <div className="text-center py-12 bg-red-50 border border-red-200 rounded-3xl p-6 shadow-xl">
           <AlertCircle className="w-8 h-8 text-red-600 mx-auto mb-4" />
          <p className="text-red-600 font-medium">Terjadi Kesalahan</p>
          <p className="text-red-500 text-sm">{error?.message || 'Gagal memuat resep favorit'}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        <Heart className="w-6 h-6 text-red-500 fill-current" />
        Resep Favorit ({favoriteRecipes?.length || 0})
      </h2>

      {favoriteRecipes?.length === 0 ? (
        <div className="text-center py-12 bg-white/60 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-white/40">
          <p className="text-slate-500">Anda belum memiliki resep favorit.</p>
          <p className="text-slate-400 text-sm mt-2">
            Tekan ikon ❤️ di resep untuk menambahkannya ke daftar ini!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoriteRecipes.map((recipe) => (
            <div 
              key={recipe.id}
              className="group transform transition-all duration-300"
            >
              <div 
                // Meneruskan kategori agar RecipeDetail tahu skema warna yang digunakan
                onClick={() => onRecipeClick && onRecipeClick(recipe.id, recipe.category)} 
                className="relative bg-white/15 backdrop-blur-xl border border-white/25 rounded-2xl md:rounded-3xl overflow-hidden shadow-lg md:shadow-xl shadow-red-500/5 hover:shadow-red-500/15 transition-all duration-500 cursor-pointer group-hover:scale-[1.02] group-hover:bg-white/20">
                
                <div className="relative h-32 md:h-48 overflow-hidden">
                  <img 
                    src={recipe.image_url}
                    alt={recipe.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                  
                  {/* Favorite Button (agar bisa di-unfavorite langsung) */}
                  <div className="absolute top-3 right-3 z-10">
                    <FavoriteButton recipeId={recipe.id} size="sm" />
                  </div>
                </div>
                <div className="relative z-10 p-4">
                  <div className="flex items-center justify-between mb-3">
                    {/* Tag Makanan/Minuman */}
                    <span className={`text-xs font-semibold px-2 md:px-3 py-1 md:py-1.5 rounded-full capitalize ${
                      recipe.category === 'makanan' 
                        ? 'text-blue-700 bg-blue-100/90' 
                        : 'text-green-700 bg-green-100/90'
                    }`}>
                      {recipe.category || 'Resep'}
                    </span>
                    {recipe.average_rating > 0 && (
                      <div className="flex items-center space-x-1 bg-white/90 px-2 py-1 rounded-full">
                        <Star className="w-3 h-3 md:w-4 md:h-4 text-yellow-500 fill-current" />
                        <span className="text-xs md:text-sm font-semibold text-slate-700">{recipe.average_rating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-800 mb-3 text-base md:text-lg transition-colors duration-200 line-clamp-2">
                    {recipe.name}
                  </h3>
                  <div className="flex items-center justify-between text-xs md:text-sm text-slate-600">
                    <div className="flex items-center space-x-1 bg-white/70 px-2 md:px-3 py-1 md:py-2 rounded-full">
                      <Clock className="w-3 h-3 md:w-4 md:h-4" />
                      <span className="font-medium">{recipe.prep_time} mnt</span>
                    </div>
                    <div className="flex items-center space-x-1 bg-white/70 px-2 md:px-3 py-1 md:py-2 rounded-full">
                      <ChefHat className="w-3 h-3 md:w-4 md:h-4" />
                       <span className={`font-medium capitalize ${getDifficultyColor(recipe.difficulty)} px-2 py-1 rounded-full text-xs`}>{recipe.difficulty}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}