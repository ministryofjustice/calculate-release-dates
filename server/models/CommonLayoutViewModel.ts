import { MiniProfileConfig } from '@ministryofjustice/hmpps-court-cases-release-dates-design/hmpps/@types'
import CommonElementConfig from './CommonElementConfig'
import { hmppsDesignSystemsEnvironmentName } from '../utils/utils'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

export default class CommonLayoutViewModel {
  public commonElementConfig: CommonElementConfig

  constructor(prisonerDetail?: CrdsPrisonerDetails) {
    let miniProfile: MiniProfileConfig
    if (prisonerDetail) {
      miniProfile = {
        person: {
          prisonerNumber: prisonerDetail.offenderNo,
          firstName: prisonerDetail.firstName,
          lastName: prisonerDetail.lastName,
          dateOfBirth: prisonerDetail.dateOfBirth,
          status: prisonerDetail.imprisonmentStatusDescription,
          prisonName: prisonerDetail.assignedLivingUnit?.agencyName,
          cellLocation: prisonerDetail.assignedLivingUnit?.description,
        },
        profileUrl: `/prisoner/${prisonerDetail.offenderNo}`,
        imageUrl: `/prisoner/${prisonerDetail.offenderNo}/image`,
      }
    }
    const env = hmppsDesignSystemsEnvironmentName()
    this.commonElementConfig = {
      environment: env,
      prisonNumber: prisonerDetail?.offenderNo,
      serviceHeader: {
        environment: env,
        prisonNumber: prisonerDetail?.offenderNo,
      },
      miniProfile,
      establishmentCode: prisonerDetail?.agencyId,
    }
  }
}
