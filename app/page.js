'use client';

import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import VideoControls from '@/components/VideoControls';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const [isShowreelMuted, setIsShowreelMuted] = useState(true);
  const [isShowreelLoaded, setIsShowreelLoaded] = useState(false);
  const [isShowreelVisible, setIsShowreelVisible] = useState(false);
  const [isBackgroundVideoLoaded, setIsBackgroundVideoLoaded] = useState(false);
  const showreelCardRef = useRef(null);
  const showreelVideoRef = useRef(null);
  const mainRef = useRef(null);

  useEffect(() => {
    const loadBackgroundVideo = () => setIsBackgroundVideoLoaded(true);

    if ("requestIdleCallback" in window) {
      const idleCallbackId = window.requestIdleCallback(loadBackgroundVideo, {
        timeout: 1500,
      });
      return () => window.cancelIdleCallback(idleCallbackId);
    }

    const timeoutId = window.setTimeout(loadBackgroundVideo, 1000);
    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    const showreelCard = showreelCardRef.current;
    if (!showreelCard) return;

    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsShowreelLoaded(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '500px 0px' }
    );
    const playbackObserver = new IntersectionObserver(
      ([entry]) => setIsShowreelVisible(entry.isIntersecting),
      { threshold: 0.25 }
    );

    preloadObserver.observe(showreelCard);
    playbackObserver.observe(showreelCard);

    return () => {
      preloadObserver.disconnect();
      playbackObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const video = showreelVideoRef.current;
    if (!video || !isShowreelLoaded) return;

    if (isShowreelVisible) {
      video.play().catch((error) => {
        if (error.name !== 'AbortError') {
          console.error('Unable to play the showreel:', error);
        }
      });
    } else {
      video.pause();
    }
  }, [isShowreelLoaded, isShowreelVisible]);

  useEffect(() => {
    let ctx = gsap.context(() => {
      // 1. Hero Background Scrub (Smooth Overlay Fade-in)
      gsap.set('.hero-section', { opacity: 0 });
      gsap.to('.hero-section', {
        opacity: 1,
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top bottom',
          end: 'top 20%',
          scrub: 1,
        }
      });

      // 2. Hero Timeline
      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top 60%',
        }
      });

      heroTl.from('.hero-reveal', {
        y: 50,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out'
      });

      // 3. Upcoming Projects Title Animation
      gsap.from('.upcoming-title-fade', {
        opacity: 0,
        y: 80, // Increase visual travel distance (up from 20)
        scale: 0.7, // Add a dramatic scale-up from 70% size
        transformOrigin: "center center", // Scale from the middle
        duration: 1.8, // Slightly longer so the user sees the action
        ease: 'expo.out', // A sharp, punchy ease-out that is highly visible
        scrollTrigger: {
          trigger: '.upcoming-title-fade',
          start: 'top 85%', // Trigger as it enters the lower part of the viewport
          once: true
        }
      });

      // Showreel Title Animation
      gsap.from('.showreel-title-fade', {
        opacity: 0,
        y: 80,
        scale: 0.7,
        transformOrigin: "center center",
        duration: 1.8,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: '.showreel-title-fade',
          start: 'top 85%',
          once: true
        }
      });

      // 4. Projects Animation
      gsap.utils.toArray('.project-card, .showreel-card').forEach((card) => {
        gsap.fromTo(card,
          {
            y: 100,
            opacity: 0,
            scale: 0.9,
            transformOrigin: "bottom center"
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.2,
            ease: "expo.out",
            scrollTrigger: {
              trigger: card,
              start: "top 85%", // Triggers uniformly when the top of each card hits 85% of the viewport
              once: true // Ensures it plays exactly once and stays visible
            }
          }
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const heroSection = document.getElementById('about-studio');
    if (!heroSection) return;

    let heroTop = heroSection.getBoundingClientRect().top + window.scrollY;
    let hasEnteredContent =
      window.scrollY >= heroTop ||
      window.location.hash === '#about-studio' ||
      window.location.hash === '#main-content';
    let correctionScheduled = false;

    const updateHeroTop = () => {
      heroTop = heroSection.getBoundingClientRect().top + window.scrollY;
    };

    const handleScroll = () => {
      const scrollY = window.scrollY;

      if (!hasEnteredContent && scrollY >= heroTop) {
        hasEnteredContent = true;
        window.history.replaceState(null, '', '/#about-studio');
        return;
      }

      if (!hasEnteredContent || scrollY >= heroTop || correctionScheduled) return;

      correctionScheduled = true;
      window.requestAnimationFrame(() => {
        if (window.scrollY < heroTop) {
          window.scrollTo({ top: heroTop, behavior: 'auto' });
        }
        correctionScheduled = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateHeroTop);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateHeroTop);
    };
  }, []);

  return (
    <main ref={mainRef} className="relative isolate bg-zinc-950 text-white min-h-[200vh] snap-y md:snap-mandatory">
      {/*bg video*/}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[200svh] md:h-[200vh]">
        <section className="sticky top-0 h-[100svh] md:h-screen w-full overflow-hidden">
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            poster="/videos/showreel-bg-poster.webp"
            className='w-full h-full object-cover scale-[1.5] md:scale-[1.3]'
            src={isBackgroundVideoLoaded ? "/optimized/videos/showreel%20for%20bg.mp4" : undefined}
          />
        </section>
      </div>


      {/*hero section - space to see the video*/}
      <section className="h-[100svh] md:h-screen w-full relative z-10 bg-transparent snap-start">
        <button
          type="button"
          aria-label="Scroll to studio introduction"
          onClick={() => document.getElementById('about-studio')?.scrollIntoView({ behavior: 'smooth' })}
          className="no-glow absolute bottom-6 left-1/2 z-20 -translate-x-1/2 animate-bounce text-white/80 transition-colors hover:text-white"
        >
          <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </section>

      {/* Content Wrapper */}
      <div id="main-content" className="relative w-full z-20 bg-[linear-gradient(to_bottom,transparent,rgba(0,0,0,0.8)_80vh,#000_100vh,#000_100%)]">
        {/* hero section */}
        <section id="about-studio" className="hero-section relative z-20 h-[100svh] md:h-screen w-full flex flex-col items-center justify-center pt-28 sm:pt-40 md:pt-48 bg-transparent snap-start">
          {/* -- MAIN TEXT -- */}
          <div className="text-center px-5 -mt-12 sm:-mt-20 md:-mt-24">
            <h1 className="hero-reveal text-4xl sm:text-6xl md:text-8xl mb-4 tracking-tight uppercase font-mono font-normal">
              We Are NGON Studios
            </h1>
            <p className="hero-reveal text-base sm:text-lg md:text-2xl font-medium text-[#EBEBED]">
              An aspiring team of artists that thrive to bring awe-inspiring stories to life.
            </p>
          </div>

          {/* -- SCROLL DOWN CHEVRON -- */}
          <div className="hero-reveal absolute bottom-6 sm:bottom-10 animate-bounce">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </div>
        </section>

        {/* showreel */}
        <section className="showreel-section relative z-30 bg-black w-full min-h-0 md:min-h-screen py-12 sm:py-16 md:py-24 px-4 sm:px-6 md:px-16 flex flex-col items-center justify-center snap-start">
          <h2 className="showreel-title-fade mb-6 sm:mb-8 text-4xl sm:text-5xl md:text-7xl font-mono uppercase tracking-tighter text-center text-white">
            Our Showreel
          </h2>

          <div
            ref={showreelCardRef}
            className="showreel-card opacity-0 translate-y-24 relative w-full max-w-7xl mx-auto aspect-video"
          >
            <video
              ref={showreelVideoRef}
              autoPlay
              muted={isShowreelMuted}
              loop
              playsInline
              preload="none"
              poster="/videos/showreel-poster.webp"
              aria-label="NGON Studios showreel"
              className="absolute inset-0 w-full h-full object-cover shadow-2xl"
              src={isShowreelLoaded ? '/videos/showreel.mp4' : undefined}
            />
            <VideoControls
              videoRef={showreelVideoRef}
              isMuted={isShowreelMuted}
              onMutedChange={setIsShowreelMuted}
              title="showreel"
              initialVolume={0.5}
            />
          </div>
        </section>

        {/* upcoming projects */}
        <section className="projects-section relative z-30 bg-black w-full min-h-0 md:min-h-screen py-12 sm:py-16 md:py-24 px-4 sm:px-6 md:px-16 flex flex-col items-center snap-start">
          {/* Heading */}
          <h2 className="upcoming-title-fade mb-6 sm:mb-8 text-4xl sm:text-5xl md:text-7xl font-mono uppercase tracking-tighter text-center text-white">
            Upcoming Projects
          </h2>

          <div className="project-card opacity-0 translate-y-24 w-full flex flex-col items-center">
            {/* THE IMAGE CONTAINER */}
            <div className="relative w-full max-w-6xl aspect-video bg-zinc-900 overflow-hidden shadow-2xl">
              <Image
                src="/optimized/projects/F1/snapshots/3.webp"
                alt="F1 racing cinematic project showcase"
                fill
                sizes="(max-width: 1280px) 100vw, 1152px"
                className="object-cover"
              />
              <div className="absolute top-4 left-4 sm:top-8 sm:left-8 flex items-center gap-3">
                <div className="w-[3px] h-6 bg-red-600"></div>
                <span className="text-white text-xl sm:text-3xl font-normal font-mono tracking-widest uppercase mt-1">
                  F1
                </span>
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="w-full max-w-6xl mt-6 sm:mt-12 mb-12 sm:mb-24">
              <p className="text-[#EBEBED] text-base md:text-lg max-w-4xl leading-relaxed">
                An F1-inspired cinematic sequence in Unreal Engine. Custom assets and shot-by-shot lighting capture the speed and atmosphere of racing.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}