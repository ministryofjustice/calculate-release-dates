import PrisonerContextViewModel from '../PrisonerContextViewModel'
import { SubmittedDate } from '../../@types/calculateReleaseDates/calculateReleaseDatesClientTypes'
import { EnteredDate } from '../../services/dateValidationService'
import { ManualEntrySelectedDate } from '../../types/ManualJourney'
import { CrdsPrisonerDetails } from '../../@types/calculateReleaseDates/prisoner'

export default class ManualEntryDateEntryViewModel extends PrisonerContextViewModel {
  public errorList: [{ text: string; href: string }]

  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public backLink: string,
    public date: ManualEntrySelectedDate,
    public previousDate?: SubmittedDate,
    public pageCancelRedirectUrl?: string,
    public error?: string,
    public enteredDate?: EnteredDate,
  ) {
    super(prisonerDetail)
  }

  setErrorMessage(error: string, fieldPrefix: string) {
    if (error) {
      this.errorList = [
        {
          text: error,
          href: `#${fieldPrefix}-day`,
        },
      ]
    }
  }
}
