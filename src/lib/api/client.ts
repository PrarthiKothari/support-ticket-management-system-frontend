import createClient from 'openapi-fetch';
import type { paths } from './schema';

const api = createClient<paths>({
  baseUrl:
    process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000',
  credentials: 'include',
});

export default api;