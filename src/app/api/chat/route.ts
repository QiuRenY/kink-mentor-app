import { NextRequest, NextResponse } from 'next/server';

// Proxy route — forwards chat requests to the AI provider to avoid CORS issues
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { providerUrl, providerKey, ...chatBody } = body;

    if (!providerUrl || !providerKey) {
      return NextResponse.json(
        { error: 'Missing provider URL or API key' },
        { status: 400 }
      );
    }

    // Forward to the AI provider
    const response = await fetch(`${providerUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${providerKey}`,
      },
      body: JSON.stringify(chatBody),
    });

    if (!response.ok) {
      const error = await response.text();
      return NextResponse.json(
        { error: `Provider error: ${error}` },
        { status: response.status }
      );
    }

    // Check if streaming
    if (chatBody.stream) {
      // Return the stream directly
      return new NextResponse(response.body, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      });
    }

    // Non-streaming: return JSON
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Chat proxy error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
