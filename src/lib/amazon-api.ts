// Amazon API Client - Now using Next.js API Routes for secure server-side calls

import { AmazonApiResponse } from './types';

export async function getProductReviews(asin: string, country: string = 'US'): Promise<AmazonApiResponse | null> {
  try {
    const response = await fetch(
      `/api/reviews?asin=${asin}&country=${country}`,
      {
        method: 'GET',
        cache: 'no-store',
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('API Error:', {
        status: response.status,
        error: data.error,
        details: data.details
      });
      throw new Error(data.error || `API Error: ${response.status}`);
    }

    // Verifica se a resposta tem o formato esperado
    if (data.status === 'ERROR') {
      console.error('API returned error status:', data);
      throw new Error(data.error?.message || 'API Error');
    }

    return data as AmazonApiResponse;
  } catch (error) {
    console.error('Error fetching product reviews:', error);
    return null;
  }
}

export async function searchProducts(query: string): Promise<any> {
  // Placeholder for search functionality
  // In production, you would use the appropriate RapidAPI endpoint
  return null;
}
