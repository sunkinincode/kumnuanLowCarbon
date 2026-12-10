export type EventType = "outdoor_event" | "indoor_seminar" | "overnight_camp";

export type EvalPhase = "ก่อนจัดงาน" | "หลังจัดงาน";

export type ScheduleMode = "continuous" | "custom_days";

export interface EventDayEntry {
  date: string;
  people: number;
}

export type ChecklistStatus = "ทำแล้ว" | "ยังไม่ได้ทำ" | "ไม่เกี่ยวข้อง";

export type TablewareOption =
  | "reusable"
  | "pet_bottles"
  | "plastic_trays"
  | "plastic_cups"
  | "vendor_booths";

export type PowerPreset =
  | "open_air_av"
  | "open_air_basic"
  | "indoor_ac_eco"
  | "indoor_ac_full";

export type TravelPreset =
  | "campus_walk"
  | "campus_moto"
  | "city_commute"
  | "bus_carpool";

export interface ImportedMeta {
  id: string;
  revision: number;
  calculationVersion: string;
  createdBy: string;
  createdByName: string;
  factorRef: string;
  efOverridesLow: Record<string, string>;
  efOverridesBau: Record<string, string>;
}

export interface WizardState {
  eventType: EventType;
  info: {
    name: string;
    organization: string;
    owner: string;
    venue: string;
    start: string;
    end: string;
    scheduleMode: ScheduleMode;
    customDays: EventDayEntry[];
    phase: EvalPhase;
    people: number;
    target: number;
    reviewer: string;
  };
  measures: {
    onlineReg: boolean;
    noAC: boolean;
    reducePlastic: boolean;
    noVinylFoam: boolean;
    wasteSorting: boolean;
    walkCampus: boolean;
    couponFood: boolean;
  };
  food: {
    mealsPerDay: number;
    tablewareOptions: TablewareOption[];
    vendorSalesCount: number | null;
    snacksCount: number;
    coffeeCount: number;
    vegCount: number;
    // Optional manual overrides (null = auto from preset)
    petBottles: number | null;
    petCups: number | null;
    ppTrays: number | null;
    ppCutlery: number | null;
    ppStraws: number | null;
    foodWasteKg: number | null;
  };
  energy: {
    eventHours: number;
    prepHours: number;
    powerPresets: PowerPreset[];
    powerPresetHours: Partial<Record<PowerPreset, number>>;
    hasGenerator: boolean;
    generatorLiters: number;
    lowEventKwh: number | null;
    lowPrepKwh: number | null;
    bauEventKwh: number | null;
    bauPrepKwh: number | null;
  };
  travel: {
    travelPreset: TravelPreset;
    pickupCount: number;
    pickupKm: number;
    hasFlightsOrHotel: boolean;
    domesticFlightKg: number;
    hotelStars: 1 | 3 | 4 | 5;
    hotelGuests: number;
    hotelNights: number;
    carCount: number | null;
    carKm: number | null;
    motoCount: number | null;
    motoKm: number | null;
    busCount: number | null;
    busKm: number | null;
    vanCount: number | null;
    vanKm: number | null;
  };
  materials: {
    a4Sheets: number;
    paperPlates: number;
    vinylCount: number;
    futureboardCount: number;
    foamKg: number;
    flowersKg: number;
    reuseDecor: boolean;
    souvenirsCount: number;
    generalWasteKg: number | null;
    recycleWasteKg: number | null;
  };
  checklistOverrides: Record<number, ChecklistStatus>;
  checklistEvidence: Record<number, string>;
  importedMeta?: ImportedMeta;
}

export interface SciPsuActivityRow {
  id: string;
  name: string;
  category: string;
  hint: string;
  efId: string;
  include: boolean;
  base: number;
  multiplier: number;
  divisor: number;
  assumption: string;
  evidence: string;
  zeroReason: string;
  baseUnit: string;
  iconKey: string;
}

export interface SciPsuChecklistItem {
  id: number;
  label: string;
  status: ChecklistStatus;
  owner: string;
  note: string;
  evidence: string;
  due: string;
}

export interface SciPsuExportJson {
  format: "SciPSU-LCE-2";
  factorRef: string;
  event: {
    id: string;
    revision: number;
    calculationVersion: string;
    createdBy?: string;
    createdByName?: string;
    updated: string;
    updatedBy?: string;
    info: {
      name: string;
      organization: string;
      owner: string;
      venue: string;
      start: string;
      end: string;
      phase: EvalPhase;
      people: number;
      personDays: number;
      target: number;
      equivalent: boolean;
      boundary: string;
      baseline: string;
      exclusions: string;
      reviewer: string;
      reviewDate: string;
    };
    low: SciPsuActivityRow[];
    bau: SciPsuActivityRow[];
    checklist: SciPsuChecklistItem[];
  };
}
