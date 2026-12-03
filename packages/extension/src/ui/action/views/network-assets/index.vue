<template>
  <div>
    <div class="container">
      <custom-scrollbar
        class="network-assets__scroll-area"
        :settings="scrollSettings({ suppressScrollX: true })"
      >
        <div v-if="!!selected" class="network-assets">
          <network-activity-total
            :crypto-amount="cryptoAmount"
            :fiat-amount="fiatAmount"
            :symbol="network.currencyName"
            :subnetwork="props.subnetwork"
          />

          <network-activity-action v-bind="$attrs" />
          <network-assets-header v-if="!isLoading && assets.length > 0" />
          <network-assets-error
            v-if="isFetchError"
            :update-assets="updateAssets"
          />
          <network-assets-item
            v-for="(item, index) in assets"
            :key="index"
            :token="item"
            :network="network"
            @update:tokens="updateAssets"
            v-bind="$attrs"
          />
          <div
            v-show="network.customTokens && assets.length !== 0"
            class="network-assets__add-token"
          >
            <div class="network-assets__add-token-button">
              <base-button
                title="Add custom token"
                :click="toggleShowAddCustomTokens"
                :no-background="true"
              />
            </div>
          </div>
        </div>
      </custom-scrollbar>

      <network-assets-loading v-if="isLoading" />

      <deposit
        v-if="!!props.accountInfo.selectedAccount"
        :account="props.accountInfo.selectedAccount"
        :show-deposit="showDeposit"
        :network="network"
        @toggle:deposit="toggleDeposit"
      />
    </div>

    <custom-evm-token
      v-if="showAddCustomTokens && !isTolarNetwork"
      :address="props.accountInfo.selectedAccount?.address!"
      :network="props.network as EvmNetwork"
      @update:token-added="addCustomAsset"
      @update:close="toggleShowAddCustomTokens"
    ></custom-evm-token>

    <tol-custom-token
      v-if="showAddCustomTokens && isTolarNetwork"
      :address="props.accountInfo.selectedAccount?.address!"
      :network="props.network as TolarNetwork"
      @update:token-added="addCustomAsset"
      @update:close="toggleShowAddCustomTokens"
    ></tol-custom-token>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import NetworkActivityTotal from '../network-activity/components/network-activity-total.vue';
import NetworkActivityAction from '../network-activity/components/network-activity-action.vue';
import NetworkAssetsItem from './components/network-assets-item.vue';
import NetworkAssetsHeader from './components/network-assets-header.vue';
import NetworkAssetsLoading from './components/network-assets-loading.vue';
import NetworkAssetsError from './components/network-assets-error.vue';
import CustomScrollbar from '@action/components/custom-scrollbar/index.vue';
import {computed, onMounted, onUnmounted, type PropType, ref, watch} from 'vue';
import type { AssetsType } from '@/types/provider';
import type { AccountsHeaderData } from '../../types/account';
import { BaseNetwork } from '@/types/base-network';
import scrollSettings from '@/libs/utils/scroll-settings';
import Deposit from '@action/views/deposit/index.vue';
import BaseButton from '@action/components/base-button/index.vue';
import CustomEvmToken from './components/custom-evm-token.vue';
import TolCustomToken from '@/providers/tolar/ui/tol-custom-token.vue';
import { EvmNetwork } from '@/providers/ethereum/types/evm-network';
import { TolarNetwork } from '@/providers/tolar/types/tolar-network';
import { ProviderName } from '@/types/provider';
import { getCryptoAmount, getFiatAmount } from "@action/utils/amount-calc.ts";
import { fromBase } from '@enkryptcom/utils';
import { isEqual } from "lodash";

let updateAssetsTimer: ReturnType<typeof setInterval> | null = null;

const showDeposit = ref(false);

const route = useRoute();
const props = defineProps({
  network: {
    type: Object as PropType<BaseNetwork>,
    default: () => ({}),
  },
  subnetwork: {
    type: String,
    default: '',
  },
  accountInfo: {
    type: Object as PropType<AccountsHeaderData>,
    default: () => ({}),
  },
});
const assets = ref<AssetsType[]>([]);
const isLoading = ref(false);
const cryptoAmount = ref<string>('0.00');
const fiatAmount = ref<string>('~');
const isFetchError = ref(false);

const selected: string = route.params.id as string;

const isTolarNetwork = computed(() => props.network.provider === ProviderName.tolar);

const updateAmounts = async (balance: string, network: BaseNetwork) => {
  const normalizedBalance = fromBase(balance, props.network.decimals)
  const formatedBalance = getCryptoAmount(normalizedBalance);

  if(formatedBalance !== cryptoAmount.value) {
    cryptoAmount.value = formatedBalance;
    fiatAmount.value = await getFiatAmount(normalizedBalance, network);
  }
}

const updateAssets = async () => {
  isLoading.value = true;

  try {
    const _assets = await props.network.getAllTokenInfo(props.accountInfo.selectedAccount?.address || '');
    if(isEqual(_assets, assets.value)) {
      isLoading.value = false;
      return;
    }

    assets.value = _assets;
    isLoading.value = false;

    if(_assets.length > 0) {
      await updateAmounts(_assets[0].balance, props.network);
    }
  } catch (e) {
    console.error(e);
  }
};

const selectedAddress = computed(
  () => props.accountInfo.selectedAccount?.address || '',
);
const selectedNetworkName = computed(() => props.network.name);
const selectedSubnetwork = computed(() => props.subnetwork);
const showAddCustomTokens = ref(false);

watch([selectedAddress, selectedNetworkName, selectedSubnetwork], updateAssets);
onMounted(() => {
  updateAssets();

  updateAssetsTimer = setInterval(updateAssets, 30_000);
});

onUnmounted(() => {
  if(updateAssetsTimer !== null) {
    clearInterval(updateAssetsTimer);
  }
});

const toggleDeposit = () => {
  showDeposit.value = !showDeposit.value;
};

const toggleShowAddCustomTokens = () => {
  showAddCustomTokens.value = !showAddCustomTokens.value;
};

const addCustomAsset = (asset: AssetsType) => {
  const existingAsset = assets.value.find(a => {
    if (
      a.contract &&
      asset.contract &&
      a.contract.toLowerCase() === asset.contract.toLowerCase()
    ) {
      return true;
    }

    return false;
  });

  if (!existingAsset) {
    // refetches assets to update the custom token
    updateAssets();
  }
};
</script>

<style lang="less" scoped>
@import '@action/styles/theme.less';
@import '@action/styles/custom-scroll.less';

.container {
  width: 100%;
  height: 600px;
  background-color: @white;
  box-shadow: 0px 0px 3px rgba(0, 0, 0, 0.16);
  margin: 0;
  padding-top: 0;
  box-sizing: border-box;

  .deposit {
    left: 0;
  }
}

.network-assets {
  width: 100%;
  height: 100%;
  box-sizing: border-box;

  &__scroll-area {
    position: relative;
    margin: auto;
    width: 100%;
    height: 100%;
    max-height: 530px;
    margin: 0;
    padding: 68px 0 68px 0 !important;
    box-sizing: border-box;

    &.ps--active-y {
      padding-right: 0;
    }
  }

  &__add-token {
    position: relative;
    margin: 0px 12px 0px 166px;
    z-index: 0;

    &-button {
      width: 156px;
    }
  }
}
</style>

<style lang="less">
.network-assets__scroll-area {
  .ps__rail-y {
    right: 3px !important;
    margin: 59px 0 !important;
  }
}
</style>
