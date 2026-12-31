import { Link } from "react-router-dom";
import { useAccount, useChainId, usePublicClient, useReadContract, useReadContracts, useWriteContract } from "wagmi";
import { useState } from "react";
import { FACTORIES } from "../lib/config";
import { factoryAbi, tokenAbi } from "../lib/abi";
import { fmtEth, fmtTok } from "../lib/format";
import { CoinAvatar } from "../components/CoinAvatar";
import { Crewmate } from "../components/Crewmate";
import { Confetti, Toast } from "../components/Fx";
import { StarButton } from "../components/StarButton";
import { useWatchlist } from "../lib/useWatchlist";

function Watching({ chainId }: { chainId: number }) {
  const { list } = useWatchlist(chainId);
  const { data } = useReadContracts({
    contracts: list.flatMap((t) => [
      { address: t, abi: tokenAbi, chainId, functionName: "name" },
      { address: t, abi: tokenAbi, chainId, functionName: "symbol" },
      { address: t, abi: tokenAbi, chainId, functionName: "spotPrice" },
    ] as const),
    query: { enabled: list.length > 0 },
  });
  return (
    <>
      <h2 className="section-title">⭐ Watching</h2>
      {list.length === 0 && <p className="warn">Tap ☆ on any coin to keep an eye on it here. Saved in this browser only.</p>}
      <div className="grid">
        {list.map((t, i) => (
          <div className="coinwrap" key={t}>
            <StarButton address={t} chainId={chainId} />
            <Link className="card coin" to={`/token/${chainId}/${t}`}>
              <div className="top"><CoinAvatar address={t} /><div><h3>{(data?.[i * 3]?.result as string) ?? "…"}</h3><span className="sym">${(data?.[i * 3 + 1]?.result as string) ?? ""}</span></div></div>
              <div className="kv"><div>PRICE<b>{fmtEth(data?.[i * 3 + 2]?.result as bigint | undefined, 8)} Ξ</b></div></div>
            </Link>
          </div>
        ))}
      </div>
    </>
  );
}

export default function Portfolio() {
  const chainId = useChainId();
  const { address: me } = useAccount();
  const pc = usePublicClient({ chainId });
  const { writeContractAsync } = useWriteContract();
  const factory = FACTORIES[chainId];
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [boom, setBoom] = useState(0);
  const { data: len } = useReadContract({ address: factory, abi: factoryAbi, functionName: "allTokensLength", chainId, query: { enabled: !!factory } });
  const n = Number(len ?? 0n);
  const { data: list } = useReadContract({ address: factory, abi: factoryAbi, functionName: "getTokens", args: [BigInt(Math.max(0, n - 50)), 50n], chainId, query: { enabled: !!factory && n > 0 } });
  const toks = (list ?? []) as `0x${string}`[];
  const { data, refetch } = useReadContracts({
    contracts: toks.flatMap((t) => [
      { address: t, abi: tokenAbi, chainId, functionName: "symbol" },
      { address: t, abi: tokenAbi, chainId, functionName: "balanceOf", args: [me!] },
      { address: t, abi: tokenAbi, chainId, functionName: "withdrawableDividendOf", args: [me!] },
    ] as const),
    query: { enabled: !!me && toks.length > 0 },
  });
  const rows = toks.map((t, i) => ({ t, sym: data?.[i * 3]?.result as string, bal: (data?.[i * 3 + 1]?.result ?? 0n) as bigint, div: (data?.[i * 3 + 2]?.result ?? 0n) as bigint }))
    .filter((r) => r.bal > 0n || r.div > 0n);
  const total = rows.reduce((a, r) => a + r.div, 0n);

  const claimable = rows.filter((x) => x.div > 0n);
  async function claimAll() {
    if (busy) return;
    setBusy(true);
    let done = 0;
    try {
      for (const r of claimable) {
        setMsg(`Claiming ${r.sym}… (${done + 1}/${claimable.length})`);
        const h = await writeContractAsync({ address: r.t, abi: tokenAbi, functionName: "claimDividends", chainId });
        await pc!.waitForTransactionReceipt({ hash: h });
        done++;
      }
      setBoom(Date.now()); setMsg("All claimed! 💰"); refetch(); setTimeout(() => setMsg(""), 3000);
    } catch (e: any) {
      const why = e?.shortMessage || e?.message || "failed";
      setMsg(done ? `Claimed ${done} of ${claimable.length}. ${why}` : why);
      refetch();
    } finally { setBusy(false); }
  }

  if (!me) return (
    <>
      <div className="empty-state"><Crewmate size={90} color="#22c55e" wave /><h3>Connect a wallet to see your stash</h3></div>
      <Watching chainId={chainId} />
    </>
  );
  return (
    <>
      <Confetti fire={boom} />
      <section className="panel">
        <h2>💰 My Stash</h2>
        <div className="stats"><span>COINS HELD<b>{rows.length}</b></span><span>UNCLAIMED PAYOUT<b>{fmtEth(total)} Ξ</b></span></div>
        <button className="btn yellow xl" disabled={total === 0n || busy} onClick={claimAll}>{busy ? "Claiming…" : "💸 Claim everything"}</button>
      </section>
      <h2 className="section-title">Your coins</h2>
      <div className="grid">
        {rows.map((r) => (
          <Link key={r.t} className="card coin" to={`/token/${chainId}/${r.t}`}>
            <div className="top"><CoinAvatar address={r.t} /><div><h3>${r.sym}</h3></div></div>
            <div className="kv"><div>BALANCE<b>{fmtTok(r.bal)}</b></div><div>TO CLAIM<b>{fmtEth(r.div)} Ξ</b></div></div>
          </Link>
        ))}
      </div>
      {rows.length === 0 && <div className="empty-state"><Crewmate size={90} color="#3b82f6" wave /><h3>Nothing here yet</h3><Link className="btn" to="/">Find a coin</Link></div>}
      <Watching chainId={chainId} />
      <Toast text={msg} />
    </>
  );
}
