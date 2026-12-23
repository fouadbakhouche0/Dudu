import { Collab } from "@/components/sections/Collab";
import { Contact } from "@/components/sections/Contact";
import { DeliverySection } from "@/components/sections/DeliverySection";
import { Faq } from "@/components/sections/Faq";
import { Hero } from "@/components/sections/Hero";
import { Products } from "@/components/sections/Products";
import { QualitySection } from "@/components/sections/QualitySection";
import { ReviewsSection } from "@/components/sections/ReviewsSection";
import { Story } from "@/components/sections/Story";
import { Why } from "@/components/sections/Why";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Products />
      <Why />
      <Story />
      <DeliverySection />
      <ReviewsSection />
      <QualitySection />
      <Faq />
      <Collab />
      <Contact />
    </>
  );
}
