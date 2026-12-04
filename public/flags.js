// Minimal GrowthBook-style flag client. Payload is served at /flags.json per environment.
let features = null;

export async function loadFlags(fetchImpl = globalThis.fetch) {
  const res = await fetchImpl("/flags.json");
  features = (await res.json()).features || {};
  return features;
}

export function isOn(key, payload = features) {
  return Boolean(payload?.[key]?.defaultValue);
}
