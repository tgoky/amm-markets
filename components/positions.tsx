"use client";

import { useMemo, useState } from "react";
import { useAccount, useReadContracts, useWriteContract } from "wagmi";
import { formatUnits } from "viem";

import { CONDITIONAL_TOKENS_ABI, USDC_ADDRESS } from "@/lib/abi";

const CTF_ADDRESS = process.env.NEXT_PUBLIC_CTF_ADDRESS as `0x${string}`;

interface Market {
  id: number;
  title: string;
  fpmmAddress: `0x${string}`;
  conditionId: `0x${string}`;
}

interface DisplayPosition {
  marketId: number;
  title: string;
  side: "YES" | "NO";
  amount: number;
  resolved: boolean;
  conditionId: `0x${string}`;
}

export function Positions({ markets }: { markets: Market[] }) {
  const { address } = useAccount();
  const [claimingId, setClaimingId] = useState<string | null>(null);

  // 1. SAFE FETCH: Ask the contract directly for the exact Token IDs & Status
  const idAndConditionCalls = useMemo(() => {
    const calls: any[] = [];
    markets.forEach((m) => {
      if (!m.conditionId) return;
      // Get exact YES token ID from the contract
      calls.push({ address: CTF_ADDRESS, abi: CONDITIONAL_TOKENS_ABI, functionName: "getPositionId", args: [USDC_ADDRESS, m.conditionId, 0] });
      // Get exact NO token ID from the contract
      calls.push({ address: CTF_ADDRESS, abi: CONDITIONAL_TOKENS_ABI, functionName: "getPositionId", args: [USDC_ADDRESS, m.conditionId, 1] });
      // Get market resolution status (is it over?)
      calls.push({ address: CTF_ADDRESS, abi: CONDITIONAL_TOKENS_ABI, functionName: "conditions", args: [m.conditionId] });
    });
    return calls;
  }, [markets]);

  const { data: staticData } = useReadContracts({
    contracts: idAndConditionCalls,
    query: { enabled: idAndConditionCalls.length > 0 },
  });

  // 2. FETCH BALANCES: Now that we have the exact IDs, fetch the user's balances
  const balanceCalls = useMemo(() => {
    if (!staticData || !address) return [];
    const calls: any[] = [];
    markets.forEach((_, index) => {
      const yesIdRes = staticData[index * 3];
      const noIdRes = staticData[index * 3 + 1];
      
      // Fallback to 0n to prevent array misalignment if a call fails
      calls.push({ address: CTF_ADDRESS, abi: CONDITIONAL_TOKENS_ABI, functionName: "balanceOf", args: [address, yesIdRes?.status === "success" ? yesIdRes.result : 0n] });
      calls.push({ address: CTF_ADDRESS, abi: CONDITIONAL_TOKENS_ABI, functionName: "balanceOf", args: [address, noIdRes?.status === "success" ? noIdRes.result : 0n] });
    });
    return calls;
  }, [staticData, address, markets]);

  const { data: balancesData, refetch: refetchBalances } = useReadContracts({
    contracts: balanceCalls,
    query: { enabled: balanceCalls.length > 0 },
  });

  // 3. CLAIM WINNINGS PIPELINE
  const { writeContractAsync } = useWriteContract();

  const handleClaim = async (conditionId: `0x${string}`) => {
    setClaimingId(conditionId);
    try {
      await writeContractAsync({
        address: CTF_ADDRESS,
        abi: CONDITIONAL_TOKENS_ABI,
        functionName: "redeemPositions", // The official CTF cash-out function
        args: [USDC_ADDRESS, conditionId],
      });
      // Refresh balances after 3 seconds so the UI clears the position
      setTimeout(() => refetchBalances(), 3000);
    } catch (error) {
      console.error("Failed to claim:", error);
    } finally {
      setClaimingId(null);
    }
  };

  // 4. ASSEMBLE UI DATA
  const displayPositions: DisplayPosition[] = useMemo(() => {
    const items: DisplayPosition[] = [];
    if (!staticData || !balancesData) return items;

    let balanceIndex = 0;
    markets.forEach((market, index) => {
      const conditionRes = staticData[index * 3 + 2];
      // conditions() returns [oracle, outcomes, resolved]
      const isResolved = conditionRes?.status === "success" ? (conditionRes.result as any)[2] : false;

      const yesBalanceRes = balancesData[balanceIndex++];
      const noBalanceRes = balancesData[balanceIndex++];

      const yesBalance = yesBalanceRes?.status === "success" ? Number(formatUnits(yesBalanceRes.result as bigint, 6)) : 0;
      const noBalance = noBalanceRes?.status === "success" ? Number(formatUnits(noBalanceRes.result as bigint, 6)) : 0;

      if (yesBalance > 0) {
        items.push({ marketId: market.id, title: market.title, side: "YES", amount: yesBalance, resolved: isResolved, conditionId: market.conditionId });
      }
      if (noBalance > 0) {
        items.push({ marketId: market.id, title: market.title, side: "NO", amount: noBalance, resolved: isResolved, conditionId: market.conditionId });
      }
    });
    return items;
  }, [markets, staticData, balancesData]);

  // --- Empty States ---
  if (!address) {
    return (
      <div className="px-4 py-6 flex flex-col gap-1">
        <p className="text-[11px] font-bold text-zinc-600">Connect wallet</p>
        <p className="text-[10px] text-zinc-700 leading-relaxed">
          to track your open portfolio positions.
        </p>
      </div>
    );
  }

  if (displayPositions.length === 0) {
    return (
      <div className="px-4 py-6 flex flex-col gap-1">
        <p className="text-[11px] font-bold text-zinc-600">No positions yet.</p>
        <p className="text-[10px] text-zinc-700 leading-relaxed">
          Place a trade on any active market card to acquire shares.
        </p>
      </div>
    );
  }

  // --- Render Positions ---
  return (
    <div className="flex flex-col divide-y divide-zinc-900">
      {displayPositions.map((p, idx) => (
        <div key={idx} className="px-4 py-3 flex flex-col gap-2">
          
          <p className="text-[11px] font-semibold text-zinc-300 leading-snug line-clamp-2">
            {p.title}
          </p>

          <div className="flex items-center justify-between">
            <span
              className={`text-[10px] font-extrabold px-1.5 py-0.5 ${
                p.side === "YES" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
              }`}
            >
              {p.side}
            </span>
            <span className="text-[10px] font-bold text-zinc-500 tabular-nums">
              {p.amount.toFixed(2)} Shares
            </span>
          </div>

          {/* Restored Resolution & Claiming Logic */}
          {p.resolved && (
            <button
              onClick={() => handleClaim(p.conditionId)}
              disabled={claimingId === p.conditionId}
              className="mt-1 w-full py-1.5 border border-emerald-700 text-emerald-400 text-[10px] font-extrabold uppercase tracking-widest hover:bg-emerald-500/10 transition-colors duration-150 disabled:opacity-40"
            >
              {claimingId === p.conditionId ? "Claiming..." : "Claim Winnings"}
            </button>
          )}

        </div>
      ))}
    </div>
  );
}