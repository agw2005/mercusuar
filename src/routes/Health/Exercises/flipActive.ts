import { exercisesQuery, refetchAllExercises } from "#/libs/store/exercises.ts";

export const flipActive = async (exerciseId: number) => {
    await exercisesQuery.patch.flip_active(exerciseId);
    await refetchAllExercises();
};
