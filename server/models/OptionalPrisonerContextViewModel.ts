import CommonLayoutViewModel from './CommonLayoutViewModel'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

export default abstract class PrisonerCalculationOverviewOptionalPrisonerContextViewModel extends CommonLayoutViewModel {
  protected prisonerDetail?: CrdsPrisonerDetails

  protected constructor(prisonerDetail?: CrdsPrisonerDetails) {
    super(prisonerDetail)
    this.prisonerDetail = prisonerDetail
  }
}
