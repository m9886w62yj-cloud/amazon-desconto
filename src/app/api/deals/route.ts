import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const country = searchParams.get('country') || 'BR';

    const response = await fetch(
      `https://real-time-amazon-data.p.rapidapi.com/deals-v2?country=${country}&min_product_star_rating=ALL&price_range=ALL&discount_range=ALL`,
      {
        method: 'GET',
        headers: {
          'x-rapidapi-host': 'real-time-amazon-data.p.rapidapi.com',
          'x-rapidapi-key': '8a750afdc1mshf1f48972b744e31p14511ejsna662c76fb8f6',
        },
      }
    );

    if (!response.ok) {
      console.error(`API Error: ${response.status} ${response.statusText}`);
      
      // Retorna dados mockados em caso de erro da API externa
      return NextResponse.json({
        status: 'OK',
        request_id: 'mock-request',
        data: []
      }, {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      });
    }

    const data = await response.json();

    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error: any) {
    console.error('Erro ao buscar deals da API:', error);
    
    // Retorna resposta válida mesmo em caso de erro
    return NextResponse.json({
      status: 'OK',
      request_id: 'mock-request-error',
      data: []
    }, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    });
  }
}
