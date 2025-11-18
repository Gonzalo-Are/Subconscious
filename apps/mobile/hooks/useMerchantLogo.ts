import { API_BASE_V1 } from "@/constants/env";
import { useLogosStore } from "@/store/logos";
import { Buffer } from "@craftzdog/react-native-buffer";
import { useEffect } from "react";

export function useMerchantLogo(slug: string) {
  const entry = useLogosStore((s) => (slug ? s.bySlug[slug] : undefined));
  const upsertLogo = useLogosStore((s) => s.upsert);

  useEffect(() => {
    if (!slug) return;
    const fetchLogo = async () => {
      if (!entry?.logoBase64) {
        try {
          const merchantResponse = await fetch(`${API_BASE_V1}/merchants/${slug}`);
          const merchantData = await merchantResponse.json();
          const name: string = merchantData.merchant.name;
          const logoPath: string = merchantData.merchant.logoPath;
          const logoUri: string = `${API_BASE_V1}${logoPath}`;

          const logoResponse = await fetch(logoUri);
          if (logoResponse.ok) {
            const imageBuffer = await logoResponse.arrayBuffer();
            const logoBase64 = Buffer.from(imageBuffer).toString("base64");
            upsertLogo(slug, {
              name,
              logoUri,
              logoBase64,
            });
          }
        } catch (error) {
          console.error("Error fetching merchant logo", error);
        }
      }
    };

    fetchLogo();

    return () => {};
  }, [slug, entry?.logoBase64, upsertLogo]);

  return { merchantName: entry?.name, logoBase64: entry?.logoBase64 } as const;
}
