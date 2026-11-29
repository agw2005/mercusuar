import { signal } from "@preact/signals";
import type { Investment_Lots, LotFlow } from "#/types.d.ts";
import { invoke } from "@tauri-apps/api/core";

export const allHeldLots = signal<Investment_Lots[]>([]);
export const allLotHistory = signal<LotFlow[]>([]);

export const refetchInvestmentLots = async () => {
  try {
    allHeldLots.value = await investmentLotsQuery.get
      .all();
  } catch (error) {
    console.error("Failed to fetch all investment lots:", error);
  }
};

export const refetchLotHistory = async (id: number) => {
  try {
    allLotHistory.value = await investmentLotsQuery.get
      .history(id);
  } catch (error) {
    console.error("Failed to fetch lots history:", error);
  }
};

export const investmentLotsQuery = {
  get: {
    all: () => invoke<Investment_Lots[]>("get_all_holdings"),
    history: (investmentId: number) =>
      invoke<LotFlow[]>("get_investment_history", { investmentId }),
  },
  post: (
    investmentId: number,
    quantity: number,
    unitCost: number,
    purchasedAt: string,
    sourceAccount: number,
    sourceContact: number | null,
  ) =>
    invoke<number>("purchase_lot", {
      investmentId,
      quantity,
      unitCost,
      purchasedAt,
      sourceAccount,
      sourceContact,
    }),
  sell: (data: {
    investmentId: number;
    quantity: number;
    proceeds: number;
    currentBid: number;
    destAccountId: number;
    timestamp: string;
  }) => invoke<number[]>("sell_lots", { data }),
};
