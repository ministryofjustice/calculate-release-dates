import PrisonerContextViewModel from '../PrisonerContextViewModel'
import { CrdsPrisonerDetails } from '../../@types/calculateReleaseDates/prisoner'

export default class ManualEntryConfirmationViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public rows: unknown,
    public pageCancelRedirectUrl?: string,
    public existingCalculation: boolean = false,
    public confirmationError: boolean = false,
    public differentDatesConfirmed?: boolean,
  ) {
    super(prisonerDetail)
  }
}
