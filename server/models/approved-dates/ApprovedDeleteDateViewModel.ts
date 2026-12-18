import PrisonerContextViewModel from '../PrisonerContextViewModel'
import { CrdsPrisonerDetails } from '../../@types/calculateReleaseDates/prisoner'

export default class ApprovedDeleteDateViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public description: string,
    public pageCancelRedirectUrl: string,
  ) {
    super(prisonerDetail)
  }
}
