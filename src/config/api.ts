const configuredBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

export const API_BASE_URL = configuredBaseUrl?.trim() ? configuredBaseUrl.trim() : '';
