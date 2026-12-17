import PrisonerContextViewModel from './PrisonerContextViewModel'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

export default class ApprovedDatesQuestionViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public calculationRequestId: string,
    public pageCancelRedirectUrl?: string,
    public error?: boolean,
  ) {
    super(prisonerDetail)
  }
}
