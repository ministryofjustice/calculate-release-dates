import { Readable } from 'stream'
import PrisonApiClient from '../data/prisonApiClient'
import PrisonerSearchApiClient from '../data/prisonerSearchApiClient'
import { FullPageError } from '../types/FullPageError'
import deriveAccessibleCaseloads from '../utils/caseloads'
import { PrisonApiReturnToCustodyDate, PrisonApiUserCaseloads } from '../@types/prisonApi/prisonClientTypes'
import logger from '../../logger'
import config from '../config'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

export default class PrisonerService {
  constructor(
    private readonly prisonerSearchApiClient: PrisonerSearchApiClient,
    private readonly prisonApiClient: PrisonApiClient,
  ) {}

  async getPrisonerImage(username: string, nomsId: string): Promise<Readable> {
    return this.prisonApiClient.getPrisonerImage(nomsId, username)
  }

  async getPrisonerDetail(
    nomsId: string,
    username: string,
    userCaseloads: string[],
    userRoles: string[],
  ): Promise<CrdsPrisonerDetails> {
    return this.getAccessiblePrisoner(nomsId, username, userCaseloads, userRoles)
  }

  async checkPrisonerAccess(
    nomsId: string,
    username: string,
    userCaseloads: string[],
    userRoles: string[],
  ): Promise<CrdsPrisonerDetails> {
    return this.getAccessiblePrisoner(nomsId, username, userCaseloads, userRoles)
  }

  private getAccessiblePrisoner(
    nomsId: string,
    username: string,
    userCaseloads: string[],
    userRoles: string[],
  ): Promise<CrdsPrisonerDetails> {
    const accessibleCaseloads = deriveAccessibleCaseloads(userCaseloads, userRoles)
    return this.getPrisonerDetailImpl(nomsId, username, accessibleCaseloads)
  }

  private async getPrisonerDetailImpl(
    nomsId: string,
    username: string,
    accessibleCaseloads: string[],
  ): Promise<CrdsPrisonerDetails> {
    try {
      let prisonerDetail: CrdsPrisonerDetails
      if (config.featureToggles.usePrisonerSearch) {
        const prisonerSearchPrisoner = await this.prisonerSearchApiClient.getPrisonerDetail(nomsId, username)
        prisonerDetail = {
          offenderNo: prisonerSearchPrisoner.prisonerNumber,
          bookingId: Number(prisonerSearchPrisoner.bookingId),
          firstName: prisonerSearchPrisoner.firstName,
          middleName: prisonerSearchPrisoner.middleNames,
          lastName: prisonerSearchPrisoner.lastName,
          dateOfBirth: prisonerSearchPrisoner.dateOfBirth,
          agencyId: prisonerSearchPrisoner.prisonId,
          imprisonmentStatus: prisonerSearchPrisoner.imprisonmentStatus,
          imprisonmentStatusDescription: prisonerSearchPrisoner.imprisonmentStatusDescription,
          assignedLivingUnit: {
            agencyName: prisonerSearchPrisoner.prisonName,
            description: prisonerSearchPrisoner.cellLocation,
          },
        }
      } else {
        const prisonApiPrisoner = await this.prisonApiClient.getPrisonerDetail(nomsId, username)
        prisonerDetail = {
          offenderNo: prisonApiPrisoner.offenderNo,
          bookingId: prisonApiPrisoner.bookingId,
          firstName: prisonApiPrisoner.firstName,
          middleName: prisonApiPrisoner.middleName,
          lastName: prisonApiPrisoner.lastName,
          dateOfBirth: prisonApiPrisoner.dateOfBirth,
          agencyId: prisonApiPrisoner.agencyId,
          imprisonmentStatus: prisonApiPrisoner.imprisonmentStatus,
          imprisonmentStatusDescription: prisonApiPrisoner.imprisonmentStatusDescription,
        }
        if (prisonApiPrisoner.assignedLivingUnit) {
          prisonerDetail.assignedLivingUnit = {
            agencyName: prisonApiPrisoner.assignedLivingUnit.agencyName,
            description: prisonApiPrisoner.assignedLivingUnit.description,
          }
        }
      }

      logger.info('Accessible caseloads:', accessibleCaseloads)
      logger.info('Prisoner agencyId:', prisonerDetail.agencyId)

      if (accessibleCaseloads.includes(prisonerDetail.agencyId || '')) {
        return prisonerDetail
      }

      throw FullPageError.notInCaseLoadError(prisonerDetail)
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'responseStatus' in error &&
        (error as { responseStatus?: number }).responseStatus === 404 &&
        !(error instanceof FullPageError)
      ) {
        throw FullPageError.notInCaseLoadError()
      }
      throw error
    }
  }

  async getUsersCaseloads(token: string): Promise<PrisonApiUserCaseloads[]> {
    return this.prisonApiClient.getUsersCaseloads(token)
  }

  async getReturnToCustodyDate(bookingId: number, username: string): Promise<PrisonApiReturnToCustodyDate> {
    const { returnToCustodyDate } = await this.prisonApiClient.getFixedTermRecallDetails(bookingId, username)
    return { bookingId, returnToCustodyDate: returnToCustodyDate ?? '' }
  }
}
