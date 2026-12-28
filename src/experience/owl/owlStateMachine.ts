export type OwlState =
  | 'SLEEPING'
  | 'AWAKENING'
  | 'OBSERVING'
  | 'PREPARING_FLIGHT'
  | 'TAKING_OFF'
  | 'FLYING'
  | 'GLIDING'
  | 'APPROACHING'
  | 'LANDING'
  | 'PERCHED'
  | 'CURIOUS'
  | 'RESTING'

export type OwlForm =
  | 'feathered'
  | 'origami'
  | 'ink'
  | 'pixel'
  | 'silhouette'
  | 'constellation'
  | 'ascii'

export interface OwlPoseTargets {
  state: OwlState
  /** 0 = fully closed eyes, 1 = wide open */
  eyeOpen: number
  /** Wing spread outward angle (radians, 0 = neatly folded against body, 1.35 = full outstretched) */
  wingSpread: number
  /** Wingbeat flap frequency (Hz) */
  flapFreq: number
  /** Wingbeat vertical amplitude (radians) */
  flapAmp: number
  /** Forward body pitch (radians; positive leans forward into flight) */
  bodyPitch: number
  /** Anticipation crouch / landing cushion (vertical local offset) */
  crouchY: number
  /** Tail feather fan spread (0 = closed, 1 = wide fan for braking/gliding) */
  tailFan: number
  /** Talon tuck (0 = standing perched, 1 = tucked sleekly during flight) */
  talonTuck: number
  /** Expressive head tilt roll (radians) */
  headTilt: number
  /** Subtle feather puff / ruffle on awakening or landing (0..1) */
  featherRuffle: number
  /** 0 = feathered sanctuary owl, 1 = folded cobalt-blue origami owl */
  origamiMorph: number
}

export interface BlendedOwlPose extends OwlPoseTargets {
  headYaw: number
  headPitch: number
  pupilX: number
  pupilY: number
  wingFlapAngle: number
  wingTipLag: number
  breathPhase: number
}

/**
 * Computes natural periodic blinking (smooth quick close + open every ~3.8s)
 * when the owl is awake.
 */
export function computeNaturalBlink(time: number, baseEyeOpen: number): number {
  if (baseEyeOpen < 0.25) return baseEyeOpen
  const cycle = time % 4.1
  if (cycle > 3.86 && cycle < 4.06) {
    const t = (cycle - 3.86) / 0.2
    const blinkDip = Math.sin(t * Math.PI)
    return baseEyeOpen * (1 - blinkDip * 0.94)
  }
  return baseEyeOpen
}

/**
 * Clamps look angles to realistic owl anatomical head turn limits
 * (natural curious tracking without robotic snapping).
 */
export function clampGaze(nx: number, ny: number): { yaw: number; pitch: number; pupilX: number; pupilY: number } {
  const clampedX = Math.max(-1, Math.min(1, nx))
  const clampedY = Math.max(-1, Math.min(1, ny))
  return {
    yaw: clampedX * 0.58, // ~±33 deg natural head swivel
    pitch: clampedY * 0.28, // ~±16 deg natural nod
    pupilX: clampedX * 0.045,
    pupilY: clampedY * 0.032,
  }
}

/**
 * Section 01 — Castle Sanctuary Owl State Machine:
 *   0.00..0.03  SLEEPING on stone parapet
 *   0.03..0.09  AWAKENING (eyelids open, ruffling feathers)
 *   0.09..0.15  OBSERVING visitor & turning toward the golden Owl Door
 *   0.15..0.21  PREPARING_FLIGHT (crouch anticipation, wings flare)
 *   0.21..0.30  TAKING_OFF (powerful wingbeats, lifting off parapet)
 *   0.30..0.54  FLYING (guiding visitor up the moonlit steps)
 *   0.54..0.78  GLIDING (banking gracefully through the parting Owl Door!)
 *   0.78..1.00  APPROACHING → Paper-Fold Transformation (`origamiMorph: 0 → 1`)
 */
export function computeCastleOwlTargets(
  progress: number,
  scrollVelocity: number,
  idleSeconds: number,
  reducedMotion: boolean,
): OwlPoseTargets {
  const p = Math.max(0, Math.min(1, progress))

  if (reducedMotion) {
    return {
      state: p < 0.06 ? 'PERCHED' : 'GLIDING',
      eyeOpen: 1,
      wingSpread: p < 0.06 ? 0.08 : 1.05,
      flapFreq: 0,
      flapAmp: 0,
      bodyPitch: p < 0.06 ? 0 : 0.25,
      crouchY: 0,
      tailFan: p < 0.06 ? 0.15 : 0.65,
      talonTuck: p < 0.06 ? 0 : 0.9,
      headTilt: 0.06,
      featherRuffle: 0,
      origamiMorph: p > 0.78 ? Math.min(1, (p - 0.78) / 0.2) : 0,
    }
  }

  if (p < 0.03) {
    const resting = idleSeconds > 9
    return {
      state: resting ? 'RESTING' : 'SLEEPING',
      eyeOpen: resting ? 0.18 : 0.04,
      wingSpread: 0.02,
      flapFreq: 0,
      flapAmp: 0,
      bodyPitch: -0.08,
      crouchY: -0.03,
      tailFan: 0.05,
      talonTuck: 0,
      headTilt: 0.05,
      featherRuffle: 0,
      origamiMorph: 0,
    }
  }

  if (p < 0.09) {
    const t = (p - 0.03) / 0.06
    return {
      state: 'AWAKENING',
      eyeOpen: 0.15 + t * 0.85,
      wingSpread: 0.05 + t * 0.12,
      flapFreq: 0,
      flapAmp: 0,
      bodyPitch: -0.05 + t * 0.08,
      crouchY: -0.02 + t * 0.02,
      tailFan: 0.12 + t * 0.14,
      talonTuck: 0,
      headTilt: 0.14 * Math.sin(t * Math.PI),
      featherRuffle: Math.sin(t * Math.PI) * 0.65,
      origamiMorph: 0,
    }
  }

  if (p < 0.15) {
    return {
      state: 'OBSERVING',
      eyeOpen: 1,
      wingSpread: 0.1,
      flapFreq: 0,
      flapAmp: 0,
      bodyPitch: 0.05,
      crouchY: 0,
      tailFan: 0.2,
      talonTuck: 0,
      headTilt: 0.16,
      featherRuffle: 0.1,
      origamiMorph: 0,
    }
  }

  if (p < 0.21) {
    const t = (p - 0.15) / 0.06
    return {
      state: 'PREPARING_FLIGHT',
      eyeOpen: 1,
      wingSpread: 0.18 + t * 0.85,
      flapFreq: 1.4,
      flapAmp: 0.12 * t,
      bodyPitch: 0.14 + t * 0.22,
      crouchY: -0.11 * Math.sin(t * Math.PI),
      tailFan: 0.35 + t * 0.55,
      talonTuck: t * 0.25,
      headTilt: 0,
      featherRuffle: 0.45 * t,
      origamiMorph: 0,
    }
  }

  if (p < 0.31) {
    return {
      state: 'TAKING_OFF',
      eyeOpen: 1,
      wingSpread: 1.18,
      flapFreq: 4.8,
      flapAmp: 0.68,
      bodyPitch: 0.22,
      crouchY: 0.05,
      tailFan: 0.9,
      talonTuck: 0.72,
      headTilt: 0,
      featherRuffle: 0.35,
      origamiMorph: 0,
    }
  }

  if (p < 0.55) {
    const boost = Math.min(1, scrollVelocity * 2.5)
    return {
      state: 'FLYING',
      eyeOpen: 1,
      wingSpread: 1.24,
      flapFreq: 3.6 + boost * 1.4,
      flapAmp: 0.54 + boost * 0.14,
      bodyPitch: 0.34,
      crouchY: 0,
      tailFan: 0.65,
      talonTuck: 1,
      headTilt: 0,
      featherRuffle: 0.15,
      origamiMorph: 0,
    }
  }

  if (p < 0.78) {
    return {
      state: 'GLIDING',
      eyeOpen: 1,
      wingSpread: 1.32,
      flapFreq: 1.1,
      flapAmp: 0.14,
      bodyPitch: 0.38,
      crouchY: 0,
      tailFan: 0.75,
      talonTuck: 1,
      headTilt: 0,
      featherRuffle: 0.08,
      origamiMorph: 0,
    }
  }

  // 0.78..1.00 — Crossing the cathedral threshold into «جهانِ بین سطرها»: Paper-fold metamorphosis!
  const morph = Math.max(0, Math.min(1, (p - 0.78) / 0.2))
  return {
    state: 'APPROACHING',
    eyeOpen: 1,
    wingSpread: 1.28 - morph * 0.12,
    flapFreq: 2.2,
    flapAmp: 0.28,
    bodyPitch: 0.28 - morph * 0.1,
    crouchY: 0,
    tailFan: 0.85,
    talonTuck: 1 - morph * 0.4,
    headTilt: 0,
    featherRuffle: Math.sin(morph * Math.PI) * 0.9,
    origamiMorph: morph,
  }
}

/**
 * Section 02 — World Between the Lines («جهانِ بین سطرها») Origami Owl State Machine:
 * Lands gracefully on the crimson bookmark ribbon, reacts curiously to hovered/focused
 * editorial stories, and glides smoothly when the visitor steps between featured stories.
 */
export function computePaperWorldOwlTargets(opts: {
  entryProgress: number // 0..1 landing sequence on entering section
  hopProgress: number // 0..1 when gliding between ribbon story perches (1 = settled)
  isCurious: boolean
  idleSeconds: number
  reducedMotion: boolean
}): OwlPoseTargets {
  const { entryProgress, hopProgress, isCurious, idleSeconds, reducedMotion } = opts

  if (reducedMotion) {
    return {
      state: isCurious ? 'CURIOUS' : 'PERCHED',
      eyeOpen: 1,
      wingSpread: 0.06,
      flapFreq: 0,
      flapAmp: 0,
      bodyPitch: isCurious ? 0.08 : 0,
      crouchY: 0,
      tailFan: 0.18,
      talonTuck: 0,
      headTilt: isCurious ? 0.22 : 0.04,
      featherRuffle: 0,
      origamiMorph: 1,
    }
  }

  if (entryProgress < 0.55) {
    return {
      state: 'APPROACHING',
      eyeOpen: 1,
      wingSpread: 1.24,
      flapFreq: 3.1,
      flapAmp: 0.4,
      bodyPitch: -0.18,
      crouchY: 0.04,
      tailFan: 0.92,
      talonTuck: 0.35,
      headTilt: 0,
      featherRuffle: 0.15,
      origamiMorph: 1,
    }
  }

  if (entryProgress < 0.95) {
    const t = (entryProgress - 0.55) / 0.4
    return {
      state: 'LANDING',
      eyeOpen: 1,
      wingSpread: 1.15 * (1 - t) + 0.08,
      flapFreq: 2.2 * (1 - t),
      flapAmp: 0.26 * (1 - t),
      bodyPitch: -0.12 * (1 - t),
      crouchY: -0.1 * Math.sin(t * Math.PI),
      tailFan: 0.85 * (1 - t) + 0.16,
      talonTuck: 0.2 * (1 - t),
      headTilt: 0.08 * t,
      featherRuffle: Math.sin(t * Math.PI) * 0.4,
      origamiMorph: 1,
    }
  }

  if (hopProgress < 0.96) {
    const isTakingOff = hopProgress < 0.3
    const isLanding = hopProgress > 0.72
    return {
      state: isTakingOff ? 'TAKING_OFF' : isLanding ? 'LANDING' : 'GLIDING',
      eyeOpen: 1,
      wingSpread: isLanding ? 0.55 : 1.18,
      flapFreq: isTakingOff ? 4.4 : 2.1,
      flapAmp: isTakingOff ? 0.52 : 0.24,
      bodyPitch: isLanding ? -0.1 : 0.22,
      crouchY: isLanding ? -0.06 : 0.02,
      tailFan: 0.78,
      talonTuck: isLanding ? 0.2 : 0.85,
      headTilt: 0,
      featherRuffle: 0.2,
      origamiMorph: 1,
    }
  }

  if (isCurious) {
    return {
      state: 'CURIOUS',
      eyeOpen: 1,
      wingSpread: 0.12,
      flapFreq: 0,
      flapAmp: 0,
      bodyPitch: 0.1,
      crouchY: -0.02,
      tailFan: 0.25,
      talonTuck: 0,
      headTilt: 0.26,
      featherRuffle: 0.15,
      origamiMorph: 1,
    }
  }

  if (idleSeconds > 12) {
    return {
      state: 'RESTING',
      eyeOpen: 0.42,
      wingSpread: 0.02,
      flapFreq: 0,
      flapAmp: 0,
      bodyPitch: -0.04,
      crouchY: -0.03,
      tailFan: 0.1,
      talonTuck: 0,
      headTilt: -0.06,
      featherRuffle: 0,
      origamiMorph: 1,
    }
  }

  return {
    state: 'PERCHED',
    eyeOpen: 1,
    wingSpread: 0.05,
    flapFreq: 0,
    flapAmp: 0,
    bodyPitch: 0.02,
    crouchY: 0,
    tailFan: 0.15,
    talonTuck: 0,
    headTilt: 0.05,
    featherRuffle: 0,
    origamiMorph: 1,
  }
}

export function createInitialBlendedPose(initialMorph = 0): BlendedOwlPose {
  return {
    state: initialMorph > 0.5 ? 'PERCHED' : 'SLEEPING',
    eyeOpen: initialMorph > 0.5 ? 1 : 0.04,
    wingSpread: 0.04,
    flapFreq: 0,
    flapAmp: 0,
    bodyPitch: 0,
    crouchY: 0,
    tailFan: 0.1,
    talonTuck: 0,
    headTilt: 0,
    featherRuffle: 0,
    origamiMorph: initialMorph,
    headYaw: 0,
    headPitch: 0,
    pupilX: 0,
    pupilY: 0,
    wingFlapAngle: 0,
    wingTipLag: 0,
    breathPhase: 0,
  }
}

/**
 * Exponential smoothing blend between current pose and target state,
 * gracefully handling abrupt scroll reversals or fast scrubbing.
 */
export function stepBlendedOwlPose(
  pose: BlendedOwlPose,
  target: OwlPoseTargets,
  gaze: { yaw: number; pitch: number; pupilX: number; pupilY: number },
  dt: number,
  time: number,
): void {
  const k = 1 - Math.exp(-Math.min(dt, 0.05) * 8.5)
  const kFast = 1 - Math.exp(-Math.min(dt, 0.05) * 14)

  pose.state = target.state
  const blinkedEye = computeNaturalBlink(time, target.eyeOpen)
  pose.eyeOpen += (blinkedEye - pose.eyeOpen) * kFast
  pose.wingSpread += (target.wingSpread - pose.wingSpread) * k
  pose.flapFreq += (target.flapFreq - pose.flapFreq) * k
  pose.flapAmp += (target.flapAmp - pose.flapAmp) * k
  pose.bodyPitch += (target.bodyPitch - pose.bodyPitch) * k
  pose.crouchY += (target.crouchY - pose.crouchY) * k
  pose.tailFan += (target.tailFan - pose.tailFan) * k
  pose.talonTuck += (target.talonTuck - pose.talonTuck) * k
  pose.headTilt += (target.headTilt - pose.headTilt) * k
  pose.featherRuffle += (target.featherRuffle - pose.featherRuffle) * k
  pose.origamiMorph += (target.origamiMorph - pose.origamiMorph) * k

  pose.headYaw += (gaze.yaw - pose.headYaw) * k
  pose.headPitch += (gaze.pitch - pose.headPitch) * k
  pose.pupilX += (gaze.pupilX - pose.pupilX) * kFast
  pose.pupilY += (gaze.pupilY - pose.pupilY) * kFast

  pose.breathPhase += dt * 2.1
  if (pose.flapAmp > 0.01 && pose.flapFreq > 0.05) {
    // Asymmetric natural wingbeat: crisp downstroke, sweeping upstroke
    const phase = time * pose.flapFreq * Math.PI * 2
    const downUp = Math.sin(phase) - 0.22 * Math.sin(phase * 2)
    pose.wingFlapAngle = downUp * pose.flapAmp
    // Wingtip aero-delay trails primary shoulder beat by ~0.75 rad
    pose.wingTipLag = Math.sin(phase - 0.75) * pose.flapAmp * 0.65
  } else {
    pose.wingFlapAngle += (0 - pose.wingFlapAngle) * k
    pose.wingTipLag += (0 - pose.wingTipLag) * k
  }
}
