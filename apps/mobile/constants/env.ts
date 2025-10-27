export const TYPESENSE_HOST = process.env.EXPO_PUBLIC_TYPESENSE_HOST ?? "";
export const TYPESENSE_SEARCH_API_KEY = process.env.EXPO_PUBLIC_TYPESENSE_SEARCH_API_KEY ?? "";
export const API_BASE_V1 = process.env.EXPO_PUBLIC_API_BASE_V1 ?? "";

export const missingConfig = !TYPESENSE_HOST || !TYPESENSE_SEARCH_API_KEY || !API_BASE_V1;
