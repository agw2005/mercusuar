export const lastSevenDaysISORange = () => {
    const end = new Date();
    const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
    return [start.toISOString(), end.toISOString()];
};
