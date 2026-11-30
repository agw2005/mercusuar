use serde::{Deserialize, Serialize};
use tauri::State;

use crate::db::DbState;

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct Entry {
    pub id: i64,
    pub exercise_id: i64,
    pub date: String,
    pub kilograms: Option<f64>,
    pub abstract_load: Option<i64>,
    pub repetitions: Option<i64>,
    pub seconds: Option<i64>,
    pub meters: Option<f64>,
    pub rpe: Option<f64>,
}

#[derive(Debug, Deserialize)]
pub struct CreateEntryInput {
    pub exercise_id: i64,
    pub date: String,
    pub kilograms: Option<f64>,
    pub abstract_load: Option<i64>,
    pub repetitions: Option<i64>,
    pub seconds: Option<i64>,
    pub meters: Option<f64>,
    pub rpe: Option<f64>,
}

fn validate_positive_f64(val: Option<f64>, field: &str) -> Result<(), String> {
    if let Some(v) = val {
        if !v.is_finite() || v <= 0.0 {
            return Err(format!("{field} must be a positive finite number"));
        }
    }
    Ok(())
}

fn validate_positive_i64(val: Option<i64>, field: &str) -> Result<(), String> {
    if let Some(v) = val {
        if v <= 0 {
            return Err(format!("{field} must be greater than 0"));
        }
    }
    Ok(())
}

#[tauri::command]
pub async fn get_entries_at_month(
    state: State<'_, DbState>,
    start: String,
    end: String,
) -> Result<Vec<Entry>, String> {
    sqlx::query_as::<_, Entry>(
        "SELECT
            id, exercise_id, date,
            kilograms, abstract_load,
            repetitions, seconds, meters,
            rpe
         FROM Entries
         WHERE date >= ? AND date < ?
         ORDER BY date ASC, id ASC",
    )
    .bind(start)
    .bind(end)
    .fetch_all(&state.pool)
    .await
    .map_err(|e| format!("Failed to fetch entries: {e}"))
}

#[tauri::command]
pub async fn create_entry(
    state: State<'_, DbState>,
    data: CreateEntryInput,
) -> Result<i64, String> {
    let date = data.date.trim();
    if date.is_empty() {
        return Err("Entry date cannot be empty".to_string());
    }

    validate_positive_f64(data.kilograms, "kilograms")?;
    validate_positive_i64(data.abstract_load, "abstract_load")?;
    validate_positive_i64(data.repetitions, "repetitions")?;
    validate_positive_i64(data.seconds, "seconds")?;
    validate_positive_f64(data.meters, "meters")?;
    validate_positive_f64(data.rpe, "rpe")?;

    let (active, archived): (bool, bool) =
        sqlx::query_as("SELECT active, archived FROM Exercises WHERE id = ?")
            .bind(data.exercise_id)
            .fetch_optional(&state.pool)
            .await
            .map_err(|e| format!("Failed to look up exercise: {e}"))?
            .ok_or_else(|| format!("Exercise {} does not exist", data.exercise_id))?;

    if !active || archived {
        return Err("Cannot log an entry for an inactive or archived exercise".to_string());
    }

    let result = sqlx::query(
        "INSERT INTO Entries (
            exercise_id, date,
            kilograms, abstract_load,
            repetitions, seconds, meters,
            rpe
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(data.exercise_id)
    .bind(date)
    .bind(data.kilograms)
    .bind(data.abstract_load)
    .bind(data.repetitions)
    .bind(data.seconds)
    .bind(data.meters)
    .bind(data.rpe)
    .execute(&state.pool)
    .await
    .map_err(|e| format!("Failed to create entry: {e}"))?;

    Ok(result.last_insert_rowid())
}