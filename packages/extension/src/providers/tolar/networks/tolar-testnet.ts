import { NetworkNames } from "@enkryptcom/types";
import { TolarNetwork, TolarNetworkOptions } from "../types/tolar-network";
import { NetworkId } from "@tolar/web3-plugin-tolar";
import {tolarScanActivity} from '../libs/activity-handlers';
import {TolarRpcEndpoints} from "@/providers/tolar/types";

const tolarTestnetOptions: TolarNetworkOptions = {
  networkId: NetworkId.Testnet,
  name: NetworkNames.TolarTestnet,
  name_long: "Testnet",
  blockExplorerTX: "https://web-explorer.testnet.tolar.io/testnet/tx/[[txHash]]",
  blockExplorerAddr: "https://web-explorer.testnet.tolar.io/testnet/address/[[address]]",
  isTestNetwork: true,
  node: TolarRpcEndpoints.get(NetworkId.Testnet)!,
  activityHandler: tolarScanActivity,
};

const tolarTestnetNetwork = new TolarNetwork(tolarTestnetOptions);

export default tolarTestnetNetwork;
