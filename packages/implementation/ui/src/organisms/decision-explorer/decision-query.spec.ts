import { describe, expect, it } from 'vitest';

import { decisionQuery, sortChoiceOf, sortValueOf } from './decision-query.js';

const query = decisionQuery({
  statuses: ['accepted', 'superseded-in-part'],
  areas: ['data', 'ui'],
  numbers: ['0001', '0016'],
});

describe('the decision records’ query', () => {
  it('keeps the statuses and areas there are, and one sort it knows', () => {
    expect(
      query.parse(
        '?status=accepted&status=gone&revised=yes&revised=no&area=ui&sort=date-desc&sort=x',
      ),
    ).toEqual({
      status: ['accepted'],
      revised: ['yes'],
      area: ['ui'],
      q: [],
      sort: ['date-desc'],
      adr: [],
    });
    expect(query.parse('?sort=colour-asc').sort).toEqual([]);
  });

  it('searches the title and the read-when line alike', () => {
    expect(query.request(query.parse('?q=%20bundle%20'), undefined)).toEqual({
      filtering: [
        {
          operator: 'or',
          values: [
            { property: 'title', operator: 'like', value: 'bundle' },
            { property: 'readWhen', operator: 'like', value: 'bundle' },
          ],
        },
      ],
      sorting: [{ 0: { property: 'number', type: 'asc' } }],
    });
  });

  it('keeps the records revised at least once, whatever their status', () => {
    expect(
      query.request(query.parse('?revised=yes'), undefined).filtering,
    ).toEqual([{ property: 'revisions', operator: 'gt', value: 0 }]);
  });

  it('orders by the sort chosen, breaking ties by number the same way', () => {
    expect(
      query.request(query.parse('?sort=title-desc'), undefined).sorting,
    ).toEqual([
      {
        0: { property: 'title', type: 'desc' },
        1: { property: 'number', type: 'desc' },
      },
    ]);
    expect(
      query.request(query.parse('?sort=number-desc'), undefined).sorting,
    ).toEqual([{ 0: { property: 'number', type: 'desc' } }]);
  });
});

describe('a sort in the URL', () => {
  it('reads back as the field and direction it was written from', () => {
    expect(sortChoiceOf('date-desc')).toEqual({
      field: 'date',
      direction: 'desc',
    });
    expect(sortValueOf({ field: 'number', direction: 'asc' })).toBe(
      'number-asc',
    );
    expect(sortChoiceOf(undefined)).toBeUndefined();
  });

  it('chooses one record it has, and asks the load nothing for it', () => {
    const state = query.parse('?adr=0016&adr=0001');
    expect(state.adr).toEqual(['0016']);
    expect(query.parse('?adr=0099').adr).toEqual([]);
    expect(query.isAsking(state)).toBe(false);
  });
});
