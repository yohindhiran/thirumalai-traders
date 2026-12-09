"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { telHref, whatsappHref, cn } from "@/lib/utils";
import { DEFAULT_PRODUCT_IMAGE } from "@/lib/catalog";

export interface HomeKgPackageItem {
  name: string;
  slug: string;
  categoryName: string;
  categorySlug: string;
  description?: string;
  image?: string;
}

export interface HomeKgPackageSize {
  id: string;
  name: string;
  items: HomeKgPackageItem[];
}

/**
 * Standalone Home "KG PACKAGES" section. Fully independent: its own
 * component and its own data (kgPackageSizes refs + kgPackagesSection copy).
 * Shares nothing with Bestsellers, Product Categories or the main Products catalogue.
 *
 * Layout: section header + package-size tabs/chips, followed by a static
 * responsive product card grid (no automatic or horizontal scrolling).
 */
export default function HomeKgPackages({
  sizes,
  title,
  description,
}: {
  sizes: HomeKgPackageSize[];
  title: string;
  description: string;
}) {
  const [selectedId, setSelectedId] = useState(sizes[0]?.id ?? "");

  // Keep selection valid when Admin configuration changes.
  useEffect(() => {
    if (!sizes.length) {
      setSelectedId("");
      return;
    }
    if (!sizes.some((s) => s.id === selectedId)) {
      setSelectedId(sizes[0].id);
    }
  }, [sizes, selectedId]);

  const active = sizes.find((s) => s.id === selectedId) ?? sizes[0];
  const items = active?.items ?? [];
  const activeName = active?.name ?? "";

  if (!sizes.length || !items.length) return null;

  return (
    <section className="section-pad tint-warm">
      <div className="container-site">
        <div className="max-w-3xl">
          <p className="eyebrow">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            KG PACKAGES
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-brand-ink sm:text-4xl">
            {title}
          </h2>
          <span aria-hidden="true" className="accent-line mb-1 mt-4" />
          <p className="mt-3 text-sm leading-relaxed text-brand-muted sm:text-base">
            {description}
          </p>
        </div>

        {/* Package-size selector: visible only when multiple sizes are configured */}
        {sizes.length > 1 && (
          <div
            role="tablist"
            aria-label="Select package size"
            className="mt-6 flex flex-wrap gap-2"
          >
            {sizes.map((s) => {
              const selected = s.id === active?.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedId(s.id)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
                    selected
                      ? "border-brand-green bg-brand-green text-white shadow-sm"
                      : "border-brand-line bg-white text-brand-ink hover:border-brand-green hover:text-brand-green"
                  )}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Static responsive product grid */}
        <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p, i) => (
            <li key={`${active?.id}-${p.slug}-${i}`}>
              <article className="card-lift group flex h-full flex-col overflow-hidden">
                <Link
                  href={`/products/${p.categorySlug ?? "spices"}/${p.slug}`}
                  className="relative block aspect-square overflow-hidden bg-white"
                  aria-label={`View ${p.name}`}
                >
                  <Image
                    src={p.image || DEFAULT_PRODUCT_IMAGE}
                    alt={p.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                    {activeName} Pack
                  </span>
                  <span aria-hidden="true" className="card-bar" />
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                    {p.categoryName || "Wholesale Grocery"}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold text-brand-ink line-clamp-1">
                    {p.name}
                  </h3>
                  <Link
                    href={`/products/${p.categorySlug ?? "spices"}/${p.slug}`}
                    className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-brand-green hover:text-brand-green-dark"
                  >
                    View Product
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <a
                      href={telHref("9384482007")}
                      className="inline-flex items-center justify-center gap-1 rounded-md border border-brand-line px-2 py-1.5 text-[11px] font-semibold text-brand-ink transition-colors hover:border-brand-green hover:text-brand-green"
                    >
                      <Phone className="h-3 w-3" aria-hidden="true" />
                      Call
                    </a>
                    <a
                      href={whatsappHref(
                        `Hello Thirumalaai Traders, I would like to enquire about ${p.name} (${activeName} Pack) at wholesale rates.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 rounded-md bg-brand-green px-2 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-brand-green-dark"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
