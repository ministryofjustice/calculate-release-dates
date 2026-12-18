import OptionalPrisonerContextViewModel from './OptionalPrisonerContextViewModel'
import { CalculationSummaryDatesCardModel } from '../views/pages/components/calculation-summary-dates-card/CalculationSummaryDatesCardModel'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

export default class ViewPastNomisCalculationPageViewModel extends OptionalPrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public calculatedAt: string,
    public reason: string,
    public source: string,
    public calculationSummaryDatesCardModel?: CalculationSummaryDatesCardModel,
    public calculatedByDisplayName?: string,
  ) {
    super(prisonerDetail)
  }
}
