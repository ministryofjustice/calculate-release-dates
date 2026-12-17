import PrisonerContextViewModel from '../PrisonerContextViewModel'
import { CrdsPrisonerDetails } from '../../@types/calculateReleaseDates/prisoner'

export default class CalculationCompleteViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public calculationRequestId: number,
    public noDates: string,
    public hasIndeterminateSentence: boolean,
    public isSecondCheck: boolean = false,
  ) {
    super(prisonerDetail)
  }
}
