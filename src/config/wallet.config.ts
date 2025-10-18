import { WALLET_CURRENCIES } from "@/lib/constants";
import { registerAs } from "@nestjs/config";

export default registerAs("wallet", () => ({
  quidax: {
    currencies: WALLET_CURRENCIES,
    baseUrl: process.env.QUIDAX_API_URL,
    secretKey: process.env.QUIDAX_SECRET_KEY,
    publicKey: process.env.QUIDAX_PUBLIC_KEY,
  },
}));
