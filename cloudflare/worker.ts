export interface AdminWorkerEnv {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
  API_ORIGIN?: string;
  SHARED_API_ORIGIN?: string;
  APP_MODE?: string;
}

function normalizeOrigin(raw?: string): string {
  const trimmed = (raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    return parsed.origin;
  } catch {
    return '';
  }
}

function withSecurityHeaders(res: Response): Response {
  const headers = new Headers(res.headers);
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export default {
  async fetch(request: Request, env: AdminWorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const apiOrigin = normalizeOrigin(env.SHARED_API_ORIGIN || env.API_ORIGIN);

    if (url.pathname === '/api/health' && !apiOrigin) {
      return new Response(
        JSON.stringify({
          ok: true,
          worker: 'admintading',
          runtime: 'cloudflare-worker',
          apiOriginConfigured: false,
          timestamp: new Date().toISOString(),
        }),
        { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } }
      );
    }

    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/ws/')) {
      if (!apiOrigin) {
        return new Response(
          JSON.stringify({
            error: 'SHARED_API_ORIGIN / API_ORIGIN is not configured for admintading.',
          }),
          { status: 503, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } }
        );
      }
      const upstreamUrl = `${apiOrigin}${url.pathname}${url.search}`;
      const headers = new Headers(request.headers);
      headers.set('X-Forwarded-Host', url.host);
      headers.set('X-Forwarded-Proto', url.protocol.replace(':', ''));
      return fetch(
        new Request(upstreamUrl, {
          method: request.method,
          headers,
          body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
          redirect: 'manual',
        })
      );
    }

    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status === 404 && !url.pathname.includes('.')) {
      const spa = await env.ASSETS.fetch(new Request(new URL('/index.html', url.origin).toString(), request));
      return withSecurityHeaders(spa);
    }
    return withSecurityHeaders(assetResponse);
  },
};
