import PrisonerContextViewModel from './PrisonerContextViewModel'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

export default class RemoveApprovedDateViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public dateToRemove: string,
    public fullDateName: string,
    public pageCancelRedirectUrl?: string,
    public error?: boolean,
  ) {
    super(prisonerDetail)
  }
}
