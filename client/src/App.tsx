import { MotionConfig } from 'framer-motion';
import { CursorGlow, ScrollProgress } from './components/Ambient';
import { Bokeh, ClickBurst, CursorRing, DepthTilt, SeamDoodle } from './components/Delight';
import { useShineOnView } from './hooks/useShineOnView';
import { ToastProvider } from './components/Toast';
import { Navbar } from './sections/Navbar';
import { Hero } from './sections/Hero';
import { Intro } from './sections/Intro';
import { About } from './sections/About';
import { Certifications } from './sections/Certifications';
import { Projects } from './sections/Projects';
import { Quiz } from './sections/Quiz';
import { Skills } from './sections/Skills';
import { Process } from './sections/Process';
import { Contact } from './sections/Contact';
import { Footer } from './sections/Footer';
import { useHashScroll } from './hooks/useHashScroll';
import { useScrollFx } from './hooks/useScrollFx';

export default function App() {
  useHashScroll();
  useScrollFx();
  useShineOnView();
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      <ToastProvider>
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-fg px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <ScrollProgress />
        <Bokeh />
        <CursorGlow />
        <CursorRing />
        <ClickBurst />
        <DepthTilt />
        <Navbar />
        <main id="main" tabIndex={-1} className="relative z-[1] outline-none">
          <Intro />
          <Hero />
          <About />
          <SeamDoodle shape="loop" side="right" color="#e0579f" />
          <Skills />
          <SeamDoodle shape="stars" side="left" color="#f0a23b" />
          <Process />
          <SeamDoodle shape="arrow" side="right" color="#7c5cff" />
          <Projects />
          <SeamDoodle shape="zigzag" side="left" color="#14b38a" />
          <Certifications />
          <SeamDoodle shape="loop" side="left" color="#a99cff" />
          <Quiz />
          <SeamDoodle shape="stars" side="right" color="#e0579f" />
          <Contact />
        </main>
        <Footer />
      </ToastProvider>
    </MotionConfig>
  );
}
