import axios, { AxiosRequestConfig, AxiosResponse } from "axios";

const getBaseURL = () => {
  if (typeof window !== "undefined") {
    return "/api";
  }
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return `${process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')}/api`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}/api`;
  }
  return `http://localhost:${process.env.PORT || 3000}/api`;
};

const rawApi = axios.create({
  baseURL: getBaseURL(),
});

rawApi.interceptors.request.use((config) => {
  if (typeof window === "undefined" && !config.baseURL?.startsWith("http")) {
    config.baseURL = getBaseURL();
  }
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Client-side in-flight request deduplication & memory cache
interface CacheEntry {
  data: any;
  timestamp: number;
}

const clientCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<AxiosResponse<any>>>();
const DEFAULT_TTL_MS = 60 * 1000; // 60 seconds client cache
let cacheEpoch = 0;

export function clearClientApiCache(prefix?: string) {
  cacheEpoch++;
  if (!prefix) {
    clientCache.clear();
    inFlightRequests.clear();
    return;
  }
  for (const key of clientCache.keys()) {
    if (key.includes(prefix)) {
      clientCache.delete(key);
    }
  }
  for (const key of inFlightRequests.keys()) {
    if (key.includes(prefix)) {
      inFlightRequests.delete(key);
    }
  }
}

// Custom wrapper with deduplication and caching for GET requests
const api = {
  ...rawApi,
  get: async <T = any, R = AxiosResponse<T>, D = any>(
    url: string,
    config?: AxiosRequestConfig<D> & { bypassCache?: boolean; ttlMs?: number }
  ): Promise<R> => {
    // Only apply cache in browser environment
    const isBrowser = typeof window !== "undefined";
    const cacheKey = `${url}:${JSON.stringify(config?.params || {})}`;
    const ttl = config?.ttlMs ?? DEFAULT_TTL_MS;

    if (isBrowser && !config?.bypassCache) {
      // 1. Check existing fresh cache
      const cached = clientCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < ttl) {
        return {
          data: cached.data,
          status: 200,
          statusText: "OK (Cached)",
          headers: {},
          config: config as any,
        } as unknown as R;
      }

      // 2. Check in-flight promise to deduplicate simultaneous requests
      if (inFlightRequests.has(cacheKey)) {
        return inFlightRequests.get(cacheKey) as unknown as Promise<R>;
      }
    }

    // 3. Initiate request and track in-flight promise
    const requestEpoch = cacheEpoch;
    const requestPromise = rawApi
      .get<T, AxiosResponse<T>, D>(url, config)
      .then((response) => {
        if (isBrowser && !config?.bypassCache && requestEpoch === cacheEpoch) {
          clientCache.set(cacheKey, {
            data: response.data,
            timestamp: Date.now(),
          });
        }
        return response as unknown as R;
      })
      .finally(() => {
        inFlightRequests.delete(cacheKey);
      });

    if (isBrowser && !config?.bypassCache) {
      inFlightRequests.set(cacheKey, requestPromise as any);
    }

    return requestPromise;
  },

  post: async <T = any, R = AxiosResponse<T>, D = any>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig<D>
  ): Promise<R> => {
    clearClientApiCache();
    const res = await rawApi.post<T, R, D>(url, data, config);
    clearClientApiCache();
    return res;
  },

  put: async <T = any, R = AxiosResponse<T>, D = any>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig<D>
  ): Promise<R> => {
    clearClientApiCache();
    const res = await rawApi.put<T, R, D>(url, data, config);
    clearClientApiCache();
    return res;
  },

  delete: async <T = any, R = AxiosResponse<T>, D = any>(
    url: string,
    config?: AxiosRequestConfig<D>
  ): Promise<R> => {
    clearClientApiCache();
    const res = await rawApi.delete<T, R, D>(url, config);
    clearClientApiCache();
    return res;
  },

  patch: async <T = any, R = AxiosResponse<T>, D = any>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig<D>
  ): Promise<R> => {
    clearClientApiCache();
    const res = await rawApi.patch<T, R, D>(url, data, config);
    clearClientApiCache();
    return res;
  },

  interceptors: rawApi.interceptors,
  defaults: rawApi.defaults,
};

export default api;
