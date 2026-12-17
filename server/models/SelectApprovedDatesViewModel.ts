import PrisonerContextViewModel from './PrisonerContextViewModel'
import { DateSelectConfiguration } from '../services/manualEntryService'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

export default class SelectApprovedDatesViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public calculationRequestId: string,
    public config: DateSelectConfiguration,
    public isAddDatesFlow: boolean,
    public pageCancelRedirectUrl?: string,
    public error?: boolean,
  ) {
    super(prisonerDetail)
  }
}
