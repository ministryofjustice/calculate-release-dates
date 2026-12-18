import PrisonerContextViewModel from './PrisonerContextViewModel'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

export default class ConcurrentConsecutiveSentence extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public validationMessage: string,
    public cancelCalculationLink: string,
    public checkInformationLink: string,
  ) {
    super(prisonerDetail)
  }
}
