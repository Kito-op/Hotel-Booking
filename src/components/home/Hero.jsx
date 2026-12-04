import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { heroImages } from "@/data/siteMedia";

const TITLE = "Тал нутгийн тайван, хотын зүрхэнд";

export default function Hero() {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setAnimated(true)));
    return () => cancelAnimationFrame(frame);
  }, []);

  let letterIndex = 0;

  return (
    <section className={`hs5-section ${animated ? "hs5-anim" : ""}`} aria-label="Танилцуулга">
      <div className="hs5-inner">
        <div className="hs5-head">
          <h1 className="hs5-title">
            {TITLE.split("").map((char, index) => {
              if (char === " ") {
                return <span key={index}> </span>;
              }
              const position = letterIndex;
              letterIndex += 1;
              return (
                <span key={index} className="hs5-letter" style={{ "--hs5-i": position }}>
                  {char}
                </span>
              );
            })}
          </h1>
          <p className="hs5-sub">
            Алтай Номад — Улаанбаатарын төвд, эсгий, мод, дулаан гэрлээр бүтсэн 42
            өрөөтэй зочид буудал. Өдрөө сонгоод, тайван амраарай.
          </p>

          <Link to="/rooms" className="hs5-btn">
            <span className="hs5-btn-label">Өрөө үзэх</span>
            <span className="hs5-btn-divider" aria-hidden="true" />
            <span className="hs5-btn-arrow" aria-hidden="true">
              <svg viewBox="0 0 17.4 17.4" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M11.3517 1.52148L14.1053 4.6806C15.9753 6.82906 15.9753 10.3126 14.1053 12.4611L11.3517 15.6202"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeMiterlimit="10"
                  opacity="0.97"
                />
                <path
                  d="M15.5039 8.62988L1.07414 8.62988"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeMiterlimit="10"
                />
              </svg>
            </span>
          </Link>
        </div>

        <div className="hs5-gallery">
          {heroImages.map((image, index) => (
            <div key={image.src} className={`hs5-photo hs5-photo--${index + 1}`}>
              <figure className="hs5-photo-frame">
                <Image
                  src={image.src}
                  alt={image.alt}
                  className="hs5-img h-full w-full"
                  originWidth={1200}
                  originHeight={1600}
                />
              </figure>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}