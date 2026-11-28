import { ISOToDateMonth } from "#/libs/ISOToDateMonth.ts";
import { allFundTypes } from "#/libs/store/fundType.ts";
import { unarchivedInvestments } from "#/libs/store/investments.ts";
import type { Investments } from "#/types.d.ts";
import { useSignal } from "@preact/signals";
import { useRef } from "preact/hooks";
import { closeModalOutsideBox } from "#/libs/closeModalOutsideBox.ts";
import handleSubmit from "#view/Ledger/handleSubmit.ts";
import { allHeldLots } from "#/libs/store/investmentLots.ts";

const ManageAssets = () => {
  const modalAsset = useSignal<Investments | null>(null);

  const modal = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);

  return (
    <section>
      <h3>Manage Assets</h3>
      <table>
        <thead>
          <tr>
            <th>Fund Type</th>
            <th>Name</th>
            <th>Unit</th>
            <th>Current Bid</th>
            <th>Last Updated</th>
          </tr>
        </thead>
        <tbody>
          {unarchivedInvestments.value
            .sort((a, b) => a.fund_type_id - b.fund_type_id)
            .map((asset) => {
              return (
                <tr key={asset.id}>
                  <td>
                    {allFundTypes.value.find((ft) =>
                      ft.id === asset.fund_type_id
                    )
                      ?.name}
                  </td>
                  <td>{asset.name}</td>
                  <td>{asset.unit}</td>
                  <td>{asset.current_bid}</td>
                  <td>{ISOToDateMonth(asset.last_updated)}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => {
                        modalAsset.value = asset;
                        modal.current?.showModal();
                      }}
                    >
                      &#9998;
                    </button>
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>

      <dialog
        ref={modal}
        onClose={() => {
          form.current?.reset();
          modalAsset.value = null;
        }}
        onClick={(e) => closeModalOutsideBox(e, modal)}
      >
        <form
          ref={form}
          data-form-type="edit_asset"
          onSubmit={handleSubmit}
          onError={(e) => {
            console.log(e);
          }}
        >
          <label htmlFor="edit_asset_id_element">
            ID{" "}
            <input
              type="number"
              readOnly
              value={modalAsset.value?.id}
              placeholder={String(modalAsset.value?.id)}
              name="edit_asset_id"
              id="edit_asset_id_element"
            />
          </label>

          <input
            type="hidden"
            value={modalAsset.value?.fund_type_id}
            name="edit_asset_initial_fund_type_id"
          />

          <label htmlFor="edit_asset_new_fund_type_id_element">
            Fund Type{" "}
            <select
              name="edit_asset_new_fund_type_id"
              id="edit_asset_new_fund_type_id_element"
              defaultValue={modalAsset.value?.fund_type_id}
            >
              {allFundTypes.value
                .filter((ft) =>
                  !ft.archived || ft.id === modalAsset.value?.fund_type_id
                )
                .map((ft) => {
                  return (
                    <option
                      key={ft.id}
                      selected={modalAsset.value?.fund_type_id === ft.id}
                      value={ft.id}
                    >
                      {ft.name}
                    </option>
                  );
                })}
            </select>
          </label>

          <input
            type="hidden"
            value={modalAsset.value?.name}
            name="edit_asset_initial_name"
          />

          <label htmlFor="edit_asset_new_name_element">
            Name{" "}
            <input
              type="text"
              name="edit_asset_new_name"
              id="edit_asset_new_name_element"
              placeholder={modalAsset.value?.name}
              defaultValue={modalAsset.value?.name}
            />
          </label>

          <input
            type="hidden"
            value={modalAsset.value?.unit}
            name="edit_asset_initial_unit"
          />

          <label htmlFor="edit_asset_new_unit_element">
            Unit{" "}
            <input
              type="text"
              name="edit_asset_new_unit"
              id="edit_asset_new_unit_element"
              placeholder={modalAsset.value?.unit}
              defaultValue={modalAsset.value?.unit}
            />
          </label>

          <input
            type="hidden"
            value={modalAsset.value?.current_bid}
            name="edit_asset_initial_current_bid"
          />

          <label htmlFor="edit_asset_new_current_bid_element">
            Current Bid{" "}
            <input
              type="number"
              step="any"
              name="edit_asset_new_current_bid"
              id="edit_asset_new_current_bid_element"
              placeholder={modalAsset.value?.current_bid.toString()}
              defaultValue={modalAsset.value?.current_bid}
            />
          </label>

          <button
            type="submit"
            formMethod="dialog"
            formNoValidate
          >
            Cancel
          </button>
          <button
            type="submit"
            name="edit_asset_save"
            value="true"
          >
            Save
          </button>
          <button
            type="submit"
            name="edit_asset_save"
            value=""
            formNoValidate
          >
            Delete
          </button>

          {modalAsset.value && allHeldLots.value
            .map((lot) => lot.investment_id)
            .includes(modalAsset.value.id) &&
            <p>Cannot delete asset you are still holding.</p>}
        </form>
      </dialog>
    </section>
  );
};

export default ManageAssets;
