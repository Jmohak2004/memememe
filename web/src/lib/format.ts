import { formatEther } from "viem";
export const fmtEth = (v?: bigint, d = 5) => (v === undefined ? "–" : Number(formatEther(v)).toLocaleString(undefined, { maximumFractionDigits: d }));
export const fmtTok = (v?: bigint) => (v === undefined ? "–" : Number(formatEther(v)).toLocaleString(undefined, { maximumFractionDigits: 2 }));
export const short = (a: string) => (a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a);
export const fmtPct = (v?: number, d = 2) => (v === undefined || Number.isNaN(v) ? "–" : `${v.toFixed(d)}%`);
