import PrisonerContextViewModel from './PrisonerContextViewModel'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

export default class PreviouslyRecordedSledModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public previouslyRecordedSLED: string,
    public calculatedSLED: string,
    public cancelCalculationLink: string,
    public backLink: string,
  ) {
    super(prisonerDetail)
  }
}
