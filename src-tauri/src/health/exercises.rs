use serde::{Serialize};
use tauri::State;

use crate::db::DbState;

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct Exercise {
    pub id: i64,
    pub active: bool,
    pub name: String,
    pub archived: bool,
    pub color: String,
}

#[tauri::command]
pub async fn get_all_exercises(
    state: State<'_, DbState>,
) -> Result<Vec<Exercise>, String> {
    sqlx::query_as::<_, Exercise>(
        "SELECT id, active, name, archived, color FROM Exercises",
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|e| format!("Failed to fetch exercises: {e}"))
}

#[tauri::command]
pub async fn create_exercise(
    state: State<'_, DbState>,
    name: String,
) -> Result<i64, String> {
    let trimmed = name.trim();
    if trimmed.is_empty() {
        return Err("Exercise name cannot be empty".to_string());
    }

    let result = sqlx::query("INSERT INTO Exercises (name) VALUES (?)")
        .bind(trimmed)
        .execute(&state.pool)
        .await
        .map_err(|e| format!("Failed to create exercise: {e}"))?;

    Ok(result.last_insert_rowid())
}

#[tauri::command]
pub async fn flip_active(
    state: State<'_, DbState>,
    id: i64,
) -> Result<u64, String> {
    let result = sqlx::query(
        "UPDATE Exercises
         SET active = NOT ACTIVE
         WHERE id = ?",
    )
    .bind(id)
    .execute(&state.pool)
    .await
    .map_err(|e| format!("Failed to flip active: {e}"))?;

    Ok(result.rows_affected())
}