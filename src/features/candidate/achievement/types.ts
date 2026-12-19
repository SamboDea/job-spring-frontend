export interface AchievementPayload {
  candidateId: number;
  title: string;
  achievementDate: string | null;
  description: string | null;
  createdBy?: string;
}

export interface AchievementRes {
  achievementId: number;
  candidateId: number;
  title: string;
  achievementDate: string | null;
  description: string | null;
  createdBy: string;
  createdDate: string;
}
