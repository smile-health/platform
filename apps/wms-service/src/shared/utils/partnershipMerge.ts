export const NO_PARTNERSHIP_MESSAGE =
  'No transporter partnership found for the given consumer and waste classification';

export type PartnershipLookup = {
  healthcareFacilityId: number;
  wasteClassificationId: number;
  transporterId?: number;
  thirdPartyId?: number;
};

export type PartnershipOperator = {
  id: string | undefined;
  operatorName: string | null;
  role: any;
};

export type PartnershipData = {
  transportPartnership: {
    providerId: number | undefined;
    providerName: string | undefined;
    partnershipOperatorsTransport: PartnershipOperator[];
  };
  treatmentPartnership: {
    providerId: number | undefined;
    providerName: string | undefined;
    partnershipOperatorsTreatment: PartnershipOperator[];
  };
};

/**
 * Satu-satunya sumber format key lookup partnership. Formatnya harus tetap
 * `hf-wasteClassification-transporter-thirdParty` supaya kompatibel dengan
 * map yang dikembalikan getBulkPartnershipData.
 */
export function buildPartnershipLookupKey(lookup: PartnershipLookup): string {
  return `${lookup.healthcareFacilityId}-${lookup.wasteClassificationId}-${lookup.transporterId || ''}-${lookup.thirdPartyId || ''}`;
}

/**
 * Bangun lookup dari SEMUA waste bag di dalam satu group, bukan hanya bag pertama.
 * Hasilnya di-dedupe by key dengan urutan mengikuti kemunculan pertama supaya
 * output tetap deterministik.
 */
export function buildPartnershipLookupsFromBags(bags: any[]): PartnershipLookup[] {
  const seen = new Set<string>();
  const lookups: PartnershipLookup[] = [];

  for (const bag of bags ?? []) {
    if (!bag) continue;

    const lookup: PartnershipLookup = {
      healthcareFacilityId: bag.healthcareFacilityId,
      wasteClassificationId: bag.wasteClassificationId,
      transporterId: bag.transporterId,
      thirdPartyId: bag.thirdPartyId,
    };

    const key = buildPartnershipLookupKey(lookup);
    if (seen.has(key)) continue;

    seen.add(key);
    lookups.push(lookup);
  }

  return lookups;
}

function isResolved(item: PartnershipData | undefined | null): item is PartnershipData {
  return (
    !!item &&
    item.transportPartnership?.providerId != null &&
    item.treatmentPartnership?.providerId != null
  );
}

function dedupeOperators(operators: PartnershipOperator[]): PartnershipOperator[] {
  const seen = new Set<string>();
  const merged: PartnershipOperator[] = [];

  for (const operator of operators) {
    const key = String(operator?.id);
    if (seen.has(key)) continue;

    seen.add(key);
    merged.push(operator);
  }

  return merged;
}

/**
 * Gabungkan partnership dari beberapa kombinasi lookup menjadi satu objek dengan
 * bentuk yang sama persis seperti sebelumnya. providerId/providerName diambil dari
 * entry resolved pertama (untuk group homogen hasilnya identik dengan perilaku lama),
 * sedangkan operator digabung dari semua entry dan di-dedupe by id.
 *
 * Mengembalikan null kalau tidak ada satu pun entry yang resolved — pemanggil yang
 * menentukan fallback-nya.
 */
export function mergePartnershipData(
  items: Array<PartnershipData | undefined | null>,
): PartnershipData | null {
  const resolved = items.filter(isResolved);

  if (resolved.length === 0) return null;

  const [first] = resolved;

  return {
    transportPartnership: {
      providerId: first.transportPartnership.providerId,
      providerName: first.transportPartnership.providerName,
      partnershipOperatorsTransport: dedupeOperators(
        resolved.flatMap((item) => item.transportPartnership.partnershipOperatorsTransport ?? []),
      ),
    },
    treatmentPartnership: {
      providerId: first.treatmentPartnership.providerId,
      providerName: first.treatmentPartnership.providerName,
      partnershipOperatorsTreatment: dedupeOperators(
        resolved.flatMap((item) => item.treatmentPartnership.partnershipOperatorsTreatment ?? []),
      ),
    },
  };
}
