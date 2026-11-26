import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { KeywordStrip } from './components/KeywordStrip';
import { ProgrammeInfoSection } from './components/ProgrammeInfoSection';
import { InterestFormSection } from './components/InterestFormSection';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';

export default function App() {
  return (
    <div className="min-h-screen bg-offwhite text-near-black font-body">
      <Header />
      <main>
        <HeroSection />
        <AboutSection />
        <KeywordStrip />
        <ProgrammeInfoSection />
        <InterestFormSection />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
