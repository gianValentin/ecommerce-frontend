import Image from 'next/image';
import { useState } from 'react';

const Galery = ({ product }) => {
  const images = Array.isArray(product?.images)
    ? product.images.filter((image) => image?.url)
    : [];
  const galleryKey = `${product?.id ?? product?.code ?? product?.name ?? ''}:${images
    .map((image) => image.url)
    .join('\u0000')}`;
  const [selection, setSelection] = useState({ galleryKey: null, index: 0 });
  const selectedIndex = selection.galleryKey === galleryKey && selection.index < images.length
    ? selection.index
    : 0;
  const selectedImage = images[selectedIndex];
  const [zoomPosition, setZoomPosition] = useState(null);
  const isZoomed = zoomPosition?.galleryKey === galleryKey;

  const handleMouseEnter = () => {
    setZoomPosition({ galleryKey, x: 50, y: 50 });
  };

  const handleMouseMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const x = Math.min(100, Math.max(0, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.min(100, Math.max(0, ((event.clientY - bounds.top) / bounds.height) * 100));
    setZoomPosition({ galleryKey, x, y });
  };

  return (
    <div className="w-full">
      {images.length === 0 ? (
        <div
          role="img"
          aria-label="Imagen no disponible"
          className="flex aspect-[4/3] items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-500"
        >
          Imagen no disponible
        </div>
      ) : (
        <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-start gap-3 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-4">
          <ul
            aria-label="Miniaturas del producto"
            className="flex max-h-[32rem] flex-col gap-2 overflow-y-auto pr-1 sm:gap-3"
          >
            {images.map((image, index) => {
              const imageLabel = image.name ?? product?.name ?? 'Imagen del producto';
              const isSelected = index === selectedIndex;

              return (
                <li key={`${image.url}-${index}`} className="shrink-0 m-1">
                  <button
                    type="button"
                    aria-label={`Mostrar imagen ${index + 1}: ${imageLabel}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelection({ galleryKey, index });
                      setZoomPosition(null);
                    }}
                    className={`relative block aspect-square w-full overflow-hidden rounded-md bg-gray-100 ring-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                      isSelected ? 'ring-2 ring-indigo-600' : 'ring-1 ring-gray-300'
                    }`}
                  >
                    <Image
                      src={image.url}
                      alt=""
                      aria-hidden="true"
                      fill
                      sizes="88px"
                      className="object-cover object-center"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
          <div
            data-testid="product-main-image"
            className={`relative aspect-[4/3] overflow-hidden rounded-lg bg-gray-100 ${
              isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
            onMouseEnter={handleMouseEnter}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setZoomPosition(null)}
          >
            <Image
              src={selectedImage.url}
              alt={selectedImage.name ?? product?.name ?? 'Imagen del producto'}
              fill
              sizes="(max-width: 640px) calc(100vw - 100px), (max-width: 1024px) 70vw, 1000px"
              className="object-cover object-center transition-transform duration-100 ease-out"
              style={{
                transform: isZoomed ? 'scale(2)' : 'scale(1)',
                transformOrigin: isZoomed ? `${zoomPosition.x}% ${zoomPosition.y}%` : 'center center',
              }}
              priority
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Galery;
