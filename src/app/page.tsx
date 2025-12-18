'use client';

import { useState, useEffect, useRef } from 'react';
import { Screen, Product, AmazonApiResponse } from '@/lib/types';
import { getProductReviews } from '@/lib/amazon-api';
import { useFavorites } from '@/hooks/use-favorites';
import { Navigation } from '@/components/custom/navigation';
import { ProductCard } from '@/components/custom/product-card';
import { ReviewCard } from '@/components/custom/review-card';
import { RatingChart } from '@/components/custom/rating-chart';
import { Search, Filter, TrendingUp, Zap, Package, ArrowLeft, Loader2, Bell, Clock, ExternalLink, ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AmazonDeal {
  deal_id: string;
  deal_type: string;
  deal_title: string;
  deal_photo: string;
  deal_state: string;
  deal_url: string;
  canonical_deal_url: string;
  deal_starts_at: string;
  deal_ends_at: string;
  deal_price: {
    amount: string;
    currency: string;
  };
  list_price: {
    amount: string;
    currency: string;
  };
  savings_percentage: number;
  savings_amount: {
    amount: string;
    currency: string;
  };
  deal_badge?: string;
  type: string;
  product_asin: string;
}

export default function AmazonDiscountHunter() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productData, setProductData] = useState<AmazonApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [dealsLoading, setDealsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Auto-refresh config
  const [autoRefresh, setAutoRefresh] = useState<boolean>(() => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('ad_autoRefresh') : null;
      return raw ? JSON.parse(raw) : true;
    } catch {
      return true;
    }
  });
  const [refreshInterval, setRefreshInterval] = useState<number>(() => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('ad_refreshInterval') : null;
      return raw ? Number(raw) : 300000; // default 5 minutes
    } catch {
      return 300000;
    }
  });

  // refs
  const abortControllerRef = useRef<AbortController | null>(null);
  const updateIntervalRef = useRef<number | null>(null); // browser setInterval returns number

  const { favorites, toggleFavorite, isFavorite } = useFavorites();

  const categories = ['all', 'Eletrônicos', 'Áudio', 'Wearables', 'Casa Inteligente', 'Acessórios'];

  // Type guard for getProductReviews response
  const isAmazonApiResponse = (obj: any): obj is AmazonApiResponse => {
    return !!(obj && typeof obj === 'object' && typeof obj.status === 'string' && obj.data && Array.isArray(obj.data.reviews));
  };

  // Function to start interval when autoRefresh is enabled
  const startAutoRefresh = () => {
    // Clear any existing
    if (updateIntervalRef.current) {
      window.clearInterval(updateIntervalRef.current);
      updateIntervalRef.current = null;
    }

    if (!autoRefresh) return;

    // setInterval returns a number in browsers
    const id = window.setInterval(() => {
      console.log('🔄 Atualizando ofertas automaticamente...');
      fetchDeals();
    }, refreshInterval);

    updateIntervalRef.current = id;
  };

  // Function to stop interval
  const stopAutoRefresh = () => {
    if (updateIntervalRef.current) {
      window.clearInterval(updateIntervalRef.current);
      updateIntervalRef.current = null;
    }
  };

  // Função para buscar deals da API
  const fetchDeals = async () => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    try {
      setDealsLoading(true);
      setFetchError(null);

      const response = await fetch('/api/deals?country=br', {
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Validar e filtrar deals com dados completos
      const validDeals = data?.data?.deals?.filter((deal: AmazonDeal) =>
        deal.deal_price?.amount &&
        deal.list_price?.amount &&
        deal.product_asin &&
        deal.deal_title &&
        deal.deal_state === 'AVAILABLE'
      ) || [];

      // Converter deals para formato Product
      const convertedProducts: Product[] = validDeals.map((deal: AmazonDeal) => ({
        id: deal.deal_id,
        asin: deal.product_asin,
        dealUrl: deal.deal_url,
        canonicalUrl: deal.canonical_deal_url,
        name: deal.deal_title,
        price: parseFloat(deal.deal_price.amount),
        originalPrice: parseFloat(deal.list_price.amount),
        discount: deal.savings_percentage || 0,
        image: deal.deal_photo,
        rating: 4.5,
        reviewCount: 0,
        category: 'Eletrônicos',
        inStock: true,
        dealBadge: deal.deal_badge,
        dealStartsAt: deal.deal_starts_at,
        dealEndsAt: deal.deal_ends_at,
      }));

      setProducts(convertedProducts);
    } catch (error: any) {
      // Ignore abort errors
      if (error.name === 'AbortError') {
        return;
      }
      console.error('Erro ao buscar deals:', error);
      setProducts([]);
      setFetchError(error?.message || 'Erro desconhecido ao buscar ofertas.');
    } finally {
      setDealsLoading(false);
    }
  };

  // Initial fetch and start auto-refresh depending on settings
  useEffect(() => {
    fetchDeals();
    startAutoRefresh();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      stopAutoRefresh();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // React to changes in autoRefresh or refreshInterval
  useEffect(() => {
    try {
      localStorage.setItem('ad_autoRefresh', JSON.stringify(autoRefresh));
      localStorage.setItem('ad_refreshInterval', String(refreshInterval));
    } catch {
      // ignore localStorage errors
    }

    if (autoRefresh) {
      startAutoRefresh();
    } else {
      stopAutoRefresh();
    }

    return () => {
      // cleanup handled by start/stop
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh, refreshInterval]);

  // Atualizar quando o usuário voltar para a aba/janela
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log('👀 Usuário voltou - atualizando ofertas...');
        fetchDeals();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleProductClick = async (product: Product) => {
    setSelectedProduct(product);
    setCurrentScreen('details');
    setLoading(true);

    try {
      const data = await getProductReviews(product.asin);
      // Type-safe handling of external response
      if (isAmazonApiResponse(data)) {
        setProductData(data);
      } else {
        console.warn('getProductReviews returned unexpected shape, ignoring:', data);
        setProductData(null);
      }
    } catch (err) {
      console.error('Erro ao buscar avaliações:', err);
      setProductData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToDashboard = () => {
    setCurrentScreen('dashboard');
    setSelectedProduct(null);
    setProductData(null);
  };

  const openAmazonProduct = (product: Product) => {
    // Prioridade 1: URL direta do deal (mais confiável)
    if (product.dealUrl) {
      window.open(product.dealUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    // Prioridade 2: URL canônica do deal
    if (product.canonicalUrl) {
      window.open(product.canonicalUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    // Prioridade 3: Construir URL com ASIN
    if (product.asin && product.asin.trim() !== '') {
      window.open(`https://www.amazon.com.br/dp/${product.asin}`, '_blank', 'noopener,noreferrer');
      return;
    }

    // Fallback: abrir página de ofertas da Amazon
    window.open('https://www.amazon.com.br/deals', '_blank', 'noopener,noreferrer');
  };

  // Retry handler for failures
  const handleRetryFetchDeals = () => {
    setFetchError(null);
    fetchDeals();
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] pb-20 md:pb-8">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0D0D0D]/95 backdrop-blur-xl border-b border-[#2A2A2A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-[#FFA500] to-[#FF8C00] p-2.5 rounded-xl">
                <Package className="w-6 h-6 text-black" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white font-inter">
                  Amazon<span className="text-[#FFA500]">DiscountHunter</span>
                </h1>
                <p className="text-xs text-gray-500">Encontre as melhores ofertas</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Auto-refresh controls */}
              <div className="flex items-center gap-3 bg-[#1A1A1A] border border-[#2A2A2A] rounded-full px-3 py-2">
                <label className="flex items-center gap-2 text-sm text-gray-300">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    className="w-4 h-4"
                  />
                  Auto-refresh
                </label>

                <select
                  value={refreshInterval}
                  onChange={(e) => setRefreshInterval(Number(e.target.value))}
                  className="bg-transparent text-sm text-gray-300 outline-none"
                  title="Intervalo de atualização"
                >
                  <option value={60000}>1 min</option>
                  <option value={300000}>5 min</option>
                  <option value={900000}>15 min</option>
                  <option value={1800000}>30 min</option>
                </select>
              </div>

              <Navigation
                currentScreen={currentScreen}
                onScreenChange={setCurrentScreen}
                favoriteCount={favorites.length}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Error notification (toast-like) */}
      {fetchError && (
        <div className="fixed right-4 top-20 z-50 w-96 bg-[#1A1A1A] border border-red-600 text-white rounded-lg shadow-lg overflow-hidden">
          <div className="p-4 flex items-start gap-3">
            <div className="flex-1">
              <div className="text-sm font-semibold text-red-300">Erro ao carregar ofertas</div>
              <div className="text-xs text-gray-300 mt-1 break-words">{fetchError}</div>
            </div>
            <div className="flex flex-col gap-2">
              <button
                onClick={handleRetryFetchDeals}
                className="bg-red-600 px-3 py-1 rounded text-xs font-medium hover:bg-red-700"
              >
                Tentar novamente
              </button>
              <button
                onClick={() => setFetchError(null)}
                className="bg-transparent border border-red-600 px-3 py-1 rounded text-xs text-red-300 hover:bg-red-700/20"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Screen */}
        {currentScreen === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* Hero Section */}
            <div className="relative bg-gradient-to-br from-[#1A1A1A] to-[#0D0D0D] rounded-3xl p-8 md:p-12 border border-[#2A2A2A] overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#FFA500]/10 rounded-full blur-3xl"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-[#FFA500] mb-4">
                  <Zap className="w-5 h-5" />
                  <span className="text-sm font-bold uppercase tracking-wider">Ofertas Quentes Hoje</span>
                </div>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 font-inter">
                  Descubra Incríveis<br />
                  <span className="text-[#FFA500]">Descontos</span> na Amazon Brasil
                </h2>
                <p className="text-gray-400 text-lg max-w-2xl">
                  Rastreie preços, receba alertas e nunca perca uma oferta nos seus produtos favoritos.
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Produtos Rastreados', value: products.length.toString(), icon: Package },
                { label: 'Desconto Médio', value: products.length > 0 ? `${Math.round(products.reduce((acc, p) => acc + p.discount, 0) / products.length)}%` : '0%', icon: TrendingUp },
                { label: 'Alertas Ativos', value: favorites.length.toString(), icon: Bell },
                { label: 'Economizado Hoje', value: `R${products.slice(0, 5).reduce((acc, p) => acc + (p.originalPrice - p.price), 0).toFixed(0)}`, icon: Zap },
              ].map((stat, i) => (
                <div key={i} className="bg-gradient-to-br from-[#1A1A1A] to-[#0D0D0D] p-6 rounded-2xl border border-[#2A2A2A]">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-[#FFA500]/10 rounded-lg">
                      <stat.icon className="w-5 h-5 text-[#FFA500]" />
                    </div>
                    <span className="text-sm text-gray-400">{stat.label}</span>
                  </div>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                </div>
              ))}
            </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar produtos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-[#FFA500] transition-colors"
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full sm:w-48 pl-12 pr-4 py-3 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl text-white focus:outline-none focus:border-[#FFA500] transition-colors appearance-none cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'Todas Categorias' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Error State */}
          {fetchError && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-red-500/20 rounded-lg">
                  <Zap className="w-5 h-5 text-red-500" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-red-400 mb-1">Erro ao carregar ofertas</h3>
                  <p className="text-xs text-gray-400 mb-3">{fetchError}</p>
                  <button
                    onClick={handleRetryFetchDeals}
                    className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-medium transition-colors"
                  >
                    Tentar Novamente
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Loading State */}
          {dealsLoading && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-12 h-12 text-[#FFA500] animate-spin mb-4" />
              <p className="text-gray-400">Carregando ofertas...</p>
            </div>
          )}

          {/* Products Grid */}
          {!dealsLoading && !fetchError && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isFavorite={isFavorite(product.id)}
                  onToggleFavorite={() => toggleFavorite(product)}
                  onClick={() => handleProductClick(product)}
                />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!dealsLoading && !fetchError && filteredProducts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12">
              <Package className="w-16 h-16 text-gray-600 mb-4" />
              <p className="text-gray-400 text-center">
                {searchQuery || selectedCategory !== 'all'
                  ? 'Nenhum produto encontrado com os filtros aplicados'
                  : 'Nenhuma oferta disponível no momento'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Product Details Screen */}
      {currentScreen === 'details' && selectedProduct && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={handleBackToDashboard}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Voltar</span>
          </button>

          <div className="bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] overflow-hidden">
            <div className="relative h-80 bg-[#0D0D0D]">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full h-full object-contain p-8"
              />
              {selectedProduct.dealBadge && (
                <div className="absolute top-4 right-4 bg-[#FFA500] text-black px-3 py-1 rounded-lg text-sm font-bold">
                  {selectedProduct.dealBadge}
                </div>
              )}
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">{selectedProduct.name}</h2>
                <p className="text-sm text-gray-400">ASIN: {selectedProduct.asin}</p>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold text-white">
                  R$ {selectedProduct.price.toFixed(2)}
                </span>
                <span className="text-xl text-gray-500 line-through">
                  R$ {selectedProduct.originalPrice.toFixed(2)}
                </span>
                <span className="px-3 py-1 bg-green-500/10 text-green-500 rounded-lg text-sm font-bold">
                  -{selectedProduct.discount}%
                </span>
              </div>

              <button
                onClick={() => openAmazonProduct(selectedProduct)}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#FFA500] to-[#FF8C00] text-black font-bold py-4 rounded-xl hover:opacity-90 transition-opacity"
              >
                <ShoppingCart className="w-5 h-5" />
                Ver na Amazon
                <ExternalLink className="w-4 h-4" />
              </button>

              {loading && (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-8 h-8 text-[#FFA500] animate-spin" />
                </div>
              )}

              {!loading && productData && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-4">Distribuição de Avaliações</h3>
                    <RatingChart distribution={productData.data.rating_distribution} />
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white mb-4">Avaliações Recentes</h3>
                    <div className="space-y-4">
                      {productData.data.reviews.slice(0, 5).map(review => (
                        <ReviewCard key={review.review_id} review={review} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Favorites Screen */}
      {currentScreen === 'favorites' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h2 className="text-2xl font-bold text-white mb-6">Meus Favoritos</h2>

          {favorites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Package className="w-16 h-16 text-gray-600 mb-4" />
              <p className="text-gray-400 text-center">Nenhum produto favoritado ainda</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isFavorite={true}
                  onToggleFavorite={() => toggleFavorite(product)}
                  onClick={() => handleProductClick(product)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Notifications Screen */}
      {currentScreen === 'notifications' && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={() => setCurrentScreen('dashboard')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Voltar</span>
          </button>

          <h2 className="text-2xl font-bold text-white mb-6">Configurações de Atualização</h2>

          <div className="space-y-4">
            <div className="bg-[#1A1A1A] rounded-xl border border-[#2A2A2A] p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">Atualização Automática</h3>
                  <p className="text-sm text-gray-400">Buscar novas ofertas automaticamente</p>
                </div>
                <button
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={cn(
                    'relative w-14 h-8 rounded-full transition-colors',
                    autoRefresh ? 'bg-[#FFA500]' : 'bg-[#2A2A2A]'
                  )}
                >
                  <div
                    className={cn(
                      'absolute top-1 w-6 h-6 bg-white rounded-full transition-transform',
                      autoRefresh ? 'translate-x-7' : 'translate-x-1'
                    )}
                  />
                </button>
              </div>

              {autoRefresh && (
                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Intervalo de atualização: {refreshInterval / 60000} minutos
                  </label>
                  <input
                    type="range"
                    min="60000"
                    max="600000"
                    step="60000"
                    value={refreshInterval}
                    onChange={(e) => setRefreshInterval(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>1 min</span>
                    <span>10 min</span>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-blue-500 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-blue-400 mb-1">Atualização Inteligente</h4>
                  <p className="text-xs text-gray-400">
                    As ofertas são atualizadas automaticamente quando você retorna à página, garantindo sempre as informações mais recentes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <Navigation currentScreen={currentScreen} onNavigate={setCurrentScreen} />
    </div>
  );
}
