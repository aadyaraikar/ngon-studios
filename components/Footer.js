"use client";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full bg-black text-white px-5 sm:px-8 md:px-12 py-8 md:py-10 border-t border-zinc-800/80">
      <div className="w-full space-y-12">
        {/* Top Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          {/* Left Column */}
          <div className="space-y-3 max-w-2xl">
            <h1 className="text-5xl font-teko  uppercase text-white">
              NGON STUDIOS
            </h1>
            <p className="text-[#EBEBED] text-lg leading-relaxed whitespace-normal md:whitespace-nowrap">
              A creative studio exploring worlds between art, technology and storytelling.
            </p>
            <div>
              <a
                href="mailto:ngonstudios.indie@gmail.com"
                className="text-[#EBEBED] text-lg hover:text-white transition-colors"
              >
                ngonstudios.indie@gmail.com
              </a>
            </div>
          </div>

          {/* Right Column (Socials aligned with email) */}
          <div className="flex flex-wrap gap-6 text-lg text-[#EBEBED]">
            <a href="https://www.instagram.com/ngon_studios" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              Instagram
            </a>
            <a href="https://youtube.com/@ngon_studios" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              YouTube
            </a>
            <a href="https://www.linkedin.com/company/ngon-studios/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              LinkedIn
            </a>
            <a href="https://www.artstation.com/ngonstudios" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              ArtStation
            </a>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 text-base">
          <div>
            <p className="text-[#EBEBED]">© 2026 NGON Studios</p>
            <p className="text-[#EBEBED] text-base mt-1">Made with curiosity.</p>
          </div>
          <button
            onClick={scrollToTop}
            className="text-base text-[#EBEBED] hover:text-white transition-colors cursor-pointer"
          >
            back to top
          </button>
        </div>
      </div>
    </footer>
  );
}