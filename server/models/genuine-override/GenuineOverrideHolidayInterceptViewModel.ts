import PrisonerContextViewModel from '../PrisonerContextViewModel'
import { CrdsPrisonerDetails } from '../../@types/calculateReleaseDates/prisoner'

export default class GenuineOverrideHolidayInterceptViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public continueUrl: string,
    public backLink: string,
    public pageCancelRedirectUrl: string,
  ) {
    super(prisonerDetail)
  }
}
