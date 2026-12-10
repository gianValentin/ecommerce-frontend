"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { useGetBannersQuery } from "@/redux/feature/banner/bannerApiSlice";

const AUTOPLAY_DELAY_MS = 5000;

function usePrefersReducedMotion() {
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined" || !window.matchMedia) return undefined;

        const query = window.matchMedia("(prefers-reduced-motion: reduce)");
        const update = event => setReducedMotion(event.matches);
        setReducedMotion(query.matches);
        query.addEventListener?.("change", update);
        return () => query.removeEventListener?.("change", update);
    }, []);

    return reducedMotion;
}

export default function BannerCarousel() {
    const { data: banners = [], isLoading, isError } = useGetBannersQuery();
    const reducedMotion = usePrefersReducedMotion();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [isFocusWithin, setIsFocusWithin] = useState(false);
    const [isDocumentHidden, setIsDocumentHidden] = useState(false);

    const count = banners.length;
    const isPaused = isHovered || isFocusWithin || isDocumentHidden || reducedMotion;

    useEffect(() => {
        setCurrentIndex(0);
    }, [count]);

    useEffect(() => {
        const updateVisibility = () => setIsDocumentHidden(document.hidden);
        updateVisibility();
        document.addEventListener("visibilitychange", updateVisibility);
        return () => document.removeEventListener("visibilitychange", updateVisibility);
    }, []);

    useEffect(() => {
        if (count <= 1 || isPaused) return undefined;
        const interval = setInterval(() => {
            setCurrentIndex(index => (index + 1) % count);
        }, AUTOPLAY_DELAY_MS);
        return () => clearInterval(interval);
    }, [count, isPaused]);

    const goTo = useCallback((index) => {
        if (count === 0) return;
        setCurrentIndex(((index % count) + count) % count);
    }, [count]);

    const goPrevious = () => goTo(currentIndex - 1);
    const goNext = () => goTo(currentIndex + 1);

    const handleBlur = event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsFocusWithin(false);
        }
    };

    const handleKeyDown = event => {
        if (count <= 1) return;
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            goPrevious();
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            goNext();
        }
    };

    if (isLoading || isError || count === 0) return null;

    const activeIndex = currentIndex % count;
    const activeBanner = banners[activeIndex];

    return (
        <section
            className="bg-sand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-clay-600"
            aria-roledescription="carousel"
            aria-label="Banners promocionales"
            tabIndex={0}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocus={() => setIsFocusWithin(true)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
        >
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-ink-900 shadow-sm sm:aspect-[16/7] lg:aspect-[16/5]">
                    {banners.map((banner, index) => {
                        const offset = (index - activeIndex + count) % count;
                        const direction = offset === 0 ? 0 : offset === 1 ? 1 : -1;
                        const isActive = index === activeIndex;

                        return (
                            <div
                                key={banner.id}
                                className={`absolute inset-0 ${
                                    reducedMotion ? "" : "transition-all duration-500 ease-out"
                                } ${isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"}`}
                                style={{ transform: `translateX(${direction * 100}%)` }}
                                aria-hidden={!isActive}
                                data-testid={`banner-slide-${banner.id}`}
                                data-active={isActive ? "true" : "false"}
                            >
                                <Image
                                    src={banner.imageUrl}
                                    alt={banner.altText || banner.title}
                                    fill
                                    sizes="(max-width: 1280px) 100vw, 1280px"
                                    className="object-cover object-center"
                                    priority={index === 0}
                                    unoptimized={!banner.imageUrl.startsWith("/")}
                                />
                                <div className="absolute inset-0 bg-gradient-to-r from-ink-900/80 via-ink-900/45 to-transparent" />

                                <div className="absolute inset-0 flex items-end sm:items-center">
                                    <div className="max-w-xl p-6 sm:p-10 lg:p-14">
                                        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                                            {banner.title}
                                        </h2>
                                        {banner.subtitle && (
                                            <p className="mt-3 max-w-lg text-sm text-sand-200 sm:text-base">
                                                {banner.subtitle}
                                            </p>
                                        )}
                                        {banner.linkUrl && (
                                            <Link
                                                href={banner.linkUrl}
                                                tabIndex={isActive ? 0 : -1}
                                                className="mt-5 inline-flex items-center rounded-md bg-clay-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-clay-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                            >
                                                {banner.linkLabel || "Ver más"}
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {count > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={goPrevious}
                                aria-label="Banner anterior"
                                className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-sand-50/90 p-2 text-ink-900 shadow-md transition hover:bg-sand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-clay-600 sm:left-4 sm:p-2.5"
                            >
                                <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                onClick={goNext}
                                aria-label="Banner siguiente"
                                className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-sand-50/90 p-2 text-ink-900 shadow-md transition hover:bg-sand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-clay-600 sm:right-4 sm:p-2.5"
                            >
                                <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
                            </button>

                            <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 sm:bottom-4">
                                {banners.map((banner, index) => (
                                    <button
                                        key={banner.id}
                                        type="button"
                                        onClick={() => goTo(index)}
                                        aria-label={`Ir al banner ${index + 1}: ${banner.title}`}
                                        aria-current={index === activeIndex ? "true" : undefined}
                                        className={`h-2 rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                                            index === activeIndex
                                                ? "w-6 bg-sand-50"
                                                : "w-2 bg-sand-50/60 hover:bg-sand-50/90"
                                        }`}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </div>

                <p
                    className="sr-only"
                    aria-live={isPaused ? "polite" : "off"}
                    aria-atomic="true"
                >
                    {`Banner ${activeIndex + 1} de ${count}: ${activeBanner.title}`}
                </p>
            </div>
        </section>
    );
}

BannerCarousel.autoplayDelay = AUTOPLAY_DELAY_MS;
