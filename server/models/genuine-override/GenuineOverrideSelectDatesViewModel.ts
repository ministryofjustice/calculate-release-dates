import PrisonerContextViewModel from '../PrisonerContextViewModel'
import { SelectedDateCheckBox } from '../../services/manualEntryService'
import { CrdsPrisonerDetails } from '../../@types/calculateReleaseDates/prisoner'

export default class GenuineOverrideSelectDatesViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public checkboxes: SelectedDateCheckBox[],
    public backLink: string,
    public pageCancelRedirectUrl: string,
  ) {
    super(prisonerDetail)
  }
}
