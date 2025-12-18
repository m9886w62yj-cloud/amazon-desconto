// Types for Amazon Discount Hunter

export interface Review {
  review_id: string;
  review_title: string;
  review_comment: string;
  review_star_rating: string;
  review_link: string;
  review_author_id: string;
  review_author: string;
  review_author_url: string;
  review_author_avatar: string;
}

export interface RatingDistribution {
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
}

export interface ProductData {
  asin: string;
  country: string;
  domain: string;
  rating_distribution: RatingDistribution;
  reviews: Review[];
}

export interface AmazonApiResponse {
  status: string;
  request_id: string;
  parameters: {
    asin: string;
    country: string;
    language: string;
  };
  data: ProductData;
}

export interface Product {
  id: string;
  asin: string;
  dealUrl?: string;
  canonicalUrl?: string;
  name: string;
  price: number;
  originalPrice: number;
  discount: number;
  image: string;
  rating: number;
  reviewCount: number;
  category: string;
  inStock: boolean;
  dealBadge?: string;
  dealStartsAt?: string;
  dealEndsAt?: string;
}

export type Screen = 'dashboard' | 'search' | 'details' | 'favorites' | 'notifications';
