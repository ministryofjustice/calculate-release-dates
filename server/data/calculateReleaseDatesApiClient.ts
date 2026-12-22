import { asSystem, asUser, RestClient } from '@ministryofjustice/hmpps-rest-client'
import { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'
import config from '../config'
import {
  UnusedDeductionsComparisonInput,
  UnusedDeductionsComparisonOverview,
  UnusedDeductionsComparisonPage,
  UnusedDeductionsComparisonOverviewOptions,
  UnusedDeductionsComparisonPersonDetail,
  UnusedDeductionsComparisonSummary,
} from '../@types/calculateReleaseDates/unusedDeductionsComparisonTypes'
import {
  AdjustmentDto,
  Agency,
  AgencySwitchUpdateResult,
  AnalysedAdjustment,
  AnalysedSentenceAndOffence,
  ApprovedDatesInputResponse,
  ManualCalculationInputResponse,
  BookingCalculation,
  CalculationReason,
  CalculationRequestModel,
  CalculationUserInputs,
  Comparison,
  ComparisonOverview,
  ComparisonPersonDiscrepancyRequest,
  ComparisonPersonDiscrepancySummary,
  ComparisonPersonOverview,
  ComparisonSummary,
  DateTypeDefinition,
  DetailedCalculationResults,
  ErsedEligibility,
  GenuineOverrideCreatedResponse,
  GenuineOverrideInputResponse,
  GenuineOverrideReason,
  GenuineOverrideRequest,
  HistoricCalculation,
  LatestCalculation,
  ManualEntryRequest,
  NomisCalculationSummary,
  PersonComparisonInputs,
  SubmitCalculationRequest,
  SupportedValidationResponse,
  ValidationMessage,
  WorkingDay,
  ConfirmSecondCheckResult,
  PrisonerCalculationOverview,
  ConfigItem,
  HistoricCalculationSummaryPage,
  PageComparisonSummary,
} from '../@types/calculateReleaseDates/calculateReleaseDatesClientTypes'
import logger from '../../logger'
import {
  AnalysedPrisonApiBookingAndSentenceAdjustments,
  PrisonApiPrisoner,
  PrisonApiReturnToCustodyDate,
} from '../@types/prisonApi/prisonClientTypes'
import ComparisonType from '../enumerations/comparisonType'
import ManualCalculationResponse from '../models/manual_calculation/ManualCalculationResponse'

export default class CalculateReleaseDatesApiClient extends RestClient {
  constructor(authenticationClient: AuthenticationClient) {
    super('Calculate release dates API', config.apis.calculateReleaseDates, logger, authenticationClient)
  }

  calculatePreliminaryReleaseDates(
    prisonerId: string,
    calculationRequestModel: CalculationRequestModel,
    username: string,
  ): Promise<BookingCalculation> {
    return this.post<BookingCalculation>(
      {
        path: `/calculation/${prisonerId}`,
        data: calculationRequestModel || null,
      },
      asSystem(username),
    )
  }

  getCalculationResults(calculationRequestId: number, username: string): Promise<BookingCalculation> {
    return this.get<BookingCalculation>(
      {
        path: `/calculation/results/${calculationRequestId}`,
      },
      asSystem(username),
    )
  }

  getNextWorkingDay(date: string, username: string): Promise<WorkingDay> {
    return this.get<WorkingDay>({ path: `/working-day/next/${date}` }, asSystem(username))
  }

  getCalculationReasons(username: string): Promise<CalculationReason[]> {
    return this.get<CalculationReason[]>({ path: `/calculation-reasons/` }, asSystem(username))
  }

  getGenuineOverrideReasons(username: string): Promise<GenuineOverrideReason[]> {
    return this.get<GenuineOverrideReason[]>({ path: `/genuine-override/reasons` }, asSystem(username))
  }

  getPrisonerDetail(calculationId: number, username: string): Promise<PrisonApiPrisoner> {
    return this.get<PrisonApiPrisoner>({ path: `/calculation/prisoner-details/${calculationId}` }, asSystem(username))
  }

  getSentencesAndOffences(calculationId: number, username: string): Promise<AnalysedSentenceAndOffence[]> {
    return this.get<AnalysedSentenceAndOffence[]>(
      {
        path: `/calculation/sentence-and-offence-information/${calculationId}`,
      },
      asSystem(username),
    )
  }

  getReturnToCustodyDate(calculationId: number, username: string): Promise<PrisonApiReturnToCustodyDate> {
    return this.get<PrisonApiReturnToCustodyDate>(
      {
        path: `/calculation/return-to-custody/${calculationId}`,
      },
      asSystem(username),
    )
  }

  getBookingAndSentenceAdjustments(
    calculationId: number,
    username: string,
  ): Promise<AnalysedPrisonApiBookingAndSentenceAdjustments> {
    return this.get<AnalysedPrisonApiBookingAndSentenceAdjustments>(
      {
        path: `/calculation/adjustments/${calculationId}`,
      },
      asSystem(username),
    )
  }

  getAdjustmentsDtosForCalculation(calculationId: number, username: string): Promise<AdjustmentDto[]> {
    return this.get<AdjustmentDto[]>(
      {
        path: `/calculation/adjustments/${calculationId}`,
        query: { 'adjustments-api': true },
      },
      asSystem(username),
    )
  }

  getLatestCalculation(prisonerId: string, bookingId: number, username: string): Promise<BookingCalculation> {
    return this.get<BookingCalculation>(
      {
        path: `/calculation/results/${prisonerId}/${bookingId}`,
      },
      asSystem(username),
    )
  }

  getCalculationUserInputs(calculationId: number, username: string): Promise<CalculationUserInputs> {
    return this.get<CalculationUserInputs>(
      {
        path: `/calculation/calculation-user-input/${calculationId}`,
      },
      asSystem(username),
    )
  }

  getUnsupportedSentenceValidation(prisonerId: string, username: string): Promise<SupportedValidationResponse> {
    return this.get<SupportedValidationResponse>(
      {
        path: `/validation/${prisonerId}/supported-validation`,
      },
      asSystem(username),
    )
  }

  hasIndeterminateSentences(bookingId: number, username: string): Promise<boolean> {
    return this.get<boolean>(
      {
        path: `/manual-calculation/${bookingId}/has-indeterminate-sentences`,
      },
      asSystem(username),
    )
  }

  createUnusedDeductionsComparison(
    input: UnusedDeductionsComparisonInput,
    username: string,
  ): Promise<UnusedDeductionsComparisonSummary> {
    return this.post<UnusedDeductionsComparisonSummary>(
      { path: '/unused-deductions/comparison', data: input },
      asSystem(username),
    )
  }

  getUnusedDeductionsComparisons(
    page: number,
    size: number,
    username: string,
    calculatedByCurrentUser: boolean,
  ): Promise<UnusedDeductionsComparisonPage> {
    return this.get<UnusedDeductionsComparisonPage>(
      { path: '/unused-deductions/comparison', query: { page, size, calculatedByCurrentUser } },
      asSystem(username),
    )
  }

  getUnusedDeductionsComparison(
    reference: string,
    options: UnusedDeductionsComparisonOverviewOptions,
    username: string,
  ): Promise<UnusedDeductionsComparisonOverview> {
    const query = Object.fromEntries(
      Object.entries(options).filter(([, value]) => value !== undefined && value !== null && value !== ''),
    )
    return this.get<UnusedDeductionsComparisonOverview>(
      { path: `/unused-deductions/comparison/${reference}`, query },
      asSystem(username),
    )
  }

  getUnusedDeductionsComparisonPerson(
    reference: string,
    personReference: string,
    username: string,
  ): Promise<UnusedDeductionsComparisonPersonDetail> {
    return this.get<UnusedDeductionsComparisonPersonDetail>(
      { path: `/unused-deductions/comparison/${reference}/person/${personReference}` },
      asSystem(username),
    )
  }

  createPrisonComparison(prison: string, comparisonType: ComparisonType, username: string): Promise<Comparison> {
    return this.post<Comparison>(
      {
        path: '/comparison',
        data: { criteria: {}, prison, comparisonType },
      },
      asSystem(username),
    )
  }

  getPrisonComparison(comparisonReference: string, username: string): Promise<ComparisonOverview> {
    return this.get<ComparisonOverview>({ path: `/comparison/${comparisonReference}` }, asSystem(username))
  }

  getPrisonComparisons(username: string): Promise<ComparisonSummary[]> {
    return this.get<ComparisonSummary[]>({ path: '/comparison' }, asSystem(username))
  }

  searchComparisons(
    prison: string,
    calculatedByCurrentUser: boolean,
    page: number,
    size: number,
    username: string,
  ): Promise<PageComparisonSummary> {
    return this.get<PageComparisonSummary>(
      {
        path: '/comparison/search',
        query: { prison, calculatedByCurrentUser, page, size },
      },
      asSystem(username),
    )
  }

  getManualComparisons(username: string): Promise<ComparisonSummary[]> {
    return this.get<ComparisonSummary[]>({ path: '/comparison/manual' }, asSystem(username))
  }

  createManualComparison(prisonerIds: string[], username: string): Promise<Comparison> {
    return this.post<Comparison>(
      {
        path: '/comparison/manual',
        data: { prisonerIds },
      },
      asSystem(username),
    )
  }

  getManualComparison(comparisonReference: string, username: string): Promise<ComparisonOverview> {
    return this.get<ComparisonOverview>({ path: `/comparison/manual/${comparisonReference}` }, asSystem(username))
  }

  getPrisonMismatchComparison(
    comparisonReference: string,
    mismatchReference: string,
    username: string,
  ): Promise<ComparisonPersonOverview> {
    return this.get<ComparisonPersonOverview>(
      {
        path: `/comparison/${comparisonReference}/mismatch/${mismatchReference}`,
      },
      asSystem(username),
    )
  }

  getPersonComparisonInputData(
    comparisonReference: string,
    mismatchReference: string,
    username: string,
  ): Promise<PersonComparisonInputs> {
    return this.get<PersonComparisonInputs>(
      {
        path: `/comparison/${comparisonReference}/mismatch/${mismatchReference}/input-data`,
      },
      asSystem(username),
    )
  }

  getMismatchDiscrepancy(
    comparisonReference: string,
    mismatchReference: string,
    username: string,
  ): Promise<ComparisonPersonDiscrepancySummary> {
    return this.get<ComparisonPersonDiscrepancySummary>(
      {
        path: `/comparison/${comparisonReference}/mismatch/${mismatchReference}/discrepancy`,
      },
      asSystem(username),
    )
  }

  getManualMismatchDiscrepancy(
    comparisonReference: string,
    mismatchReference: string,
    username: string,
  ): Promise<ComparisonPersonDiscrepancySummary> {
    return this.get<ComparisonPersonDiscrepancySummary>(
      {
        path: `/comparison/manual/${comparisonReference}/mismatch/${mismatchReference}/discrepancy`,
      },
      asSystem(username),
    )
  }

  createMismatchDiscrepancy(
    comparisonReference: string,
    mismatchReference: string,
    discrepancy: ComparisonPersonDiscrepancyRequest,
    username: string,
  ): Promise<ComparisonPersonDiscrepancySummary> {
    return this.post<ComparisonPersonDiscrepancySummary>(
      {
        path: `/comparison/${comparisonReference}/mismatch/${mismatchReference}/discrepancy`,
        data: discrepancy,
      },
      asSystem(username),
    )
  }

  createManualMismatchDiscrepancy(
    comparisonReference: string,
    mismatchReference: string,
    discrepancy: ComparisonPersonDiscrepancyRequest,
    username: string,
  ): Promise<ComparisonPersonDiscrepancySummary> {
    return this.post<ComparisonPersonDiscrepancySummary>(
      {
        path: `/comparison/manual/${comparisonReference}/mismatch/${mismatchReference}/discrepancy`,
        data: discrepancy,
      },
      asSystem(username),
    )
  }

  getManualMismatchComparison(
    comparisonReference: string,
    mismatchReference: string,
    username: string,
  ): Promise<ComparisonPersonOverview> {
    return this.get<ComparisonPersonOverview>(
      {
        path: `/comparison/manual/${comparisonReference}/mismatch/${mismatchReference}`,
      },
      asSystem(username),
    )
  }

  getDisabledNomisAgencies(username: string): Promise<Agency[]> {
    return this.get<Agency[]>(
      {
        path: `/feature-toggle/nomis-calc-disabled`,
      },
      asSystem(username),
    )
  }

  updateDisabledNomisAgencies(username: string): Promise<AgencySwitchUpdateResult> {
    return this.post<AgencySwitchUpdateResult>(
      {
        path: `/feature-toggle/nomis-calc-disabled`,
      },
      asSystem(username),
    )
  }

  getAnalysedSentencesAndOffences(bookingId: number, username: string): Promise<AnalysedSentenceAndOffence[]> {
    return this.get<AnalysedSentenceAndOffence[]>(
      {
        path: `/sentence-and-offence-information/${bookingId}`,
      },
      asSystem(username),
    )
  }

  getAdjustmentsForPrisoner(prisonerId: string, username: string): Promise<AnalysedAdjustment[]> {
    return this.get<AnalysedAdjustment[]>(
      {
        path: `/adjustments/${prisonerId}`,
      },
      asSystem(username),
    )
  }

  validate(prisonerId: string, userInput: CalculationUserInputs, username: string): Promise<ValidationMessage[]> {
    return this.post<ValidationMessage[]>(
      {
        path: `/validation/${prisonerId}/full-validation`,
        data: userInput || null,
      },
      asSystem(username),
    )
  }

  getBookingManualEntryValidation(prisonerId: string, username: string): Promise<ValidationMessage[]> {
    return this.get<ValidationMessage[]>(
      {
        path: `/validation/${prisonerId}/manual-entry-validation`,
      },
      asSystem(username),
    )
  }

  getManualEntryDateValidation(dateTypes: string[], username: string): Promise<ValidationMessage[]> {
    return this.get<ValidationMessage[]>(
      {
        path: `/validation/manual-entry-dates-validation?releaseDates=${dateTypes.join(',')}`,
      },
      asSystem(username),
    )
  }

  getCalculationHistory(prisonerId: string, username: string): Promise<HistoricCalculation[]> {
    return this.get<HistoricCalculation[]>(
      {
        path: `/historicCalculations/${prisonerId}`,
      },
      asSystem(username),
    )
  }

  getCalculationHistoryPage(
    prisonerId: string,
    page: number,
    size: number,
    username: string,
  ): Promise<HistoricCalculationSummaryPage> {
    return this.get<HistoricCalculationSummaryPage>(
      {
        path: `/calculation-history/${prisonerId}`,
        query: { page, size },
      },
      asSystem(username),
    )
  }

  getDetailedCalculationResults(calculationRequestId: number, username: string): Promise<DetailedCalculationResults> {
    return this.get<DetailedCalculationResults>(
      {
        path: `/calculation/detailed-results/${calculationRequestId}`,
      },
      asSystem(username),
    )
  }

  getLatestCalculationForPrisoner(prisonerId: string, username: string): Promise<LatestCalculation> {
    return this.get<LatestCalculation>(
      {
        path: `/calculation/${prisonerId}/latest`,
      },
      asSystem(username),
    )
  }

  getNomisCalculationSummary(offenderSentCalcId: number, username: string): Promise<NomisCalculationSummary> {
    return this.get<NomisCalculationSummary>(
      {
        path: `/calculation/nomis-calculation-summary/${offenderSentCalcId}`,
      },
      asSystem(username),
    )
  }

  async getDateTypeDefinitions(username: string): Promise<DateTypeDefinition[]> {
    return this.get<DateTypeDefinition[]>(
      {
        path: '/reference-data/date-type',
      },
      asSystem(username),
    )
  }

  getErsedEligibility(bookingId: number, username: string): Promise<ErsedEligibility> {
    return this.get<ErsedEligibility>(
      {
        path: `/eligibility/${bookingId}/ersed`,
      },
      asSystem(username),
    )
  }

  getGenuineOverrideInputs(calculationRequestId: number, username: string): Promise<GenuineOverrideInputResponse> {
    return this.get<GenuineOverrideInputResponse>(
      {
        path: `/genuine-override/calculation/${calculationRequestId}/inputs`,
      },
      asSystem(username),
    )
  }

  getApprovedDatesInputs(prisonerId: string, username: string): Promise<ApprovedDatesInputResponse> {
    return this.get<ApprovedDatesInputResponse>(
      {
        path: `/approved-dates/${prisonerId}/inputs`,
      },
      asSystem(username),
    )
  }

  getManualCalculationInputs(prisonerId: string, username: string): Promise<ManualCalculationInputResponse> {
    return this.get<ManualCalculationInputResponse>(
      {
        path: `/manual-calculation/${prisonerId}/inputs`,
      },
      asSystem(username),
    )
  }

  hasRecallSentences(bookingId: number, username: string): Promise<boolean> {
    return this.get<boolean>(
      {
        path: `/manual-calculation/${bookingId}/has-recall-sentences`,
      },
      asSystem(username),
    )
  }

  hasExistingManualCalculation(prisonerId: string, username: string): Promise<boolean> {
    return this.get<boolean>(
      {
        path: `/manual-calculation/${prisonerId}/has-existing-calculation`,
      },
      asSystem(username),
    )
  }

  confirmCalculation(
    calculationRequestId: number,
    body: SubmitCalculationRequest,
    token: string,
    username: string,
  ): Promise<BookingCalculation> {
    return this.post<BookingCalculation>(
      {
        path: `/calculation/confirm/${calculationRequestId}`,
        data: body,
      },
      config.featureToggles.useSystemTokenToWriteToNomis ? asSystem(username) : asUser(token),
    )
  }

  confirmSecondCheck(calculationRequestId: number, token: string, username: string): Promise<ConfirmSecondCheckResult> {
    return this.post<ConfirmSecondCheckResult>(
      {
        path: `/calculation/confirm/second-check/${calculationRequestId}`,
      },
      config.featureToggles.useSystemTokenToWriteToNomis ? asSystem(username) : asUser(token),
    )
  }

  createGenuineOverrideForCalculation(
    calculationRequestId: number,
    body: GenuineOverrideRequest,
    token: string,
    username: string,
  ): Promise<GenuineOverrideCreatedResponse> {
    return this.post<GenuineOverrideCreatedResponse>(
      {
        path: `/genuine-override/calculation/${calculationRequestId}`,
        data: body,
      },
      config.featureToggles.useSystemTokenToWriteToNomis ? asSystem(username) : asUser(token),
    )
  }

  storeManualCalculation(
    nomsId: string,
    manualEntryRequest: ManualEntryRequest,
    token: string,
    username: string,
  ): Promise<ManualCalculationResponse> {
    return this.post<ManualCalculationResponse>(
      {
        path: `/manual-calculation/${nomsId}`,
        data: manualEntryRequest,
      },
      config.featureToggles.useSystemTokenToWriteToNomis ? asSystem(username) : asUser(token),
    )
  }

  getConfigItems(username: string): Promise<ConfigItem[]> {
    return this.get<ConfigItem[]>(
      {
        path: `/configuration/all`,
      },
      asSystem(username),
    )
  }

  getPrisonerCalculationOverview(nomsId: string, username: string): Promise<PrisonerCalculationOverview> {
    return this.get<PrisonerCalculationOverview>(
      {
        path: `/calculation/${nomsId}/overview`,
      },
      asSystem(username),
    )
  }
}
