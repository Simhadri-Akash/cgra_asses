import { ASSESSMENT_DEFINITION_VERSION } from './types'
import { SCORED_QUESTIONS } from './questions'
import type { AnswerStatus, InformationSource, Question, QuestionOption, RedFlagRule, Section } from './types'

const SOURCES: InformationSource[] = [
  'Elder interview',
  'Family interview',
  'Caregiver interview',
  'Clinical observation',
  'Medical records',
  'Measurement',
  'Mixed sources',
]
const STATUSES: AnswerStatus[] = ['answered', 'unknown', 'declined', 'not_assessed', 'unable_to_assess']
const NON_SCORED_SOURCE = 'CGRA Professional Baseline Assessment Form and Question Dictionary v2.0, sections 8 and 10'

function option(id: string, value: string, label: string): QuestionOption {
  return { id: `${id}.${value}`, value: `${id}.${value}`, label }
}

function supporting(
  id: string,
  label: string,
  type: Question['type'],
  config: Partial<Question> = {},
): Question {
  return {
    id,
    code: id,
    assessmentVersion: ASSESSMENT_DEFINITION_VERSION,
    sectionId: config.sectionId ?? 'member',
    label,
    type,
    required: config.required ?? false,
    critical: config.critical ?? false,
    scored: false,
    options: config.options,
    unit: config.unit,
    placeholder: config.placeholder,
    min: config.min,
    max: config.max,
    step: config.step,
    redFlags: config.redFlags ?? [],
    allowedStatuses: config.allowedStatuses ?? STATUSES,
    informationSources: SOURCES,
    evidenceRequirement: config.evidenceRequirement,
    sourceDocumentReference: config.sourceDocumentReference ?? NON_SCORED_SOURCE,
    normalRange: config.normalRange,
    helper: config.helper,
  }
}

function safetyFlag(
  id: string,
  questionId: string,
  optionIds: string[],
  severity: 'emergency' | 'urgent',
  instruction: string,
  owner: string,
): RedFlagRule {
  return {
    id,
    questionId,
    optionIds,
    severity,
    confirmationRequirement: 'Document the statement or observation objectively; do not investigate or delay safety action.',
    immediateInstruction: instruction,
    escalationOwner: owner,
    notificationRecipients: [owner, 'Care Manager'],
    responseTarget: severity === 'emergency' ? 'Immediate activation' : 'Configured urgent response target',
    taskToCreate: `${id} closed-loop safety escalation`,
    interruptsWorkflow: severity === 'emergency',
    overridePermission: 'Authorized clinical or safeguarding reviewer with reason and audit event',
    closureRequirement: 'Authorized closure with outcome, evidence, date/time and follow-up.',
    sourceDocumentReference: 'Assessor SOP, Consent and Escalation Manual v1.0, sections 16–18',
  }
}

const MEMBER_QUESTIONS: Question[] = [
  supporting('assessDate', 'Assessment date', 'date', { required: true }),
  supporting('assessTime', 'Assessment time', 'time', { required: true }),
  supporting('assessLocation', 'Assessment location', 'text', { required: true }),
  supporting('elderName', 'Elder name', 'text', { required: true }),
  supporting('memberId', 'Member ID', 'text', { required: true }),
  supporting('dob', 'Date of birth', 'date'),
  supporting('living', 'Living arrangement', 'select', {
    required: true,
    options: ['Alone', 'Spouse / partner', 'Family', 'Assisted living', 'Residential care', 'Other'].map((label, index) => option('living', `O${index}`, label)),
  }),
  supporting('respondentName', 'Respondent name', 'text', { required: true }),
  supporting('respondentRelationship', 'Respondent relationship and authority', 'text', { required: true }),
  supporting('consent', 'Consent to assessment and information use', 'yesno', {
    required: true,
    critical: true,
    options: [option('consent', 'YES', 'Yes'), option('consent', 'NO', 'No')],
  }),
  supporting('assessorDeclaration', 'Assessor declaration confirmed', 'yesno', {
    required: true,
    critical: true,
    options: [option('assessorDeclaration', 'YES', 'Yes'), option('assessorDeclaration', 'NO', 'No')],
  }),
]

const spo2Flag: RedFlagRule = {
  id: 'RF.MEASURE.SPO2.LOW',
  questionId: 'MEASURE-SPO2',
  numericBelow: 92,
  severity: 'urgent',
  confirmationRequirement: 'Confirm the reading, device and measurement method according to protocol.',
  immediateInstruction: 'Confirm the reading and escalate under the approved oxygen-saturation protocol.',
  escalationOwner: 'Urgent clinician',
  notificationRecipients: ['Urgent clinician', 'Care Manager'],
  responseTarget: 'Configured urgent clinical response target',
  taskToCreate: 'Low oxygen-saturation verification and clinical review',
  interruptsWorkflow: false,
  overridePermission: 'Reviewer or Medical Director with reason and audit event',
  closureRequirement: 'Record repeated value, clinical disposition and follow-up.',
  sourceDocumentReference: 'CGRA v2.0 section 8.2: SpO2 below 92%',
}

const VITAL_QUESTIONS: Question[] = [
  supporting('MEASURE-SBP', 'Systolic blood pressure', 'measurement', { sectionId: 'vitals', unit: 'mmHg', evidenceRequirement: 'Method, observer and time required.' }),
  supporting('MEASURE-DBP', 'Diastolic blood pressure', 'measurement', { sectionId: 'vitals', unit: 'mmHg', evidenceRequirement: 'Method, observer and time required.' }),
  supporting('MEASURE-PULSE', 'Pulse', 'measurement', { sectionId: 'vitals', unit: 'beats/min', evidenceRequirement: 'Method, observer and time required.' }),
  supporting('MEASURE-SPO2', 'SpO₂', 'measurement', {
    sectionId: 'vitals',
    unit: '%',
    critical: true,
    redFlags: [spo2Flag],
    normalRange: { low: 92, label: '92% or above; values below 92% require confirmation and escalation' },
    evidenceRequirement: 'Device, method, observer, time and confirmation status required.',
  }),
  supporting('MEASURE-TEMP', 'Temperature', 'measurement', { sectionId: 'vitals', unit: '°C' }),
  supporting('MEASURE-WEIGHT', 'Weight', 'measurement', { sectionId: 'vitals', unit: 'kg' }),
  supporting('MEASURE-HEIGHT', 'Height', 'measurement', { sectionId: 'vitals', unit: 'cm' }),
  supporting('MEASURE-BMI', 'BMI', 'measurement', { sectionId: 'vitals', unit: 'kg/m²' }),
  supporting('MEASURE-GLUCOSE-RANDOM', 'Random blood glucose', 'measurement', { sectionId: 'vitals', unit: 'mg/dL' }),
  supporting('MEASURE-GLUCOSE-FASTING', 'Fasting blood glucose', 'measurement', { sectionId: 'vitals', unit: 'mg/dL' }),
  supporting('MEASURE-TUG', 'Timed Up and Go', 'measurement', { sectionId: 'vitals', unit: 'seconds' }),
]

const SAFE_HOME_OPTIONS = [
  option('SAFE-HOME', 'YES', 'Yes'),
  option('SAFE-HOME', 'NO', 'No'),
  option('SAFE-HOME', 'UNCLEAR', 'Unclear'),
  option('SAFE-HOME', 'UNABLE', 'Unable to assess'),
]
const ABUSE_OPTIONS = [
  option('SAFE-ABUSE', 'NONE', 'None'),
  option('SAFE-ABUSE', 'SUSPECTED', 'Suspected'),
  option('SAFE-ABUSE', 'DISCLOSED', 'Disclosed'),
  option('SAFE-ABUSE', 'DANGER', 'Immediate danger'),
]
const WITHHELD_OPTIONS = [
  option('SAFE-WITHHELD', 'NO', 'No'),
  option('SAFE-WITHHELD', 'SOMETIMES', 'Sometimes'),
  option('SAFE-WITHHELD', 'REPEATED', 'Repeated'),
  option('SAFE-WITHHELD', 'SEVERE', 'Current severe concern'),
]
const SAFEGUARDING_QUESTIONS: Question[] = [
  supporting('SAFE-HOME', 'Does the elder feel safe at home and with people providing care?', 'radio', {
    sectionId: 'safeguarding',
    critical: true,
    options: SAFE_HOME_OPTIONS,
    redFlags: [
      safetyFlag('RF.SAFE.HOME.NO', 'SAFE-HOME', ['SAFE-HOME.NO'], 'urgent', 'Start the restricted safeguarding workflow and create a safe opportunity to speak privately.', 'Safeguarding lead'),
    ],
  }),
  supporting('SAFE-ABUSE', 'Any signs or reports of neglect, abuse, coercion or financial exploitation?', 'radio', {
    sectionId: 'safeguarding',
    critical: true,
    options: ABUSE_OPTIONS,
    redFlags: [
      safetyFlag('RF.SAFE.ABUSE.CONCERN', 'SAFE-ABUSE', ['SAFE-ABUSE.SUSPECTED', 'SAFE-ABUSE.DISCLOSED'], 'urgent', 'Follow the restricted safeguarding protocol; do not confront a suspected perpetrator.', 'Safeguarding lead'),
      safetyFlag('RF.SAFE.ABUSE.DANGER', 'SAFE-ABUSE', ['SAFE-ABUSE.DANGER'], 'emergency', 'Activate the emergency and safeguarding pathway without alerting a suspected perpetrator.', 'Safeguarding lead'),
    ],
  }),
  supporting('SAFE-WITHHELD', 'Is essential food, medicine, hygiene or mobility assistance being withheld?', 'radio', {
    sectionId: 'safeguarding',
    critical: true,
    options: WITHHELD_OPTIONS,
    redFlags: [
      safetyFlag('RF.SAFE.WITHHELD', 'SAFE-WITHHELD', ['SAFE-WITHHELD.REPEATED', 'SAFE-WITHHELD.SEVERE'], 'urgent', 'Activate urgent safeguarding and care response.', 'Safeguarding lead'),
    ],
  }),
]

const PRIORITY_QUESTIONS: Question[] = [
  supporting('PRIORITY-ELDER', 'What matters most to the elder during the next 3–6 months?', 'textarea', { sectionId: 'priorities', required: true }),
  supporting('PRIORITY-INDEPENDENCE', 'What activity or independence does the elder most want to preserve or regain?', 'textarea', { sectionId: 'priorities' }),
  supporting('PRIORITY-FAMILY', 'What is the family/caregiver’s primary concern?', 'textarea', { sectionId: 'priorities' }),
  supporting('PRIORITY-TODAY', 'What immediate issue requires action today?', 'textarea', { sectionId: 'priorities', critical: true }),
  supporting('EVIDENCE-REVIEWED', 'What evidence was reviewed?', 'textarea', { sectionId: 'priorities', evidenceRequirement: 'Record prescriptions, discharge summary, reports, medication list, prior assessments or approved photographs.' }),
  supporting('ASSESSMENT-LIMITATIONS', 'What limitations affected the assessment?', 'textarea', { sectionId: 'priorities' }),
]

const byDomain = (domain: string) => SCORED_QUESTIONS.filter((question) => question.domainId === domain)

export const SECTIONS: Section[] = [
  { id: 'member', number: 1, title: 'Member and Assessment Information', shortTitle: 'Member Information', scored: false, questions: MEMBER_QUESTIONS },
  { id: 'vitals', number: 2, title: 'Vital Signs and Measurements', shortTitle: 'Vital Signs', scored: false, questions: VITAL_QUESTIONS },
  { id: 'domain-a', number: 3, title: 'Medical Complexity', shortTitle: 'Medical Complexity', domain: 'A', scored: true, questions: byDomain('A') },
  { id: 'domain-b', number: 4, title: 'Medication Safety', shortTitle: 'Medication Safety', domain: 'B', scored: true, questions: byDomain('B') },
  { id: 'domain-c-adl', number: 5, title: 'Functional Dependency — ADL', shortTitle: 'Functional ADL', domain: 'C', scored: true, questions: byDomain('C').slice(0, 6) },
  { id: 'domain-c-iadl', number: 6, title: 'Functional Dependency — IADL', shortTitle: 'Functional IADL', domain: 'C', scored: true, questions: byDomain('C').slice(6) },
  { id: 'domain-d', number: 7, title: 'Mobility and Falls', shortTitle: 'Mobility & Falls', domain: 'D', scored: true, questions: byDomain('D') },
  { id: 'domain-e', number: 8, title: 'Cognition and Emotional Health', shortTitle: 'Cognition & Emotion', domain: 'E', scored: true, questions: byDomain('E') },
  { id: 'domain-f', number: 9, title: 'Nutrition and Vitality', shortTitle: 'Nutrition', domain: 'F', scored: true, questions: byDomain('F') },
  { id: 'domain-g', number: 10, title: 'Vision, Hearing and Communication', shortTitle: 'Vision & Hearing', domain: 'G', scored: true, questions: byDomain('G') },
  { id: 'domain-h', number: 11, title: 'Bone Health', shortTitle: 'Bone Health', domain: 'H', scored: true, questions: byDomain('H') },
  { id: 'domain-i', number: 12, title: 'Home Safety', shortTitle: 'Home Safety', domain: 'I', scored: true, questions: byDomain('I') },
  { id: 'domain-j', number: 13, title: 'Emergency Readiness', shortTitle: 'Emergency Readiness', domain: 'J', scored: true, questions: byDomain('J') },
  { id: 'domain-k', number: 14, title: 'Healthcare Utilization and Coordination', shortTitle: 'Care Coordination', domain: 'K', scored: true, questions: byDomain('K') },
  { id: 'safeguarding', number: 15, title: 'Safeguarding Screen', shortTitle: 'Safeguarding', scored: false, questions: SAFEGUARDING_QUESTIONS },
  { id: 'priorities', number: 16, title: 'Elder Priorities and Assessor Summary', shortTitle: 'Priorities & Summary', scored: false, questions: PRIORITY_QUESTIONS },
]

export const ALL_QUESTIONS = SECTIONS.flatMap((section) => section.questions)
export const QUESTION_SECTION = Object.fromEntries(SECTIONS.flatMap((section) => section.questions.map((question) => [question.id, section.id]))) as Record<string, string>
