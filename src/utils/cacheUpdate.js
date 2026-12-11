/**
 * Immediately update React Query list caches (paginated { results, count } or plain arrays)
 * from a mutation's server response, then let background invalidation reconcile.
 */
export function updateListCache(queryClient, queryKey, action, itemOrId) {
  queryClient.setQueriesData({ queryKey }, (old) => {
    if (!old) return old;
    const isPaginated = !Array.isArray(old) && Array.isArray(old.results);
    const list = isPaginated ? old.results : Array.isArray(old) ? old : null;
    if (!list) return old;

    let nextList = list;
    let nextCount = isPaginated ? old.count : undefined;

    if (action === 'create' && itemOrId?.id) {
      if (!list.some((r) => r.id === itemOrId.id)) {
        nextList = [itemOrId, ...list];
        if (typeof nextCount === 'number') nextCount += 1;
      }
    } else if (action === 'update' && itemOrId?.id) {
      nextList = list.map((r) => (r.id === itemOrId.id ? { ...r, ...itemOrId } : r));
    } else if (action === 'delete') {
      nextList = list.filter((r) => r.id !== itemOrId);
      if (typeof nextCount === 'number' && nextList.length < list.length) {
        nextCount = Math.max(0, nextCount - 1);
      }
    }

    return isPaginated ? { ...old, results: nextList, count: nextCount } : nextList;
  });
}
