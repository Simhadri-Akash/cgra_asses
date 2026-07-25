import { ASSESSMENT_DEFINITION_VERSION } from './types'
import type {
  AnswerStatus,
  DomainId,
  FlagSeverity,
  InformationSource,
  Question,
  QuestionOption,
  RedFlagRule,
} from './types'

const SOURCES: InformationSource[] = [
  'Elder interview',
  'Family interview',
  'Caregiver interview',
  'Clinical observation',
  'Medical records',
  'Measurement',
  'Mixed sources',
]

const STANDARD_STATUSES: AnswerStatus[] = [
  'answered',
  'unknown',
  'declined',
  'not_assessed',
  'unable_to_assess',
]

const SOURCE = 'CGRA Professional Baseline Assessment Form and Question Dictionary v2.0, section 9'

interface Item {
  id: string
  label: string
  optionLabels: [string, string, string, string]
  helper: string
  required?: boolean
  critical?: boolean
  allowNotApplicable?: boolean
}

function options(questionId: string, labels: Item['optionLabels']): QuestionOption[] {
  return labels.map((label, points) => ({
    id: `${questionId}.P${points}`,
    value: `${questionId}.P${points}`,
    label,
    points,
  }))
}

function flag(
  questionId: string,
  suffix: string,
  optionPoints: number[],
  severity: FlagSeverity,
  immediateInstruction: string,
  owner: string,
  responseTarget: string,
): RedFlagRule {
  return {
    id: `RF.${questionId}.${suffix}`,
    questionId,
    optionIds: optionPoints.map((point) => `${questionId}.P${point}`),
    severity,
    confirmationRequirement: 'Verify the response and document the source; do not delay immediate safety action.',
    immediateInstruction,
    escalationOwner: owner,
    notificationRecipients: ['Care Manager', owner],
    responseTarget,
    taskToCreate: `${questionId} closed-loop escalation`,
    interruptsWorkflow: severity === 'emergency',
    overridePermission: 'Reviewer or Medical Director with reason and audit event',
    closureRequirement: 'Document action, outcome, responsible professional and follow-up.',
    sourceDocumentReference: SOURCE,
  }
}

const ITEMS: Record<DomainId, Item[]> = {
  A: [
    { id: 'CGRA-A-01', label: 'How many active chronic conditions require ongoing management?', optionLabels: ['None', 'One', 'Two or three', 'Four or more'], helper: 'Count confirmed active conditions; preserve the condition list separately.', required: true },
    { id: 'CGRA-A-02', label: 'What is the control status of the highest-risk active condition?', optionLabels: ['Well controlled', 'Partly controlled', 'Unknown / no recent review', 'Poorly controlled'], helper: 'Required when any chronic condition is present.' },
    { id: 'CGRA-A-03', label: 'Hospital admissions during the previous 12 months', optionLabels: ['None', 'One', 'Two', 'Three or more'], helper: 'Preserve encounter linkage and identify admission within the previous 30 days.' },
    { id: 'CGRA-A-04', label: 'Emergency-department visits during the previous 6 months', optionLabels: ['None', 'One', 'Two', 'Three or more'], helper: 'Do not duplicate a single encounter as both admission and emergency event.' },
    { id: 'CGRA-A-05', label: 'Impact of chronic pain on daily activity', optionLabels: ['None', 'Mild; little interference', 'Moderate; limits some activity', 'Severe; limits most activity or sleep'], helper: 'New severe pain or pain with acute symptoms follows the urgent or emergency protocol.' },
    { id: 'CGRA-A-06', label: 'Breathlessness, chest symptoms or exercise intolerance', optionLabels: ['None', 'Occasional with heavier activity', 'Frequent with ordinary activity', 'At rest or severe'], helper: 'Breathlessness at rest, new chest pain, collapse or cyanosis follows the emergency protocol.', critical: true },
    { id: 'CGRA-A-07', label: 'Recent infection, fever or acute medical deterioration', optionLabels: ['None', 'Resolved episode', 'Current mild concern under review', 'Ongoing or significant deterioration'], helper: 'Sepsis-like symptoms, altered consciousness or rapid decline require urgent or emergency review.', critical: true },
    { id: 'CGRA-A-08', label: 'Frailty indicators observed or reported', optionLabels: ['None', 'One indicator', 'Two indicators', 'Three or more indicators'], helper: 'Preserve individual indicators such as weight loss, weakness, exhaustion, slow walking and low activity.' },
    { id: 'CGRA-A-09', label: 'Vision/hearing-related medical complications, recurrent infections or other active complications', optionLabels: ['None', 'One stable issue', 'Multiple or partly controlled issues', 'Severe, recurrent or poorly controlled issue'], helper: 'Use only for active medical complications; sensory functional impact is scored in Domain G.' },
  ],
  B: [
    { id: 'CGRA-B-01', label: 'Number of regularly used prescription and non-prescription medicines', optionLabels: ['0–3', '4–5', '6–9', '10 or more'], helper: 'Include supplements where clinically relevant. Five or more medicines prompts polypharmacy review.' },
    { id: 'CGRA-B-02', label: 'Missed, delayed or incorrectly taken doses', optionLabels: ['Never / rare', 'Monthly', 'Weekly', 'Daily or multiple times weekly'], helper: 'Record the cause: memory, access, side effects, cost, refusal, swallowing or administration error.', required: true },
    { id: 'CGRA-B-03', label: 'Level of assistance required for medication administration', optionLabels: ['Independent and accurate', 'Reminders only', 'Physical preparation or supervision', 'Unable / unsafe without full assistance'], helper: 'Unsafe self-administration requires an urgent medication-safety action.' },
    { id: 'CGRA-B-04', label: 'Current medication list availability and reconciliation status', optionLabels: ['Current and verified', 'Available but not fully verified', 'Incomplete / outdated', 'Unavailable with significant uncertainty'], helper: 'Critical for finalization when medicine use is reported. Record the verification source.', critical: true },
    { id: 'CGRA-B-05', label: 'Medication side effects, duplication, interaction concern or recent adverse reaction', optionLabels: ['None known', 'Possible mild concern', 'Significant concern requiring review', 'Recent severe reaction or high-risk error'], helper: 'Severe allergic reaction or acute toxicity follows the emergency protocol.', critical: true },
    { id: 'CGRA-B-06', label: 'Access to medicines and refill continuity', optionLabels: ['Reliable', 'Occasional delay', 'Repeated gaps', 'Currently without essential medicine'], helper: 'Essential-medicine interruption may require urgent action according to the medicine and condition.' },
  ],
  C: [
    ...['Bathing', 'Dressing', 'Toileting', 'Transferring between bed and chair', 'Feeding/eating', 'Walking inside the home', 'Preparing meals', 'Shopping for essentials', 'Managing finances/banking', 'Using phone or communication device', 'Transport outside the home', 'Housekeeping/laundry'].map((activity, index) => ({
      id: `CGRA-C-${String(index + 1).padStart(2, '0')}`,
      label: `Functional ability: ${activity}`,
      optionLabels: ['Independent and safe', 'Requires supervision, cueing or minor help', 'Requires substantial physical help', 'Fully dependent or unable'] as Item['optionLabels'],
      helper: 'Record assistive device and whether change is new. Sudden loss in two or more activities requires urgent review.',
    })),
  ],
  D: [
    { id: 'CGRA-D-01', label: 'Timed Up and Go result', optionLabels: ['Under 12 seconds', '12–20 seconds', 'Over 20 seconds', 'Unable or unsafe to perform'], helper: 'Record seconds, aid, assistance and test conditions.' },
    { id: 'CGRA-D-02', label: 'Falls during the previous 12 months', optionLabels: ['None', 'One', 'Two', 'Three or more'], helper: 'Two or more falls is a red flag. Record injury, head impact and loss of consciousness.', critical: true },
    { id: 'CGRA-D-03', label: 'Usual walking distance', optionLabels: ['Over 500 m', '100–500 m', 'Under 100 m', 'Unable to walk'], helper: 'Use usual sustainable distance, not best-ever distance.' },
    { id: 'CGRA-D-04', label: 'Difficulty rising from a chair', optionLabels: ['None', 'Mild / uses arms', 'Requires another person or repeated attempts', 'Unable'], helper: 'Observe where safe; record if reported only.' },
    { id: 'CGRA-D-05', label: 'Walking aid or mobility device requirement', optionLabels: ['None', 'Cane / occasional aid', 'Walker / regular assistance', 'Wheelchair, hoist or bedbound'], helper: 'Preserve whether the device is appropriate and available.' },
    { id: 'CGRA-D-06', label: 'Fear of falling and activity restriction', optionLabels: ['Never', 'Sometimes', 'Frequently', 'Avoids necessary activity because of fear'], helper: 'Capture both fear and resulting restriction.' },
    { id: 'CGRA-D-07', label: 'Observed balance or gait instability', optionLabels: ['Stable', 'Mild instability', 'Moderate instability / requires close supervision', 'Severe instability / unsafe'], helper: 'Severe new instability requires urgent clinical review.' },
    { id: 'CGRA-D-08', label: 'Recent fragility fracture, hip surgery or spine surgery', optionLabels: ['None', 'More than 12 months ago', '3–12 months ago', 'Within 3 months or not yet rehabilitated'], helper: 'Verify restrictions and rehabilitation plan.' },
    { id: 'CGRA-D-09', label: 'Transfer and mobility assistance availability when required', optionLabels: ['Adequate and reliable', 'Occasional gap', 'Frequent gap', 'Required assistance unavailable'], helper: 'An immediate unsafe transfer situation requires urgent care or safeguarding response.' },
  ],
  E: [
    { id: 'CGRA-E-01', label: 'Memory problems affecting daily life', optionLabels: ['None', 'Mild / occasional', 'Moderate / repeated', 'Severe / major daily impact'], helper: 'Screening only; not a dementia diagnosis. Record examples and duration.' },
    { id: 'CGRA-E-02', label: 'Disorientation, getting lost or confusion', optionLabels: ['Never', 'Rare / familiar place only', 'Repeated episodes', 'Frequent, unsafe or acute confusion'], helper: 'Acute confusion or sudden change requires urgent medical review.' },
    { id: 'CGRA-E-03', label: 'Cognitive difficulty managing medicines, appointments or finances', optionLabels: ['None', 'Minor errors', 'Needs regular help', 'Unable / unsafe'], helper: 'Potential exploitation or unsafe medicine use triggers a separate action.' },
    { id: 'CGRA-E-04', label: 'Depressed mood or loss of interest', optionLabels: ['Not present', 'Occasional', 'Frequent / affects function', 'Persistent, severe or major impairment'], helper: 'Use an approved validated screen where adopted.' },
    { id: 'CGRA-E-05', label: 'Anxiety, agitation or distress', optionLabels: ['None', 'Mild / occasional', 'Frequent', 'Severe, persistent or unsafe'], helper: 'Record triggers and behavior; avoid unsupported diagnostic labels.' },
    { id: 'CGRA-E-06', label: 'Loneliness or social isolation experienced by the elder', optionLabels: ['Never / adequate connection', 'Monthly or mild', 'Weekly / meaningful concern', 'Daily or severe isolation'], helper: 'Separate perceived loneliness from objective visit frequency.' },
    { id: 'CGRA-E-07', label: 'Sleep duration and sleep-related impairment', optionLabels: ['Restorative / 7+ hours typically', '6–7 hours or mild issue', '4–5 hours or frequent disruption', 'Under 4 hours or severe impairment'], helper: 'Record known causes, pain, breathing concerns and night-time urination.' },
    { id: 'CGRA-E-08', label: 'Behavioral symptoms affecting safety or care', optionLabels: ['None', 'Occasional and manageable', 'Frequent / requires structured support', 'Dangerous, wandering or severe aggression'], helper: 'Immediate danger follows the urgent or emergency safety protocol.', critical: true },
    { id: 'CGRA-E-09', label: 'Thoughts of self-harm, hopelessness or desire not to live', optionLabels: ['Denied', 'Unclear / unable to assess', 'Passive thoughts without stated plan', 'Active thoughts, plan or immediate concern'], helper: 'Non-routine safety item. Never rely on the numerical score alone.', critical: true },
  ],
  F: [
    { id: 'CGRA-F-01', label: 'Usual appetite and meal consumption', optionLabels: ['Over 75% of meals', '50–75%', 'Under 50%', 'Minimal intake / unable to eat adequately'], helper: 'Minimal intake with acute illness or dehydration signs requires urgent review.' },
    { id: 'CGRA-F-02', label: 'Usual daily fluid intake, adjusted for prescribed restriction', optionLabels: ['Adequate for plan', 'Mildly below plan', 'Clearly below plan', 'Very low or dehydration concern'], helper: 'Do not use a generic target when a clinician-prescribed restriction applies.' },
    { id: 'CGRA-F-03', label: 'Unintentional weight loss during the previous 6 months', optionLabels: ['None', 'Under 5%', '5–10%', 'Over 10%'], helper: 'Over 10% is a red flag. Record baseline weight, current weight and source.' },
    { id: 'CGRA-F-04', label: 'BMI or clinician-observed body-composition concern', optionLabels: ['No identified concern', 'Mild concern', 'Moderate concern', 'Severe undernutrition/obesity concern'], helper: 'BMI does not replace professional nutrition assessment.' },
    { id: 'CGRA-F-05', label: 'Protein-rich food intake', optionLabels: ['Daily / according to plan', '3–5 times weekly', 'Fewer than 3 times weekly', 'Rarely / unable to meet need'], helper: 'Adjust for renal or other prescribed dietary restrictions.' },
    { id: 'CGRA-F-06', label: 'Difficulty chewing or swallowing', optionLabels: ['None', 'Occasional mild difficulty', 'Frequent difficulty / modified diet', 'Choking, aspiration concern or unable to swallow safely'], helper: 'Choking or aspiration concern follows the urgent or emergency protocol.', critical: true },
    { id: 'CGRA-F-07', label: 'Fatigue, weakness or reduced vitality', optionLabels: ['None', 'Mild', 'Moderate / limits activity', 'Severe / major decline'], helper: 'Sudden severe weakness requires urgent medical review.' },
    { id: 'CGRA-F-08', label: 'Reliable access to appropriate meals', optionLabels: ['Reliable', 'Occasional difficulty', 'Repeated difficulty', 'No reliable meal access'], helper: 'No reliable access creates a priority action; possible neglect triggers safeguarding review.' },
  ],
  G: [
    { id: 'CGRA-G-01', label: 'Vision difficulty with usual correction', optionLabels: ['None', 'Mild', 'Moderate', 'Severe / functionally blind'], helper: 'Record corrective device and last review where known.' },
    { id: 'CGRA-G-02', label: 'Hearing difficulty with usual correction', optionLabels: ['None', 'Mild', 'Moderate', 'Severe / functionally deaf'], helper: 'Record hearing-aid availability and function.' },
    { id: 'CGRA-G-03', label: 'Availability and suitability of glasses, hearing aids or communication supports', optionLabels: ['Available and suitable', 'Minor issue', 'Significant gap', 'Required support unavailable'], helper: 'Device maintenance and access issues should create practical care actions.' },
    { id: 'CGRA-G-04', label: 'Communication impact on consent, safety or care participation', optionLabels: ['None', 'Mild', 'Frequent difficulty', 'Severe barrier'], helper: 'Provide communication assistance; do not treat difficulty as lack of capacity.' },
  ],
  H: [
    { id: 'CGRA-H-01', label: 'Most recent bone-density status where available', optionLabels: ['Normal', 'Osteopenia', 'Osteoporosis', 'Severe/high-risk result or clinically significant unknown'], helper: 'Not Applicable is allowed when no test is clinically indicated.', allowNotApplicable: true },
    { id: 'CGRA-H-02', label: 'Vitamin D status where available', optionLabels: ['Above 30 ng/mL', '20–30 ng/mL', 'Below 20 ng/mL', 'Severe deficiency / clinician concern'], helper: 'Preserve value, unit, date and source. Not Applicable is allowed if not ordered.', allowNotApplicable: true },
    { id: 'CGRA-H-03', label: 'Previous fragility fracture', optionLabels: ['None', 'Over 12 months ago', '3–12 months ago', 'Within 3 months / multiple fractures'], helper: 'Recent fragility fracture is a red flag.' },
    { id: 'CGRA-H-04', label: 'Bone-health treatment and adherence when prescribed', optionLabels: ['Appropriate and adherent', 'Minor gap', 'Significant gap / overdue review', 'Prescribed but not taken or treatment unavailable'], helper: 'Not Applicable is allowed when no treatment has been prescribed and a reviewer agrees.', allowNotApplicable: true },
    { id: 'CGRA-H-05', label: 'Additional bone-risk indicators', optionLabels: ['None', 'One', 'Two', 'Three or more'], helper: 'Preserve selected indicators such as recurrent falls, low weight, steroid exposure, immobility or prior fracture.' },
  ],
  I: [
    { id: 'CGRA-I-01', label: 'Number of identified environmental hazards', optionLabels: ['0–1', '2–3', '4–5', '6 or more'], helper: 'Include slippery floors, clutter, loose rugs, uneven flooring, poor lighting and exposed wiring.' },
    { id: 'CGRA-I-02', label: 'Bathroom safety', optionLabels: ['Safe / appropriate supports', 'Minor gaps', 'Unsafe setup', 'Immediate high-risk hazard'], helper: 'Immediate fall or electrical hazard requires urgent corrective action.' },
    { id: 'CGRA-I-03', label: 'Lighting and clear pathways', optionLabels: ['Adequate', 'Minor issue', 'Multiple issues', 'Severe obstruction or darkness'], helper: 'Photographic evidence only with consent and policy.' },
    { id: 'CGRA-I-04', label: 'Stairs, railings and level changes', optionLabels: ['Safe / not present', 'Partial support', 'Unsafe', 'Inaccessible or immediate hazard'], helper: 'Not Applicable is allowed where no stairs or level changes exist.', allowNotApplicable: true },
    { id: 'CGRA-I-05', label: 'Grab bars, anti-slip surfaces and mobility supports', optionLabels: ['Adequate', 'Partly adequate', 'Absent where needed', 'Urgently required'], helper: 'Scores 2 or 3 generate a home-modification recommendation.' },
    { id: 'CGRA-I-06', label: 'Emergency bell, phone or alert access throughout the home', optionLabels: ['Reliably accessible', 'Usually accessible', 'Limited access', 'Unavailable'], helper: 'Living alone with no access requires urgent care-plan action.' },
    { id: 'CGRA-I-07', label: 'Fire, smoke, gas and electrical safety', optionLabels: ['No concern identified', 'Minor issue', 'Significant concern', 'Imminent hazard'], helper: 'An imminent hazard follows the emergency or safeguarding response.', critical: true },
    { id: 'CGRA-I-08', label: 'Home accessibility for current mobility level', optionLabels: ['Suitable', 'Minor barriers', 'Major barriers', 'Elder cannot move safely within essential areas'], helper: 'Score 3 requires urgent occupational or home-safety action.' },
  ],
  J: [
    { id: 'CGRA-J-01', label: 'Current medical records and key diagnoses available in an emergency', optionLabels: ['Current and accessible', 'Partly available', 'Unavailable', 'Unknown and no reliable source'], helper: 'Create a documentation task for score 2 or 3.', critical: true },
    { id: 'CGRA-J-02', label: 'Current medication and allergy list available', optionLabels: ['Current and accessible', 'Partly available', 'Unavailable', 'Unknown with medicine use reported'], helper: 'Potential severe allergy history without documentation requires urgent action.', critical: true },
    { id: 'CGRA-J-03', label: 'Emergency contact response time', optionLabels: ['Under 30 minutes', '30–60 minutes', 'Over 60 minutes', 'No reliable contact'], helper: 'Record primary and backup contacts.', critical: true },
    { id: 'CGRA-J-04', label: 'Ambulance and hospital access', optionLabels: ['Reliable and known', 'Variable but available', 'Limited access', 'Unavailable / no plan'], helper: 'Capture the location-specific plan and preferred facility.', critical: true },
    { id: 'CGRA-J-05', label: 'Insurance, payment or authorization readiness for emergency care', optionLabels: ['Ready', 'Partial / needs update', 'No readiness', 'Unknown and no responsible person identified'], helper: 'Financial readiness never delays emergency care; this drives administrative planning only.' },
  ],
  K: [
    { id: 'CGRA-K-01', label: 'Unplanned urgent doctor contacts during the previous 6 months', optionLabels: ['None', 'One', 'Two or three', 'Four or more'], helper: 'Routine preventive visits do not increase risk.' },
    { id: 'CGRA-K-02', label: 'Missed or delayed appointments and investigations', optionLabels: ['None', 'Occasional', 'Repeated', 'Essential follow-up currently missed'], helper: 'Record cause: transport, cost, cognition, access, refusal or coordination failure.' },
    { id: 'CGRA-K-03', label: 'Continuity and coordination across providers', optionLabels: ['Coordinated / clear lead clinician', 'Minor gaps', 'Fragmented care', 'No regular clinician or conflicting plans'], helper: 'Scores 2 or 3 generate a care-coordination task.' },
    { id: 'CGRA-K-04', label: 'Adherence to recommended professional follow-up', optionLabels: ['Complete', 'Minor delay', 'Frequent delay', 'Not followed / unknown despite high need'], helper: 'Record informed refusal and preference rather than labeling it non-adherence.' },
    { id: 'CGRA-K-05', label: 'Required monitoring and diagnostics are current', optionLabels: ['Current', 'One item due', 'Multiple overdue', 'Unknown / no monitoring despite known need'], helper: 'Create specific diagnostic tasks rather than a generic recommendation.' },
    { id: 'CGRA-K-06', label: 'Current care intensity matches assessed need', optionLabels: ['Appropriate', 'Minor gap', 'Significant unmet need', 'Unsafe mismatch / no support'], helper: 'Unsafe unmet need requires urgent care-management action.', critical: true },
  ],
}

const FLAG_MAP: Partial<Record<string, RedFlagRule[]>> = {
  'CGRA-A-06': [flag('CGRA-A-06', 'SEVERE', [3], 'emergency', 'Stop routine assessment and activate the emergency response pathway.', 'Emergency clinical owner', 'Immediate activation')],
  'CGRA-A-07': [flag('CGRA-A-07', 'DETERIORATION', [3], 'urgent', 'Pause and obtain prompt clinical review for significant deterioration.', 'Urgent clinician', 'Clinical review within configured urgent target')],
  'CGRA-B-05': [flag('CGRA-B-05', 'SERIOUS_MEDICATION', [3], 'urgent', 'Arrange urgent pharmacist or physician review; use emergency response for acute toxicity or severe allergy.', 'Urgent clinician', 'Clinical review within configured urgent target')],
  'CGRA-B-06': [flag('CGRA-B-06', 'ESSENTIAL_MEDICINE', [3], 'urgent', 'Confirm the medicine and condition and arrange a safe interim supply or clinical review.', 'Urgent clinician', 'Clinical review within configured urgent target')],
  'CGRA-D-02': [flag('CGRA-D-02', 'MULTIPLE_FALLS', [2, 3], 'priority', 'Initiate a structured falls review, physiotherapy referral and home-safety assessment.', 'Care Manager', 'Same working day acknowledgment')],
  'CGRA-D-07': [flag('CGRA-D-07', 'UNSAFE_GAIT', [3], 'urgent', 'Prevent unsafe mobilization and obtain urgent clinical review.', 'Urgent clinician', 'Clinical review within configured urgent target')],
  'CGRA-D-08': [flag('CGRA-D-08', 'RECENT_FRACTURE', [3], 'priority', 'Verify restrictions and rehabilitation plan and arrange falls prevention follow-up.', 'Care Manager', 'Same working day acknowledgment')],
  'CGRA-D-09': [flag('CGRA-D-09', 'ASSISTANCE_UNAVAILABLE', [3], 'urgent', 'Create an immediate safe transfer and support plan.', 'Care Manager', 'Prompt review within configured urgent target')],
  'CGRA-E-02': [flag('CGRA-E-02', 'ACUTE_CONFUSION', [3], 'urgent', 'Obtain urgent medical review; use emergency response when there is immediate danger.', 'Urgent clinician', 'Clinical review within configured urgent target')],
  'CGRA-E-08': [flag('CGRA-E-08', 'DANGEROUS_BEHAVIOR', [3], 'urgent', 'Activate the urgent safety pathway; use emergency response for immediate danger.', 'Urgent clinician', 'Prompt safety review')],
  'CGRA-E-09': [
    flag('CGRA-E-09', 'PASSIVE_SELF_HARM', [2], 'urgent', 'Stop routine flow and activate the urgent mental-health safety protocol.', 'Urgent mental-health clinician', 'Immediate acknowledgment and urgent review'),
    flag('CGRA-E-09', 'ACTIVE_SELF_HARM', [3], 'emergency', 'Stop routine flow, keep the elder supported when safe and activate emergency mental-health response.', 'Emergency clinical owner', 'Immediate activation'),
  ],
  'CGRA-F-03': [flag('CGRA-F-03', 'SEVERE_WEIGHT_LOSS', [3], 'priority', 'Arrange nutrition and clinical review and verify current and baseline weight.', 'Care Manager', 'Same working day acknowledgment')],
  'CGRA-F-06': [flag('CGRA-F-06', 'SWALLOWING', [3], 'urgent', 'Stop oral intake if unsafe within scope and activate urgent swallowing/clinical review; use emergency response for choking.', 'Urgent clinician', 'Immediate or urgent clinical response')],
  'CGRA-F-08': [flag('CGRA-F-08', 'NO_MEAL_ACCESS', [3], 'priority', 'Create an immediate food-access action and assess for neglect.', 'Care Manager', 'Same working day acknowledgment')],
  'CGRA-H-03': [flag('CGRA-H-03', 'RECENT_FRAGILITY_FRACTURE', [3], 'priority', 'Arrange fracture rehabilitation and fall-prevention review.', 'Care Manager', 'Same working day acknowledgment')],
  'CGRA-I-07': [flag('CGRA-I-07', 'IMMINENT_HOME_HAZARD', [3], 'emergency', 'Move away from the immediate hazard when safe and activate emergency or safeguarding response.', 'Emergency clinical owner', 'Immediate activation')],
  'CGRA-I-08': [flag('CGRA-I-08', 'UNSAFE_ACCESS', [3], 'urgent', 'Create an immediate safe-mobility plan and urgent home-safety review.', 'Care Manager', 'Prompt review within configured urgent target')],
  'CGRA-K-06': [flag('CGRA-K-06', 'UNSAFE_CARE_MISMATCH', [3], 'urgent', 'Arrange urgent care-management review and safe interim support.', 'Care Manager', 'Prompt review within configured urgent target')],
}

export const SCORED_QUESTIONS: readonly Question[] = (Object.entries(ITEMS) as [DomainId, Item[]][])
  .flatMap(([domainId, items]) =>
    items.map((item): Question => ({
      id: item.id,
      code: item.id,
      assessmentVersion: ASSESSMENT_DEFINITION_VERSION,
      sectionId: `domain-${domainId.toLowerCase()}`,
      domainId,
      label: item.label,
      helper: item.helper,
      type: 'scored-choice',
      required: item.required ?? true,
      critical: item.critical ?? false,
      scored: true,
      options: options(item.id, item.optionLabels),
      redFlags: FLAG_MAP[item.id] ?? [],
      allowedStatuses: item.allowNotApplicable
        ? [...STANDARD_STATUSES, 'not_applicable']
        : STANDARD_STATUSES,
      informationSources: SOURCES,
      evidenceRequirement: item.critical ? 'Verification source required for finalization.' : undefined,
      sourceDocumentReference: SOURCE,
      applicability: item.id === 'CGRA-A-02'
        ? { questionId: 'CGRA-A-01', optionIds: ['CGRA-A-01.P1', 'CGRA-A-01.P2', 'CGRA-A-01.P3'] }
        : undefined,
    })),
  )

export const QUESTION_BY_ID = Object.fromEntries(SCORED_QUESTIONS.map((question) => [question.id, question])) as Record<string, Question>
