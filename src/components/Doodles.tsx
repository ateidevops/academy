import type { SVGProps } from "react";

/**
 * Hand-drawn marker doodles for the playful "ad studio" look. Each one draws in currentColor,
 * so set the colour with a text-* class. They are decorative and hidden from screen readers.
 */
type DoodleProps = SVGProps<SVGSVGElement>;

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Svg({ viewBox, strokeWidth = 3, children, ...props }: DoodleProps & { viewBox: string }) {
  return (
    <svg viewBox={viewBox} aria-hidden="true" focusable="false" {...stroke} strokeWidth={strokeWidth} {...props}>
      {children}
    </svg>
  );
}

/** Wobbly marker underline, drawn twice like a quick double pass. */
export function Squiggle(props: DoodleProps) {
  return (
    <Svg viewBox="0 0 300 24" preserveAspectRatio="none" strokeWidth={5} {...props}>
      <path d="M4 15c22-9 41-10 61-3s37 8 59 0 44-10 66-2 41 8 62 1 30-6 44-3" />
      <path d="M18 20c30-6 58-5 88-1s63 2 96-2 52-3 80 1" strokeWidth={3} opacity={0.6} />
    </Svg>
  );
}

/** Loose arrow with a loop in its tail, for pointing at a button or a card. */
export function LoopArrow(props: DoodleProps) {
  return (
    <Svg viewBox="0 0 140 110" {...props}>
      <path d="M8 18c26-10 56-6 64 12 7 15-9 29-21 21-11-8 2-27 21-28 26-2 42 23 46 62" />
      <path d="M103 72c4 9 11 17 15 23 6-7 11-15 17-21" />
    </Svg>
  );
}

/** Four-point sparkle with two little pops beside it. */
export function Sparkle(props: DoodleProps) {
  return (
    <Svg viewBox="0 0 80 80" {...props}>
      <path d="M36 8c2 14 4 22 8 25s12 4 24 6c-12 2-20 4-24 8s-6 12-7 25c-2-13-4-21-8-25S17 42 6 40c11-2 19-3 23-7s6-12 7-25z" />
      <path d="M66 10l2 7M63 14l7 1" strokeWidth={2.5} />
      <path d="M12 66c0 2 1 4 3 4" strokeWidth={2.5} />
    </Svg>
  );
}

/** Rough five-point star, slightly lopsided on purpose. */
export function DoodleStar(props: DoodleProps) {
  return (
    <Svg viewBox="0 0 80 80" {...props}>
      <path d="M40 6l9 22 24 1-19 15 8 25-22-14-21 14 7-25L7 30l25-2z" />
    </Svg>
  );
}

/** Megaphone with sound lines: the school's "make some noise" mark. */
export function Megaphone(props: DoodleProps) {
  return (
    <Svg viewBox="0 0 110 90" {...props}>
      <path d="M14 36c-4 1-6 5-5 10s4 8 9 7l6-1-3-17z" />
      <path d="M21 35c14-3 30-12 43-24 3 22 6 43 10 63-16-7-33-12-50-13" />
      <path d="M28 52c2 9 5 17 9 24 3 4 9 3 10-1l-4-20" />
      <path d="M83 28c5-2 10-5 14-9M86 44c6 0 12 1 17 2M83 60c5 3 9 6 13 10" />
    </Svg>
  );
}

/** Light bulb with rays, for ideas and tips. */
export function Bulb(props: DoodleProps) {
  return (
    <Svg viewBox="0 0 80 96" {...props}>
      <path d="M28 66c0-8-12-14-12-30 0-14 11-24 24-24s24 11 24 24c0 15-12 22-12 30z" />
      <path d="M29 75c7 1 15 1 22-1M31 84c5 1 11 1 17-1" />
      <path d="M40 66c-1-9-3-17-7-23 5 2 10 2 14 0-4 6-6 14-7 23" strokeWidth={2.5} />
      <path d="M6 30l-4-2M10 12L6 8M74 30l4-2M70 12l4-4M40 4V0" strokeWidth={2.5} />
    </Svg>
  );
}

/** Loose marker circle, drawn to sit over a word or a number. */
export function ScribbleCircle(props: DoodleProps) {
  return (
    <Svg viewBox="0 0 220 90" preserveAspectRatio="none" {...props}>
      <path d="M150 10C108 2 40 6 16 28c-20 18 6 46 74 52 60 5 118-6 124-34 5-24-38-38-92-38-32 0-58 5-74 12" />
    </Svg>
  );
}

/** Zigzag scribble, for filling corners. */
export function Zigzag(props: DoodleProps) {
  return (
    <Svg viewBox="0 0 120 30" {...props}>
      <path d="M4 22l12-14 10 15 12-15 11 15 12-15 11 15 12-14 11 14 12-14" />
    </Svg>
  );
}
