import type { Answers, CgraAnswer, InformationSource } from './types'

const RECORDED_AT = '2026-07-26T10:30:00+05:30'

function choice(
  questionId: string,
  optionId: string,
  informationSource: InformationSource = 'Mixed sources',
  extra: Partial<CgraAnswer> = {},
): CgraAnswer {
  return {
    questionId,
    status: 'answered',
    selectedOptionId: optionId,
    informationSource,
    recordedAt: RECORDED_AT,
    ...extra,
  }
}

function value(
  questionId: string,
  enteredValue: string | number | boolean,
  informationSource: InformationSource = 'Mixed sources',
  extra: Partial<CgraAnswer> = {},
): CgraAnswer {
  return {
    questionId,
    status: 'answered',
    enteredValue,
    informationSource,
    recordedAt: RECORDED_AT,
    ...extra,
  }
}

export const SEED_ANSWERS: Answers = {
  assessDate: value('assessDate', '2026-07-26'),
  assessTime: value('assessTime', '10:30'),
  assessLocation: value('assessLocation', 'Residence, Jubilee Hills, Hyderabad'),
  elderName: value('elderName', 'Devendra Rao'),
  memberId: value('memberId', 'BF-ELD-1048'),
  dob: value('dob', '1952-03-14'),
  living: choice('living', 'living.O1', 'Elder interview'),
  respondentName: value('respondentName', 'Devendra Rao and Suresh Rao'),
  respondentRelationship: value('respondentRelationship', 'Elder and son; elder participated'),
  consent: choice('consent', 'consent.YES', 'Elder interview', { confirmed: true }),
  assessorDeclaration: choice('assessorDeclaration', 'assessorDeclaration.YES', 'Clinical observation', { confirmed: true }),

  'MEASURE-SBP': value('MEASURE-SBP', 148, 'Measurement', { unit: 'mmHg', observedBy: 'Nurse Meera Krishnan', measurementMethod: 'Seated, left arm' }),
  'MEASURE-DBP': value('MEASURE-DBP', 88, 'Measurement', { unit: 'mmHg', observedBy: 'Nurse Meera Krishnan', measurementMethod: 'Seated, left arm' }),
  'MEASURE-PULSE': value('MEASURE-PULSE', 82, 'Measurement', { unit: 'beats/min', observedBy: 'Nurse Meera Krishnan' }),
  'MEASURE-SPO2': value('MEASURE-SPO2', 91, 'Measurement', { unit: '%', observedBy: 'Nurse Meera Krishnan', device: 'Pulse oximeter', confirmed: true }),
  'MEASURE-WEIGHT': value('MEASURE-WEIGHT', 68, 'Measurement', { unit: 'kg', observedBy: 'Nurse Meera Krishnan' }),
  'MEASURE-HEIGHT': value('MEASURE-HEIGHT', 168, 'Measurement', { unit: 'cm', observedBy: 'Nurse Meera Krishnan' }),
  'MEASURE-BMI': value('MEASURE-BMI', 24.1, 'Measurement', { unit: 'kg/m²', observedBy: 'Nurse Meera Krishnan' }),

  'CGRA-A-01': choice('CGRA-A-01', 'CGRA-A-01.P3', 'Medical records'),
  'CGRA-A-02': choice('CGRA-A-02', 'CGRA-A-02.P1', 'Mixed sources'),
  'CGRA-A-03': choice('CGRA-A-03', 'CGRA-A-03.P1', 'Medical records'),
  'CGRA-A-04': choice('CGRA-A-04', 'CGRA-A-04.P0', 'Medical records'),
  'CGRA-A-05': choice('CGRA-A-05', 'CGRA-A-05.P1', 'Elder interview'),
  'CGRA-A-06': choice('CGRA-A-06', 'CGRA-A-06.P0', 'Elder interview'),
  'CGRA-A-07': choice('CGRA-A-07', 'CGRA-A-07.P0', 'Mixed sources'),
  'CGRA-A-08': choice('CGRA-A-08', 'CGRA-A-08.P1', 'Clinical observation'),
  'CGRA-A-09': choice('CGRA-A-09', 'CGRA-A-09.P0', 'Medical records'),

  'CGRA-B-01': choice('CGRA-B-01', 'CGRA-B-01.P2', 'Medical records', { evidenceAttached: true }),
  'CGRA-B-02': choice('CGRA-B-02', 'CGRA-B-02.P1', 'Mixed sources'),
  'CGRA-B-03': choice('CGRA-B-03', 'CGRA-B-03.P1', 'Mixed sources'),
  'CGRA-B-04': choice('CGRA-B-04', 'CGRA-B-04.P0', 'Medical records', { evidenceAttached: true, confirmed: true }),
  'CGRA-B-05': choice('CGRA-B-05', 'CGRA-B-05.P0', 'Mixed sources', { evidenceAttached: true }),
  'CGRA-B-06': choice('CGRA-B-06', 'CGRA-B-06.P0', 'Family interview'),

  'CGRA-C-01': choice('CGRA-C-01', 'CGRA-C-01.P2', 'Mixed sources'),
  'CGRA-C-02': choice('CGRA-C-02', 'CGRA-C-02.P1', 'Mixed sources'),
  'CGRA-C-03': choice('CGRA-C-03', 'CGRA-C-03.P0', 'Mixed sources'),
  'CGRA-C-04': choice('CGRA-C-04', 'CGRA-C-04.P1', 'Clinical observation'),
  'CGRA-C-05': choice('CGRA-C-05', 'CGRA-C-05.P0', 'Clinical observation'),
  'CGRA-C-06': choice('CGRA-C-06', 'CGRA-C-06.P1', 'Clinical observation'),

  'CGRA-D-01': choice('CGRA-D-01', 'CGRA-D-01.P1', 'Measurement'),
  'CGRA-D-02': choice('CGRA-D-02', 'CGRA-D-02.P2', 'Mixed sources', { evidenceAttached: true }),
  'CGRA-D-03': choice('CGRA-D-03', 'CGRA-D-03.P1', 'Mixed sources'),
  'CGRA-D-04': choice('CGRA-D-04', 'CGRA-D-04.P1', 'Clinical observation'),
  'CGRA-D-05': choice('CGRA-D-05', 'CGRA-D-05.P1', 'Clinical observation'),
  'CGRA-D-06': choice('CGRA-D-06', 'CGRA-D-06.P2', 'Elder interview'),
  'CGRA-D-07': choice('CGRA-D-07', 'CGRA-D-07.P1', 'Clinical observation'),
  'CGRA-D-08': choice('CGRA-D-08', 'CGRA-D-08.P0', 'Medical records'),
  'CGRA-D-09': choice('CGRA-D-09', 'CGRA-D-09.P0', 'Family interview'),

  'CGRA-E-09': choice('CGRA-E-09', 'CGRA-E-09.P0', 'Elder interview', { evidenceAttached: true, confirmed: true }),
  'SAFE-HOME': choice('SAFE-HOME', 'SAFE-HOME.YES', 'Elder interview', { evidenceAttached: true }),
  'SAFE-ABUSE': choice('SAFE-ABUSE', 'SAFE-ABUSE.NONE', 'Elder interview', { evidenceAttached: true }),
  'SAFE-WITHHELD': choice('SAFE-WITHHELD', 'SAFE-WITHHELD.NO', 'Mixed sources', { evidenceAttached: true }),
  'PRIORITY-ELDER': value('PRIORITY-ELDER', 'Remain mobile and independent at home.', 'Elder interview'),
  'PRIORITY-TODAY': value('PRIORITY-TODAY', 'Falls prevention and oxygen saturation follow-up.', 'Mixed sources', { evidenceAttached: true }),
}
