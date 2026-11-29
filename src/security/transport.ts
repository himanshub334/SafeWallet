/**
 * Transport policy guard. JavaScript fetch relies on the platform TLS stack.
 * Certificate/public-key pinning must be implemented natively for production.
 */
export function assertHttpsBaseUrl(baseUrl: string) {
  const url = new URL(baseUrl);
  if (url.protocol !== 'https:' && __DEV__ !== true) {
    throw new Error('HTTPS is required outside development builds.');
  }
}
