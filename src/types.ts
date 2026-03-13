export interface CalculationResult {
  expression: string;
  result: string;
  timestamp: number;
}

export interface GraphData {
  x: number;
  y: number;
}

export interface CalculatorState {
  display: string;
  history: CalculationResult[];
  lastResult: string | null;
  isAIActive: boolean;
}
