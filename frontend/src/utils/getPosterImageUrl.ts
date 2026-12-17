import { apiBaseUrl } from "../config/appConfig";

export function getPosterImageUrl(
  posterUrl: string | null | undefined,
): string | undefined {
  if (!posterUrl) return undefined;
  if (/^https?:\/\//i.test(posterUrl)) return posterUrl;
  if (posterUrl.startsWith("/uploads/movies/")) {
    return new URL(posterUrl, new URL(apiBaseUrl, window.location.origin).origin)
      .toString();
  }
  return posterUrl;
}
