import { Header } from "@/components/Header";
import { HowItWorks } from "@/components/HowItWorks";

export default function HowItWorksPage() {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-sky-50/40">
      <Header />
      <div className="flex flex-1 items-center justify-center">
        <HowItWorks />
      </div>
    </div>
  );
}
