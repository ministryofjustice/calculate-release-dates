import PrisonerContextViewModel from '../PrisonerContextViewModel'
import { DateSelectConfiguration } from '../../services/manualEntryService'
import { CrdsPrisonerDetails } from '../../@types/calculateReleaseDates/prisoner'

export default class ManualEntrySelectDatesViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public config: DateSelectConfiguration,
    public pageCancelRedirectUrl?: string,
    public insufficientDatesSelected?: boolean,
    public existingCalculation?: boolean,
  ) {
    super(prisonerDetail)
  }
}
