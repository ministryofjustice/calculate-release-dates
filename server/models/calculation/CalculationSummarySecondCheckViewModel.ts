import { LatestCalculationCardConfig } from '@ministryofjustice/hmpps-court-cases-release-dates-design/hmpps/@types'
import PrisonerContextViewModel from '../PrisonerContextViewModel'
import { CrdsPrisonerDetails } from '../../@types/calculateReleaseDates/prisoner'

export default class CalculationSecondCheckSummaryPageViewModel extends PrisonerContextViewModel {
  constructor(
    public prisonerDetail: CrdsPrisonerDetails,
    public calculationType: string,
    public latestCalculationCardConfig?: LatestCalculationCardConfig,
    public cancelUrl?: string,
    public backLink?: string,
  ) {
    super(prisonerDetail)
  }
}
