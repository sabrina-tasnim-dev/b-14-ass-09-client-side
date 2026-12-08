import HeroSection from "@/components/home/HeroSection";
import PopularCategories from "@/components/home/PopularCategories";
import FeaturedServices from "@/components/home/FeaturedServices";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChooseFixMate from "@/components/home/WhyChooseFixMate";

export default function Home() {
  return (
    <>
      <HeroSection />
      <PopularCategories />
      <FeaturedServices />
      <HowItWorks />
      <WhyChooseFixMate />
    </>
  );
}
