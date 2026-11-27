export interface AnalysisResult {
  isFraud: boolean;
  riskScore: number;
  fraudTypes: string[];
  reasonTanglish: string;
  detailsTanglish: string;
}

export interface ExamplePreset {
  id: string;
  label: string;
  message: string;
  tone: "danger" | "warning" | "safe";
}

export interface FraudSignInfo {
  number: string;
  title: string;
  tanglishSummary: string;
}
