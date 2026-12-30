import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { FileSearch, Landmark, Wallet } from "lucide-react";
import MaskedLineReveal from "@/components/animation/MaskedLineReveal";
import HydraArrowPill from "@/components/kit/HydraArrowPill";
import HydraGlyph from "@/components/kit/HydraGlyph";
import { useImageReady, useKitMotion } from "@/components/kit/kitMotion";
import { MotionMedia } from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export type RecoveryCategory = {
  index: string;
  tag: string;
  title: string;
  description: string;
  note: string;
  icon: "tax" | "foreclosure" | "accounts";
};

export type RecoveryStep = {
  step: string;
  title: string;
  description: string;
};

export type RecoveryDivisionSectionProps = {
  label?: string;
  title?: string;
  description?: string;
  button?: { text: string; href: string };
  categories?: RecoveryCategory[];
  processLabel?: string;
  processTitle?: string;
  steps?: RecoveryStep[];
  imageSrc?: string;
  imageAlt?: string;
  ariaLabel?: string;
  className?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

const renderIcon = (icon: RecoveryCategory["icon"]) => {
  if (icon === "tax") return <Landmark className="size-4 text-accent" aria-hidden="true" />;
  if (icon === "foreclosure") return <FileSearch className="size-4 text-accent" aria-hidden="true" />;
  return <Wallet className="size-4 text-accent" aria-hidden="true" />;
};

const DEFAULT_CATEGORIES: RecoveryCategory[] = [
  {
    index: "01",
    tag: "Surplus funds",
    title: "Tax sale overages",
    description:
      "When a property sells at a tax auction for more than the delinquent taxes owed, the leftover balance may belong to the former owner or estate.",
    note: "County tax deed & auction surplus",
    icon: "tax",
  },
  {
    index: "02",
    tag: "Auction excess",
    title: "Foreclosure overages",
    description:
      "If a foreclosed property sells above the loan balance and associated costs, the excess sale proceeds often sit unclaimed in court or county registries.",
    note: "Post-auction equity recovery",
    icon: "foreclosure",
  },
  {
    index: "03",
    tag: "Dormant assets",
    title: "Unclaimed past accounts",
    description:
      "We help track down overlooked funds tied to past accounts, closed records, and older balances that clients or heirs did not know were waiting for them.",
    note: "Overlooked accounts & estate assets",
    icon: "accounts",
  },
];

const DEFAULT_STEPS: RecoveryStep[] = [
  {
    step: "01",
    title: "Record & account research",
    description: "We review public auction records, tax sale registries, and past account trails to spot funds that may be owed to you.",
  },
  {
    step: "02",
    title: "Confirm eligibility",
    description: "We reach out clearly, walk through what was located, and verify ownership or heir documentation before moving forward.",
  },
  {
    step: "03",
    title: "Prepare & submit claims",
    description: "We organize the required paperwork and coordinate submission with the holding agency or office to keep the claim on track.",
  },
  {
    step: "04",
    title: "Follow through to payout",
    description: "We monitor claim status, handle follow-up requests, and keep you updated until the recovered funds are released.",
  },
];

const RecoveryDivisionSection = ({
  label = "Recovery division",
  title = "Reclaim unclaimed funds & overages",
  description = "Alongside cash offers for distressed properties, our Recovery team helps clients locate and claim money left behind in past accounts, tax sale overages, and foreclosure overages.",
  button = { text: "Ask about recovery", href: "#contact-visit-columns" },
  categories = DEFAULT_CATEGORIES,
  processLabel = "How recovery works",
  processTitle = "A clear path to recovering what is owed",
  steps = DEFAULT_STEPS,
  imageSrc = "photo://minimal architectural office desk financial documents folder calm daylight",
  imageAlt = "Organized financial and property records ready for review on a clean desk",
  ariaLabel,
  className,
}: RecoveryDivisionSectionProps) => {
  const reduce = useReducedMotion();
  const kit = useKitMotion();
  const photoRef = useRef<HTMLDivElement>(null);
  const photoIn = useInView(photoRef, { once: true, margin: "0px 0px -10% 0px" });
  const photoReady = useImageReady(photoRef, photoIn);

  return (
    <section
      data-tone="deep"
      aria-label={ariaLabel ?? title}
      className={cn("relative overflow-x-clip bg-background py-[var(--section-space)] text-foreground", className)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 grid w-[var(--container)] -translate-x-1/2 grid-cols-4"
      >
        {[0, 1, 2, 3].map((column) => (
          <div
            key={column}
            className="border-l border-[color-mix(in_srgb,var(--deep-foreground)_8%,transparent)] last:border-r"
          />
        ))}
      </div>

      <div className="relative mx-auto flex w-[var(--container)] flex-col gap-[clamp(2.5rem,5vw,4.5rem)]">
        <div className="grid grid-cols-1 gap-[clamp(1.5rem,3vw,2.5rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <div className="flex flex-col items-start gap-[clamp(1rem,1.6vw,1.5rem)]">
            {label && (
              <motion.div
                initial={reduce ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: kit.fast, ease: kit.easeInOut }}
                className="origin-left bg-accent px-[0.5rem] py-[0.25rem] text-accent-foreground"
              >
                <motion.p
                  initial={reduce ? false : { opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: kit.fast, delay: kit.fast }}
                  className="whitespace-nowrap font-[family-name:var(--font-label)] text-[length:var(--text-label)] uppercase"
                >
                  {label}
                </motion.p>
              </motion.div>
            )}
            <MaskedLineReveal
              tag="h2"
              text={title}
              stagger={0.06}
              duration={kit.base}
              ease={kit.ease}
              className="max-w-[14em] text-balance text-[length:var(--text-display)] leading-[1.08] tracking-[-0.05em] text-white [font-family:var(--font-heading)] [font-weight:var(--heading-weight)] lg:text-[length:calc(var(--text-display)*0.8)] [overflow-wrap:anywhere]"
            />
          </div>

          <div className="flex flex-col items-start gap-[1.25rem] lg:pb-[0.35rem]">
            {description && (
              <motion.p
                initial={reduce ? false : { opacity: 0, y: "1rem" }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: kit.base, ease: kit.ease, delay: 0.1 }}
                className="max-w-[34rem] text-balance text-[length:var(--text-body)] leading-[1.5] text-white/80"
              >
                {description}
              </motion.p>
            )}
            {button && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: "1rem" }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: kit.base, ease: kit.ease, delay: 0.18 }}
              >
                <HydraArrowPill text={button.text} href={button.href} tone="lime" />
              </motion.div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-[var(--gap)] lg:grid-cols-3">
          {categories.map((item, i) => (
            <motion.article
              key={item.title}
              initial={reduce ? false : { opacity: 0, y: kit.distance }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -8% 0px" }}
              transition={{ duration: kit.base, ease: kit.ease, delay: i * 0.08 }}
              className="flex h-full flex-col justify-between gap-[2rem] rounded-[var(--radius-card)] border border-[color-mix(in_srgb,var(--deep-foreground)_14%,transparent)] bg-card p-[clamp(1.25rem,2.4vw,2rem)] text-card-foreground"
            >
              <div className="flex flex-col gap-[1.25rem]">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-[family-name:var(--font-label)] text-[length:var(--text-label)] uppercase text-foreground/75">
                    {item.index} / {item.tag}
                  </p>
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--deep-foreground)_22%,transparent)] bg-deep">
                    {renderIcon(item.icon)}
                  </div>
                </div>
                <h3 className="text-balance text-[length:var(--text-h3)] leading-[1.12] tracking-[-0.03em] text-white [font-family:var(--font-heading)] [font-weight:var(--heading-weight)] [overflow-wrap:anywhere]">
                  {item.title}
                </h3>
                <p className="text-pretty text-[length:var(--text-body)] leading-[1.5] text-white/78">
                  {item.description}
                </p>
              </div>
              <div className="border-t border-[color-mix(in_srgb,var(--deep-foreground)_14%,transparent)] pt-[1rem]">
                <p className="font-[family-name:var(--font-label)] text-[length:var(--text-label)] uppercase tracking-[0.02em] text-accent">
                  {item.note}
                </p>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-[clamp(1.75rem,3.5vw,3rem)] border-t border-[color-mix(in_srgb,var(--deep-foreground)_14%,transparent)] pt-[clamp(2rem,4vw,3.5rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
          <div className="flex flex-col gap-[1.5rem]">
            <div className="flex items-center gap-3">
              <HydraGlyph variant="dots" className="size-8 shrink-0" />
              <p className="font-[family-name:var(--font-label)] text-[length:var(--text-label)] uppercase text-foreground/85">
                {processLabel}
              </p>
            </div>
            <h3 className="max-w-[14em] text-balance text-[length:var(--text-h3)] leading-[1.12] tracking-[-0.03em] text-white [font-family:var(--font-heading)] [font-weight:var(--heading-weight)]">
              {processTitle}
            </h3>
            <motion.div
              ref={photoRef}
              initial={reduce ? false : "hidden"}
              animate={reduce || (photoIn && photoReady) ? "shown" : "hidden"}
              className="w-full overflow-hidden rounded-[var(--radius-card)]"
            >
              <motion.div
                variants={{
                  hidden: { clipPath: "inset(0% 0% 100% 0%)" },
                  shown: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: kit.slow, ease: kit.easeInOut } },
                }}
                className="aspect-[16/10] w-full overflow-hidden bg-card"
              >
                <MotionMedia
                  src={imageSrc}
                  alt={imageAlt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  variants={{
                    hidden: { scale: 1.12 },
                    shown: { scale: 1, transition: { duration: kit.slow, ease: kit.ease } },
                  }}
                  className="size-full object-cover"
                />
              </motion.div>
            </motion.div>
          </div>

          <ol className="flex flex-col">
            {steps.map((item, index) => (
              <motion.li
                key={item.title}
                initial={reduce ? false : { opacity: 0, y: "1rem" }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                transition={{ duration: kit.base, ease: kit.ease, delay: index * 0.06 }}
                className={cn(
                  "grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-[1rem] border-t border-[color-mix(in_srgb,var(--deep-foreground)_14%,transparent)] py-[clamp(1.25rem,2.2vw,1.75rem)]",
                  index === steps.length - 1 && "border-b"
                )}
              >
                <span className="font-[family-name:var(--font-label)] text-[length:var(--text-label)] uppercase text-accent">
                  {item.step || pad(index + 1)}
                </span>
                <div className="flex min-w-0 flex-col gap-[0.5rem]">
                  <p className="text-[length:var(--text-body-lg)] leading-[1.2] tracking-[-0.02em] text-white [font-family:var(--font-heading)]">
                    {item.title}
                  </p>
                  <p className="max-w-[38rem] text-pretty text-[length:var(--text-body)] leading-[1.5] text-white/75">
                    {item.description}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default RecoveryDivisionSection;
