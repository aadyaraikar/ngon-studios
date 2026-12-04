'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import VideoControls from '@/components/VideoControls';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import projectsData from './projectData';

gsap.registerPlugin(ScrollTrigger);

function ProjectCard({ project, onSelect }) {
  const videoRef = useRef(null);
  const [isPreviewReady, setIsPreviewReady] = useState(false);

  const playPreview = () => {
    const video = videoRef.current;
    if (!video) return;

    video.play().catch((error) => {
      if (error.name !== 'AbortError') {
        console.error('Unable to play project preview:', error);
      }
    });
  };

  const handleMouseEnter = () => {
    if (!window.matchMedia('(hover: hover)').matches) return;

    const video = videoRef.current;
    if (!video) return;

    if (!video.hasAttribute('src')) {
      video.src = project.summaryVideoPath;
    }

    playPreview();
  };

  const handleMouseLeave = () => {
    if (!window.matchMedia('(hover: hover)').matches) return;

    const video = videoRef.current;
    if (!video) return;

    video.pause();
    video.currentTime = 0;
  };

  return (
    <div
      onClick={() => onSelect(project.id)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="projects-reveal-item relative overflow-hidden rounded-lg border border-zinc-800 group cursor-pointer aspect-video"
    >
      <Image
        src={project.imagePath}
        alt={project.title}
        fill
        sizes="(max-width: 767px) calc(100vw - 3rem), (max-width: 1280px) 30vw, 384px"
        className="object-cover transition-transform duration-300 md:group-hover:scale-105"
      />
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        onCanPlay={() => setIsPreviewReady(true)}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
          isPreviewReady ? 'opacity-0 md:group-hover:opacity-100' : 'opacity-0'
        }`}
      />

      {/* Text Overlay Layout */}
      <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex flex-col justify-end z-10">
        <h2 className="no-glow text-3xl font-bold text-white tracking-wide uppercase">
          {project.title}
        </h2>
      </div>
    </div>
  );
}

export default function Projects() {
  const [selectedId, setSelectedId] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const modalVideoRef = useRef(null);
  const sectionRef = useRef(null);
  const selectedProject = projectsData.find(item => item.id === selectedId);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray('.projects-reveal-item');

      gsap.fromTo(
        items,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          ease: 'power3.out',
          stagger: 0.2,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => { document.body.style.overflow = "auto"; };
  }, [selectedProject]);

  return (
    <main ref={sectionRef} className="min-h-screen bg-black text-white pt-24 px-6 md:px-12 relative no-scrollbar">
      
      {/* Header section */}
      <div className="max-w-7xl mx-auto flex flex-col items-center text-center mb-16">
        <h1 className="projects-reveal-item text-5xl md:text-7xl mb-4 tracking-tighter uppercase font-mono font-normal">
          Our Works
        </h1>
        <p className="projects-reveal-item text-lg md:text-xl font-medium text-[#EBEBED]">
          Check out some of our recent work.
        </p>
      </div>

      {/* Grid section */}
      <div className="max-w-7xl mx-auto mb-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        {projectsData.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onSelect={setSelectedId}
          >
          </ProjectCard>
        ))}
      </div>

      {/* Expanded Modal Overlay */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div 
            className="fixed inset-0 z-[200] bg-black overflow-y-auto no-scrollbar"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            {/* Close Button */}
            <button 
              onClick={() => setSelectedId(null)}
              className="no-glow fixed top-8 right-8 z-[210] w-12 h-12 bg-black/50 rounded-full flex items-center justify-center hover:bg-white hover:text-black transition-colors"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>

            <div className="w-full min-h-screen pb-24">
              {/* Modal Header */}
              <div className="pt-24 pb-12 flex justify-center text-center">
                <h1 className="text-5xl md:text-8xl tracking-tighter uppercase font-mono font-normal">
                  {selectedProject.title}
                </h1>
              </div>

              {/* Main Project Video */}
              <div className="relative w-full max-w-7xl mx-auto px-6 md:px-12 aspect-video md:aspect-[21/9]">
                <video
                  ref={modalVideoRef}
                  src={selectedProject.mainVideoPath}
                  poster={selectedProject.imagePath}
                  autoPlay
                  muted={isMuted}
                  playsInline
                  preload="auto"
                  onCanPlay={(event) => event.currentTarget.play().catch(() => {})}
                  className="w-full h-full object-cover shadow-2xl"
                />
                <VideoControls
                  videoRef={modalVideoRef}
                  isMuted={isMuted}
                  onMutedChange={setIsMuted}
                  title={`${selectedProject.title} video`}
                  initialVolume={0.5}
                />
              </div>

              {/* Description */}
              <div className="w-full max-w-7xl mx-auto px-6 md:px-12 mt-16 text-left">
                <motion.p 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-lg md:text-xl text-[#EBEBED] leading-relaxed font-sans"
                >
                  {selectedProject.longDesc}
                </motion.p>
              </div>

              {/* Project details - Alternating image and text */}
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="w-full max-w-7xl mx-auto px-6 md:px-12 mt-32 space-y-24"
              >
                {selectedProject.detailSections?.map((section, index) => (
                  <div
                    key={`${selectedProject.id}-${section.title}`}
                    className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center"
                  >
                    <div className={`relative aspect-video ${index % 2 === 1 ? 'order-1 md:order-2' : ''}`}>
                      <Image
                        src={section.imagePath}
                        alt={section.imageAlt}
                        fill
                        sizes="(max-width: 767px) calc(100vw - 3rem), 50vw"
                        className="rounded-lg object-cover"
                      />
                    </div>
                    <div className={index % 2 === 1 ? 'order-2 md:order-1' : ''}>
                      <h3 className="text-3xl font-mono tracking-widest uppercase mb-4 text-white">{section.title}</h3>
                      <p className="text-[#EBEBED] text-lg leading-relaxed font-sans">
                        {section.description}
                      </p>
                    </div>
                  </div>
                ))}

                {selectedProject.closingParagraph && (
                  <p className="text-center text-xl md:text-2xl text-[#EBEBED] leading-relaxed max-w-4xl mx-auto pb-8">
                    {selectedProject.closingParagraph}
                  </p>
                )}
              </motion.div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </main>
  );
}
