import { unarchivedInvestments } from "#/libs/store/investments.ts";
import { useComputed, useSignal, useSignalEffect } from "@preact/signals";
import {
  allHeldLots,
  allLotHistory,
  refetchLotHistory,
} from "#/libs/store/investmentLots.ts";
import { ISOToDateMonth } from "#/libs/ISOToDateMonth.ts";
import { allAccounts } from "#/libs/store/accounts.ts";
import handleSubmit from "#view/Ledger/handleSubmit.ts";
import type { LotFlowSnapshot, UnrealizedPL } from "#/types.d.ts";

const EPSILON = 1e-9;
const plMethods = ["fifo", "lifo", "mean"] as const;

const ManageLots = () => {
  const assetId = useSignal<number | null>(null);
  const selectedMethod = useSignal(0);
  const sellBid = useSignal("");
  const sellQuantity = useSignal("");
  const sellProceeds = useSignal("");

  const selectedAsset = useComputed(() =>
    unarchivedInvestments.value.find((asset) => asset.id === assetId.value)
  );

  const totalHeld = useComputed(() =>
    allHeldLots.value
      .filter((lot) => lot.investment_id === assetId.value)
      .reduce((acc, curr) => acc + curr.remaining_quantity, 0)
  );

  const unrealizedPL = useComputed<UnrealizedPL>(() => {
    const currentBid = Number(selectedAsset.value?.current_bid);
    const history = allLotHistory.value;

    if (isNaN(currentBid) || history.length === 0) {
      return { fifo: 0, lifo: 0, mean: 0 };
    }

    const fifoQueue: LotFlowSnapshot[] = [];
    const lifoStack: LotFlowSnapshot[] = [];
    let meanQuantity = 0;
    let meanCost = 0;

    for (const flow of history) {
      if (flow.type === "b") {
        fifoQueue.push({ quantity: flow.quantity, unit_cost: flow.unit_cost });
        lifoStack.push({ quantity: flow.quantity, unit_cost: flow.unit_cost });
        meanQuantity += flow.quantity;
        meanCost += flow.quantity * flow.unit_cost;
      } else {
        let remainingFifo = flow.quantity;
        while (remainingFifo > EPSILON && fifoQueue.length > 0) {
          const head = fifoQueue[0];
          const consumed = Math.min(head.quantity, remainingFifo);
          head.quantity -= consumed;
          remainingFifo -= consumed;
          if (head.quantity <= EPSILON) fifoQueue.shift();
        }

        let remainingLifo = flow.quantity;
        while (remainingLifo > EPSILON && lifoStack.length > 0) {
          const top = lifoStack[lifoStack.length - 1];
          const consumed = Math.min(top.quantity, remainingLifo);
          top.quantity -= consumed;
          remainingLifo -= consumed;
          if (top.quantity <= EPSILON) lifoStack.pop();
        }

        if (meanQuantity > EPSILON) {
          const avgUnitCost = meanCost / meanQuantity;
          const consumed = Math.min(flow.quantity, meanQuantity);
          meanQuantity -= consumed;
          meanCost -= consumed * avgUnitCost;
          if (meanQuantity <= EPSILON) {
            meanQuantity = 0;
            meanCost = 0;
          }
        }
      }
    }

    const calculatePL = (lots: LotFlowSnapshot[]) => {
      let quantity = 0;
      let basis = 0;
      for (const lot of lots) {
        quantity += lot.quantity;
        basis += lot.quantity * lot.unit_cost;
      }
      return quantity * currentBid - basis;
    };

    return {
      fifo: calculatePL(fifoQueue),
      lifo: calculatePL(lifoStack),
      mean: meanQuantity * currentBid - meanCost,
    };
  });

  useSignalEffect(() => {
    const id = assetId.value;
    if (id === null) {
      allLotHistory.value = [];
      return;
    }
    refetchLotHistory(id);
  });

  useSignalEffect(() => {
    const asset = selectedAsset.value;
    const held = totalHeld.value;
    if (!asset) return;

    const bid = asset.current_bid;
    sellBid.value = bid.toString();
    sellQuantity.value = held.toString();
    sellProceeds.value = (held * bid).toString();
  });

  const onBidChange = (val: string) => {
    sellBid.value = val;
    const bid = Number(val);
    const qty = Number(sellQuantity.value);
    if (bid > 0 && qty > 0) {
      sellProceeds.value = (qty * bid).toString();
    }
  };

  const onQuantityChange = (val: string) => {
    sellQuantity.value = val;
    const qty = Number(val);
    const bid = Number(sellBid.value);
    if (qty > 0 && bid > 0) {
      sellProceeds.value = (qty * bid).toString();
    }
  };

  const onProceedsChange = (val: string) => {
    sellProceeds.value = val;
    const proceeds = Number(val);
    const bid = Number(sellBid.value);
    if (proceeds > 0 && bid > 0) {
      sellQuantity.value = (proceeds / bid).toString();
    }
  };

  const handleSellAll = () => {
    const held = totalHeld.value;
    const bid = Number(sellBid.value);
    sellQuantity.value = held.toString();
    if (bid > 0) {
      sellProceeds.value = (held * bid).toString();
    }
  };

  return (
    <section>
      <h3>Manage Lots</h3>
      {unarchivedInvestments.value.map((unarchivedAsset) => {
        return (
          <label
            key={unarchivedAsset.id}
            htmlFor={`existing_lot_asset_id_${unarchivedAsset.id}_element`}
          >
            <input
              type="radio"
              name={`existing_lot_asset_id`}
              id={`existing_lot_asset_id_${unarchivedAsset.id}_element`}
              value={unarchivedAsset.id}
              checked={assetId
                .value ===
                unarchivedAsset.id}
              onChange={(e) => {
                assetId
                  .value = Number(
                    e.currentTarget
                      .value,
                  );
              }}
            />
            {unarchivedAsset.name}
          </label>
        );
      })}

      {assetId.value && (
        <>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>Unit Cost</th>
              </tr>
            </thead>
            <tbody>
              {allLotHistory.value
                .map((flow) => {
                  return (
                    <tr key={`${flow.type}_${flow.id}`}>
                      <td>{ISOToDateMonth(flow.date)}</td>
                      <td>{flow.type === "b" ? "Buy" : "Sell"}</td>
                      <td>{flow.quantity}</td>
                      <td>{flow.unit_cost}</td>
                    </tr>
                  );
                })}
            </tbody>
            <tfoot>
              <tr
                title={plMethods[selectedMethod.value % plMethods.length]
                  .toUpperCase()}
              >
                <td colSpan={3}>Unrealized P/L</td>
                <td
                  colSpan={3}
                >
                  <button
                    type="button"
                    onClick={() => selectedMethod.value += 1}
                  >
                    {unrealizedPL
                      .value[
                        plMethods[selectedMethod.value % plMethods.length]
                      ]}
                  </button>
                </td>
              </tr>
            </tfoot>
          </table>

          <form
            data-form-type="sell_lot"
            onSubmit={handleSubmit}
            key={assetId.value} // Change default value on radio change
          >
            <label htmlFor="sell_lot_current_bid_element">
              Current Bid
              <input
                required
                type="number"
                step="any"
                min={Number.MIN_VALUE}
                value={sellBid.value}
                onInput={(e) => onBidChange(e.currentTarget.value)}
                name="sell_lot_current_bid"
                id="sell_lot_current_bid_element"
              />
            </label>

            <label htmlFor="sell_lot_proceeds_element">
              Proceeds (Cash Received)
              <input
                required
                type="number"
                step="any"
                min={Number.MIN_VALUE}
                max={totalHeld.value * Number(sellBid.value)}
                value={sellProceeds.value}
                onInput={(e) => onProceedsChange(e.currentTarget.value)}
                name="sell_lot_proceeds"
                id="sell_lot_proceeds_element"
              />
            </label>

            <label htmlFor="sell_lot_quantity_element">
              Quantity to Sell
              <input
                required
                type="number"
                step="any"
                min={Number.MIN_VALUE}
                max={totalHeld.value}
                value={sellQuantity.value}
                onInput={(e) => onQuantityChange(e.currentTarget.value)}
                name="sell_lot_quantity"
                id="sell_lot_quantity_element"
              />
              <button type="button" onClick={handleSellAll}>
                Max ({totalHeld.value})
              </button>
            </label>

            <label htmlFor="sell_lot_account_element">
              Destination Account
              <select name="sell_lot_account" id="sell_lot_account_element">
                {allAccounts.value
                  .filter((a) => !a.archived && !a.is_system)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
              </select>
            </label>

            <input type="hidden" name="sell_lot_asset" value={assetId.value} />

            <button type="submit">Sell Lot</button>
          </form>
        </>
      )}
    </section>
  );
};

export default ManageLots;
