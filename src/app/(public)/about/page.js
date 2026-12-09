import AboutHero from "@/components/about/AboutHero";
import OurStory from "@/components/about/OurStory";
import MissionVision from "@/components/about/MissionVision";
import AboutHowItWorks from "@/components/about/AboutHowItWorks";
import WhyChooseAbout from "@/components/about/WhyChooseAbout";
import AboutTechnicianCta from "@/components/about/AboutTechnicianCta";

export const metadata = {
  title: "About Us | FixMate",
  description:
    "Learn how FixMate connects customers with skilled technicians to make home repair and maintenance simpler.",
};

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <OurStory />
      <MissionVision />
      <AboutHowItWorks />
      <WhyChooseAbout />
      <AboutTechnicianCta />
    </>
  );
}
