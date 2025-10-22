// calls logo.dev's API to get the logo for a merchant, saves it to the R2 bucket, and returns the API path to the logo
import { getDomain as getRegistrableDomain } from "tldts";

export async function getLogo(env: Env, merchantWebsite: string): Promise<string> {
  const merchantDomain = getMerchantDomain(merchantWebsite);
  await saveLogo(env, merchantDomain);
  return `/logos/${merchantDomain}`;
}

// given a merchant website, like https://www.example.com, return the domain, like example.com
function getMerchantDomain(merchantWebsite: string): string {
  const domain = getRegistrableDomain(merchantWebsite);
  if (domain === null) {
    throw new Error(`Invalid merchant website or domain: '${merchantWebsite}'`);
  }
  return domain.toLowerCase();
}

// save the logo to the R2 bucket and return the key
async function saveLogo(env: Env, merchantDomain: string): Promise<string> {
  const key = `${merchantDomain}.webp`;
  const logoExists = await checkLogoExists(env, merchantDomain);
  if (logoExists) {
    console.log(`Logo already exists in R2 bucket for merchant: '${merchantDomain}'`);
  } else {
    const logoDevUrl = `https://img.logo.dev/${merchantDomain}?token=${env.LOGO_DEV_TOKEN}&size=300&retina=true&format=webp`;
    const response = await fetch(logoDevUrl);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch logo from logo.dev for '${merchantDomain}': ${response.status} ${response.statusText}`,
      );
    }
    const body = await response.arrayBuffer();
    const object = await env.LOGOS.put(key, body, { httpMetadata: { contentType: "image/webp" } });
    if (object === null) {
      throw new Error(`Failed to save logo to R2 bucket for merchant: '${merchantDomain}'`);
    }
  }
  return key;
}

// check if the logo exists in the R2 bucket and return true if it does, false otherwise
async function checkLogoExists(env: Env, merchantDomain: string): Promise<boolean> {
  const key = `${merchantDomain}.webp`;
  const object = await env.LOGOS.get(key);
  return object !== null;
}
