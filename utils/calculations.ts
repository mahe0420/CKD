
/**
 * Calculates eGFR using the MDRD equation
 */
export const calculateEGFR = (creatinine: number, age: number, gender: 'Male' | 'Female'): number => {
  let egfr = 175 * Math.pow(creatinine, -1.154) * Math.pow(age, -0.203);
  if (gender === 'Female') {
    egfr *= 0.742;
  }
  return parseFloat(egfr.toFixed(2));
};

export const getCKDStage = (egfr: number): { stage: string; description: string; color: string; numericStage: number } => {
  if (egfr >= 90) return { stage: 'Stage 1', numericStage: 1, description: 'Normal or high kidney function', color: 'text-green-600' };
  if (egfr >= 60) return { stage: 'Stage 2', numericStage: 2, description: 'Mildly decreased function', color: 'text-lime-600' };
  if (egfr >= 45) return { stage: 'Stage 3a', numericStage: 3, description: 'Mildly to moderately decreased function', color: 'text-yellow-600' };
  if (egfr >= 30) return { stage: 'Stage 3b', numericStage: 3, description: 'Moderately to severely decreased function', color: 'text-orange-600' };
  if (egfr >= 15) return { stage: 'Stage 4', numericStage: 4, description: 'Severely decreased function', color: 'text-red-600' };
  return { stage: 'Stage 5', numericStage: 5, description: 'Kidney failure (ESRD)', color: 'text-rose-700 font-bold' };
};

/**
 * Calculates daily fluid goal in ML.
 * Rule: 
 * Stages 1-3: ~30ml per kg (Standard)
 * Stages 4-5: Restricted to prevent edema (~1500ml total or 20ml/kg)
 */
export const calculateFluidGoal = (weightKg: number, egfr: number): number => {
  const stage = getCKDStage(egfr).numericStage;
  if (stage >= 4) {
    return Math.min(1500, weightKg * 20); // Restricted
  }
  return weightKg * 30; // Standard
};
