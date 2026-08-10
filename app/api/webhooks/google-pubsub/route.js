import { handlePubSubPayload } from '../../../../lib/classroom-stream.js';

export async function POST(req) {
  try {
    const body = await req.json();
    await handlePubSubPayload(body, req.headers);
    return new Response(null, { status: 204 });
  } catch (err) {
    console.error('PubSub Route Error:', err);
    return new Response(null, { status: 204 });
  }
}

export async function GET(req) {
  return Response.json({
    status: 'ACTIVE',
    service: 'GCP Pub/Sub Push Webhook Engine',
    httpResponseCode: 204,
  });
}
