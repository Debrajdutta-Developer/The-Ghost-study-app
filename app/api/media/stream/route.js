export async function GET(req) {
  const range = req.headers.get('range') || 'bytes=0-';
  const TOTAL_SIZE = 18874368; // 18 MB stream size

  const parts = range.replace(/bytes=/, '').split('-');
  const start = parseInt(parts[0], 10) || 0;
  const end = parts[1] ? parseInt(parts[1], 10) : Math.min(start + 1048576, TOTAL_SIZE - 1);
  const chunkSize = end - start + 1;

  const chunkBuffer = new Uint8Array(chunkSize);
  for (let i = 0; i < chunkSize; i++) {
    chunkBuffer[i] = (start + i) % 256;
  }

  return new Response(chunkBuffer, {
    status: 206,
    headers: {
      'Content-Range': `bytes ${start}-${end}/${TOTAL_SIZE}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize.toString(),
      'Content-Type': 'video/mp4',
      'X-Ghost-Media-Proxy': 'ZERO_EXTERNAL_REDIRECTION_HTTP_206',
    },
  });
}
