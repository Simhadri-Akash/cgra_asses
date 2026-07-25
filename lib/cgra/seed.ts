import type { Answers } from './types'

/**
 * Partial mock answers so the prototype opens as a realistic in-progress draft
 * (~46% complete, matching the BeFine reference context). Includes two active
 * red flags: two-or-more falls (priority) and low SpO2 (urgent).
 */
export const SEED_ANSWERS: Answers = {
  // Section 1 — Member information (complete)
  assessDate: '2026-07-26',
  assessTime: '10:30',
  assessLocation: 'Residence, Jubilee Hills, Hyderabad',
  assessMode: 'home',
  elderName: 'Devendra Rao',
  memberId: 'BF-ELD-1048',
  dob: '1952-03-14',
  age: 74,
  gender: 'male',
  city: 'Hyderabad',
  living: 'spouse',
  language: 'Telugu',
  consent: 'yes',
  recordAccess: 'yes',
  emergencyContact: 'Suresh Rao · +91 98490 00000',

  // Section 2 — Medical history (partial)
  mh_diabetes: 'yes',
  mh_diabetes_control: 'partial',
  mh_hypertension: 'yes',
  mh_hypertension_control: 'partial',
  mh_heart: 'no',
  mh_stroke: 'no',
  mh_arthritis: 'yes',
  mh_arthritis_control: 'well',
  mh_prevFractures: 'no',

  // Section 4 — Medication safety (partial)
  med_count: 7,
  med_listAvailable: 'yes',
  med_polypharmacy: 'yes',
  med_adherence: 'occasional',
  med_reminders: 'yes',
  med_assistance: 'no',
  med_highRisk: 'yes',
  med_allergies: 'Penicillin',
  med_manager: 'spouse',

  // Section 5 — Vitals (3 measurements intentionally pending)
  v_sbp: 148,
  v_dbp: 88,
  v_pulse: 82,
  v_spo2: 92,
  v_temp: 36.8,
  v_weight: 68,
  v_height: 168,
  v_bmi: 24.1,
  v_pain: 3,

  // Section 6 — ADL (complete)
  adl_bathing: 'some',
  adl_dressing: 'supervision',
  adl_feeding: 'independent',
  adl_toileting: 'independent',
  adl_walking: 'supervision',
  adl_grooming: 'independent',
  adl_transfer: 'supervision',
  adl_medication: 'some',

  // Section 8 — Mobility (falls red flag)
  mob_falls: 2,
  mob_fallsCategory: 'two-plus',
  mob_nearFalls: 'yes',
  mob_walkingAid: 'stick',
  mob_fear: 'moderate',
  mob_lastFall: '2026-06-30',
  mob_fallLocation: 'Bathroom',
  mob_fallInjury: 'mild',
}
