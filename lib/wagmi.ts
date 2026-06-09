import { http } from 'wagmi';
// Import createConfig from Privy's wrapper, not raw Wagmi
import { createConfig } from '@privy-io/wagmi'; 
import { arcTestnet } from 'viem/chains';

export { arcTestnet };

export const config = createConfig({
  chains: [arcTestnet],
  transports: {
    [arcTestnet.id]: http(),
  },
});