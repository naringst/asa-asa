export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);

    if (response.status !== 404) {
      return response;
    }

    const url = new URL(request.url);
    const routePath = url.pathname === '/' ? '/index' : url.pathname.replace(/\/$/, '');
    const routeUrl = new URL(`${routePath}.html`, url);

    return env.ASSETS.fetch(new Request(routeUrl, request));
  },
};
