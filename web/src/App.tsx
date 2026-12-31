import { useEffect } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import Home from "./pages/Home";
import Create from "./pages/Create";
import TokenPage from "./pages/TokenPage";
import Portfolio from "./pages/Portfolio";
import NotFound from "./pages/NotFound";
import { ErrorBoundary } from "./components/ErrorBoundary";
import Leaderboard from "./pages/Leaderboard";
import { NetworkGuard } from "./components/NetworkGuard";
import { FaucetBar } from "./components/FaucetBar";
import { Stars, Ticker } from "./components/Fx";
import { Crewmate } from "./components/Crewmate";

const TICKS = [
  "🚀 40% OF EVERY FEE GOES TO HOLDERS", "🛡️ NO LIQUIDITY POOL = NOTHING TO RUG", "⏳ CREATOR TOKENS VEST — NO DAY-ONE DUMPS",
  "🎁 10% OF SUPPLY RESERVED FOR SUBSCRIBERS", "💸 EARLY FLIPPERS PAY THE CREW", "🌉 LIVE ON ETH SEPOLIA + BASE SEPOLIA",
];

/** Jump back to the top of the page when the route changes. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? "on" : "");
  return (
    <>
      <ScrollToTop />
      <Stars />
      <header className="nav">
        <Link to="/" className="logo"><Crewmate size={34} color="#ef4444" /><span className="t">CreatorCoin</span></Link>
        <nav>
          <NavLink to="/" end className={cls}>🪐 Explore</NavLink>
          <NavLink to="/create" className={cls}>🛠️ Launch</NavLink>
          <NavLink to="/top" className={cls}>🏆 Top</NavLink>
          <NavLink to="/stash" className={cls}>💰 My Stash</NavLink>
        </nav>
        <ConnectButton chainStatus="icon" showBalance={false} accountStatus="avatar" />
      </header>
      <Ticker items={TICKS} />
      <NetworkGuard />
      <FaucetBar />
      <main>
        <ErrorBoundary><Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<Create />} />
          <Route path="/top" element={<Leaderboard />} />
          <Route path="/stash" element={<Portfolio />} />
          <Route path="/token/:chainId/:address" element={<TokenPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes></ErrorBoundary>
      </main>
      <footer>Testnet only · unaudited · play with fake ETH 🧪</footer>
    </>
  );
}
