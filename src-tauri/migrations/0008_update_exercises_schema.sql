-- 1. Drop trigger referencing the old `archive` column
DROP TRIGGER IF EXISTS trg_archive_or_delete_exercise;

-- 2. Rename `archive` -> `archived` and add `color` matching Ledger tables
ALTER TABLE Exercises RENAME COLUMN archive TO archived;
ALTER TABLE Exercises ADD COLUMN color TEXT NOT NULL DEFAULT '#ffffff';

-- 3. Recreate trigger pointing to `archived`
CREATE TRIGGER trg_archive_or_delete_exercise
BEFORE DELETE ON Exercises
FOR EACH ROW
WHEN EXISTS (SELECT 1 FROM Entries WHERE exercise_id = OLD.id)
BEGIN
    UPDATE Exercises SET archived = 1 WHERE id = OLD.id;
    SELECT RAISE(IGNORE);
END;