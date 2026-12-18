import PrisonerContextViewModel from '../PrisonerContextViewModel'
import { CrdsPrisonerDetails } from '../../@types/calculateReleaseDates/prisoner'

export default class ManualEntryRemoteDateViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public dateToRemove: string,
    public fullDateName: string,
    public pageCancelRedirectUrl?: string,
    public error?: string,
  ) {
    super(prisonerDetail)
  }
}
