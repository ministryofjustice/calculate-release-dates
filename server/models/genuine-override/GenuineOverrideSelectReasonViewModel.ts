import PrisonerContextViewModel from '../PrisonerContextViewModel'
import { GenuineOverrideReason } from '../../@types/calculateReleaseDates/calculateReleaseDatesClientTypes'
import { CrdsPrisonerDetails } from '../../@types/calculateReleaseDates/prisoner'

export default class GenuineOverrideSelectReasonViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public reasons: GenuineOverrideReason[],
    public reason: string | undefined,
    public reasonFurtherDetail: string | undefined,
    public backLink: string,
    public pageCancelRedirectUrl: string,
  ) {
    super(prisonerDetail)
  }
}
