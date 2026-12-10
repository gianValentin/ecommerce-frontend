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
import './bannerApiSlice';

describe('banner API contracts', () => {
  const endpoints = () => getEndpointDefinitions();

  it('loads the active banners from the public endpoint', () => {
    expect(endpoints().getBanners.query()).toBe('/banners');
  });

  it('provides a list tag and one tag per banner', () => {
    expect(
      endpoints().getBanners.providesTags([
        { id: 1, title: 'Banner uno' },
        { id: 2, title: 'Banner dos' },
      ]),
    ).toEqual([
      { type: 'Banner', id: 'LIST' },
      { type: 'Banner', id: 1 },
      { type: 'Banner', id: 2 },
    ]);
  });
});
