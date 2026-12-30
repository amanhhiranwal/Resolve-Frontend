import { useEffect } from 'react';
import { uid } from '../state/courseReducer';

// Ensures every item in `list` has a stable `id` (dnd-kit needs stable keys so text
// inputs don't jump mid-drag). Backfills missing ids once via onPersist; until that
// lands, synthesizes temporary ids by index for a single render.
export function useItemIds(list, onPersist) {
  const missing = list.some((it) => !it.id);
  useEffect(() => {
    if (missing) onPersist(list.map((it) => (it.id ? it : { ...it, id: uid('it') })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missing]);
  return missing ? list.map((it, i) => (it.id ? it : { ...it, id: '_tmp' + i })) : list;
}
