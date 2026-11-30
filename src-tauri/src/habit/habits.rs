use serde::{Deserialize, Serialize};
use tauri::State;

use crate::db::DbState;

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct Habit {
    pub id: i64,
    pub name: String,
    pub positive: bool,
    pub stackable: bool,
    pub metric: Option<String>,
    pub quantity: Option<f64>,
    pub output: f64,
    pub archived: bool,
}

#[derive(Debug, Deserialize)]
pub struct CreateHabitInput {
    pub name: String,
    pub positive: bool,
    pub stackable: bool,
    pub metric: Option<String>,
    pub quantity: Option<f64>,
    pub output: f64,
}

#[derive(Debug, Deserialize)]
pub struct UpdateHabitInput {
    pub id: i64,
    pub name: String,
    pub output: f64,
}

#[tauri::command]
pub async fn get_all_habits(state: State<'_, DbState>) -> Result<Vec<Habit>, String> {
    sqlx::query_as::<_, Habit>(
        "SELECT id, name, positive, stackable, metric, quantity, output, archived
         FROM Habits
         ORDER BY archived ASC, id ASC",
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|e| format!("Failed to fetch habits: {e}"))
}

#[tauri::command]
pub async fn create_habit(
    state: State<'_, DbState>,
    data: CreateHabitInput,
) -> Result<i64, String> {
    let name = data.name.trim();
    if name.is_empty() {
        return Err("Habit name cannot be empty".to_string());
    }

    if !data.output.is_finite() || data.output == 0.0 {
        return Err("Habit output must be a non-zero finite number".to_string());
    }

    if data.positive && data.output < 0.0 {
        return Err("Positive habits must have a positive output".to_string());
    }
    if !data.positive && data.output > 0.0 {
        return Err("Negative habits must have a negative output".to_string());
    }

    let (metric, quantity) = if data.stackable {
        let m = data
            .metric
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(str::to_string)
            .ok_or_else(|| "Metric is required for stackable habits".to_string())?;

        let q = data
            .quantity
            .filter(|&v| v.is_finite() && v > 0.0)
            .ok_or_else(|| "Quantity must be greater than 0 for stackable habits".to_string())?;

        (Some(m), Some(q))
    } else {
        (None, None)
    };

    let result = sqlx::query(
        "INSERT INTO Habits (name, positive, stackable, metric, quantity, output)
         VALUES (?, ?, ?, ?, ?, ?)",
    )
    .bind(name)
    .bind(data.positive)
    .bind(data.stackable)
    .bind(metric)
    .bind(quantity)
    .bind(data.output)
    .execute(&state.pool)
    .await
    .map_err(|e| format!("Failed to create habit: {e}"))?;

    Ok(result.last_insert_rowid())
}

#[tauri::command]
pub async fn update_habit(
    state: State<'_, DbState>,
    data: UpdateHabitInput,
) -> Result<(), String> {
    let name = data.name.trim();
    if name.is_empty() {
        return Err("Habit name cannot be empty".to_string());
    }

    if !data.output.is_finite() || data.output == 0.0 {
        return Err("Habit output must be a non-zero finite number".to_string());
    }

    let result = sqlx::query(
        "UPDATE Habits
         SET name = ?, output = ?
         WHERE id = ?",
    )
    .bind(name)
    .bind(data.output)
    .bind(data.id)
    .execute(&state.pool)
    .await
    .map_err(|e| format!("Failed to update habit: {e}"))?;

    if result.rows_affected() == 0 {
        return Err(format!("Habit {} does not exist", data.id));
    }

    Ok(())
}

#[tauri::command]
pub async fn delete_habit(
    state: State<'_, DbState>,
    id: i64,
) -> Result<(), String> {
    let exists: Option<i64> = sqlx::query_scalar("SELECT 1 FROM Habits WHERE id = ?")
        .bind(id)
        .fetch_optional(&state.pool)
        .await
        .map_err(|e| format!("Failed to look up habit: {e}"))?;

    if exists.is_none() {
        return Err(format!("Habit {} does not exist", id));
    }

    sqlx::query("DELETE FROM Habits WHERE id = ?")
        .bind(id)
        .execute(&state.pool)
        .await
        .map_err(|e| format!("Failed to delete habit: {e}"))?;

    Ok(())
}