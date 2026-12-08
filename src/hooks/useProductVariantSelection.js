import { useEffect, useState } from 'react'

const EMPTY_VARIANTS = []

export default function useProductVariantSelection(product) {
  const [selection, setSelection] = useState({
    productId: null,
    color: null,
    size: null,
  })
  const variants = product?.variants ?? EMPTY_VARIANTS
  const hasVariants = product?.hasVariants ?? variants.length > 0

  useEffect(() => {
    setSelection({ productId: product?.id, color: null, size: null })
  }, [product?.id])

  const currentSelection = selection.productId === product?.id
    ? selection
    : { color: null, size: null }

  const colorOptions = new Map()
  variants.forEach((variant) => {
    if (variant.color && !colorOptions.has(variant.color)) {
      colorOptions.set(variant.color, { name: variant.color, hex: variant.colorHex })
    }
  })
  const colors = [...colorOptions.values()]

  const selectedColor = currentSelection.color
    ?? (colors.length === 1 ? colors[0].name : null)
  const variantsForColor = selectedColor
    ? variants.filter((variant) => variant.color === selectedColor)
    : []
  const sizeOptions = new Map()
  variantsForColor.forEach((variant) => {
    if (variant.size && !sizeOptions.has(variant.size)) {
      sizeOptions.set(variant.size, {
        name: variant.size,
        available: variantsForColor.some(
          (option) => option.size === variant.size && Number(option.availableStock ?? 0) > 0
        ),
      })
    }
  })
  const sizes = [...sizeOptions.values()]

  const selectedSize = currentSelection.size
    ?? (sizes.length === 1 ? sizes[0].name : null)
  const selectedVariant = variants.find((variant) =>
    variant.color === selectedColor && variant.size === selectedSize
  ) ?? (variants.length === 1 ? variants[0] : null)

  const onSelectColor = (color) => {
    setSelection({ productId: product?.id, color, size: null })
  }

  const onSelectSize = (size) => {
    setSelection({ productId: product?.id, color: selectedColor, size })
  }

  return {
    colors,
    hasVariants,
    onSelectColor,
    onSelectSize,
    selectedColor,
    selectedProduct: hasVariants ? selectedVariant : product,
    selectedSize,
    sizes,
    variants,
    requiresSelection: hasVariants && !selectedVariant,
  }
}
