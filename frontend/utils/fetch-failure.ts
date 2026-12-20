/**
 * The error a page should throw when its main fetch came back empty: a real
 * 404 stays a 404, anything else (WordPress down or rate limiting) is a 503,
 * so search engines retry instead of dropping the URL.
 */
export function fetchFailure(error: { statusCode?: number } | null | undefined, notFound: string) {
  return error?.statusCode === 404 || !error
    ? createError({ statusCode: 404, statusMessage: notFound })
    : createError({ statusCode: 503, statusMessage: 'Temporarily unavailable, please try again shortly' })
}
