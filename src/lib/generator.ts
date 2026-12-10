import {
  ACTIVITY_TEMPLATES,
  CHECKLIST_TEMPLATES,
  DEFAULT_FACTOR_REF,
} from "../data/template";
import type {
  ChecklistStatus,
  EventType,
  SciPsuActivityRow,
  SciPsuChecklistItem,
  SciPsuExportJson,
  WizardState,
} from "../types/wizard";

export function computeDays(start: string, end: string): number {
  if (!start || !end) return 1;
  const s = new Date(start);
  const e = new Date(end);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 1;
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

export function resolveSchedule(info: WizardState["info"]) {
  if (info.scheduleMode === "custom_days" && info.customDays.length > 0) {
    const cleaned = info.customDays
      .map((entry) => ({
        date: entry.date || info.start || new Date().toISOString().slice(0, 10),
        people: Math.max(1, Math.round(entry.people || 0)),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const days = cleaned.length;
    const start = cleaned[0].date;
    const end = cleaned[cleaned.length - 1].date;
    const people = Math.max(...cleaned.map((e) => e.people));
    const personDays = cleaned.reduce((sum, e) => sum + e.people, 0);
    const boundaryDateSummary = `วันที่จัดจริง ${days} วัน: ${cleaned
      .map((e) => `${e.date} (${e.people.toLocaleString()} คน)`)
      .join(", ")}`;

    return {
      days,
      start,
      end,
      people,
      personDays,
      boundaryDateSummary,
    };
  }

  const days = computeDays(info.start, info.end);
  const people = Math.max(1, Math.round(info.people || 0));
  const personDays = people * days;
  const end = info.end || info.start;
  const boundaryDateSummary = `${days} วัน (${info.start} ถึง ${end})`;

  return {
    days,
    start: info.start,
    end,
    people,
    personDays,
    boundaryDateSummary,
  };
}

export function createDefaultState(eventType: EventType = "outdoor_event"): WizardState {
  const today = new Date().toISOString().slice(0, 10);
  const isIndoor = eventType === "indoor_seminar";
  const isCamp = eventType === "overnight_camp";

  return {
    eventType,
    info: {
      name: "",
      organization: "สโมสรนักศึกษาคณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์",
      owner: "",
      venue: isIndoor
        ? "ห้องประชุมคณะวิทยาศาสตร์ ม.อ."
        : "ลานบานบุรี และโรงอาหาร คณะวิทยาศาสตร์ ม.อ.",
      start: today,
      end: today,
      scheduleMode: "continuous",
      customDays: [{ date: today, people: isIndoor ? 100 : 200 }],
      phase: "หลังจัดงาน",
      people: isIndoor ? 100 : 200,
      target: 20,
      reviewer: "",
    },
    measures: {
      onlineReg: true,
      noAC: !isIndoor,
      reducePlastic: true,
      noVinylFoam: true,
      wasteSorting: true,
      walkCampus: !isCamp,
      couponFood: false,
    },
    food: {
      mealsPerDay: isCamp ? 3 : 1,
      tablewareOptions: isIndoor
        ? ["reusable"]
        : ["reusable", "pet_bottles", "plastic_trays", "plastic_cups"],
      vendorSalesCount: null,
      snacksCount: isIndoor ? 100 : 15,
      coffeeCount: 0,
      vegCount: 0,
      petBottles: null,
      petCups: null,
      ppTrays: null,
      ppCutlery: null,
      ppStraws: null,
      foodWasteKg: null,
    },
    energy: {
      eventHours: isCamp ? 10 : 4,
      prepHours: 2,
      powerPresets: isIndoor ? ["indoor_ac_eco"] : ["open_air_av"],
      powerPresetHours: {},
      hasGenerator: false,
      generatorLiters: 0,
      lowEventKwh: null,
      lowPrepKwh: null,
      bauEventKwh: null,
      bauPrepKwh: null,
    },
    travel: {
      travelPreset: isCamp ? "bus_carpool" : "campus_walk",
      pickupCount: isIndoor ? 0 : 1,
      pickupKm: 20,
      hasFlightsOrHotel: isCamp,
      domesticFlightKg: 0,
      hotelStars: 3,
      hotelGuests: isCamp ? 100 : 0,
      hotelNights: isCamp ? 1 : 0,
      carCount: null,
      carKm: null,
      motoCount: null,
      motoKm: null,
      busCount: null,
      busKm: null,
      vanCount: null,
      vanKm: null,
    },
    materials: {
      a4Sheets: 30,
      paperPlates: 0,
      vinylCount: 0,
      futureboardCount: 0,
      foamKg: 0,
      flowersKg: 0,
      reuseDecor: true,
      souvenirsCount: 0,
      generalWasteKg: null,
      recycleWasteKg: null,
    },
    checklistOverrides: {},
    checklistEvidence: {},
  };
}

export const BYENIOR_EXAMPLE_STATE: WizardState = {
  eventType: "outdoor_event",
  info: {
    name: "โครงการปัจฉิมนิเทศนักศึกษาชั้นปีที่ 4 คณะวิทยาศาสตร์ (Byenior: The Last Take in Sci-lywood)",
    organization: "งานพัฒนานักศึกษา คณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์",
    owner: "สโมสรนักศึกษาคณะวิทยาศาสตร์ (นายกรวิชญ์ เกศโร)",
    venue: "ลานบานบุรี และโรงอาหาร คณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์",
    start: "2026-09-27",
    end: "2026-09-27",
    scheduleMode: "continuous",
    customDays: [{ date: "2026-09-27", people: 500 }],
    phase: "หลังจัดงาน",
    people: 500,
    target: 20,
    reviewer: "",
  },
  measures: {
    onlineReg: true,
    noAC: true,
    reducePlastic: true,
    noVinylFoam: true,
    wasteSorting: true,
    walkCampus: true,
    couponFood: true,
  },
  food: {
    mealsPerDay: 1,
    tablewareOptions: ["reusable", "pet_bottles", "plastic_trays", "plastic_cups"],
    vendorSalesCount: null,
    snacksCount: 15,
    coffeeCount: 0,
    vegCount: 0,
    petBottles: 120,
    petCups: 250,
    ppTrays: 50,
    ppCutlery: 250,
    ppStraws: 250,
    foodWasteKg: 25,
  },
  energy: {
    eventHours: 4.5,
    prepHours: 5,
    powerPresets: ["open_air_av"],
    powerPresetHours: {},
    hasGenerator: false,
    generatorLiters: 0,
    lowEventKwh: 72,
    lowPrepKwh: 25,
    bauEventKwh: 350,
    bauPrepKwh: 75,
  },
  travel: {
    travelPreset: "campus_walk",
    pickupCount: 2,
    pickupKm: 20,
    hasFlightsOrHotel: false,
    domesticFlightKg: 0,
    hotelStars: 3,
    hotelGuests: 0,
    hotelNights: 0,
    carCount: 25,
    carKm: 10,
    motoCount: 180,
    motoKm: 4,
    busCount: 0,
    busKm: 0,
    vanCount: 0,
    vanKm: 0,
  },
  materials: {
    a4Sheets: 40,
    paperPlates: 200,
    vinylCount: 0,
    futureboardCount: 0,
    foamKg: 0,
    flowersKg: 0,
    reuseDecor: true,
    souvenirsCount: 20,
    generalWasteKg: 20,
    recycleWasteKg: 18,
  },
  checklistOverrides: {},
  checklistEvidence: {},
};

interface RowNumbers {
  base: number;
  multiplier: number;
  divisor: number;
  assumption: string;
  zeroReason: string;
  evidence: string;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function resolveDerivedValues(state: WizardState) {
  const schedule = resolveSchedule(state.info);
  const days = schedule.days;
  const people = schedule.people;
  const personDays = schedule.personDays;
  const totalMeals = Math.max(0, Math.round(personDays * Math.max(0, state.food.mealsPerDay)));
  const vegMeals = Math.min(totalMeals, Math.max(0, Math.round(state.food.vegCount || 0)));
  const normalMeals = Math.max(0, totalMeals - vegMeals);

  // Tableware & water defaults from multi-select options + optional vendor booths
  const opts = new Set(state.food.tablewareOptions);
  const hasReusable = opts.has("reusable");
  const hasBottles = opts.has("pet_bottles");
  const hasTrays = opts.has("plastic_trays");
  const hasCups = opts.has("plastic_cups");
  const hasVendors = opts.has("vendor_booths");

  const vendorOrders = hasVendors
    ? (state.food.vendorSalesCount ?? Math.round(personDays * 0.5))
    : 0;

  const traySplit = hasReusable && hasTrays ? 0.5 : 1;
  const cupSplit = hasReusable && hasCups ? 0.5 : 1;

  const autoPetBottles = hasBottles
    ? Math.round(personDays * (hasReusable ? 0.3 : 1))
    : 0;
  const autoPetCups =
    (hasCups ? Math.round(totalMeals * cupSplit) : 0) +
    Math.round(vendorOrders * 0.8);
  const autoPpTrays = Math.max(
    0,
    (hasTrays ? Math.round(totalMeals * traySplit) : 0) +
      Math.round(vendorOrders * 0.6) -
      state.materials.paperPlates
  );
  const autoPpCutlery =
    (hasTrays ? Math.round(totalMeals * traySplit) : 0) +
    Math.round(vendorOrders * 0.6);
  const autoPpStraws =
    (hasCups ? Math.round(totalMeals * cupSplit) : 0) +
    Math.round(vendorOrders * 0.8);
  const reusablePlatesCount = hasReusable
    ? Math.round(totalMeals * (hasTrays ? 0.5 : 1))
    : 0;

  const petBottles = state.food.petBottles ?? autoPetBottles;
  const petCups = state.food.petCups ?? autoPetCups;
  const ppTrays = state.food.ppTrays ?? autoPpTrays;
  const ppCutlery = state.food.ppCutlery ?? autoPpCutlery;
  const ppStraws = state.food.ppStraws ?? autoPpStraws;

  const autoFoodWasteLow = round2(
    totalMeals * (state.measures.couponFood ? 0.05 : 0.07) + vendorOrders * 0.03
  );
  const foodWasteLow = state.food.foodWasteKg ?? autoFoodWasteLow;
  const foodWasteBau = round2(Math.max(foodWasteLow, (totalMeals + vendorOrders) * 0.1));

  const bauPetBottles = Math.max(petBottles, personDays);
  const bauPetCups = Math.max(petCups, totalMeals + Math.round(vendorOrders * 0.8));
  const bauPpTrays = Math.max(ppTrays, totalMeals + Math.round(vendorOrders * 0.6));
  const bauPpCutlery = Math.max(ppCutlery, totalMeals + Math.round(vendorOrders * 0.6));
  const bauPpStraws = Math.max(ppStraws, totalMeals + Math.round(vendorOrders * 0.8));

  // Energy kWh (supports multi-select zones with optional per-zone hours)
  const evHrs = Math.max(0, state.energy.eventHours || 0);
  const prepHrs = Math.max(0, state.energy.prepHours || 0);
  const zoneKw: Record<"open_air_av" | "open_air_basic" | "indoor_ac_eco" | "indoor_ac_full", { low: number; bau: number }> = {
    open_air_av: {
      low: Math.max(8, Math.round(people * 0.032)),
      bau: Math.max(35, Math.round(people * 0.155)),
    },
    open_air_basic: {
      low: 6,
      bau: Math.max(25, Math.round(people * 0.14)),
    },
    indoor_ac_eco: {
      low: Math.max(15, Math.round(people * 0.12)),
      bau: Math.max(20, Math.round(people * 0.16)),
    },
    indoor_ac_full: {
      low: Math.max(20, Math.round(people * 0.16)),
      bau: Math.max(20, Math.round(people * 0.16)),
    },
  };

  const activePresets =
    state.energy.powerPresets.length > 0
      ? state.energy.powerPresets
      : (["open_air_basic"] as const);

  let sumLowEventKwh = 0;
  let sumLowKw = 0;
  let sumBauEventKwh = 0;
  let maxBauKw = 0;

  for (const preset of activePresets) {
    const kw = zoneKw[preset];
    const zoneHrs = state.energy.powerPresetHours[preset] ?? evHrs;
    sumLowEventKwh += kw.low * zoneHrs;
    sumLowKw += kw.low;
    sumBauEventKwh += kw.bau * zoneHrs;
    if (kw.bau > maxBauKw) maxBauKw = kw.bau;
  }

  const autoLowEventKwh = round2(sumLowEventKwh);
  const autoBauEventKwh = round2(Math.max(autoLowEventKwh, sumBauEventKwh));
  const lowEventKwh = state.energy.lowEventKwh ?? autoLowEventKwh;
  const lowPrepKwh = state.energy.lowPrepKwh ?? round2(Math.max(3, sumLowKw * 0.3) * prepHrs);
  const bauEventKwh = state.energy.bauEventKwh ?? autoBauEventKwh;
  const bauPrepKwh = state.energy.bauPrepKwh ?? round2(Math.max(5, maxBauKw * 0.22) * prepHrs);

  // Travel (for daily non-overnight commutes, scale across personDays; for 1-day events personDays === people)
  const commutePeople = state.travel.hasFlightsOrHotel ? people : personDays;
  let autoCarCount = 0;
  let autoCarKm = 10;
  let autoMotoCount = 0;
  let autoMotoKm = 4;
  let autoBusCount = 0;
  let autoBusKm = 0;
  let autoVanCount = 0;
  let autoVanKm = 0;

  if (state.travel.travelPreset === "campus_walk") {
    autoCarCount = Math.round(commutePeople * 0.05);
    autoCarKm = 10;
    autoMotoCount = Math.round(commutePeople * 0.36);
    autoMotoKm = 4;
  } else if (state.travel.travelPreset === "campus_moto") {
    autoCarCount = Math.round(commutePeople * 0.06);
    autoCarKm = 10;
    autoMotoCount = Math.round(commutePeople * 0.55);
    autoMotoKm = 6;
  } else if (state.travel.travelPreset === "city_commute") {
    autoCarCount = Math.round(commutePeople * 0.2);
    autoCarKm = 16;
    autoMotoCount = Math.round(commutePeople * 0.35);
    autoMotoKm = 10;
  } else {
    // bus_carpool
    autoBusCount = Math.max(1, Math.ceil(people / 40));
    autoBusKm = 120;
    autoCarCount = Math.round(people * 0.04);
    autoCarKm = 40;
  }

  const carCount = state.travel.carCount ?? autoCarCount;
  const carKm = state.travel.carKm ?? autoCarKm;
  const motoCount = state.travel.motoCount ?? autoMotoCount;
  const motoKm = state.travel.motoKm ?? autoMotoKm;
  const busCount = state.travel.busCount ?? autoBusCount;
  const busKm = state.travel.busKm ?? autoBusKm;
  const vanCount = state.travel.vanCount ?? autoVanCount;
  const vanKm = state.travel.vanKm ?? autoVanKm;

  const bauCarCount = Math.max(carCount, Math.round(commutePeople * 0.14));
  const bauCarKm = Math.max(carKm, 12);
  const bauMotoCount = Math.max(motoCount, Math.round(commutePeople * 0.6));
  const bauMotoKm = Math.max(motoKm, 8);

  // Waste
  const autoGeneralLow = round2(personDays * (state.measures.wasteSorting ? 0.04 : 0.08));
  const autoRecycleLow = state.measures.wasteSorting ? round2(personDays * 0.036) : 0;
  const generalWasteLow = state.materials.generalWasteKg ?? autoGeneralLow;
  const recycleWasteLow = state.materials.recycleWasteKg ?? autoRecycleLow;
  const generalWasteBau = round2(Math.max(generalWasteLow + recycleWasteLow, personDays * 0.09));

  return {
    days,
    people,
    personDays,
    totalMeals,
    vegMeals,
    normalMeals,
    petBottles,
    petCups,
    ppTrays,
    ppCutlery,
    ppStraws,
    bauPetBottles,
    bauPetCups,
    bauPpTrays,
    bauPpCutlery,
    bauPpStraws,
    vendorOrders,
    reusablePlatesCount,
    foodWasteLow,
    foodWasteBau,
    lowEventKwh,
    lowPrepKwh,
    bauEventKwh,
    bauPrepKwh,
    carCount,
    carKm,
    motoCount,
    motoKm,
    busCount,
    busKm,
    vanCount,
    vanKm,
    bauCarCount,
    bauCarKm,
    bauMotoCount,
    bauMotoKm,
    generalWasteLow,
    recycleWasteLow,
    generalWasteBau,
  };
}

export function buildSciPsuJson(state: WizardState): SciPsuExportJson {
  const schedule = resolveSchedule(state.info);
  const d = resolveDerivedValues(state);
  const orgOwner = state.info.owner || state.info.organization || "คณะผู้จัดงาน";

  const lowSpec: Record<string, RowNumbers> = {
    ACT001: {
      base: d.normalMeals,
      multiplier: 1,
      divisor: 1,
      assumption: `อาหารปกติ/ฮาลาลสำหรับผู้เข้าร่วม ${d.people} คน (${d.normalMeals} มื้อ)`,
      zeroReason: d.normalMeals === 0 ? "ไม่มีมื้ออาหารปกติในงานนี้" : "",
      evidence: "สรุปยอดอาหารและใบลงทะเบียน",
    },
    ACT002: {
      base: d.vegMeals,
      multiplier: 1,
      divisor: 1,
      assumption: `อาหารมังสวิรัติ ${d.vegMeals} มื้อ`,
      zeroReason: d.vegMeals === 0 ? "ไม่มีเมนูมังสวิรัติแยกต่างหาก (รวมใน ACT001 แล้ว)" : "",
      evidence: d.vegMeals > 0 ? "รายการอาหารมังสวิรัติ" : "",
    },
    ACT003: {
      base: state.food.snacksCount,
      multiplier: 1,
      divisor: 1,
      assumption: `อาหารว่าง ${state.food.snacksCount} ชุด (กรุณาเลือก EF ชนิดอาหารว่างในหน้าเว็บ SciPSU)`,
      zeroReason: state.food.snacksCount === 0 ? "ไม่มีการจัดเลี้ยงอาหารว่าง" : "",
      evidence: state.food.snacksCount > 0 ? "รายการจัดซื้ออาหารว่าง" : "",
    },
    ACT003_2: { base: 0, multiplier: 1, divisor: 1, assumption: "", zeroReason: "ไม่มีรายการอาหารว่างเพิ่มเติม", evidence: "" },
    ACT003_3: { base: 0, multiplier: 1, divisor: 1, assumption: "", zeroReason: "ไม่มีรายการอาหารว่างเพิ่มเติม", evidence: "" },
    ACT004: {
      base: state.food.coffeeCount,
      multiplier: 1,
      divisor: 1,
      assumption: `กาแฟใส่นม ${state.food.coffeeCount} แก้ว`,
      zeroReason: state.food.coffeeCount === 0 ? "ไม่มีบริการกาแฟใส่นมในงาน" : "",
      evidence: state.food.coffeeCount > 0 ? "บันทึกการเบิกจ่ายเครื่องดื่ม" : "",
    },
    ACT005: { base: 0, multiplier: 1, divisor: 1, assumption: "", zeroReason: "ไม่มีเครื่องดื่มอื่นนอกเหนือจากรายการหลัก", evidence: "" },
    ACT006: {
      base: d.petBottles,
      multiplier: 1,
      divisor: 1,
      assumption: `ขวดน้ำ PET 600 ml จำนวน ${d.petBottles} ขวด`,
      zeroReason: d.petBottles === 0 ? "งดแจกขวดน้ำพลาสติก (ใช้ตู้กดน้ำ/เหยือก/แก้วส่วนตัว)" : "",
      evidence: d.petBottles > 0 ? "บันทึกการเบิกจ่ายน้ำดื่ม" : "",
    },
    ACT007: {
      base: d.petCups,
      multiplier: 1,
      divisor: 1,
      assumption: `แก้วพลาสติก PET จำนวน ${d.petCups} แก้ว`,
      zeroReason: d.petCups === 0 ? "งดใช้แก้วพลาสติกแบบใช้แล้วทิ้ง" : "",
      evidence: d.petCups > 0 ? "สรุปภาชนะวันงาน" : "",
    },
    ACT008: {
      base: d.ppTrays,
      multiplier: 1,
      divisor: 1,
      assumption: `กล่อง/ถาดอาหารพลาสติก PP จำนวน ${d.ppTrays} ชุด`,
      zeroReason: d.ppTrays === 0 ? "ใช้ภาชนะใช้ซ้ำ/จานโรงอาหารหรือจานกระดาษทั้งหมด" : "",
      evidence: d.ppTrays > 0 ? "สรุปภาชนะวันงาน" : "",
    },
    ACT009: {
      base: d.ppCutlery,
      multiplier: 1,
      divisor: 1,
      assumption: `ช้อนส้อมพลาสติก PP จำนวน ${d.ppCutlery} คู่`,
      zeroReason: d.ppCutlery === 0 ? "ใช้ช้อนส้อมสเตนเลส/ใช้ซ้ำทั้งหมด" : "",
      evidence: d.ppCutlery > 0 ? "สรุปภาชนะวันงาน" : "",
    },
    ACT010: {
      base: d.ppStraws,
      multiplier: 1,
      divisor: 1,
      assumption: `หลอดพลาสติก PP จำนวน ${d.ppStraws} หลอด`,
      zeroReason: d.ppStraws === 0 ? "งดใช้หลอดพลาสติก" : "",
      evidence: d.ppStraws > 0 ? "สรุปภาชนะวันงาน" : "",
    },
    ACT011: {
      base: 0,
      multiplier: 1,
      divisor: 1,
      assumption: "",
      zeroReason: "ใช้จานชามเดิมที่มีอยู่แล้วในคณะ/โรงอาหาร ไม่มีการผลิตใหม่ และนับค่าน้ำล้างใน ACT013 แล้ว",
      evidence: "",
    },
    ACT012: {
      base: 0,
      multiplier: 1,
      divisor: 1,
      assumption: "",
      zeroReason: "ล้างภาชนะด้วยมือ ไม่ใช้เครื่องล้างจานไฟฟ้า",
      evidence: "",
    },
    ACT013: {
      base: d.reusablePlatesCount > 0 ? round2(d.reusablePlatesCount * 0.002) : 0,
      multiplier: 1,
      divisor: 1,
      assumption: `ล้างภาชนะใช้ซ้ำ ${d.reusablePlatesCount} ชุด × 2 ลิตร/ชุด = ${round2(d.reusablePlatesCount * 0.002)} m³`,
      zeroReason: d.reusablePlatesCount === 0 ? "ไม่มีการล้างภาชนะใช้ซ้ำในงาน" : "",
      evidence: d.reusablePlatesCount > 0 ? "ประมาณการน้ำล้างภาชนะ" : "",
    },
    ACT014: {
      base: d.foodWasteLow,
      multiplier: 1,
      divisor: 1,
      assumption: `ขยะอาหารประมาณ ${d.foodWasteLow} กก. (กรุณาเลือก EF วิธีกำจัดขยะอาหารในเว็บ SciPSU)`,
      zeroReason: d.foodWasteLow === 0 ? "ไม่มีขยะอาหารเหลือทิ้ง" : "",
      evidence: d.foodWasteLow > 0 ? "บันทึกน้ำหนักขยะอาหาร" : "",
    },

    ACT021: {
      base: d.lowEventKwh,
      multiplier: 1,
      divisor: 1,
      assumption: `ไฟฟ้าระหว่างจัดงาน ${state.energy.eventHours} ชม. = ${d.lowEventKwh} kWh`,
      zeroReason: d.lowEventKwh === 0 ? "ไม่มีการใช้ไฟฟ้า" : "",
      evidence: "กำหนดการและรายการอุปกรณ์ไฟฟ้า",
    },
    ACT022: {
      base: d.lowPrepKwh,
      multiplier: 1,
      divisor: 1,
      assumption: `ไฟฟ้าเตรียมงานและรื้อถอน ${state.energy.prepHours} ชม. = ${d.lowPrepKwh} kWh`,
      zeroReason: d.lowPrepKwh === 0 ? "ไม่มีการใช้ไฟฟ้าช่วงเตรียมงาน/รื้อถอน" : "",
      evidence: "ตารางเตรียมงานและรื้อถอน",
    },
    ACT023: {
      base: state.energy.hasGenerator ? state.energy.generatorLiters : 0,
      multiplier: 1,
      divisor: 1,
      assumption: state.energy.hasGenerator ? `เชื้อเพลิงเครื่องปั่นไฟ ${state.energy.generatorLiters} ลิตร (เลือก EF ในเว็บ)` : "",
      zeroReason: state.energy.hasGenerator && state.energy.generatorLiters > 0 ? "" : "ใช้ไฟฟ้าจากระบบจำหน่ายของคณะ ไม่ใช้เครื่องปั่นไฟ",
      evidence: state.energy.hasGenerator ? "บิลค่าน้ำมันเครื่องปั่นไฟ" : "",
    },

    ACT029: {
      base: d.carKm,
      multiplier: d.carCount || 1,
      divisor: 12,
      assumption: d.carCount > 0 ? `รถยนต์ส่วนบุคคล ${d.carCount} คัน ไป-กลับเฉลี่ย ${d.carKm} กม. (12 กม./ลิตร)` : "",
      zeroReason: d.carCount === 0 || d.carKm === 0 ? "ไม่มีผู้เดินทางด้วยรถยนต์ส่วนบุคคล" : "",
      evidence: d.carCount > 0 ? "สำรวจการเดินทางผู้เข้าร่วม" : "",
    },
    ACT030: {
      base: state.travel.pickupCount > 0 ? state.travel.pickupKm : 0,
      multiplier: state.travel.pickupCount > 0 ? state.travel.pickupCount : 1,
      divisor: 10,
      assumption: state.travel.pickupCount > 0 ? `รถกระบะขนอุปกรณ์ ${state.travel.pickupCount} คัน ไป-กลับ ${state.travel.pickupKm} กม. (10 กม./ลิตร)` : "",
      zeroReason: state.travel.pickupCount === 0 ? "ไม่มีรถกระบะขนส่งอุปกรณ์" : "",
      evidence: state.travel.pickupCount > 0 ? "บันทึกการขนส่งอุปกรณ์" : "",
    },
    ACT031: {
      base: d.busCount > 0 ? d.busKm : 0,
      multiplier: d.busCount > 0 ? d.busCount : 1,
      divisor: 4,
      assumption: d.busCount > 0 ? `รถบัส ${d.busCount} คัน ไป-กลับ ${d.busKm} กม. (4 กม./ลิตร)` : "",
      zeroReason: d.busCount === 0 ? "ไม่มีการใช้รถโดยสาร/รถบัส" : "",
      evidence: d.busCount > 0 ? "ใบจ้างเหมารถบัส" : "",
    },
    ACT032: {
      base: d.vanCount > 0 ? d.vanKm : 0,
      multiplier: d.vanCount > 0 ? d.vanCount : 1,
      divisor: 9,
      assumption: d.vanCount > 0 ? `รถตู้ ${d.vanCount} คัน ไป-กลับ ${d.vanKm} กม. (9 กม./ลิตร)` : "",
      zeroReason: d.vanCount === 0 ? "ไม่มีการใช้รถตู้" : "",
      evidence: d.vanCount > 0 ? "บันทึกการใช้รถตู้" : "",
    },
    ACT033: {
      base: d.motoCount > 0 ? d.motoKm : 0,
      multiplier: d.motoCount > 0 ? d.motoCount : 1,
      divisor: 40,
      assumption: d.motoCount > 0 ? `จักรยานยนต์ ${d.motoCount} คัน ไป-กลับเฉลี่ย ${d.motoKm} กม. (40 กม./ลิตร)` : "",
      zeroReason: d.motoCount === 0 ? "ไม่มีการเดินทางด้วยจักรยานยนต์" : "",
      evidence: d.motoCount > 0 ? "สำรวจการเดินทางผู้เข้าร่วม" : "",
    },
    ACT034: { base: 0, multiplier: 1, divisor: 1, assumption: "", zeroReason: "ไม่มีข้อมูลการใช้รถไฟฟ้า EV ในงานนี้", evidence: "" },
    ACT035: {
      base: state.travel.hasFlightsOrHotel ? state.travel.domesticFlightKg : 0,
      multiplier: 1,
      divisor: 1,
      assumption: state.travel.hasFlightsOrHotel && state.travel.domesticFlightKg > 0 ? `ค่า kgCO2e เที่ยวบินในประเทศจากเครื่องมือคำนวณ` : "",
      zeroReason: !state.travel.hasFlightsOrHotel || state.travel.domesticFlightKg === 0 ? "ไม่มีผู้เดินทางด้วยเที่ยวบินในประเทศ" : "",
      evidence: state.travel.domesticFlightKg > 0 ? "รายงานคำนวณเที่ยวบิน" : "",
    },
    ACT036: { base: 0, multiplier: 1, divisor: 1, assumption: "", zeroReason: "ไม่มีผู้เดินทางด้วยเที่ยวบินระหว่างประเทศ", evidence: "" },
    ACT037: {
      base: state.travel.hasFlightsOrHotel && state.travel.hotelStars === 1 ? state.travel.hotelGuests : 0,
      multiplier: state.travel.hasFlightsOrHotel && state.travel.hotelStars === 1 ? Math.max(1, state.travel.hotelNights) : 1,
      divisor: 1,
      assumption: state.travel.hotelStars === 1 && state.travel.hotelGuests > 0 ? `ที่พัก 1-2 ดาว ${state.travel.hotelGuests} คน × ${state.travel.hotelNights} คืน` : "",
      zeroReason: !(state.travel.hasFlightsOrHotel && state.travel.hotelStars === 1 && state.travel.hotelGuests > 0) ? "ไม่มีการเข้าพักที่พัก 1–2 ดาว" : "",
      evidence: "",
    },
    ACT038: {
      base: state.travel.hasFlightsOrHotel && state.travel.hotelStars === 3 ? state.travel.hotelGuests : 0,
      multiplier: state.travel.hasFlightsOrHotel && state.travel.hotelStars === 3 ? Math.max(1, state.travel.hotelNights) : 1,
      divisor: 1,
      assumption: state.travel.hotelStars === 3 && state.travel.hotelGuests > 0 ? `ที่พัก 3 ดาว ${state.travel.hotelGuests} คน × ${state.travel.hotelNights} คืน` : "",
      zeroReason: !(state.travel.hasFlightsOrHotel && state.travel.hotelStars === 3 && state.travel.hotelGuests > 0) ? "ไม่มีการเข้าพักที่พัก 3 ดาว" : "",
      evidence: "",
    },
    ACT039: {
      base: state.travel.hasFlightsOrHotel && state.travel.hotelStars === 4 ? state.travel.hotelGuests : 0,
      multiplier: state.travel.hasFlightsOrHotel && state.travel.hotelStars === 4 ? Math.max(1, state.travel.hotelNights) : 1,
      divisor: 1,
      assumption: state.travel.hotelStars === 4 && state.travel.hotelGuests > 0 ? `ที่พัก 4 ดาว ${state.travel.hotelGuests} คน × ${state.travel.hotelNights} คืน` : "",
      zeroReason: !(state.travel.hasFlightsOrHotel && state.travel.hotelStars === 4 && state.travel.hotelGuests > 0) ? "ไม่มีการเข้าพักที่พัก 4 ดาว" : "",
      evidence: "",
    },
    ACT040: {
      base: state.travel.hasFlightsOrHotel && state.travel.hotelStars === 5 ? state.travel.hotelGuests : 0,
      multiplier: state.travel.hasFlightsOrHotel && state.travel.hotelStars === 5 ? Math.max(1, state.travel.hotelNights) : 1,
      divisor: 1,
      assumption: state.travel.hotelStars === 5 && state.travel.hotelGuests > 0 ? `ที่พัก 5 ดาว ${state.travel.hotelGuests} คน × ${state.travel.hotelNights} คืน` : "",
      zeroReason: !(state.travel.hasFlightsOrHotel && state.travel.hotelStars === 5 && state.travel.hotelGuests > 0) ? "ไม่มีการเข้าพักที่พัก 5 ดาว" : "",
      evidence: "",
    },
    ACT041: { base: 0, multiplier: 1, divisor: 1, assumption: "", zeroReason: "การขนส่งวัสดุและอุปกรณ์นับรวมใน ACT030 แล้ว เพื่อไม่ให้นับซ้ำ", evidence: "" },

    ACT049: {
      base: state.materials.a4Sheets,
      multiplier: 1,
      divisor: 1,
      assumption: `กระดาษ A4 จำนวน ${state.materials.a4Sheets} แผ่น`,
      zeroReason: state.materials.a4Sheets === 0 ? "ไม่ใช้กระดาษ A4 (ใช้ระบบดิจิทัล 100%)" : "",
      evidence: "ระบบลงทะเบียนและกำหนดการออนไลน์",
    },
    ACT050: {
      base: state.materials.paperPlates,
      multiplier: state.materials.paperPlates > 0 ? 15 : 1,
      divisor: state.materials.paperPlates > 0 ? 1000 : 1,
      assumption: state.materials.paperPlates > 0 ? `จานกระดาษ ${state.materials.paperPlates} ใบ × 15 กรัม/ใบ ÷ 1,000` : "",
      zeroReason: state.materials.paperPlates === 0 ? "ไม่มีการใช้กระดาษชนิดอื่น" : "",
      evidence: state.materials.paperPlates > 0 ? "สต็อกจานกระดาษ" : "",
    },

    ACT056: {
      base: state.materials.vinylCount,
      multiplier: state.materials.vinylCount > 0 ? 3500 : 1,
      divisor: state.materials.vinylCount > 0 ? 1000 : 1,
      assumption: state.materials.vinylCount > 0 ? `ป้ายไวนิล ${state.materials.vinylCount} ผืน (~3.5 กก./ผืน)` : "",
      zeroReason: state.materials.vinylCount === 0 ? "ไม่ผลิตป้ายไวนิล PVC ใช้จอ LED/โปรเจกเตอร์และสื่อออนไลน์แทน" : "",
      evidence: "",
    },
    ACT057: {
      base: state.materials.futureboardCount,
      multiplier: state.materials.futureboardCount > 0 ? 800 : 1,
      divisor: state.materials.futureboardCount > 0 ? 1000 : 1,
      assumption: state.materials.futureboardCount > 0 ? `ฟิวเจอร์บอร์ด ${state.materials.futureboardCount} แผ่น (~800 กรัม/แผ่น)` : "",
      zeroReason: state.materials.futureboardCount === 0 ? "ไม่ใช้ฟิวเจอร์บอร์ด PP" : "",
      evidence: "",
    },
    ACT058: {
      base: state.materials.foamKg,
      multiplier: 1,
      divisor: 1,
      assumption: state.materials.foamKg > 0 ? `โฟมตกแต่ง ${state.materials.foamKg} กก.` : "",
      zeroReason: state.materials.foamKg === 0 ? "งดใช้โฟม PU ตกแต่งทั้งหมด" : "",
      evidence: "",
    },
    ACT059: {
      base: state.materials.flowersKg,
      multiplier: 1,
      divisor: 1,
      assumption: state.materials.flowersKg > 0 ? `ดอกไม้สด ${state.materials.flowersKg} กก.` : "",
      zeroReason: state.materials.flowersKg === 0 ? "งดใช้ไม้ตัดดอกและดอกไม้สด" : "",
      evidence: "",
    },
    ACT060: {
      base: 0,
      multiplier: 1,
      divisor: 1,
      assumption: "",
      zeroReason: state.materials.reuseDecor
        ? "ใช้อุปกรณ์ตกแต่งเดิมของคณะและสโมสรที่นำมาใช้ซ้ำได้หลายครั้ง ไม่มีการผลิตใหม่"
        : "ไม่มีของตกแต่งใช้ซ้ำเพิ่มเติม",
      evidence: "",
    },
    ACT061: {
      base: state.materials.souvenirsCount,
      multiplier: 1,
      divisor: 1,
      assumption: state.materials.souvenirsCount > 0 ? `ของที่ระลึก/รางวัล ${state.materials.souvenirsCount} ชิ้น (เลือก EF ในหน้าเว็บ SciPSU)` : "",
      zeroReason: state.materials.souvenirsCount === 0 ? "ไม่มีการแจกของที่ระลึก" : "",
      evidence: state.materials.souvenirsCount > 0 ? "รายการจัดซื้อของที่ระลึก" : "",
    },
    ACT061_2: { base: 0, multiplier: 1, divisor: 1, assumption: "", zeroReason: "ไม่มีรายการของที่ระลึกเพิ่มเติม", evidence: "" },
    ACT061_3: { base: 0, multiplier: 1, divisor: 1, assumption: "", zeroReason: "ไม่มีรายการของที่ระลึกเพิ่มเติม", evidence: "" },
    ACT062: {
      base: d.personDays,
      multiplier: 10,
      divisor: 1000,
      assumption: `น้ำประปาอุปโภคทั่วไป ${d.personDays} คน-วัน × 10 ลิตร/คน-วัน ÷ 1,000 = ${round2(d.personDays * 0.01)} m³`,
      zeroReason: "",
      evidence: "ยอดผู้เข้าร่วมงาน",
    },
    ACT063: {
      base: d.personDays,
      multiplier: 1,
      divisor: 1,
      assumption: `น้ำเสียจากการใช้ห้องน้ำ ${d.personDays} คน-วัน`,
      zeroReason: "",
      evidence: "ยอดผู้เข้าร่วมงาน",
    },
    ACT064: {
      base: d.generalWasteLow,
      multiplier: 1,
      divisor: 1,
      assumption: `ขยะทั่วไป ${d.generalWasteLow} กก. (กรุณาเลือก EF วิธีกำจัดจริงในหน้าเว็บ SciPSU)`,
      zeroReason: d.generalWasteLow === 0 ? "ไม่มีขยะทั่วไปตกค้าง" : "",
      evidence: "บันทึกน้ำหนักขยะวันงาน",
    },
    ACT065: {
      base: d.recycleWasteLow,
      multiplier: 1,
      divisor: 1,
      assumption: `ขยะส่งรีไซเคิล ${d.recycleWasteLow} กก. (กรุณาเลือก EF รีไซเคิลในหน้าเว็บ SciPSU)`,
      zeroReason: d.recycleWasteLow === 0 ? "ไม่มีขยะที่คัดแยกส่งรีไซเคิล" : "",
      evidence: d.recycleWasteLow > 0 ? "จุดคัดแยกขยะรีไซเคิล" : "",
    },
  };

  // BAU baseline for comparison
  const bauSpec: Record<string, RowNumbers> = {
    ...lowSpec,
    ACT006: { base: d.bauPetBottles, multiplier: 1, divisor: 1, assumption: `กรณีฐาน: แจกน้ำดื่มขวด PET ครบทุกคน ${d.bauPetBottles} ขวด`, zeroReason: "", evidence: "สมมติฐานการจัดงานปกติ" },
    ACT007: { base: d.bauPetCups, multiplier: 1, divisor: 1, assumption: `กรณีฐาน: ใช้แก้วพลาสติก PET ${d.bauPetCups} แก้ว`, zeroReason: d.bauPetCups === 0 ? "ไม่มีแก้วเครื่องดื่ม" : "", evidence: "สมมติฐานการจัดงานปกติ" },
    ACT008: { base: d.bauPpTrays, multiplier: 1, divisor: 1, assumption: `กรณีฐาน: ใช้ถาด/กล่องอาหารพลาสติก PP ${d.bauPpTrays} ชุด`, zeroReason: d.bauPpTrays === 0 ? "ไม่มีมื้ออาหาร" : "", evidence: "สมมติฐานการจัดงานปกติ" },
    ACT009: { base: d.bauPpCutlery, multiplier: 1, divisor: 1, assumption: `กรณีฐาน: ใช้ช้อนส้อมพลาสติก PP ${d.bauPpCutlery} คู่`, zeroReason: d.bauPpCutlery === 0 ? "ไม่มีมื้ออาหาร" : "", evidence: "สมมติฐานการจัดงานปกติ" },
    ACT010: { base: d.bauPpStraws, multiplier: 1, divisor: 1, assumption: `กรณีฐาน: ใช้หลอดพลาสติก PP ${d.bauPpStraws} หลอด`, zeroReason: d.bauPpStraws === 0 ? "ไม่มีเครื่องดื่ม" : "", evidence: "สมมติฐานการจัดงานปกติ" },
    ACT013: { base: 0, multiplier: 1, divisor: 1, assumption: "", zeroReason: "กรณีฐานใช้ภาชนะใช้แล้วทิ้งทั้งหมด ไม่มีการล้างจาน", evidence: "" },
    ACT014: { base: d.foodWasteBau, multiplier: 1, divisor: 1, assumption: `กรณีฐาน: ขยะอาหารเฉลี่ย 0.10 กก./มื้อ = ${d.foodWasteBau} กก.`, zeroReason: d.foodWasteBau === 0 ? "ไม่มีมื้ออาหาร" : "", evidence: "ค่ามาตรฐานขยะอาหาร" },
    ACT021: { base: d.bauEventKwh, multiplier: 1, divisor: 1, assumption: `กรณีฐาน: จัดในห้องประชุมติดแอร์เต็มกำลัง ${state.energy.eventHours} ชม. = ${d.bauEventKwh} kWh`, zeroReason: d.bauEventKwh === 0 ? "ไม่มีการใช้ไฟฟ้า" : "", evidence: "ค่าเปรียบเทียบห้องแอร์ปกติ" },
    ACT022: { base: d.bauPrepKwh, multiplier: 1, divisor: 1, assumption: `กรณีฐาน: เปิดแอร์และไฟช่วงเตรียมงาน/รื้อถอน ${state.energy.prepHours} ชม. = ${d.bauPrepKwh} kWh`, zeroReason: d.bauPrepKwh === 0 ? "ไม่มีการใช้ไฟฟ้าเตรียมงาน" : "", evidence: "ค่าเปรียบเทียบห้องแอร์ปกติ" },
    ACT029: { base: d.bauCarKm, multiplier: Math.max(1, d.bauCarCount), divisor: 12, assumption: `กรณีฐาน: รถยนต์ส่วนบุคคล ${d.bauCarCount} คัน ไป-กลับ ${d.bauCarKm} กม.`, zeroReason: d.bauCarCount === 0 ? "ไม่มีรถยนต์" : "", evidence: "สมมติฐานจัดงานแบบปกติ" },
    ACT033: { base: d.bauMotoKm, multiplier: Math.max(1, d.bauMotoCount), divisor: 40, assumption: `กรณีฐาน: จักรยานยนต์ ${d.bauMotoCount} คัน ไป-กลับ ${d.bauMotoKm} กม.`, zeroReason: d.bauMotoCount === 0 ? "ไม่มีจักรยานยนต์" : "", evidence: "สมมติฐานจัดงานแบบปกติ" },
    ACT049: { base: d.personDays * 2, multiplier: 1, divisor: 1, assumption: `กรณีฐาน: พิมพ์เอกสาร/กำหนดการ/แบบประเมินคนละ 2 แผ่น = ${d.personDays * 2} แผ่น`, zeroReason: "", evidence: "สมมติฐานไม่ใช้ระบบออนไลน์" },
    ACT050: { base: 0, multiplier: 1, divisor: 1, assumption: "", zeroReason: "กรณีฐานใช้ถาดพลาสติก PP ใน ACT008", evidence: "" },
    ACT056: { base: 2, multiplier: 4000, divisor: 1000, assumption: "กรณีฐาน: ป้ายไวนิลแบ็กดรอป 2 ผืน (8 กก.)", zeroReason: "", evidence: "สมมติฐานการจัดงานปกติ" },
    ACT057: { base: 8, multiplier: 800, divisor: 1000, assumption: "กรณีฐาน: ฟิวเจอร์บอร์ดป้ายบอกทาง/พร็อพ 8 แผ่น (6.4 กก.)", zeroReason: "", evidence: "สมมติฐานการจัดงานปกติ" },
    ACT058: { base: 2, multiplier: 1, divisor: 1, assumption: "กรณีฐาน: โฟมตกแต่ง 2 กก.", zeroReason: "", evidence: "สมมติฐานการจัดงานปกติ" },
    ACT059: { base: 3, multiplier: 1, divisor: 1, assumption: "กรณีฐาน: ดอกไม้สดตกแต่ง 3 กก.", zeroReason: "", evidence: "สมมติฐานการจัดงานปกติ" },
    ACT064: { base: d.generalWasteBau, multiplier: 1, divisor: 1, assumption: `กรณีฐาน: ขยะทั่วไปรวมไม่คัดแยก ${d.generalWasteBau} กก.`, zeroReason: "", evidence: "สมมติฐานไม่คัดแยกขยะ" },
    ACT065: { base: 0, multiplier: 1, divisor: 1, assumption: "", zeroReason: "กรณีฐานไม่มีการคัดแยกขยะส่งรีไซเคิล", evidence: "" },
  };

  const buildRows = (
    specMap: Record<string, RowNumbers>,
    efOverrides?: Record<string, string>
  ): SciPsuActivityRow[] =>
    ACTIVITY_TEMPLATES.map((tpl) => {
      const s = specMap[tpl.id] ?? {
        base: 0,
        multiplier: 1,
        divisor: 1,
        assumption: "",
        zeroReason: "ไม่มีกิจกรรมนี้ในโครงการ",
        evidence: "",
      };
      const zeroReason = s.base === 0 ? s.zeroReason || "ไม่มีกิจกรรมนี้ในโครงการ" : s.zeroReason;
      return {
        id: tpl.id,
        name: tpl.name,
        category: tpl.category,
        hint: tpl.hint,
        efId: efOverrides?.[tpl.id] ?? tpl.efId,
        include: true,
        base: s.base,
        multiplier: s.multiplier > 0 ? s.multiplier : 1,
        divisor: s.divisor > 0 ? s.divisor : 1,
        assumption: s.assumption,
        evidence: s.evidence,
        zeroReason,
        baseUnit: "",
        iconKey: "",
      };
    });

  const autoChecklist: Record<number, { status: ChecklistStatus; note: string }> = {
    1: { status: state.measures.onlineReg ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: state.measures.onlineReg ? "เปิดลงทะเบียนและประชาสัมพันธ์ออนไลน์" : "" },
    2: { status: state.measures.onlineReg ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: "ประชาสัมพันธ์แนวทางการจัดงานอย่างยั่งยืน" },
    3: { status: "ไม่เกี่ยวข้อง", note: "จัดภายในพื้นที่คณะวิทยาศาสตร์ ม.อ." },
    4: { status: state.measures.walkCampus ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: "อยู่ในมหาวิทยาลัย ใกล้หอพักและรถราง ม.อ." },
    5: { status: "ทำแล้ว", note: "สถานที่ชั้นล่าง/ลานเข้าถึงได้ทุกคน" },
    6: {
      status: state.energy.powerPresets.includes("indoor_ac_eco")
        ? "ทำแล้ว"
        : state.energy.powerPresets.includes("indoor_ac_full")
        ? "ยังไม่ได้ทำ"
        : "ไม่เกี่ยวข้อง",
      note: state.energy.powerPresets.includes("indoor_ac_eco")
        ? "ตั้งอุณหภูมิแอร์ไม่ต่ำกว่า 25°C"
        : state.energy.powerPresets.includes("indoor_ac_full")
        ? "ใช้ห้องประชุมติดแอร์เต็มกำลัง"
        : "จัดพื้นที่เปิดโล่ง ไม่ได้ใช้แอร์",
    },
    7: { status: state.measures.noVinylFoam ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: "ลดของตกแต่งที่ไม่จำเป็น" },
    8: { status: state.materials.foamKg === 0 && state.materials.flowersKg === 0 ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: "งดใช้โฟมและดอกไม้สด" },
    9: { status: state.materials.reuseDecor ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: "ใช้วัสดุตกแต่งที่นำกลับมาใช้ซ้ำได้" },
    10: { status: d.petBottles === 0 ? "ทำแล้ว" : state.measures.reducePlastic ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: d.petBottles === 0 ? "งดขวดน้ำพลาสติกทั้งหมด" : "ลดการแจกขวดน้ำพลาสติก" },
    11: { status: "ทำแล้ว", note: "งดใช้น้ำตาล/ครีม/ซอสแบบซองย่อย" },
    12: { status: d.ppStraws === 0 ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: d.ppStraws === 0 ? "งดใช้หลอดพลาสติก" : "ใช้หลอดพลาสติกบางส่วน" },
    13: { status: state.measures.couponFood ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: "เตรียมอาหารพอดีจำนวนผู้ร่วมงาน" },
    14: { status: "ไม่เกี่ยวข้อง", note: "ใช้อาหารในโรงอาหาร/ร้านค้าทั่วไป" },
    15: { status: "ไม่เกี่ยวข้อง", note: "จัดเตรียมตามจำนวนคน ไม่มีอาหารเหลือบริจาค" },
    16: { status: state.measures.wasteSorting ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: state.measures.wasteSorting ? "คัดแยกขยะทั่วไปและรีไซเคิล" : "" },
    17: { status: state.measures.onlineReg ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: "ลงทะเบียนออนไลน์ลดกระดาษ" },
    18: { status: state.materials.a4Sheets <= 100 ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: `ใช้กระดาษ A4 เฉพาะที่จำเป็น (${state.materials.a4Sheets} แผ่น)` },
    19: { status: state.measures.onlineReg ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: "ยืนยันตัวตนออนไลน์แทนบัตรคล้องคอใช้แล้วทิ้ง" },
    20: { status: state.materials.souvenirsCount === 0 ? "ไม่เกี่ยวข้อง" : "ยังไม่ได้ทำ", note: state.materials.souvenirsCount === 0 ? "ไม่มีการแจกของที่ระลึก" : "ตรวจสอบแหล่งผลิตของที่ระลึกเพิ่มเติม" },
    21: { status: "ไม่เกี่ยวข้อง", note: "กิจกรรมภายในคณะวิทยาศาสตร์" },
    22: { status: state.travel.travelPreset === "bus_carpool" ? "ทำแล้ว" : "ไม่เกี่ยวข้อง", note: state.travel.travelPreset === "bus_carpool" ? "เดินทางร่วมกันด้วยรถบัส/รถตู้" : "ผู้ร่วมงานส่วนใหญ่เดินทางภายใน ม.อ." },
    23: { status: "ไม่เกี่ยวข้อง", note: "กิจกรรมภายในนักศึกษาและบุคลากรคณะ" },
    24: { status: state.info.phase === "หลังจัดงาน" ? "ทำแล้ว" : "ยังไม่ได้ทำ", note: "จัดทำสรุปผล Low Carbon Event" },
    25: { status: "ยังไม่ได้ทำ", note: "เตรียมเผยแพร่ผลสำเร็จหลังปิดระบบประเมิน" },
  };

  const checklist: SciPsuChecklistItem[] = CHECKLIST_TEMPLATES.map((tpl) => {
    const auto = autoChecklist[tpl.id] ?? { status: "ไม่เกี่ยวข้อง" as ChecklistStatus, note: "" };
    return {
      id: tpl.id,
      label: tpl.label,
      status: state.checklistOverrides[tpl.id] ?? auto.status,
      owner: orgOwner,
      note: auto.note,
      evidence: (state.checklistEvidence?.[tpl.id] ?? "").trim(),
      due: "",
    };
  });

  const meta = state.importedMeta;

  return {
    format: "SciPSU-LCE-2",
    factorRef: meta?.factorRef || DEFAULT_FACTOR_REF,
    event: {
      id: meta?.id || "",
      revision: meta?.revision ?? 0,
      calculationVersion: meta?.calculationVersion || "1.5.3",
      ...(meta?.createdBy ? { createdBy: meta.createdBy } : {}),
      ...(meta?.createdByName ? { createdByName: meta.createdByName } : {}),
      updated: new Date().toISOString(),
      ...(meta?.createdByName ? { updatedBy: meta.createdByName } : {}),
      info: {
        name: state.info.name.trim() || "โครงการคณะวิทยาศาสตร์ ม.อ.",
        organization: state.info.organization.trim(),
        owner: state.info.owner.trim(),
        venue: state.info.venue.trim(),
        start: schedule.start,
        end: schedule.end,
        phase: state.info.phase,
        people: d.people,
        personDays: d.personDays,
        target: state.info.target || 20,
        equivalent: true,
        boundary: `ครอบคลุมกิจกรรม ${schedule.boundaryDateSummary} สำหรับผู้เข้าร่วมรวม ${d.personDays} คน-วัน ณ ${state.info.venue || "คณะวิทยาศาสตร์ ม.อ."}`,
        baseline: "กรณีฐาน (BAU): จัดงานแบบปกติทั่วไป ใช้ภาชนะและขวดน้ำพลาสติกใช้แล้วทิ้ง พิมพ์เอกสารและป้ายไวนิล/ฟิวเจอร์บอร์ด ใช้ห้องประชุมติดแอร์และไม่คัดแยกขยะรีไซเคิล",
        exclusions: "ตัดรายการที่ไม่ได้เกิดขึ้นจริงในงานออกโดยบันทึกค่าเป็น 0 พร้อมเหตุผล และไม่คิดส่วนผลิตซ้ำของอุปกรณ์/ภาชนะเดิมที่ใช้หมุนเวียน",
        reviewer: state.info.reviewer.trim(),
        reviewDate: "",
      },
      low: buildRows(lowSpec, meta?.efOverridesLow),
      bau: buildRows(bauSpec, meta?.efOverridesBau),
      checklist,
    },
  };
}

export interface PendingEfRow {
  id: string;
  name: string;
  category: string;
  lowBase: number;
  bauBase: number;
}

export function getPendingEfRows(exported: SciPsuExportJson): PendingEfRow[] {
  const result: PendingEfRow[] = [];
  for (let i = 0; i < exported.event.low.length; i++) {
    const low = exported.event.low[i];
    const bau = exported.event.bau[i];
    if ((!low.efId && low.base > 0) || (!bau.efId && bau.base > 0)) {
      result.push({
        id: low.id,
        name: low.name,
        category: low.category,
        lowBase: low.base,
        bauBase: bau.base,
      });
    }
  }
  return result;
}

export function parseImportedSciPsuJson(jsonText: string): WizardState {
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error("ไฟล์นี้ไม่ใช่ JSON ที่ถูกต้อง กรุณาเลือกไฟล์ที่ Export มาจากเว็บ SciPSU");
  }

  if (parsed.format !== "SciPSU-LCE-2" || typeof parsed.event !== "object" || !parsed.event) {
    throw new Error("ไม่พบรูปแบบ SciPSU-LCE-2 ในไฟล์นี้");
  }

  const ev = parsed.event as Record<string, unknown>;
  const info = (ev.info ?? {}) as Record<string, unknown>;
  const state = createDefaultState("outdoor_event");

  state.info = {
    name: String(info.name ?? ""),
    organization: String(info.organization ?? ""),
    owner: String(info.owner ?? ""),
    venue: String(info.venue ?? ""),
    start: String(info.start ?? state.info.start),
    end: String(info.end ?? state.info.end),
    scheduleMode: "continuous",
    customDays: [
      {
        date: String(info.start ?? state.info.start),
        people: typeof info.people === "number" && info.people > 0 ? info.people : 100,
      },
    ],
    phase: info.phase === "ก่อนจัดงาน" ? "ก่อนจัดงาน" : "หลังจัดงาน",
    people: typeof info.people === "number" && info.people > 0 ? info.people : 100,
    target: typeof info.target === "number" && info.target > 0 ? info.target : 20,
    reviewer: String(info.reviewer ?? ""),
  };

  const checklist = Array.isArray(ev.checklist) ? ev.checklist : [];
  for (const c of checklist) {
    if (
      c &&
      typeof c === "object" &&
      typeof (c as Record<string, unknown>).id === "number"
    ) {
      const cid = (c as Record<string, unknown>).id as number;
      const status = (c as Record<string, unknown>).status;
      if (status === "ทำแล้ว" || status === "ยังไม่ได้ทำ" || status === "ไม่เกี่ยวข้อง") {
        state.checklistOverrides[cid] = status;
      }
      const evText = (c as Record<string, unknown>).evidence;
      if (typeof evText === "string" && evText.trim()) {
        state.checklistEvidence[cid] = evText.trim();
      }
    }
  }

  const efOverridesLow: Record<string, string> = {};
  const efOverridesBau: Record<string, string> = {};
  if (Array.isArray(ev.low)) {
    for (const r of ev.low) {
      if (r && typeof r === "object" && typeof r.id === "string" && typeof r.efId === "string" && r.efId) {
        efOverridesLow[r.id] = r.efId;
      }
    }
  }
  if (Array.isArray(ev.bau)) {
    for (const r of ev.bau) {
      if (r && typeof r === "object" && typeof r.id === "string" && typeof r.efId === "string" && r.efId) {
        efOverridesBau[r.id] = r.efId;
      }
    }
  }

  state.importedMeta = {
    id: String(ev.id ?? ""),
    revision: typeof ev.revision === "number" ? ev.revision : 0,
    calculationVersion: String(ev.calculationVersion ?? "1.5.3"),
    createdBy: String(ev.createdBy ?? ""),
    createdByName: String(ev.createdByName ?? ""),
    factorRef: String(parsed.factorRef ?? DEFAULT_FACTOR_REF),
    efOverridesLow,
    efOverridesBau,
  };

  return state;
}
