// Coverage thresholds shared by the Vitest gate and the CI summary.
//
// They are a ratchet, not a target. A change may raise a threshold, never lower
// one, and each sits just below the current measurement; the threshold is raised
// in the same commit that adds the tests, so the gain becomes permanent.
// `autoUpdate` stays off: letting one good run rewrite the floor would turn an
// unusual measurement into a gate every unrelated pull request has to clear.
//
// `tools/coverage/report.ts` reads this table too, so the job summary can never
// present a minimum the gate is not actually enforcing.

export interface LayerThresholds {
  lines: number;
  statements: number;
  functions: number;
  branches: number;
}

/**
 * The global floor is a collapse guard measured over all of `src/`, so it sits
 * far below the per-layer minima and must not be raised near the ceiling.
 */
export const globalThresholds: LayerThresholds = {
  statements: 41,
  branches: 41,
  functions: 40,
  lines: 41,
};

export interface CoverageLayer {
  /** Also the key of the matching entry in `coverage.thresholds`. */
  glob: string;
  thresholds: LayerThresholds;
}

/**
 * Per-layer minima for the layers the unit suite owns, checked on the aggregate
 * of the matching files. A new untested file in one of these layers can fail
 * the run even when the global number rises.
 */
export const coverageLayers: CoverageLayer[] = [
  {
    glob: "src/features/*/model/**",
    thresholds: { lines: 91, statements: 91, functions: 89, branches: 91 },
  },
  {
    glob: "src/lib/**",
    thresholds: { lines: 55, statements: 56, functions: 58, branches: 40 },
  },
  {
    glob: "src/app/api/**",
    thresholds: { lines: 79, statements: 79, functions: 94, branches: 68 },
  },
];

/** The per-glob half of `coverage.thresholds`. */
export function layerThresholds(): Record<string, LayerThresholds> {
  return Object.fromEntries(
    coverageLayers.map((layer) => [layer.glob, layer.thresholds]),
  );
}
