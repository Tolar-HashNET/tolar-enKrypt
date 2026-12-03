import KeyRing from '@/libs/keyring/keyring';
import EthereumNetworks from '@/providers/ethereum/networks';
import PolkadotNetworks from '@/providers/polkadot/networks';
import BitcoinNetworks from '@/providers/bitcoin/networks';
import SolanaNetworks from '@/providers/solana/networks';
import KadenaNetworks from '@/providers/kadena/networks';
import MassaNetworks from '@/providers/massa/networks';
import TolarNetworks from "@/providers/tolar/networks";
import { NetworkNames, WalletType } from '@enkryptcom/types';
import { getAccountsByNetworkName } from '@/libs/utils/accounts';
export const initAccounts = async (keyring: KeyRing) => {
  const secp256k1btc = (
    await getAccountsByNetworkName(NetworkNames.Bitcoin)
  ).filter(acc => !acc.isTestWallet);
  const secp256k1 = (
    await getAccountsByNetworkName(NetworkNames.Ethereum)
  ).filter(acc => !acc.isTestWallet);
  const sr25519 = (
    await getAccountsByNetworkName(NetworkNames.Polkadot)
  ).filter(acc => !acc.isTestWallet);
  const ed25519kda = (
    await getAccountsByNetworkName(NetworkNames.Kadena)
  ).filter(acc => !acc.isTestWallet);
  const ed25519sol = (
    await getAccountsByNetworkName(NetworkNames.Solana)
  ).filter(acc => !acc.isTestWallet);
  const ed25519massa = (
    await getAccountsByNetworkName(NetworkNames.Massa)
  ).filter(acc => !acc.isTestWallet);
  const secp256k1tol = (
    await getAccountsByNetworkName(NetworkNames.Tolar)
  ).filter(acc => !acc.isTestWallet);
  if (secp256k1.length == 0)
    await keyring.saveNewAccount({
      basePath: EthereumNetworks.ethereum.basePath,
      name: 'EVM Account 1',
      signerType: EthereumNetworks.ethereum.signer[0],
      walletType: WalletType.mnemonic,
    });
  if (sr25519.length == 0)
    await keyring.saveNewAccount({
      basePath: PolkadotNetworks.polkadot.basePath,
      name: 'Substrate Account 1',
      signerType: PolkadotNetworks.polkadot.signer[0],
      walletType: WalletType.mnemonic,
    });
  if (secp256k1btc.length == 0)
    await keyring.saveNewAccount({
      basePath: BitcoinNetworks.bitcoin.basePath,
      name: 'Bitcoin Account 1',
      signerType: BitcoinNetworks.bitcoin.signer[0],
      walletType: WalletType.mnemonic,
    });
  if (ed25519kda.length == 0)
    await keyring.saveNewAccount({
      basePath: KadenaNetworks.kadena.basePath,
      name: 'Kadena Account 1',
      signerType: KadenaNetworks.kadena.signer[0],
      walletType: WalletType.mnemonic,
    });
  if (ed25519sol.length == 0)
    await keyring.saveNewAccount({
      basePath: SolanaNetworks.solana.basePath,
      name: 'Solana Account 1',
      signerType: SolanaNetworks.solana.signer[0],
      walletType: WalletType.mnemonic,
    });
  if (ed25519massa.length == 0)
    await keyring.saveNewAccount({
      basePath: MassaNetworks.Massa.basePath,
      name: 'Massa Account 1',
      signerType: MassaNetworks.Massa.signer[0],
      walletType: WalletType.mnemonic,
    });
  if (secp256k1tol.length == 0)
    await keyring.saveNewAccount({
      basePath: TolarNetworks.tolarMainnetNetwork.basePath,
      name: "Tolar Account 1",
      signerType: TolarNetworks.tolarMainnetNetwork.signer[0],
      walletType: WalletType.mnemonic,
    });
};
export const onboardInitializeWallets = async (options: {
  mnemonic: string;
  password: string;
  extraWord?: string;
}): Promise<void> => {
  const kr = new KeyRing();
  const { mnemonic, password, extraWord } = options;
  await kr.init({ mnemonic, password, extraWord });
};
