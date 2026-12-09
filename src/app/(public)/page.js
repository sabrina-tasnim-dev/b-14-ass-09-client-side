import HeroSection from "@/components/home/HeroSection";
import PopularCategories from "@/components/home/PopularCategories";
import FeaturedServices from "@/components/home/FeaturedServices";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChooseFixMate from "@/components/home/WhyChooseFixMate";
import BecomeTechnician from "@/components/home/BecomeTechnician";
import FinalCta from "@/components/home/FinalCta";

export default function Home() {
  return (
    <>
      <HeroSection />
      <PopularCategories />
      <FeaturedServices />
      <HowItWorks />
      <WhyChooseFixMate />
      <BecomeTechnician />
      <FinalCta />
    </>
  );
}
