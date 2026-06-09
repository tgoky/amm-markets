"use client";

import { useState } from "react";
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
  usePublicClient,
} from "wagmi";
import { parseUnits, formatUnits } from "viem";

import { fpmmABI, usdcABI, USDC_ADDRESS } from "@/lib/abi";

export interface MarketProps {
  id: number;
  title: string;
  category: string;
  status: string;
  fpmmAddress: `0x${string}`;
  conditionId: `0x${string}`; 
}

export function MarketCard({ market }: { market: MarketProps }) {
  const { address } = useAccount();
  const publicClient = usePublicClient(); 
  
  const [betAmount, setBetAmount] = useState(10);
  const [isYes, setIsYes] = useState<boolean | null>(null);
  const [isApproving, setIsApproving] = useState(false);

  // 1. Read Pool Reserves (FIXED: Replaced watch with refetchInterval)
  const { data: reservesData } = useReadContract({
    address: market.fpmmAddress,
    abi: fpmmABI,
    functionName: "getReserves",
    query: { refetchInterval: 3000 }, 
  });

  // Typecast the returned readonly array to numbers
  const yesReserve = reservesData ? Number(formatUnits((reservesData as readonly [bigint, bigint])[0], 6)) : 0;
  const noReserve = reservesData ? Number(formatUnits((reservesData as readonly [bigint, bigint])[1], 6)) : 0;

  // 2. Read User's USDC Allowance
  const { data: allowance } = useReadContract({
    address: USDC_ADDRESS,
    abi: usdcABI,
    functionName: "allowance",
    args: address ? [address, market.fpmmAddress] : undefined,
    query: { enabled: !!address },
  });

  const { writeContractAsync, isPending: isWalletPromptOpen } = useWriteContract();
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>(undefined);
  
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  // Calculate Odds
  const totalReserves = yesReserve + noReserve;
  const yesProb = totalReserves === 0 ? 50 : Math.round((noReserve / totalReserves) * 100);
  const noProb = 100 - yesProb;

  // Calculate Expected Shares
  const calculateSharesOut = (isYesBet: boolean, investmentUSDC: number) => {
    if (totalReserves === 0) return 0;
    
    const investmentMinusFee = investmentUSDC * 0.99;
    const oldK = (yesReserve - investmentMinusFee) * (noReserve - investmentMinusFee);
    
    if (isYesBet) {
      const newYesReserve = oldK / noReserve;
      return yesReserve - newYesReserve;
    } else {
      const newNoReserve = oldK / yesReserve;
      return noReserve - newNoReserve;
    }
  };

  const expectedShares = calculateSharesOut(isYes ?? true, betAmount);

  const handleTrade = async (predictYes: boolean) => {
    if (!publicClient) return;
    
    try {
      setIsYes(predictYes);
      const usdcAmount = parseUnits(betAmount.toString(), 6); 

      // Check Allowance & Approve
      const currentAllowance = (allowance as bigint) ?? 0n;
      
      if (currentAllowance < usdcAmount) {
        setIsApproving(true);
        
        const approveHash = await writeContractAsync({
          address: USDC_ADDRESS,
          abi: usdcABI,
          functionName: "approve",
          args: [market.fpmmAddress, usdcAmount],
        });
        
        await publicClient.waitForTransactionReceipt({ hash: approveHash });
        setIsApproving(false);
      }

      // Execute Buy
      const minSharesOut = parseUnits((expectedShares * 0.98).toString(), 6);

      const hash = await writeContractAsync({
        address: market.fpmmAddress,
        abi: fpmmABI,
        functionName: "buy",
        args: [usdcAmount, predictYes, minSharesOut],
      });
      
      setTxHash(hash);
    } catch (err) {
      console.error("Trade failed:", err);
      setIsApproving(false);
    }
  };

  const isTxProcessing = isWalletPromptOpen || isConfirming || isApproving;

  return (
    <div
      style={{ fontFamily: "'Manrope', sans-serif" }}
      className="group relative flex flex-col bg-[#0a0a0a] border border-zinc-900 hover:border-zinc-700 transition-colors duration-200 p-5 gap-5"
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-zinc-600">
          {market.category}
        </span>
      </div>

      <p className="text-sm font-semibold text-zinc-100 leading-[1.5] tracking-tight min-h-[2.5rem]">
        {market.title}
      </p>

      {/* AMM Probabilities */}
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Yes</span>
            <span className="text-2xl font-extrabold text-white tabular-nums leading-none">
              {yesProb}%
            </span>
          </div>
          <div className="flex flex-col gap-0.5 items-end">
            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">No</span>
            <span className="text-2xl font-extrabold text-zinc-500 tabular-nums leading-none">
              {noProb}%
            </span>
          </div>
        </div>

        <div className="relative h-[2px] w-full bg-zinc-900">
          <div
            className="absolute left-0 top-0 h-full bg-white transition-all duration-500"
            style={{ width: `${yesProb}%` }}
          />
        </div>
      </div>

      {/* Trade Interface */}
      <div className="flex flex-col gap-3 mt-auto pt-2 border-t border-zinc-900">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Amount</span>
          <div className="flex items-center gap-3">
            <button onClick={() => setBetAmount((a) => Math.max(1, a - 10))} className="text-zinc-500 hover:text-white font-bold">−</button>
            <span className="text-xs font-extrabold text-white tabular-nums">{betAmount} USDC</span>
            <button onClick={() => setBetAmount((a) => a + 10)} className="text-zinc-500 hover:text-white font-bold">+</button>
          </div>
        </div>

        {isSuccess ? (
          <div className="w-full py-2.5 bg-emerald-500/10 text-center text-[10px] font-extrabold text-emerald-400 tracking-widest uppercase">
            Shares Acquired ✓
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <button
                onClick={() => handleTrade(true)}
                disabled={isTxProcessing}
                className="py-2 border border-zinc-800 hover:border-white hover:text-white text-zinc-400 text-[10px] font-extrabold uppercase tracking-widest transition-all disabled:opacity-30"
              >
                {isTxProcessing && isYes ? (isApproving ? "Approving..." : "Processing...") : "Buy Yes"}
              </button>
              <span className="text-[9px] text-zinc-600 font-medium text-center">
                Est. {calculateSharesOut(true, betAmount).toFixed(1)} shares
              </span>
            </div>
            
            <div className="flex flex-col gap-1">
              <button
                onClick={() => handleTrade(false)}
                disabled={isTxProcessing}
                className="py-2 border border-zinc-800 hover:border-zinc-400 hover:text-zinc-300 text-zinc-600 text-[10px] font-extrabold uppercase tracking-widest transition-all disabled:opacity-30"
              >
                {isTxProcessing && !isYes ? (isApproving ? "Approving..." : "Processing...") : "Buy No"}
              </button>
              <span className="text-[9px] text-zinc-600 font-medium text-center">
                Est. {calculateSharesOut(false, betAmount).toFixed(1)} shares
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}