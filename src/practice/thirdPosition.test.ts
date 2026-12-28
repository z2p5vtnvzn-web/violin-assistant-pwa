import { expect, it } from "vitest";
import { detectPitchYin } from "../pitch/yin";
import { AutoFingerTracker, getPracticeTargets, practiceRange } from "./firstPosition";

it("tracks all third-position targets from harmonic-rich samples at both calibration limits", () => {
  for (const reference of [415, 466]) {
    const notes = getPracticeTargets(reference, 3);
    expect(notes.map(n => n.noteName).join(" ")).toBe("C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6 D6");
    const tracker = new AutoFingerTracker();
    for (const note of notes) {
      tracker.reset();
      const audio = Float32Array.from({length: 4096}, (_, i) => {
        const phase = 2 * Math.PI * note.targetFrequencyHz * i / 48000;
        return 0.3 * Math.sin(phase) + 0.4 * Math.sin(2 * phase);
      });
      const pitch = detectPitchYin(audio, 48000, practiceRange(3))!;
      for (let i = 0; i < 5; i++) {
        const result = tracker.update(pitch.frequencyHz, pitch.confidence, note.stringId, reference, i * 25, 3);
        if (i === 4) {
          expect(result.target?.finger).toBe(note.finger);
          expect(result.reading?.state).toBe("in-tune");
        }
      }
    }
  }
});
