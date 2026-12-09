'use client';
import { useEffect } from "react";
import { ALL_CATEGORIES } from "@/constans/status";
import { useGetProductsPageQuery } from "@/redux/feature/product/productApiSlice";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import StockAvailability from "@/components/product/StockAvailability";
import ProductPagination from "@/components/product/ProductPagination";
import useCatalogFilters from "@/hooks/useCatalogFilters";
import useCatalogPage, { PAGE_SIZE } from "@/hooks/useCatalogPage";
import useCatalogSearch from "@/hooks/useCatalogSearch";
import useCatalogSort from "@/hooks/useCatalogSort";

const Product = () => {
    const params = useParams()
    const { selectedFilters } = useCatalogFilters()
    const { sort } = useCatalogSort()
    const { page, setPage } = useCatalogPage()
    const { query } = useCatalogSearch()
    const queryArg = {
        ...(params.categoryId !== ALL_CATEGORIES ? { categoryId: params.categoryId } : {}),
        ...(selectedFilters.length > 0 ? { filters: selectedFilters.join(',') } : {}),
        ...(query ? { q: query } : {}),
        sort,
        page: page - 1,
        size: PAGE_SIZE,
    }

    const {
        data: productsPage,
        isLoading,
        isFetching,
        isSuccess,
        isError,
        error
    } = useGetProductsPageQuery(queryArg);

    const products = productsPage?.content ?? []
    const totalElements = productsPage?.totalElements ?? 0
    const totalPages = productsPage?.totalPages ?? 0

    useEffect(() => {
        if (productsPage && totalPages > 0 && page > totalPages) {
            setPage(totalPages)
        }
    }, [productsPage, totalPages, page, setPage])

    const startItem = products.length === 0
        ? 0
        : (productsPage.number * productsPage.size) + 1
    const endItem = products.length === 0
        ? 0
        : Math.min(startItem + products.length - 1, totalElements)

    let content;
    if (isLoading) {
        content = <p>Cargando...</p>
    } else if (isSuccess) {
        content = products.length === 0 ? (
            <p className="text-sm text-gray-500">
                {query
                    ? selectedFilters.length > 0
                        ? `No hay productos que coincidan con “${query}” y los filtros seleccionados.`
                        : `No hay productos que coincidan con “${query}”.`
                    : selectedFilters.length > 0
                        ? 'No hay productos que coincidan con los filtros seleccionados.'
                        : 'No hay productos disponibles en esta categoría.'}
            </p>
        ) : products.map((product) => (
            <Link href={`/pdp/${product.id}`} key={product.id}>
                <div className="group relative">
                    <div className="aspect-h-1 aspect-w-1 w-full overflow-hidden rounded-md bg-gray-200 lg:aspect-none group-hover:opacity-75 lg:h-80">
                        <Image
                            src={product.images[0].url}
                            alt={product.images[0].name ?? 'product'}
                            className="h-full w-full object-cover object-center lg:h-full lg:w-full"
                            width={500}
                            height={500}
                        />
                    </div>
                    <div className="mt-4 flex justify-between">
                        <div>
                            <h3 className="text-sm text-gray-700">
                                <span aria-hidden="true" className="absolute inset-0" />
                                {product.name}
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">{product.color ?? 'Negro'}</p>
                            <StockAvailability availableStock={product.availableStock} className="mt-2" />
                        </div>
                        <p className="text-sm font-medium text-gray-900">{`S/. ${product.price.price}`}</p>
                    </div>
                </div>
            </Link>
        ))
    } else if (isError) {
        content = <p className="text-sm text-red-600">
            {error?.data?.message ?? error?.error ?? 'No se pudieron cargar los productos.'}
        </p>
    }

    return (
        <div className="bg-white">
            <div className="max-w-2xl py-3 sm:py-6 lg:max-w-7xl">
                <div
                    className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8"
                    aria-busy={isFetching}
                >
                    {content}
                </div>

                {isSuccess && totalElements > 0 && (
                    <p className="mt-8 text-sm text-gray-500" aria-live="polite">
                        Mostrando {startItem}–{endItem} de {totalElements} productos
                        {query ? ` para “${query}”` : ''}
                    </p>
                )}

                {!isError && (
                    <ProductPagination
                        page={page}
                        totalPages={totalPages}
                        onPageChange={setPage}
                        disabled={isFetching}
                    />
                )}
            </div>
        </div>
    )
}

export default Product;
