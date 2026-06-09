"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ConnectButton } from "@/components/connectbtn";
import { MarketCard, MarketProps } from "@/components/marketcard";
import { Positions } from "@/components/positions";

const CATEGORIES = ["All", "Crypto", "Politics", "Sports", "Tech"];

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") ?? undefined;

  const [markets, setMarkets] = useState<MarketProps[]>([]);
  const [loading, setLoading] = useState(true); // Only used for initial mount
  const [isPending, startTransition] = useTransition(); // Handles loading state for category clicks

 useEffect(() => {
    let isMounted = true;

    const fetchMarkets = async () => {
      try {
        const url = activeCategory
          ? `/api/markets?category=${activeCategory}`
          : "/api/markets";
        const res = await fetch(url, { cache: "no-store" });
        const rawData = res.ok ? await res.json() : [];
        
        if (isMounted) {
          // 1. Map Supabase snake_case to React camelCase
          // 2. Filter out old markets that don't have contracts deployed yet
          const cleanData = rawData
            .map((m: any) => ({
              ...m,
              fpmmAddress: m.fpmm_address,
              conditionId: m.condition_id,
            }))
            .filter((m: any) => m.fpmmAddress && m.conditionId); 

          setMarkets(cleanData);
          setLoading(false);
        }
      } catch {
        if (isMounted) {
          setMarkets([]);
          setLoading(false);
        }
      }
    };

    fetchMarkets();

    return () => {
      isMounted = false;
    };
  }, [activeCategory]);
  
  const handleCategoryClick = (cat: string) => {
    const value = cat === "All" ? null : cat.toLowerCase();
    startTransition(() => {
      if (value) {
        router.push(`/?category=${value}`, { scroll: false });
      } else {
        router.push("/", { scroll: false });
      }
    });
  };

  return (
    <div
      style={{ fontFamily: "'Manrope', sans-serif" }}
      className="flex h-screen bg-black overflow-hidden"
    >
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-52 border-r border-zinc-900 bg-[#050505] h-full flex-shrink-0">
        <div className="h-14 px-5 flex items-center border-b border-zinc-900 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 bg-white flex items-center justify-center flex-shrink-0">
              <span className="text-black font-black text-sm leading-none">M</span>
            </div>
            <span className="font-extrabold text-[15px] tracking-tight text-white">
              MamoMarket
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5 overflow-y-auto">
          <NavSection label="Discover" />
          <NavLink href="/" label="Markets" active />
          <NavLink href="/trending" label="Trending" />
          <NavLink href="/volume" label="Top Volume" />
          <NavSection label="Account" className="mt-4" />
          <NavLink href="/portfolio" label="Portfolio" />
          <NavLink href="/history" label="History" />
          <NavLink href="/settings" label="Settings" />
        </nav>

        <div className="px-5 py-4 border-t border-zinc-900 flex-shrink-0">
          <p className="text-[10px] font-extrabold text-zinc-600 uppercase tracking-[0.12em] mb-1">
            Platform Volume
          </p>
          <p className="text-lg font-extrabold text-white tabular-nums tracking-tight">
            $1.24M
          </p>
          <p className="text-[11px] font-bold text-emerald-500 mt-0.5">+12.4% today</p>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        <header className="h-14 flex-shrink-0 border-b border-zinc-900 bg-[#050505]/80 backdrop-blur-md flex items-center justify-between px-6 z-50">
          <div className="flex items-center gap-1">
            {CATEGORIES.map((cat) => {
              const value = cat === "All" ? undefined : cat.toLowerCase();
              const isActive = (activeCategory ?? undefined) === value;
              return (
                <button
                  key={cat}
                  onClick={() => handleCategoryClick(cat)}
                  disabled={isPending}
                  className={`px-3 py-1.5 text-xs font-extrabold uppercase tracking-widest transition-colors duration-150 cursor-pointer disabled:opacity-50 ${
                    isActive
                      ? "text-white bg-zinc-900"
                      : "text-zinc-600 hover:text-zinc-300"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <ConnectButton />
        </header>

        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 pt-8 pb-20 min-w-0">
            <div className="mb-8 max-w-xl">
              <h1 className="text-3xl font-extrabold text-white tracking-tight leading-tight">
                The Information Market.
              </h1>
              <p className="text-sm text-zinc-600 font-medium mt-2 leading-relaxed">
                Trade on the outcome of real-world events. USDC native. Powered by Arc Network.
              </p>
            </div>

            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-zinc-900">
              <span className="text-xs font-extrabold text-white uppercase tracking-[0.12em]">
                Live Markets
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-zinc-600">
                {/* Show a dim loading indicator when swapping tabs */}
                {loading || isPending ? "Updating..." : `${markets.length} open`}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-56 bg-zinc-900/40 border border-zinc-900 animate-pulse"
                  />
                ))
              ) : markets.length > 0 ? (
                markets.map((market) => (
                  <MarketCard key={market.id} market={market} />
                ))
              ) : (
                <p className="col-span-full text-xs font-bold text-zinc-700 py-10">
                  No markets found.
                </p>
              )}
            </div>
          </div>

          {/* Right sidebar — real wallet positions */}
<aside className="hidden lg:flex flex-col w-52 border-l border-zinc-900 bg-[#050505] flex-shrink-0">
            <div className="h-14 px-5 flex items-end pb-3 border-b border-zinc-900 flex-shrink-0">
              <p className="text-[10px] font-extrabold text-zinc-600 uppercase tracking-[0.12em]">
                Your Positions
              </p>
            </div>
            <div className="flex-1 overflow-y-auto">
              {/* FIXED: Passing the full 'markets' array so Positions has conditionId! */}
              <Positions markets={markets} />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function NavSection({ label, className = "" }: { label: string; className?: string }) {
  return (
    <p
      className={`text-[10px] font-extrabold text-zinc-700 uppercase tracking-[0.12em] px-2 py-1 ${className}`}
    >
      {label}
    </p>
  );
}

function NavLink({ href, label, active }: { href: string; label: string; active?: boolean }) {
  return (
    <a
      href={href}
      className={`px-3 py-2 text-xs font-extrabold uppercase tracking-widest transition-colors duration-150 ${
        active ? "text-white bg-zinc-900" : "text-zinc-600 hover:text-white"
      }`}
    >
      {label}
    </a>
  );
}