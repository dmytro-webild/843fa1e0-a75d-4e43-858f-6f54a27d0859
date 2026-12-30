import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import MaskedLineReveal from "@/components/animation/MaskedLineRevealMedia";
import HydraArrowPill from "@/components/kit/HydraArrowPill";
import { modelChapter, onFloor } from "@/components/kit/modelPoseMedia";
import SectionStage from "@/components/kit/SectionStage";

type Cta = { text: string; href?: string };

type HeroColumnGridModelProps = {
  modelSrc?: string;
  flight?: boolean;
  modelNode?: ReactNode;
  media?: "model" | "image";
  title?: string;
  description?: string;
  primaryButton?: Cta;
  imageSrc?: string;
  imageAlt?: string;
  cellLabels?: string[];
  scrollHint?: string;
  introDelay?: number;
  ariaLabel?: string;
  className?: string;
};

const EASE_OUT = [0.19, 1, 0.22, 1] as const;
const EASE_WIPE = [0.65, 0, 0.35, 1] as const;

const LINES = [
  { left: "0%", className: "hidden lg:block" },
  { left: "25%", className: "" },
  { left: "50%", className: "" },
  { left: "75%", className: "" },
];

const PLUSES = [...LINES, { left: "100%", className: "hidden lg:block" }];

const TICKS = Array.from({ length: 13 }, (_, i) => i);

const HeroColumnGridModel = ({
  modelSrc,
  flight = true,
  modelNode,
  media = "model",
  title = "Clean power for the industry that runs on it",
  description = "We build and run solar, wind and battery infrastructure so industrial sites cut carbon without cutting output.",
  primaryButton = { text: "Start a project", href: "#contact" },
  imageSrc = "https://images.pexels.com/photos/442589/pexels-photo-442589.jpeg?auto=compress&cs=tinysrgb&w=1600",
  imageAlt = "",
  cellLabels = ["Unit 01", "Bay 3/4"],
  scrollHint = "",
  introDelay = 0,
  ariaLabel,
  className = "",
}: HeroColumnGridModelProps) => {
  const ref = useRef<HTMLElement>(null);
  const live = !useReducedMotion();
  const drawLines = live && introDelay < 0.5;

  const rise = (delay: number) =>
    live
      ? { initial: { opacity: 0, y: "1.25rem" }, animate: { opacity: 1, y: "0rem" }, transition: { duration: 1.1, ease: EASE_OUT, delay } }
      : {};

  const wipe = (delay: number) =>
    live ? { initial: { transform: "scaleX(0)" }, animate: { transform: "scaleX(1)" }, transition: { duration: 1.1, ease: EASE_WIPE, delay } } : {};

  return (
    <section ref={ref} aria-label={ariaLabel || "Hero section"} data-scene {...modelChapter(onFloor({}))} className={`relative flex flex-col overflow-hidden bg-deep text-white lg:min-h-svh ${className}`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 z-[2] w-full -translate-x-1/2 lg:w-[var(--container)]">
        {LINES.map((line, i) => (
          <motion.div
            key={line.left}
            initial={drawLines ? { transform: "scaleY(0)" } : false}
            animate={{ transform: "scaleY(1)" }}
            transition={{ duration: 0.9, ease: EASE_WIPE, delay: 0.1 + i * 0.06 }}
            style={{ left: line.left }}
            className={`absolute inset-y-0 w-px origin-top bg-white/25 ${line.className}`}
          />
        ))}
        <motion.div
          initial={drawLines ? { transform: "scaleY(0)" } : false}
          animate={{ transform: "scaleY(1)" }}
          transition={{ duration: 0.9, ease: EASE_WIPE, delay: 0.34 }}
          className="absolute inset-y-0 right-0 hidden w-px origin-top bg-white/25 lg:block"
        />
      </div>

      <div className="relative z-[3] mx-auto flex w-[var(--container)] flex-1 flex-col pb-[2.5rem] pt-[6.5rem] [--bay:clamp(34rem,calc(100svh-8rem),46rem)] lg:grid lg:grid-cols-2 lg:content-end lg:pb-[2rem] lg:pt-[6rem] lg:[grid-template-rows:calc(var(--bay)*0.802)_calc(var(--bay)*0.198)]">
        <div className="mb-[2.5rem] flex w-full flex-col items-center text-center lg:col-start-1 lg:row-start-1 lg:mb-0 lg:items-start lg:self-end lg:pb-[2.5rem] lg:pl-[var(--gutter)] lg:pr-[2rem] lg:text-left">
          <MaskedLineReveal
            tag="h1"
            text={title}
            immediate
            delay={introDelay}
            stagger={0.1}
            duration={1.1}
            className="w-[min(100%,44rem)] text-balance text-center lg:text-left font-[family-name:var(--font-heading)] text-[length:calc(var(--text-display)*1.2)] leading-[1.1] tracking-[-0.05em] text-white [font-weight:var(--heading-weight)] lg:text-[length:var(--text-display)]"
          />
          {description && (
            <motion.p
              {...rise(introDelay + 0.2)}
              className="mt-[1.5rem] w-[min(100%,31.25rem)] text-balance text-[length:calc(var(--text-body)*1.06)] leading-[1.35] tracking-[-0.03em] text-white/90"
            >
              {description}
            </motion.p>
          )}
          {primaryButton && (
            <motion.div {...rise(introDelay + 0.32)} className="mt-[1.5rem]">
              <HydraArrowPill text={primaryButton.text} href={primaryButton.href} tone="lime" />
            </motion.div>
          )}
        </div>

        <div aria-hidden="true" className="relative mx-[calc(-1*var(--gutter))] h-[24rem] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:h-[var(--bay)]">
          <motion.div
            initial={live ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, ease: EASE_WIPE, delay: introDelay }}
            className="absolute inset-x-0 top-0 h-[80.2%] bg-tint-1"
          >
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(225_252_173/0.07),transparent_65%)]" />
            <img src={imageSrc} alt={imageAlt} className="absolute inset-0 size-full object-cover [[data-model-live]_&]:hidden [[data-model-flight]_&]:hidden [[data-model-wait]_&]:hidden" />
            <div className="absolute top-[10%] bottom-0 left-1/2 flex w-[1rem] flex-col justify-between">
              {TICKS.map((i) => (
                <div key={i} className={`h-px ${i % 4 === 0 ? "w-[1rem] bg-white/40" : "w-[0.5rem] bg-white/20"}`} />
              ))}
            </div>
          </motion.div>
          <div className="absolute inset-x-0 top-0 h-[80.2%] hidden items-center justify-center [[data-model-wait]_&]:flex">
            <div className="size-7 animate-spin rounded-full border-2 border-white/15 border-t-white" />
          </div>
          <motion.div {...wipe(introDelay + 0.05)} className="absolute inset-x-0 top-0 h-px origin-left bg-white/25" />
          <motion.div {...wipe(introDelay + 0.15)} className="absolute inset-x-0 top-[80.2%] h-px origin-right bg-white/25 lg:left-[-100%]">
            {PLUSES.map((plus) => (
              <div key={plus.left} style={{ left: plus.left }} className={`absolute top-1/2 size-[0.75rem] -translate-x-1/2 -translate-y-1/2 ${plus.className}`}>
                <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-accent" />
                <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-accent" />
              </div>
            ))}
          </motion.div>
          {cellLabels.length > 0 && (
            <motion.div {...rise(introDelay + 0.5)} className="absolute inset-x-[1rem] top-[0.75rem] flex items-start justify-between gap-[1rem]">
              {cellLabels.slice(0, 2).map((label) => (
                <p key={label} className="font-[family-name:var(--font-label)] text-[length:var(--text-label)] uppercase leading-[1.2] tracking-[-0.04em] text-white/55">
                  {label}
                </p>
              ))}
            </motion.div>
          )}
          <div data-model-anchor="" className="absolute inset-x-[18%] top-[12%] bottom-[32%] lg:inset-x-[16%]" />
          <SectionStage stage={media !== "model" ? undefined : modelNode ? { model: modelNode } : modelSrc ? { src: modelSrc } : undefined} scope={ref} box flight={flight} />
        </div>
      </div>

      {scrollHint && (
        <motion.p
          {...rise(introDelay + 0.6)}
          className="relative z-[3] pb-[var(--gutter)] text-center font-[family-name:var(--font-label)] text-[length:var(--text-label)] uppercase leading-[1.2] tracking-[-0.04em] text-white"
        >
          {scrollHint}
        </motion.p>
      )}
    </section>
  );
};

export default HeroColumnGridModel;
