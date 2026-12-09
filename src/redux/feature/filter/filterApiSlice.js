import { createSelector } from '@reduxjs/toolkit';
import { apiSlice } from '../api/apiSlice';

export const filtersApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getFilters: builder.query({
      query: () => '/filters',
      providesTags: (result = []) => [
        { type: 'Filter', id: 'LIST' },
        ...result.map((filter) => ({ type: 'Filter', id: filter.id })),
      ],
    }),
  }),
});

export const { useGetFiltersQuery } = filtersApiSlice;

export const selectFiltersResult = filtersApiSlice.endpoints.getFilters.select();

export const selectAllFilters = createSelector(
  selectFiltersResult,
  (filtersResult) => filtersResult.data ?? [],
);
