import type { Metadata } from "next";
import { OrderForm } from "@/components/OrderForm";
import { catalog } from "@/config/catalog";
import { deliveryConfig, paymentConfig, wilayas } from "@/config/delivery";
import { pricingConfig } from "@/config/pricing";
import { getDict, getLocale } from "@/lib/i18n-server";
import { fmt } from "@/lib/locales";

export async function generateMetadata(): Promise<Metadata> {
  const t = getDict(await getLocale());
  return { title: `${t.order.title} | DuduLuxe` };
}

export default async function OrderPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const locale = await getLocale();
  const t = getDict(locale);
  const { product } = await searchParams;

  const products = catalog.map((p) => ({
    id: p.id,
    name: p.name,
    typeLabel: p.type === "handwash" ? t.products.handwashType : t.products.laundryType,
  }));
  const deliveryRates = Object.fromEntries(Object.entries(deliveryConfig.rates).map(([k, v]) => [k, v.feeDZD]));

  return (
    <div className="container-x py-14 md:py-20">
      <h1 className="text-4xl font-bold md:text-5xl">
        <span className="gold-text">{t.order.title}</span>
      </h1>
      <p className="lead mt-4 max-w-2xl">{fmt(t.order.intro, { min: pricingConfig.minOrderQty })}</p>
      <div className="mt-10">
        <OrderForm
          products={products}
          initialProductId={products.some((p) => p.id === product) ? product : undefined}
          wilayas={wilayas.map((w) => ({ code: w.code, label: locale === "ar" ? w.ar : w.fr }))}
          deliveryRates={deliveryRates}
          minQty={pricingConfig.minOrderQty}
          payment={{
            baridimob: paymentConfig.baridimob.enabled ? paymentConfig.baridimob.instructions || null : null,
            card: paymentConfig.card.enabled && !!paymentConfig.card.hostedCheckoutUrl,
          }}
        />
      </div>
    </div>
  );
}
