"use client";

import { usePrivy } from '@privy-io/react-auth';
import { useAccount, useSwitchChain } from 'wagmi';
import { arcTestnet } from '@/lib/wagmi';
import { Wallet, LogOut } from 'lucide-react';

export function ConnectButton() {
  const { ready, authenticated, login, logout, user } = usePrivy();
  const { chain } = useAccount();
  const { switchChain } = useSwitchChain();

  const displayIdentity = user?.wallet?.address 
    ? `${user.wallet.address.slice(0, 6)}...${user.wallet.address.slice(-4)}`
    : user?.email?.address;

  if (authenticated && ready) {
    // Prevent actions on the wrong chain by demanding a network switch
    if (chain?.id !== arcTestnet.id) {
      return (
        <button 
          onClick={() => switchChain({ chainId: arcTestnet.id })}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-yellow-500 hover:bg-zinc-800 text-yellow-400 transition-all rounded-sm font-bold text-sm tracking-wide"
        >
          Switch to Arc
        </button>
      );
    }

    return (
      <button 
        onClick={logout}
        className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 hover:text-white transition-all rounded-sm font-bold text-sm tracking-wide"
      >
        <LogOut className="w-4 h-4" />
        {displayIdentity}
      </button>
    );
  }

  return (
    <button 
      disabled={!ready} 
      onClick={login}
      className="flex items-center gap-2 px-4 py-2 bg-white text-black hover:bg-zinc-200 transition-all shadow-none rounded-sm font-bold text-sm tracking-wide disabled:opacity-50"
    >
      <Wallet className="w-4 h-4" />
      Connect
    </button>
  );
}