import { Header } from "@/components/Header";
import { HowItWorks } from "@/components/HowItWorks";

export default function HowItWorksPage() {
  return (
    <div className="grid h-screen grid-rows-[auto_1fr] overflow-hidden bg-sky-50/40">
      <Header />
      <div className="flex justify-center overflow-hidden px-6 pt-8">
        <HowItWorks />
      </div>
    </div>
  );
}
