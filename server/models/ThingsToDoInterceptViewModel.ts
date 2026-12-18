import { ThingToDo } from '@ministryofjustice/hmpps-court-cases-release-dates-design/hmpps/@types'
import PrisonerContextViewModel from './PrisonerContextViewModel'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

export default class ThingsToDoInterceptViewModel extends PrisonerContextViewModel {
  constructor(
    prisonerDetail: CrdsPrisonerDetails,
    public thingsToDo: ThingToDo[],
  ) {
    super(prisonerDetail)
  }
}
