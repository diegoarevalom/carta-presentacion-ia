export interface CoverLetter {
  id: string;
  user_id: string | null;
  company_name: string;
  job_title: string;
  job_description: string;
  tone: string;
  cv_text: string;
  result: string;
  created_at: string;
}

export type Tone = "formal" | "cercano" | "creativo";

export interface GenerateRequest {
  cv_text: string;
  job_description: string;
  company_name: string;
  job_title: string;
  tone: Tone;
}

export interface GenerateResponse {
  letter: string;
  id: string;
}
