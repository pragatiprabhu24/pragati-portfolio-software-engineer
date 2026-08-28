import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useIsFetching } from '@tanstack/react-query';
import { Hero } from '@/sections/Hero';
import { About } from '@/sections/About';
import { Experience } from '@/sections/Experience';
import { Projects } from '@/sections/Projects';
import { Skills } from '@/sections/Skills';
import { Education } from '@/sections/Education';
import { Contact } from '@/sections/Contact';
import { ScrollTrigger, registerGsap } from '@/animations/gsap';

export function Home() {
  const location = useLocation();
  const fetchingCount = useIsFetching();

  // Sections render empty until each section's query resolves, so the page is
  // much shorter at mount than once data arrives. GSAP's ScrollTrigger caches
  // trigger positions at creation time and won't notice the page growing, and
  // a hash-scroll fired against that short layout lands at the wrong offset.
  // Wait for every in-flight query to settle before refreshing triggers and
  // (re-)attempting the hash scroll, so both act against the final layout.
  useEffect(() => {
    if (fetchingCount > 0) return;

    registerGsap();
    ScrollTrigger.refresh();

    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'smooth' });
  }, [location.hash, fetchingCount]);

  return (
    <main>
      <Hero />
      <About />
      <Experience />
      <Projects />
      <Skills />
      <Education />
      <Contact />
    </main>
  );
}
