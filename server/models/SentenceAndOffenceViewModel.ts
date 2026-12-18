import {
  AdjustmentDto,
  AnalysedAdjustment,
  AnalysedSentenceAndOffence,
  CalculationUserInputs,
} from '../@types/calculateReleaseDates/calculateReleaseDatesClientTypes'
import { PrisonApiReturnToCustodyDate } from '../@types/prisonApi/prisonClientTypes'
import { ErrorMessages } from '../types/ErrorMessages'
import { groupBy, indexBy } from '../utils/utils'
import CourtCaseTableViewModel from './CourtCaseTableViewModel'
import SentenceTypes from './SentenceTypes'
import AdjustmentTablesModel, {
  adjustmentsTablesFromAdjustmentDTOs,
} from '../views/pages/components/adjustments-tables/AdjustmentTablesModel'
import { CcrdServiceDefinitions } from '../@types/courtCasesReleaseDatesApi/types'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

export default class SentenceAndOffenceViewModel {
  public cases: CourtCaseTableViewModel[]

  public sentenceSequenceToSentence: Map<number, AnalysedSentenceAndOffence>

  public offenceCount: number

  public returnToCustodyDate?: string

  public sentencesAndOffences: AnalysedSentenceAndOffence[]

  public adjustmentsTablesModel: AdjustmentTablesModel

  public constructor(
    public prisonerDetail: CrdsPrisonerDetails,
    public userInputs: CalculationUserInputs,
    sentencesAndOffences: AnalysedSentenceAndOffence[],
    public viewJourney: boolean,
    public ersedEligible: boolean,
    public isUnsupported: boolean,
    returnToCustodyDate?: PrisonApiReturnToCustodyDate,
    public validationErrors?: ErrorMessages,
    adjustmentsDtos?: AnalysedAdjustment[] | AdjustmentDto[],
    public serviceDefinitions?: CcrdServiceDefinitions,
  ) {
    this.cases = Array.from(
      groupBy(sentencesAndOffences, (sent: AnalysedSentenceAndOffence) => sent.caseSequence).values(),
    )
      .map(sentences => new CourtCaseTableViewModel(sentences))
      .sort((a, b) => a.caseSequence - b.caseSequence)
    this.sentenceSequenceToSentence = indexBy(
      sentencesAndOffences,
      (sent: AnalysedSentenceAndOffence) => sent.sentenceSequence,
    )
    this.offenceCount = sentencesAndOffences.length
    this.returnToCustodyDate = returnToCustodyDate?.returnToCustodyDate
    this.sentencesAndOffences = sentencesAndOffences
    this.adjustmentsTablesModel = adjustmentsTablesFromAdjustmentDTOs(adjustmentsDtos ?? [], sentencesAndOffences)
  }

  public rowIsSdsPlus(sentence: AnalysedSentenceAndOffence): boolean {
    return sentence.isSDSPlus === true
  }

  public isErsedChecked(): boolean {
    return this.userInputs?.calculateErsed === true
  }

  public isErsedEligible(): boolean {
    return this.ersedEligible
  }

  public isRecallOnly(): boolean {
    return this.sentencesAndOffences.every(sentence => SentenceTypes.isRecall(sentence))
  }

  public hasMultipleOffencesToASentence(): boolean {
    return this.getMultipleOffencesToASentence().length > 0
  }

  public getMultipleOffencesToASentence(): number[][] {
    const caseAndLIneSequences: { caseSequence: number; lineSequence: number }[] = this.sentencesAndOffences.map(
      sentence => {
        return { caseSequence: sentence.caseSequence, lineSequence: sentence.lineSequence }
      },
    )
    const elementTracker: Record<string, boolean> = {}
    const duplicates: Record<string, { caseSequence: number; lineSequence: number }> = {}

    caseAndLIneSequences.forEach(item => {
      const key = `${item.caseSequence}-${item.lineSequence}`
      if (elementTracker[key]) {
        duplicates[key] = item
      } else {
        elementTracker[key] = true
      }
    })
    return Object.keys(duplicates).map(key => [duplicates[key].caseSequence, duplicates[key].lineSequence])
  }

  public getCourtCasesTabUrl(): string {
    return this.serviceDefinitions?.services.courtCases.href
  }

  public getRecallsTabUrl(): string {
    return this.serviceDefinitions?.services.recalls.href
  }

  public getAdjustmentsTabUrl(): string {
    return this.serviceDefinitions?.services.adjustments.href
  }
}
