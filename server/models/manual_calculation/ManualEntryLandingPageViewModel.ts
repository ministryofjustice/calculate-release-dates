import PrisonerContextViewModel from '../PrisonerContextViewModel'
import { ValidationMessage } from '../../@types/calculateReleaseDates/calculateReleaseDatesClientTypes'
import { CrdsPrisonerDetails } from '../../@types/calculateReleaseDates/prisoner'

export default class ManualEntryLandingPageViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public hasIndeterminateSentences: boolean,
    public pageCancelRedirectUrl?: string,
    public validationMessages?: {
      unsupportedSentenceMessages: ValidationMessage[]
      unsupportedCalculationMessages: ValidationMessage[]
      unsupportedManualMessages: ValidationMessage[]
    },
    public existingManualJourney = false,
  ) {
    super(prisonerDetail)
  }
}
