/**
 * TDD-функція: обчислити відсоток виконання задач проєкту.
 * Формула: done / total * 100.
 */
async function calculateProjectProgress(projectId, db) {
  const totalRow = await db.get("SELECT COUNT(*) AS count FROM tasks WHERE project_id = ?", [projectId]);
  const doneRow = await db.get(
    "SELECT COUNT(*) AS count FROM tasks WHERE project_id = ? AND status = 'done'",
    [projectId],
  );

  const total = Number(totalRow?.count || 0);
  const done = Number(doneRow?.count || 0);

  if (total === 0) {
    return 0;
  }

  return Math.round((done / total) * 100);
}

module.exports = {
  calculateProjectProgress,
};
