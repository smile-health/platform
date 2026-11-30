// Response shape follows the SIMRS contract in PIC1060-16684 literally (snake_case), see
// docs/integration/simrs.md.

export interface SimrsTotals {
  total_transactions: number;
  total_weight: number;
  total_weight_ton: number;
}

export type SimrsWasteSourceType = 'INTERNAL' | 'EXTERNAL' | 'INTERNAL_TREATMENT';

export interface SimrsWasteSourceNode extends SimrsTotals {
  id: number | null;
  name: string | null;
  source_type: SimrsWasteSourceType | null;
}

export interface SimrsWasteCharacteristicNode extends SimrsTotals {
  id: number | null;
  waste_code: string | null;
  name: string | null;
  waste_sources: SimrsWasteSourceNode[];
}

export interface SimrsWasteGroupNode extends SimrsTotals {
  id: number | null;
  name: string | null;
  waste_characteristics: SimrsWasteCharacteristicNode[];
}

export interface SimrsWasteTypeNode extends SimrsTotals {
  id: number;
  name: string | null;
  waste_groups: SimrsWasteGroupNode[];
}

export interface SimrsDay extends SimrsTotals {
  date: string;
  waste_types: SimrsWasteTypeNode[];
}

export interface SimrsDailyAggregate {
  fasyankes_code: string;
  weight_unit: 'kg';
  summary: SimrsTotals & { start_date: string; end_date: string };
  days: SimrsDay[];
}
