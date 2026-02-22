export interface HealthProfile {
  conditions: string[];
  allergies: string[];
  dietaryRestrictions: string[];
}

export interface IngredientAnalysis {
  name: string;
  category: 'healthy' | 'harmful' | 'neutral';
  reason: string;
  impactOnProfile?: string;
  composition?: string;
}

export interface ScanResult {
  id: string;
  timestamp: number;
  productName?: string;
  ingredients: IngredientAnalysis[];
  summary: string;
  healthScore: number; // 0-100
  image?: string;
}
