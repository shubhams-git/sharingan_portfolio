export type SplashPhase =
  | "idle"
  | "crow-enter"
  | "crow-land"
  | "eye-open"
  | "sharingan-reveal"
  | "moon-rise"
  | "complete";

export interface AnimationConfig {
  duration: number;
  ease: string;
  delay?: number;
}

export interface SplashPhaseConfig {
  phase: SplashPhase;
  start: number;
  duration: number;
}

export interface SharinganColors {
  red: string;
  deep: string;
  crimson: string;
  glow: string;
  black: string;
}

export type Vec3 = [x: number, y: number, z: number];
