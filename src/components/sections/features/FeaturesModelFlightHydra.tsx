import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { modelChapter, onFloor, type ModelPose } from "@/components/kit/modelPoseMedia";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type FlightItem = { label?: string; title: string; description?: string; pose: ModelPose; side?: "left" | "right" };

type FeaturesModelFlightHydraProps = { items: FlightItem[]; ariaLabel?: string; className?: string };

const pad = (n: number) => String(n).padStart(2, "0");

const FeaturesModelFlightHydra = ({ items, ariaLabel = "How we work", className }: FeaturesModelFlightHydraProps) => {
  const reduce = useReducedMotion() ?? false;
  return (
    <section aria-label={ariaLabel} data-scene className={cn("w-full overflow-x-clip pb-[var(--section-space)]", className)}>
      {items.map((item, i) => (
        <div key={item.title} {...modelChapter(reduce ? undefined : onFloor(item.pose))} className="relative mx-auto flex w-[min(var(--container),82rem)] flex-col items-stretch justify-center gap-6 py-10 lg:h-[92svh] lg:flex-row lg:items-center lg:justify-start lg:gap-0 lg:py-0">
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 lg:w-full">
            <div className="absolute inset-y-0 left-0 hidden w-px bg-foreground/10 lg:block" />
            <div className="absolute inset-y-0 left-[25%] w-px bg-foreground/10" />
            <div className="absolute inset-y-0 left-[50%] w-px bg-foreground/10" />
            <div className="absolute inset-y-0 left-[75%] w-px bg-foreground/10" />
            <div className="absolute inset-y-0 right-0 hidden w-px bg-foreground/10 lg:block" />
            {i === items.length - 1 && <div className="absolute bottom-0 left-1/2 h-px w-screen -translate-x-1/2 bg-foreground/10" />}
          </div>
          <div aria-hidden="true" data-model-anchor="" className={cn("relative h-[40svh] w-full flex-none lg:absolute lg:inset-y-[14%] lg:h-auto lg:w-[50%]", item.side === "right" ? "lg:left-0 lg:right-auto" : "lg:left-auto lg:right-0")} />
          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.02, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className={cn("relative z-20 w-full text-center lg:w-[40%] lg:px-[var(--gutter)] lg:text-left xl:w-[36%]", item.side === "right" && "lg:ml-auto")}
          >
            <div className="flex flex-col items-center gap-[clamp(1rem,1.6vw,1.5rem)] lg:items-start">
              <div className="flex items-center gap-3">
                {item.label && (
                  <div className="bg-accent px-[0.5rem] py-[0.25rem] text-accent-foreground">
                    <p className="whitespace-nowrap font-[family-name:var(--font-label)] text-[length:var(--text-label)] uppercase">{item.label}</p>
                  </div>
                )}
                <p className="font-[family-name:var(--font-label)] text-[length:var(--text-label)] uppercase text-muted-foreground">
                  {pad(i + 1)} / {pad(items.length)}
                </p>
              </div>
              <h2 className="text-balance font-[family-name:var(--font-heading)] text-[length:var(--text-display)] leading-[1.1] tracking-[-0.05em] text-foreground [font-weight:var(--heading-weight)] lg:text-[length:calc(var(--text-display)*0.8)]">{item.title}</h2>
            </div>
            {item.description && <p className="mx-auto mt-4 max-w-[24em] text-balance text-[length:calc(var(--text-body)*1.06)] leading-[1.35] tracking-[-0.03em] text-muted-foreground lg:mx-0 lg:mt-6">{item.description}</p>}
          </motion.div>
        </div>
      ))}
    </section>
  );
};

export default FeaturesModelFlightHydra;
