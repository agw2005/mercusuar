use serde::{Deserialize, Serialize};
use tauri::State;

use crate::db::DbState;

const CATEGORY_INVESTMENT: i64 = 2;
const ACCOUNT_RECEIVABLE: i64 = 1;
const ACCOUNT_DEBT: i64 = 2;
const ACCOUNT_INVESTMENT: i64 = 3;
const EPSILON: f64 = 1e-9;

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct InvestmentLot {
    pub id: i64,
    pub investment_id: i64,
    pub buy_transaction_id: i64,
    pub initial_quantity: f64,
    pub remaining_quantity: f64,
    pub unit_cost: f64,
    pub holding: bool,
    pub purchased_at: String,
}

#[derive(sqlx::FromRow)]
struct AssetSnapshot {
    name: String,
    current_bid: f64,
}

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct InvestmentHistoryEntry {
    pub id: i64,
    #[serde(rename = "type")]
    #[sqlx(rename = "type")]
    pub entry_type: String,
    pub transaction_id: i64,
    pub date: String,
    pub quantity: f64,
    pub unit_cost: f64,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SellLotsPayload {
    pub investment_id: i64,
    pub quantity: f64,
    pub proceeds: f64,
    pub current_bid: f64,
    pub dest_account_id: i64,
    pub timestamp: String,
}

#[derive(sqlx::FromRow)]
struct OpenLot {
    id: i64,
    remaining_quantity: f64,
    unit_cost: f64,
}

#[tauri::command]
pub async fn get_all_holdings(
    state: State<'_, DbState>,
) -> Result<Vec<InvestmentLot>, String> {
    sqlx::query_as::<_, InvestmentLot>(
        "SELECT id, investment_id, buy_transaction_id,
                CAST(initial_quantity AS REAL) AS initial_quantity,
                CAST(remaining_quantity AS REAL) AS remaining_quantity,
                CAST(unit_cost AS REAL) AS unit_cost,
                holding, purchased_at
         FROM Investment_Lots
         WHERE holding = 1
         ORDER BY purchased_at DESC",
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|e| format!("Failed to fetch investment lots: {e}"))
}

#[tauri::command]
pub async fn purchase_lot(
    state: State<'_, DbState>,
    investment_id: i64,
    quantity: f64,
    unit_cost: f64,
    purchased_at: String,
    source_account: i64,
    source_contact: Option<i64>,
) -> Result<i64, String> {
    // Upfront validation before acquiring a pooled connection
    if !quantity.is_finite() || quantity <= 0.0 {
        return Err("Quantity must be greater than 0".to_string());
    }
    if !unit_cost.is_finite() || unit_cost <= 0.0 {
        return Err("Unit cost must be greater than 0".to_string());
    }
    if source_account == ACCOUNT_INVESTMENT {
        return Err("Source account cannot be the Investment account".to_string());
    }

    let needs_contact =
        source_account == ACCOUNT_DEBT || source_account == ACCOUNT_RECEIVABLE;
    if needs_contact && source_contact.is_none() {
        return Err(format!(
            "Contact is required for source_account {source_account}"
        ));
    }

    let total_cost = quantity * unit_cost;

    let mut tx = state
        .pool
        .begin()
        .await
        .map_err(|e| format!("Failed to start transaction: {e}"))?;

    // Fetch asset metadata to verify existence and compare current_bid
    let asset = sqlx::query_as::<_, AssetSnapshot>(
        "SELECT name, CAST(current_bid AS REAL) AS current_bid
         FROM Investments
         WHERE id = ? AND archived = 0",
    )
    .bind(investment_id)
    .fetch_optional(&mut *tx)
    .await
    .map_err(|e| format!("Failed to query investment asset: {e}"))?
    .ok_or_else(|| format!("Active investment asset {investment_id} not found"))?;

    let description = format!("Purchase {} ({})", asset.name, quantity);

    // 1a. Source account leg (Debt increases liability; other accounts decrease)
    let source_value = if source_account == ACCOUNT_DEBT {
        total_cost
    } else {
        -total_cost
    };

    let source_tx_id = sqlx::query(
        "INSERT INTO Transactions (category_id, account_id, value, description, date)
         VALUES (?, ?, ?, ?, ?)",
    )
    .bind(CATEGORY_INVESTMENT)
    .bind(source_account)
    .bind(source_value)
    .bind(&description)
    .bind(&purchased_at)
    .execute(&mut *tx)
    .await
    .map_err(|e| format!("Failed to insert source transaction: {e}"))?
    .last_insert_rowid();

    // 1b. Investment account leg (+total_cost)
    let buy_tx_id = sqlx::query(
        "INSERT INTO Transactions (category_id, account_id, value, description, date)
         VALUES (?, ?, ?, ?, ?)",
    )
    .bind(CATEGORY_INVESTMENT)
    .bind(ACCOUNT_INVESTMENT)
    .bind(total_cost)
    .bind(&description)
    .bind(&purchased_at)
    .execute(&mut *tx)
    .await
    .map_err(|e| format!("Failed to insert investment transaction: {e}"))?
    .last_insert_rowid();

    // 2. Optional Debt / Receivable link (bound to source_tx_id)
    if let Some(contact_id) = source_contact {
        if source_account == ACCOUNT_RECEIVABLE {
            sqlx::query(
                "INSERT INTO Receivables (transaction_id, contact_id) VALUES (?, ?)",
            )
            .bind(source_tx_id)
            .bind(contact_id)
            .execute(&mut *tx)
            .await
            .map_err(|e| format!("Failed to insert receivable: {e}"))?;
        } else if source_account == ACCOUNT_DEBT {
            sqlx::query("INSERT INTO Debts (transaction_id, contact_id) VALUES (?, ?)")
                .bind(source_tx_id)
                .bind(contact_id)
                .execute(&mut *tx)
                .await
                .map_err(|e| format!("Failed to insert debt: {e}"))?;
        }
    }

    // 3. Insert the lot (bound to buy_tx_id)
    let lot_id = sqlx::query(
        "INSERT INTO Investment_Lots (
            investment_id, buy_transaction_id, initial_quantity,
            remaining_quantity, unit_cost, holding, purchased_at
         ) VALUES (?, ?, ?, ?, ?, 1, ?)",
    )
    .bind(investment_id)
    .bind(buy_tx_id)
    .bind(quantity)
    .bind(quantity)
    .bind(unit_cost)
    .bind(&purchased_at)
    .execute(&mut *tx)
    .await
    .map_err(|e| format!("Failed to insert investment lot: {e}"))?
    .last_insert_rowid();

    // 4. Optional asset bid price update (epsilon check avoids float noise)
    if (asset.current_bid - unit_cost).abs() > f64::EPSILON {
        sqlx::query(
            "UPDATE Investments
             SET current_bid = ?, last_updated = ?
             WHERE id = ?",
        )
        .bind(unit_cost)
        .bind(&purchased_at)
        .bind(investment_id)
        .execute(&mut *tx)
        .await
        .map_err(|e| format!("Failed to update investment current_bid: {e}"))?;
    }

    tx.commit()
        .await
        .map_err(|e| format!("Failed to commit lot purchase: {e}"))?;

    Ok(lot_id)
}

#[tauri::command]
pub async fn get_investment_history(
    state: State<'_, DbState>,
    investment_id: i64,
) -> Result<Vec<InvestmentHistoryEntry>, String> {
    sqlx::query_as::<_, InvestmentHistoryEntry>(
        "SELECT
            id,
            'b' AS type,
            purchased_at AS date,
            buy_transaction_id AS transaction_id,
            CAST(initial_quantity AS REAL) AS quantity,
            CAST(unit_cost AS REAL) AS unit_cost
         FROM Investment_Lots
         WHERE investment_id = ?

         UNION ALL

         SELECT
            s.id,
            's' AS type,
            s.sold_at AS date,
            proceeds_transaction_id AS transaction_id,
            CAST(s.quantity_sold AS REAL) AS quantity,
            CAST(s.unit_price AS REAL) AS unit_cost
         FROM Investment_Sales s
         JOIN Investment_Lots l ON s.lot_id = l.id
         WHERE l.investment_id = ?

         ORDER BY date ASC, id DESC",
    )
    .bind(investment_id)
    .bind(investment_id)
    .fetch_all(&state.pool)
    .await
    .map_err(|e| format!("Failed to fetch investment history for asset {investment_id}: {e}"))
}

#[tauri::command]
pub async fn sell_lots(
    state: State<'_, DbState>,
    data: SellLotsPayload,
) -> Result<Vec<i64>, String> {
    if !data.quantity.is_finite() || data.quantity <= 0.0 {
        return Err("Quantity must be greater than 0".to_string());
    }
    if !data.proceeds.is_finite() || data.proceeds <= 0.0 {
        return Err("Proceeds must be greater than 0".to_string());
    }
    if !data.current_bid.is_finite() || data.current_bid <= 0.0 {
        return Err("Current bid must be greater than 0".to_string());
    }
    if data.dest_account_id == ACCOUNT_INVESTMENT
        || data.dest_account_id == ACCOUNT_DEBT
        || data.dest_account_id == ACCOUNT_RECEIVABLE
    {
        return Err("Destination account must be a standard cash/bank account".to_string());
    }

    let mut tx = state
        .pool
        .begin()
        .await
        .map_err(|e| format!("Failed to start transaction: {e}"))?;

    // 1. Fetch asset metadata
    let asset = sqlx::query_as::<_, AssetSnapshot>(
        "SELECT name, CAST(current_bid AS REAL) AS current_bid
         FROM Investments
         WHERE id = ? AND archived = 0",
    )
    .bind(data.investment_id)
    .fetch_optional(&mut *tx)
    .await
    .map_err(|e| format!("Failed to query investment asset: {e}"))?
    .ok_or_else(|| format!("Active investment asset {} not found", data.investment_id))?;

    // 2. Fetch open lots in strict FIFO order
    let open_lots = sqlx::query_as::<_, OpenLot>(
        "SELECT id,
                CAST(remaining_quantity AS REAL) AS remaining_quantity,
                CAST(unit_cost AS REAL) AS unit_cost
         FROM Investment_Lots
         WHERE investment_id = ? AND holding = 1 AND remaining_quantity > 0
         ORDER BY purchased_at ASC, id ASC",
    )
    .bind(data.investment_id)
    .fetch_all(&mut *tx)
    .await
    .map_err(|e| format!("Failed to fetch open lots: {e}"))?;

    let total_available: f64 = open_lots.iter().map(|l| l.remaining_quantity).sum();
    if data.quantity > total_available + EPSILON {
        return Err(format!(
            "Insufficient held quantity: requested {}, available {}",
            data.quantity, total_available
        ));
    }

    // 3. Greedy FIFO allocation (clamp to total_available to absorb float dust)
    let mut remaining_to_sell = data.quantity.min(total_available);
    let mut total_basis = 0.0;
    let mut allocations: Vec<(i64, f64, f64, bool)> = Vec::new(); // (lot_id, consumed, new_rem, holding)

    for lot in open_lots {
        if remaining_to_sell <= EPSILON {
            break;
        }

        let consumed = remaining_to_sell.min(lot.remaining_quantity);
        let mut new_remaining = lot.remaining_quantity - consumed;
        let still_holding = if new_remaining <= EPSILON {
            new_remaining = 0.0;
            false
        } else {
            true
        };

        total_basis += consumed * lot.unit_cost;
        allocations.push((lot.id, consumed, new_remaining, still_holding));
        remaining_to_sell -= consumed;
    }

    let description = format!("Sell {} ({})", asset.name, data.quantity);

    // 4a. Proceeds leg (+proceeds to destination cash/bank account)
    let proceeds_tx_id = sqlx::query(
        "INSERT INTO Transactions (category_id, account_id, value, description, date)
         VALUES (?, ?, ?, ?, ?)",
    )
    .bind(CATEGORY_INVESTMENT)
    .bind(data.dest_account_id)
    .bind(data.proceeds)
    .bind(&description)
    .bind(&data.timestamp)
    .execute(&mut *tx)
    .await
    .map_err(|e| format!("Failed to insert proceeds transaction: {e}"))?
    .last_insert_rowid();

    // 4b. Cost-basis leg (-total_basis leaving Investment account)
    let basis_tx_id = sqlx::query(
        "INSERT INTO Transactions (category_id, account_id, value, description, date)
         VALUES (?, ?, ?, ?, ?)",
    )
    .bind(CATEGORY_INVESTMENT)
    .bind(ACCOUNT_INVESTMENT)
    .bind(-total_basis)
    .bind(&description)
    .bind(&data.timestamp)
    .execute(&mut *tx)
    .await
    .map_err(|e| format!("Failed to insert basis transaction: {e}"))?
    .last_insert_rowid();

    // 5. Update consumed lots and log each sale slice in Investment_Sales
    let mut sale_ids = Vec::with_capacity(allocations.len());

    for (lot_id, consumed, new_remaining, still_holding) in allocations {
        sqlx::query(
            "UPDATE Investment_Lots
             SET remaining_quantity = ?, holding = ?
             WHERE id = ?",
        )
        .bind(new_remaining)
        .bind(still_holding)
        .bind(lot_id)
        .execute(&mut *tx)
        .await
        .map_err(|e| format!("Failed to update lot {lot_id}: {e}"))?;

        let sale_id = sqlx::query(
            "INSERT INTO Investment_Sales (
                lot_id, proceeds_transaction_id, basis_transaction_id,
                quantity_sold, unit_price, sold_at
             ) VALUES (?, ?, ?, ?, ?, ?)",
        )
        .bind(lot_id)
        .bind(proceeds_tx_id)
        .bind(basis_tx_id)
        .bind(consumed)
        .bind(data.current_bid)
        .bind(&data.timestamp)
        .execute(&mut *tx)
        .await
        .map_err(|e| format!("Failed to insert investment sale for lot {lot_id}: {e}"))?
        .last_insert_rowid();

        sale_ids.push(sale_id);
    }

    // 6. Update asset current_bid if changed
    if (asset.current_bid - data.current_bid).abs() > f64::EPSILON {
        sqlx::query(
            "UPDATE Investments
             SET current_bid = ?, last_updated = ?
             WHERE id = ?",
        )
        .bind(data.current_bid)
        .bind(&data.timestamp)
        .bind(data.investment_id)
        .execute(&mut *tx)
        .await
        .map_err(|e| format!("Failed to update investment current_bid: {e}"))?;
    }

    tx.commit()
        .await
        .map_err(|e| format!("Failed to commit lot sale: {e}"))?;

    Ok(sale_ids)
}