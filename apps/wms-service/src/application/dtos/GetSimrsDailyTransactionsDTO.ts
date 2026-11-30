export interface SimrsActorDTO {
  role: string;
  isSuperAdmin: boolean;
  entityId: number;
  entityCode: string | null;
  isHealthcareFacility: boolean;
}

export interface GetSimrsDailyTransactionsDTO {
  fasyankesCode: string;
  startDate: string;
  endDate: string;
}
