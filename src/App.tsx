import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Hero } from './sections/Hero';
import { Services } from './sections/Services';
import { Projects } from './sections/Projects';
import { ColorConfigurator } from './sections/ColorConfigurator';
import { Calculator, defaultEstimateInput } from './sections/Calculator';
import { About } from './sections/About';
import { Contact } from './sections/Contact';
import type { WallColor } from './data/content';
import type { EstimateInput, EstimateResult } from './lib/estimate';

export function App() {
  const [calcInput, setCalcInput] = useState<EstimateInput>(defaultEstimateInput);
  const [transferredEstimate, setTransferredEstimate] = useState<{ input: EstimateInput; result: EstimateResult } | null>(null);
  const [selectedColor, setSelectedColor] = useState<WallColor | null>(null);

  const scrollToContact = () => {
    document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-kalk text-graphit">
        <Header />
        <main id="main">
          <Hero />
          <Services />
          <Projects />
          <ColorConfigurator
            onChoose={(color) => {
              setSelectedColor(color);
              scrollToContact();
            }}
          />
          <Calculator
            value={calcInput}
            onChange={setCalcInput}
            onTransfer={(input, result) => {
              setTransferredEstimate({ input, result });
              scrollToContact();
            }}
          />
          <About />
          <Contact
            estimate={transferredEstimate}
            selectedColor={selectedColor}
            onClearEstimate={() => setTransferredEstimate(null)}
          />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}

export default App;
