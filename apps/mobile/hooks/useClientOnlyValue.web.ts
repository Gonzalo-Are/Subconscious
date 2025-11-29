import React from "react";

// `useEffect` is not invoked during server rendering.
// This hook returns the server value on the server and switches to the client value on the client.
export function useClientOnlyValue<ServerValue, ClientValue>(
  server: ServerValue,
  client: ClientValue,
): ServerValue | ClientValue {
  const [value, setValue] = React.useState<ServerValue | ClientValue>(server);
  React.useEffect(() => {
    setValue(client);
  }, [client]);

  return value;
}
