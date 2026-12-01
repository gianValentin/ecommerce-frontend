import Link from 'next/link'
import { useMemo } from 'react'
import { ALL_CATEGORIES } from '@/constans/status'
import { useGetCategoriesQuery } from '@/redux/feature/category/categoryApiSlice'
import { buildCategoryTree } from '@/utils/categoryTree'

function findCategoryPath(categories, targetId) {
  for (const category of categories) {
    if (String(category.id) === String(targetId)) return [category]

    const childPath = findCategoryPath(category.children ?? [], targetId)
    if (childPath) return [category, ...childPath]
  }

  return null
}

function BreadcrumbSeparator() {
  return (
    <svg
      width={16}
      height={20}
      viewBox="0 0 16 20"
      fill="currentColor"
      aria-hidden="true"
      className="h-5 w-4 shrink-0 text-gray-300"
    >
      <path d="M5.697 4.34L8.98 16.532h1.327L7.025 4.341H5.697z" />
    </svg>
  )
}

const Breadcrumb = ({ product }) => {
  const { data: categoriesData } = useGetCategoriesQuery()
  const category = product?.category
  const categories = useMemo(
    () => categoriesData?.ids?.map((id) => categoriesData.entities[id]) ?? [],
    [categoriesData]
  )
  const categoryPath = useMemo(() => {
    if (category?.id == null) return category?.name ? [category] : []

    const tree = buildCategoryTree(categories)
    return findCategoryPath(tree, category.id) ?? [category]
  }, [categories, category])

  if (!product?.name) return null

  return (
    <nav aria-label="Ruta de navegación">
      <ol className="mx-auto flex max-w-2xl flex-wrap items-center gap-x-2 px-4 sm:px-6 lg:max-w-7xl lg:px-8">
        <li key="catalog" className="flex items-center gap-x-2">
          <Link href={`/products/${ALL_CATEGORIES}`} className="text-sm font-medium text-gray-900 hover:text-indigo-600">
            Catálogo
          </Link>
          <BreadcrumbSeparator />
        </li>
        {categoryPath.map((item) => (
          <li key={item.id ?? item.name} className="flex items-center gap-x-2">
            {item.id != null ? (
              <Link
                href={`/products/${item.id}`}
                className="text-sm font-medium text-gray-900 hover:text-indigo-600"
              >
                {item.name}
              </Link>
            ) : (
              <span className="text-sm font-medium text-gray-900">{item.name}</span>
            )}
            <BreadcrumbSeparator />
          </li>
        ))}
        <li key="current-page" aria-current="page" className="text-sm font-medium text-gray-500">
          {product.name}
        </li>
      </ol>
    </nav>
  )
}

export default Breadcrumb
