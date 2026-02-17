
export type Category = 'D' | 'I' | 'S' | 'C' | 'N';

export interface Option {
  id: string;
  text: string;
  category: Category;
}

export interface QuestionBlock {
  id: number;
  options: Option[];
}

export interface Selection {
  most: string | null; // Option ID
  least: string | null; // Option ID
}

export interface UserAnswers {
  [questionId: number]: Selection;
}

export interface DISCScore {
  D: number;
  I: number;
  S: number;
  C: number;
}

export interface ReportData {
  scores: DISCScore;
  analysis: string;
}
