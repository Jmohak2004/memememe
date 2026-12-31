import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { sepolia, baseSepolia, hardhat } from "wagmi/chains";
import { http } from "wagmi";
import { isAddress } from "viem";

export const WC_ID = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || "demo-project-id";

// Set VITE_ENABLE_LOCAL=true to add a local Hardhat node (chain 31337) for end-to-end testing.
const LOCAL = import.meta.env.VITE_ENABLE_LOCAL === "true";

export const wagmiConfig = getDefaultConfig({
  appName: "CreatorCoin",
  projectId: WC_ID,
  chains: LOCAL ? [sepolia, baseSepolia, hardhat] : [sepolia, baseSepolia],
  transports: { [sepolia.id]: http(), [baseSepolia.id]: http(), [hardhat.id]: http("http://127.0.0.1:8545") },
});

/** Only accept well-formed addresses from env; a typo becomes "not configured" instead of a broken read. */
const factoryAddr = (v: string | undefined): `0x${string}` | undefined =>
  v && isAddress(v) ? (v as `0x${string}`) : undefined;

export const FACTORIES: Record<number, `0x${string}` | undefined> = {
  [sepolia.id]: factoryAddr(import.meta.env.VITE_FACTORY_SEPOLIA),
  [baseSepolia.id]: factoryAddr(import.meta.env.VITE_FACTORY_BASE_SEPOLIA),
  [hardhat.id]: factoryAddr(import.meta.env.VITE_FACTORY_LOCAL),
};

export const FAUCETS: Record<number, { label: string; url: string }[]> = {
  [sepolia.id]: [
    { label: "Google Cloud Sepolia faucet", url: "https://cloud.google.com/application/web3/faucet/ethereum/sepolia" },
    { label: "Alchemy Sepolia faucet", url: "https://www.alchemy.com/faucets/ethereum-sepolia" },
  ],
  [baseSepolia.id]: [
    { label: "Coinbase Base Sepolia faucet", url: "https://portal.cdp.coinbase.com/products/faucet" },
    { label: "Alchemy Base Sepolia faucet", url: "https://www.alchemy.com/faucets/base-sepolia" },
  ],
};

export const EXPLORERS: Record<number, string> = {
  [sepolia.id]: "https://sepolia.etherscan.io",
  [baseSepolia.id]: "https://sepolia.basescan.org",
};
export const explorerAddr = (chainId: number, a: string) => (EXPLORERS[chainId] ? `${EXPLORERS[chainId]}/address/${a}` : undefined);
export const explorerTx = (chainId: number, h: string) => (EXPLORERS[chainId] ? `${EXPLORERS[chainId]}/tx/${h}` : undefined);
