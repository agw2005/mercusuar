use serde::{Deserialize, Serialize};
use tauri::State;

use crate::db::DbState;

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct Investment {
    pub id: i64,
    pub fund_type_id: i64,
    pub name: String,
    pub unit: String,
    pub current_bid: f64,
    pub last_updated: String,
    pub archived: bool,
}

#[derive(Debug, Default, Deserialize)]
pub struct UpdateInvestment {
    pub id: i64,
    pub fund_type_id: Option<i64>,
    pub name: Option<String>,
    pub unit: Option<String>,
    pub current_bid: Option<f64>,
    pub last_updated: Option<String>,
}

#[tauri::command]
pub async fn get_unarchived_investments(
    state: State<'_, DbState>,
) -> Result<Vec<Investment>, String> {
    sqlx::query_as::<_, Investment>(
        "SELECT id, fund_type_id, name, unit, current_bid, last_updated, archived
         FROM Investments
         WHERE archived = 0",
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|e| format!("Failed to fetch transactions: {e}"))
}

#[tauri::command]
pub async fn create_investment(
    state: State<'_, DbState>,
    fund_type_id: i64,
    name: String,
    unit: String,
    current_bid: i64,
    last_updated: String,
) -> Result<i64, String> {
    let trimmed_name = name.trim();
    let trimmed_unit = unit.trim();
    if trimmed_name.is_empty() {
        return Err("Investment name cannot be empty".to_string());
    }
    if trimmed_unit.is_empty() {
        return Err("Investment unit cannot be empty".to_string());
    }

    let result: sqlx::sqlite::SqliteQueryResult = sqlx::query("
            INSERT INTO Investments
                (fund_type_id, name, unit, current_bid, last_updated)
            VALUES (?,?,?,?,?)")
        .bind(fund_type_id)
        .bind(trimmed_name)
        .bind(trimmed_unit)
        .bind(current_bid)
        .bind(&last_updated)
        .execute(&state.pool)
        .await
        .map_err(|e| format!("Failed to create investment: {e}"))?;

    Ok(result.last_insert_rowid())
}

#[tauri::command]
pub async fn modify_investment(
    state: State<'_, DbState>,
    data: UpdateInvestment,
) -> Result<u64, String> {
    if let Some(bid) = data.current_bid {
        if !bid.is_finite() || bid <= 0.0 {
            return Err("Current bid must be a finite number greater than 0".to_string());
        }
    }

    let name_trimmed = data
        .name
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty());

    let unit_trimmed = data
        .unit
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty());

    let last_updated_trimmed = data
        .last_updated
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty());

    let result = sqlx::query(
        "UPDATE Investments
         SET fund_type_id = COALESCE(?, fund_type_id),
             name = COALESCE(?, name),
             unit = COALESCE(?, unit),
             current_bid = COALESCE(?, current_bid),
             last_updated = COALESCE(?, last_updated)
         WHERE id = ?",
    )
    .bind(data.fund_type_id)
    .bind(name_trimmed)
    .bind(unit_trimmed)
    .bind(data.current_bid)
    .bind(last_updated_trimmed)
    .bind(data.id)
    .execute(&state.pool)
    .await
    .map_err(|e| format!("Failed to modify investment: {e}"))?;

    Ok(result.rows_affected())
}

#[tauri::command]
pub async fn delete_investment(
    state: State<'_, DbState>,
    id: i64,
) -> Result<u64, String> {
    let mut tx = state
        .pool
        .begin()
        .await
        .map_err(|e| format!("Failed to start transaction: {e}"))?;

    let has_open_holdings: bool = sqlx::query_scalar(
        "SELECT EXISTS(
            SELECT 1 FROM Investment_Lots
            WHERE investment_id = ? AND holding = 1
        )",
    )
    .bind(id)
    .fetch_one(&mut *tx)
    .await
    .map_err(|e| format!("Failed to check active holdings: {e}"))?;

    if has_open_holdings {
        return Err(
            "Cannot delete an asset with active holdings. Sell all open lots first.".to_string(),
        );
    }

    let result = sqlx::query("DELETE FROM Investments WHERE id = ?")
        .bind(id)
        .execute(&mut *tx)
        .await
        .map_err(|e| format!("Failed to delete investment: {e}"))?;

    tx.commit()
        .await
        .map_err(|e| format!("Failed to commit investment deletion: {e}"))?;

    Ok(result.rows_affected())
}