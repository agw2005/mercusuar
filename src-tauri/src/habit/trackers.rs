use std::collections::HashMap;

use serde::{Deserialize, Serialize};
use tauri::State;

use crate::db::DbState;

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct Tracker {
    pub id: i64,
    pub habit_id: i64,
    pub date: String,
    pub quantity: Option<f64>,
    pub description: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateTrackerInput {
    pub habit_id: i64,
    pub date: String,
    pub quantity: Option<f64>,
    pub description: Option<String>,
}

#[derive(Debug, sqlx::FromRow)]
struct HabitTotalRow {
    habit_id: i64,
    total: f64,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateTrackerInput {
    pub id: i64,
    pub habit_id: i64,
    pub quantity: Option<f64>,
    pub description: Option<String>,
}

#[tauri::command]
pub async fn get_trackers_at_month(
    state: State<'_, DbState>,
    start: String,
    end: String,
) -> Result<Vec<Tracker>, String> {
    sqlx::query_as::<_, Tracker>(
        "SELECT id, habit_id, date, quantity, description
         FROM Trackers
         WHERE date >= ? AND date < ?
         ORDER BY date ASC, id ASC",
    )
    .bind(start)
    .bind(end)
    .fetch_all(&state.pool)
    .await
    .map_err(|e| format!("Failed to fetch trackers: {e}"))
}

#[tauri::command]
pub async fn get_weekly_habit_totals(
    state: State<'_, DbState>,
    start: String,
    end: String,
) -> Result<HashMap<i64, f64>, String> {
    let rows = sqlx::query_as::<_, HabitTotalRow>(
        "SELECT habit_id, CAST(SUM(COALESCE(quantity, 1.0)) AS REAL) AS total
         FROM Trackers
         WHERE date >= ? AND date <= ?
         GROUP BY habit_id",
    )
    .bind(start)
    .bind(end)
    .fetch_all(&state.pool)
    .await
    .map_err(|e| format!("Failed to fetch weekly habit totals: {e}"))?;

    Ok(rows.into_iter().map(|r| (r.habit_id, r.total)).collect())
}

#[tauri::command]
pub async fn create_tracker(
    state: State<'_, DbState>,
    data: CreateTrackerInput,
) -> Result<i64, String> {
    let stackable: bool = sqlx::query_scalar("SELECT stackable FROM Habits WHERE id = ?")
        .bind(data.habit_id)
        .fetch_optional(&state.pool)
        .await
        .map_err(|e| format!("Failed to look up habit: {e}"))?
        .ok_or_else(|| format!("Habit {} does not exist", data.habit_id))?;

    let quantity = match (stackable, data.quantity) {
        (true, Some(q)) if q.is_finite() && q > 0.0 => Some(q),
        (true, _) => return Err("Quantity must be greater than 0 for stackable habits".to_string()),
        (false, _) => None,
    };

    let description = data
        .description
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty());

    let result = sqlx::query(
        "INSERT INTO Trackers (habit_id, date, quantity, description)
         VALUES (?, ?, ?, ?)",
    )
    .bind(data.habit_id)
    .bind(&data.date)
    .bind(quantity)
    .bind(description)
    .execute(&state.pool)
    .await
    .map_err(|e| format!("Failed to create tracker: {e}"))?;

    Ok(result.last_insert_rowid())
}

#[tauri::command]
pub async fn update_tracker(
    state: State<'_, DbState>,
    data: UpdateTrackerInput,
) -> Result<(), String> {
    let stackable: bool = sqlx::query_scalar("SELECT stackable FROM Habits WHERE id = ?")
        .bind(data.habit_id)
        .fetch_optional(&state.pool)
        .await
        .map_err(|e| format!("Failed to look up habit: {e}"))?
        .ok_or_else(|| format!("Habit {} does not exist", data.habit_id))?;

    let quantity = match (stackable, data.quantity) {
        (true, Some(q)) if q.is_finite() && q > 0.0 => Some(q),
        (true, _) => return Err("Quantity must be greater than 0 for stackable habits".to_string()),
        (false, _) => None,
    };

    let description = data
        .description
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty());

    let result = sqlx::query(
        "UPDATE Trackers
         SET habit_id = ?, quantity = ?, description = ?
         WHERE id = ?",
    )
    .bind(data.habit_id)
    .bind(quantity)
    .bind(description)
    .bind(data.id)
    .execute(&state.pool)
    .await
    .map_err(|e| format!("Failed to update tracker: {e}"))?;

    if result.rows_affected() == 0 {
        return Err(format!("Tracker {} does not exist", data.id));
    }

    Ok(())
}

#[tauri::command]
pub async fn delete_tracker(
    state: State<'_, DbState>,
    id: i64,
) -> Result<(), String> {
    let result = sqlx::query("DELETE FROM Trackers WHERE id = ?")
        .bind(id)
        .execute(&state.pool)
        .await
        .map_err(|e| format!("Failed to delete tracker: {e}"))?;

    if result.rows_affected() == 0 {
        return Err(format!("Tracker {} does not exist", id));
    }

    Ok(())
}