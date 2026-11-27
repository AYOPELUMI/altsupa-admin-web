export interface FilterParams {
  [key: string]: string | number | boolean | null | undefined;
}

export function buildUrlQueryParams(
  baseUrl: string,
  filter: FilterParams
): string {
  const queryParams = Object.keys(filter)
    .filter(
      (key) =>
        filter[key] !== undefined &&
        filter[key] !== null &&
        !Number.isNaN(filter[key]) &&
        filter[key] !== ""
    )
    .map((key) => {
      // Encode the key and value but preserve square brackets for readability
      const encodedKey = encodeURIComponent(key)
        .replace(/%5B/g, "[")
        .replace(/%5D/g, "]");
      const encodedValue = encodeURIComponent(String(filter[key]));
      return `${encodedKey}=${encodedValue}`;
    })
    .join("&");

  return queryParams ? `${baseUrl}?${queryParams}` : baseUrl;
}
