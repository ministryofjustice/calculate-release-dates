import { CalculationSummaryDatesCardModel } from '../../views/pages/components/calculation-summary-dates-card/CalculationSummaryDatesCardModel'
import { CrdsPrisonerDetails } from '../../@types/calculateReleaseDates/prisoner'

export default class CalculationSummaryOverridesViewModel {
  constructor(
    public calculationRequestId: number,
    public nomsId: string,
    public prisonerDetail: CrdsPrisonerDetails,
    public calculatedByDisplayName: string,
    public overrideReason: string,
    public crdsDates: CalculationSummaryDatesCardModel,
    public overrideDates: CalculationSummaryDatesCardModel,
  ) {
    // intentionally left blank
  }
}
