-- no-transaction
PRAGMA foreign_keys = OFF;

BEGIN TRANSACTION;

-- 1. Drop trigger referencing Entries so table rebuild succeeds
DROP TRIGGER IF EXISTS trg_archive_or_delete_exercise;

-- 2. Create rebuilt Entries table with nullable SI metrics
CREATE TABLE Entries_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    exercise_id INTEGER NOT NULL,
    date DATETIME NOT NULL,
    kilograms REAL DEFAULT NULL,        -- Assume KG always
    abstract_load INTEGER DEFAULT NULL, -- Unknown weights like plates and bars
    repetitions INTEGER DEFAULT NULL,
    seconds INTEGER DEFAULT NULL,       -- Assume seconds always
    meters REAL DEFAULT NULL,           -- Assume meters always
    rpe REAL DEFAULT NULL,
    FOREIGN KEY (exercise_id) REFERENCES Exercises(id)
);

-- 3. Preserve any existing rows (converts legacy 0s to NULL and lbs to kg)
INSERT INTO Entries_new (
    id,
    exercise_id,
    date,
    kilograms,
    abstract_load,
    repetitions,
    seconds,
    meters,
    rpe
)
SELECT
    id,
    exercise_id,
    date,
    NULLIF(CAST(kilogram AS REAL) + (CAST(pound AS REAL) * 0.45359237), 0.0),
    NULLIF(bar, 0),
    NULLIF(repetition, 0),
    NULLIF(seconds, 0),
    NULL,
    NULLIF(CAST(rpe AS REAL), 0.0)
FROM Entries;

DROP TABLE Entries;
ALTER TABLE Entries_new RENAME TO Entries;

-- 4. Recreate Entries indexes (fixing old idx_entry_habit_id typo)
CREATE INDEX idx_entries_exercise_id ON Entries(exercise_id);
CREATE INDEX idx_entries_date ON Entries(date);

-- 5. Add date indexes for latest-row lookups on Targets and Progress
CREATE INDEX IF NOT EXISTS idx_targets_date ON Targets(date);
CREATE INDEX IF NOT EXISTS idx_progress_date ON Progress(date);

-- 6. Recreate Exercises archive-or-delete trigger
CREATE TRIGGER trg_archive_or_delete_exercise
BEFORE DELETE ON Exercises
FOR EACH ROW
WHEN EXISTS (SELECT 1 FROM Entries WHERE exercise_id = OLD.id)
BEGIN
    UPDATE Exercises SET archive = 1 WHERE id = OLD.id;
    SELECT RAISE(IGNORE);
END;

COMMIT;

PRAGMA foreign_keys = ON;