import { API_BASE_V1 } from "@/constants/env";
import { useLogosStore } from "@/store/logos";
import { Buffer } from "@craftzdog/react-native-buffer";
import { useEffect } from "react";

interface MerchantResponse {
  merchant: {
    name: string;
    logoPath: string;
  };
}

interface UseMerchantLogoResult {
  merchantName: string | undefined;
  logoBase64: string | undefined;
}

export function useMerchantLogo(slug: string): UseMerchantLogoResult {
  const logoEntry = useLogosStore((state) => (slug ? state.bySlug[slug] : undefined));
  const upsertLogo = useLogosStore((state) => state.upsert);

  useEffect(() => {
    if (!slug) return;
    const fetchLogo = async () => {
      if (!logoEntry?.logoBase64) {
        try {
          const merchantResponse = await fetch(`${API_BASE_V1}/merchants/${slug}`);
          const merchantData: MerchantResponse = await merchantResponse.json();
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
  }, [slug, logoEntry?.logoBase64, upsertLogo]);

  return { merchantName: logoEntry?.name, logoBase64: logoEntry?.logoBase64 };
}
