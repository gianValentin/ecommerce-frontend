import Image from 'next/image';

const Galery = ({ product }) => {
  const images = Array.isArray(product?.images)
    ? product.images.filter((image) => image?.url)
    : [];

  return (
    <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
      {images.length === 0 ? (
        <div
          role="img"
          aria-label="Imagen no disponible"
          className="flex aspect-[4/3] items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-500"
        >
          Imagen no disponible
        </div>
      ) : (
        <div className={`grid gap-4 ${images.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
          {images.map((image, index) => (
            <div
              key={`${image.url}-${index}`}
              className={`relative aspect-[4/3] overflow-hidden rounded-lg bg-gray-100 ${
                images.length === 1 ? 'mx-auto w-full max-w-3xl' : ''
              }`}
            >
              <Image
                src={image.url}
                alt={image.name ?? product?.name ?? 'Imagen del producto'}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 700px"
                className="object-cover object-center"
                priority={index === 0}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Galery;
