export type ConfidenceFactors = {
  uptimeScore: number;
  trafficScore: number;
  etaAccuracyScore: number;
  overlapRiskScore: number;
  congestionScore: number;
};

export function computeReservationConfidence(factors: Partial<ConfidenceFactors> = {}) {
  const uptime = factors.uptimeScore ?? 92;
  const traffic = factors.trafficScore ?? 88;
  const eta = factors.etaAccuracyScore ?? 90;
  const overlap = factors.overlapRiskScore ?? 95;
  const congestion = factors.congestionScore ?? 86;

  const score = Math.round(uptime * 0.28 + traffic * 0.2 + eta * 0.18 + overlap * 0.22 + congestion * 0.12);

  return {
    score: Math.min(99, Math.max(60, score)),
    label: score >= 90 ? "Very High" : score >= 80 ? "High" : score >= 70 ? "Moderate" : "Low",
    factors: { uptime, traffic, eta, overlap, congestion }
  };
}

export type SlotCongestion = "low" | "moderate" | "high" | "unavailable";

export function slotCongestion(hour: number, booked: boolean): { level: SlotCongestion; probability: number } {
  if (booked) return { level: "unavailable", probability: 0 };

  const peak = hour >= 17 && hour <= 20 ? 0.35 : hour >= 11 && hour <= 14 ? 0.22 : 0.1;
  const probability = Math.round((1 - peak) * 100);

  if (probability >= 75) return { level: "low", probability };
  if (probability >= 50) return { level: "moderate", probability };
  return { level: "high", probability };
}
