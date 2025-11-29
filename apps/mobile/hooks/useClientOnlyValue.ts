// Native does not perform server (or build-time) rendering, so we can always return the client value.
export function useClientOnlyValue<ServerValue, ClientValue>(
  _server: ServerValue,
  client: ClientValue,
): ServerValue | ClientValue {
  return client;
}
