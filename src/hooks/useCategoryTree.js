'use client';

import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  selectAllCategories,
  useGetCategoriesQuery,
} from '@/redux/feature/category/categoryApiSlice';
import { buildCategoryTree } from '@/utils/categoryTree';

export default function useCategoryTree() {
  const { isLoading, isError, error } = useGetCategoriesQuery();
  const categories = useSelector(selectAllCategories);
  const tree = useMemo(() => buildCategoryTree(categories), [categories]);

  return { tree, isLoading, isError, error };
}
