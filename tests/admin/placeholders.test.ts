import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  clearPlaceholderProviders,
  collectPlaceholderItems,
  isValidPlaceholderKey,
  listPlaceholderProviders,
  registerPlaceholderProvider,
  serializePlaceholder,
} from '../../admin/src/registry/placeholders';

const ctx = { values: { kennzahlen: [{ name: 'revenue' }] }, fieldName: 'text' };

describe('placeholder registry', () => {
  beforeEach(() => clearPlaceholderProviders());

  it('registers, replaces by id and rejects invalid providers', () => {
    registerPlaceholderProvider({ id: 'a', getItems: () => [] });
    registerPlaceholderProvider({ id: 'a', getItems: () => [{ key: 'x' }] });
    expect(listPlaceholderProviders()).toHaveLength(1);
    expect(() => registerPlaceholderProvider({ id: '', getItems: () => [] })).toThrow();
  });

  it('passes the form context to the provider and keeps the item group', () => {
    const getItems = vi.fn(() => [{ key: 'kennzahl:revenue', label: 'Revenue', group: 'Kennzahlen' }]);
    registerPlaceholderProvider({ id: 'kennzahl', getItems });
    expect(collectPlaceholderItems(ctx)).toEqual([
      { key: 'kennzahl:revenue', label: 'Revenue', group: 'Kennzahlen', provider: 'kennzahl' },
    ]);
    expect(getItems).toHaveBeenCalledWith(ctx);
  });

  it('drops invalid and duplicate keys, first provider wins', () => {
    registerPlaceholderProvider({
      id: 'a',
      getItems: () => [{ key: 'ok' }, { key: 'has space' }, { key: '{x}' }, { key: '' }],
    });
    registerPlaceholderProvider({ id: 'b', getItems: () => [{ key: 'ok', label: 'dup' }, { key: 'b1' }] });
    expect(collectPlaceholderItems(ctx).map((i) => i.key)).toEqual(['ok', 'b1']);
  });

  it('skips a throwing provider without losing the others', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    registerPlaceholderProvider({ id: 'bad', getItems: () => { throw new Error('boom'); } });
    registerPlaceholderProvider({ id: 'good', getItems: () => [{ key: 'g' }] });
    expect(collectPlaceholderItems(ctx).map((i) => i.key)).toEqual(['g']);
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });

  it('restricts to the requested provider ids', () => {
    registerPlaceholderProvider({ id: 'a', getItems: () => [{ key: 'a1' }] });
    registerPlaceholderProvider({ id: 'b', getItems: () => [{ key: 'b1' }] });
    expect(collectPlaceholderItems(ctx, ['b']).map((i) => i.key)).toEqual(['b1']);
  });

  it('validates and serializes keys', () => {
    expect(isValidPlaceholderKey('kennzahl-datum:umsatz')).toBe(true);
    expect(isValidPlaceholderKey('a b')).toBe(false);
    expect(isValidPlaceholderKey(undefined)).toBe(false);
    expect(serializePlaceholder('kennzahl:umsatz')).toBe('{kennzahl:umsatz}');
  });
});
