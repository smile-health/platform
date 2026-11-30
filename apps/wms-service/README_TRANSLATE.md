# Translation Middleware

Middleware yang menyediakan terjemahan otomatis untuk semua response API berdasarkan header `accept-language`.

## Fitur

- **Bahasa Default**: English (en)
- **Deteksi Bahasa**: Menggunakan header `accept-language`
- **Terjemahan Otomatis**: Menggunakan kombinasi dictionary dan Argos Translate
- **Field-Specific Translation**: Menerjemahkan field tertentu untuk setiap endpoint

## Cara Kerja

1. Middleware membaca header `accept-language` dari request
2. Jika bahasa bukan English, middleware akan menerjemahkan response data
3. Menggunakan dictionary untuk term-term waste management yang sudah dipetakan
4. Fallback ke Argos Translate untuk teks lain yang belum ada di dictionary

## Endpoints yang Didukung

- `/asset` - name, description
- `/asset-model` - name, description, assetType
- `/entity-settings` - settingName, settingValue  
- `/global-settings` - settingName, settingValue
- `/healthcare-facility-asset` - assetStatus
- `/manual-scale` - status, approvalType
- `/partnership-vehicle-map` - vehicleType
- `/partnership` - consumerType, providerType
- `/waste` - wasteStatus, transportationStatus, ownedBy
- `/audit-trail` - event, wasteBagStatus, source, remarks
- `/waste-classification` - wasteBagColorCode, storageRuleType, treatmentMethod, disposalMethod, allowedVehicleType
- `/waste-hierarchy` - name, description
- `/waste-source` - internalSourceName, internalTreatmentName, externalHealthcareFacilityName
- `/waste-transport-external-group` - transportationStatus
- `/waste-transportation-group` - transportationStatus
- `/waste-treatment-external-group` - transportationStatus
- `/waste-bag-treatment-group` - treatmentStatus

## Scheduled Events

Middleware juga menangani terjemahan untuk field `eventType` dalam scheduled events dengan dukungan untuk:

- WASTE_BAG_COLD_STORED_STARTED
- WASTE_BAG_INCINERATION_STARTED  
- WASTE_BAG_STERILISED_STARTED
- PARTNERSHIP_CONTRACT_EXPIRED
- START_MANUAL_SCALE_REQUEST
- Dan lain-lain sesuai dictionary

## Penggunaan

Middleware sudah terintegrasi secara otomatis di semua routes v1. Untuk menggunakan:

```bash
curl -H "Accept-Language: id" http://localhost:3000/api/v1/waste
```

## Konfigurasi

Terjemahan dapat dikustomisasi melalui:
- Dictionary file: `src/shared/utils/dictionary.ts`
- Field mapping: `translationMiddleware.ts` - `TRANSLATION_FIELD_MAPPING`