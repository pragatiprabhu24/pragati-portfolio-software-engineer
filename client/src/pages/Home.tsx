import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useIsFetching } from '@tanstack/react-query';
import { Hero } from '@/sections/Hero';
import { About } from '@/sections/About';
import { Experience } from '@/sections/Experience';
import { Projects } from '@/sections/Projects';
import { Skills } from '@/sections/Skills';
import { Education } from '@/sections/Education';
import { CoursesLearning } from '@/sections/CoursesLearning';
import { Contact } from '@/sections/Contact';
import { ScrollTrigger, registerGsap } from '@/animations/gsap';

export function Home() {
  const location = useLocation();
  const fetchingCount = useIsFetching();

  // The hash we've actually landed on with real (post-settle) content. Used
  // to make sure a given hash is only ever "finalized" once, so a later
  // background refetch (window focus, reconnect, ...) can't yank the reader
  // back to it mid-read.
  const scrolledHashRef = useRef<string | null>(null);
  // Whether we've seen useIsFetching() report at least one in-flight query
  // since mount. useIsFetching() is read during Home's own render, before
  // the section components below have mounted their useQuery calls, so the
  // very first render always sees a stale 0 even though 6 queries are about
  // to start. This flag lets the settle effect tell that stale initial 0
  // apart from a real "everything just finished fetching" settle.
  const hasObservedFetchingRef = useRef(false);

  // Attempt the hash scroll immediately on mount and whenever the hash
  // itself changes (e.g. clicking a different nav link, or arriving from
  // /projects/:slug's "back to projects" link). Section wrapper elements
  // are always rendered regardless of query state, so the target exists
  // right away; if data is already cached this lands correctly on the
  // first try, and if not, the settle effect below corrects it once the
  // real layout is in.
  useEffect(() => {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'smooth' });
  }, [location.hash]);

  // Sections render empty until each section's query resolves, so the page
  // can be shorter at mount than once data arrives, and GSAP's ScrollTrigger
  // caches trigger positions at creation time. Refresh those positions
  // whenever fetching settles back to 0 (page height can genuinely change),
  // and, once a real fetch cycle has actually been observed, re-attempt the
  // hash scroll against the now-final layout — but only until it succeeds
  // once for the current hash. That guard is what stops a later, unrelated
  // refetch settling back to 0 from re-triggering the scroll.
  useEffect(() => {
    if (fetchingCount > 0) {
      hasObservedFetchingRef.current = true;
      return;
    }

    registerGsap();
    ScrollTrigger.refresh();

    if (!location.hash) return;
    if (scrolledHashRef.current === location.hash) return;
    if (!hasObservedFetchingRef.current) return;

    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth' });
    scrolledHashRef.current = location.hash;
  }, [fetchingCount, location.hash]);

  return (
    <main>
      <Hero />
      <About />
      <Experience />
      <Projects />
      <Skills />
      <Education />
      <CoursesLearning />
      <Contact />
    </main>
  );
}
