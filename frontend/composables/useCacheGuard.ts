export function useCacheGuard(complete: () => boolean) {
  if (!import.meta.server || complete()) return
  useRequestEvent()?.node.res.setHeader('cache-control', 'no-store')
}
