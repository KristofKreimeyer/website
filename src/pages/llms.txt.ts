import type { APIRoute } from 'astro';
import { buildLlmsTxt } from '../data/llms';

export const GET: APIRoute = ({ site }) =>
  new Response(buildLlmsTxt((site ?? new URL('https://kristof-kreimeyer.de')).origin), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
