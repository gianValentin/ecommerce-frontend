jest.mock('../api/apiSlice', () => {
  let endpointDefinitions = {};

  const apiSlice = {
    injectEndpoints: ({ endpoints }) => {
      endpointDefinitions = endpoints({
        query: (definition) => definition,
        mutation: (definition) => definition,
      });

      return {
        endpoints: Object.fromEntries(
          Object.entries(endpointDefinitions).map(([name, definition]) => [
            name,
            { ...definition, select: () => (state) => state },
          ]),
        ),
      };
    },
  };

  return {
    apiSlice,
    getEndpointDefinitions: () => endpointDefinitions,
  };
});

import { getEndpointDefinitions } from '../api/apiSlice';
import './filterApiSlice';

describe('filter API contracts', () => {
  const endpoints = () => getEndpointDefinitions();

  it('loads the active filters from the public endpoint', () => {
    expect(endpoints().getFilters.query()).toBe('/filters');
  });

  it('provides a list tag and one tag per filter group', () => {
    expect(
      endpoints().getFilters.providesTags([
        { id: 1, code: 'color' },
        { id: 2, code: 'talla' },
      ]),
    ).toEqual([
      { type: 'Filter', id: 'LIST' },
      { type: 'Filter', id: 1 },
      { type: 'Filter', id: 2 },
    ]);
  });
});
