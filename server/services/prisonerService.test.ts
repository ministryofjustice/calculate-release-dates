import nock from 'nock'
import { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'
import config from '../config'
import PrisonerService from './prisonerService'
import { PrisonApiPrisoner, PrisonApiUserCaseloads } from '../@types/prisonApi/prisonClientTypes'
import { FullPageErrorType } from '../types/FullPageError'
import AuthorisedRoles from '../enumerations/authorisedRoles'
import PrisonApiClient from '../data/prisonApiClient'
import PrisonerSearchApiClient from '../data/prisonerSearchApiClient'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'
import { PrisonerSearchPrisoner } from '../@types/prisonerOffenderSearch/prisonerSearchClientTypes'

const caseload = {
  caseLoadId: 'MDI',
} as PrisonApiUserCaseloads

const prisonApiDetails: PrisonApiPrisoner = {
  bookingId: 123,
  offenderNo: 'A1234AA',
  firstName: 'Anon',
  lastName: 'Nobody',
  latestLocationId: 'LEI',
  locationDescription: 'Inside - Leeds HMP',
  dateOfBirth: '24/06/2000',
  age: 21,
  activeFlag: true,
  legalStatus: 'REMAND',
  category: 'Cat C',
  imprisonmentStatus: 'LIFE',
  imprisonmentStatusDescription: 'Serving Life Imprisonment',
  religion: 'Christian',
  agencyId: 'MDI',
  assignedLivingUnit: {
    agencyName: 'Leeds HMP',
    description: 'Cell 01',
  },
}
const prisonerSearchApiDetails: PrisonerSearchPrisoner = {
  prisonerNumber: 'A1234AA',
  bookingId: '123',
  firstName: 'Anon',
  lastName: 'Nobody',
  dateOfBirth: '24/06/2000',
  imprisonmentStatus: 'LIFE',
  imprisonmentStatusDescription: 'Serving Life Imprisonment',
  prisonId: 'MDI',
  prisonName: 'Leeds HMP',
  cellLocation: 'Cell 01',
}

const expectedPrisonerDetails: CrdsPrisonerDetails = {
  offenderNo: 'A1234AA',
  bookingId: 123,
  firstName: 'Anon',
  lastName: 'Nobody',
  dateOfBirth: '24/06/2000',
  imprisonmentStatus: 'LIFE',
  imprisonmentStatusDescription: 'Serving Life Imprisonment',
  agencyId: 'MDI',
  assignedLivingUnit: {
    agencyName: 'Leeds HMP',
    description: 'Cell 01',
  },
}

const token = 'token'

describe('Prisoner service related tests', () => {
  let hmppsAuthClient: jest.Mocked<AuthenticationClient>
  let prisonApiClient: jest.Mocked<PrisonApiClient>
  let prisonerSearchApiClient: jest.Mocked<PrisonerSearchApiClient>
  let prisonerService: PrisonerService
  let fakePrisonApi: nock.Scope
  let fakePrisonerSearchApi: nock.Scope

  beforeEach(() => {
    config.apis.prisonApi.url = 'http://localhost:8100'
    config.apis.prisonerSearch.url = 'http://localhost:8200'
    fakePrisonApi = nock(config.apis.prisonApi.url)
    fakePrisonerSearchApi = nock(config.apis.prisonerSearch.url)
    hmppsAuthClient = {
      getToken: jest.fn().mockResolvedValue('test-system-token'),
    } as unknown as jest.Mocked<AuthenticationClient>

    prisonApiClient = new PrisonApiClient(hmppsAuthClient) as jest.Mocked<PrisonApiClient>
    prisonerSearchApiClient = new PrisonerSearchApiClient(hmppsAuthClient) as jest.Mocked<PrisonerSearchApiClient>
    prisonerService = new PrisonerService(prisonerSearchApiClient, prisonApiClient)
  })

  afterEach(() => {
    nock.cleanAll()
    config.featureToggles.usePrisonerSearch = true
  })

  describe('prisonerService', () => {
    it('should fetch user caseloads', async () => {
      fakePrisonApi.get(`/api/users/me/caseLoads`).reply(200, [caseload])

      const result = await prisonerService.getUsersCaseloads(token)

      expect(result).toEqual([caseload])
    })

    describe.each([true, false])('getPrisonerDetail using prisoner search: %s', (usePrisonerSearch: boolean) => {
      beforeEach(() => {
        config.featureToggles.usePrisonerSearch = usePrisonerSearch
      })
      it('should return prisoner details when agencyId is in user caseloads', async () => {
        fakePrisonApi.get(`/api/offenders/A1234AB`).reply(200, prisonApiDetails)
        fakePrisonerSearchApi.get(`/prisoner/A1234AB`).reply(200, prisonerSearchApiDetails)

        const result = await prisonerService.getPrisonerDetail('A1234AB', 'user1', ['MDI'], [])

        expect(result).toEqual(expectedPrisonerDetails)
      })

      it('should throw NOT_IN_CASELOAD when agencyId not in derived caseloads', async () => {
        fakePrisonApi.get(`/api/offenders/A1234AB`).reply(200, { ...prisonApiDetails, agencyId: 'LEX' })
        fakePrisonerSearchApi.get(`/prisoner/A1234AB`).reply(200, { ...prisonerSearchApiDetails, prisonId: 'LEX' })

        await expect(prisonerService.getPrisonerDetail('A1234AB', 'user1', ['MDI'], [])).rejects.toMatchObject({
          errorKey: FullPageErrorType.NOT_IN_CASELOAD,
          status: 404,
        })
      })

      it('should return prisoner details when agencyId is OUT and user has Released Prisoner Viewing role', async () => {
        fakePrisonApi.get(`/api/offenders/A1234AB`).reply(200, { ...prisonApiDetails, agencyId: 'OUT' })
        fakePrisonerSearchApi.get(`/prisoner/A1234AB`).reply(200, { ...prisonerSearchApiDetails, prisonId: 'OUT' })

        const result = await prisonerService.getPrisonerDetail(
          'A1234AB',
          'user1',
          ['MDI'],
          [AuthorisedRoles.ROLE_INACTIVE_BOOKINGS],
        )

        expect(result.agencyId).toBe('OUT')
      })

      it('should throw NOT_IN_CASELOAD when agencyId is OUT and user lacks relevant role', async () => {
        fakePrisonApi.get(`/api/offenders/A1234AB`).reply(200, { ...prisonApiDetails, agencyId: 'OUT' })
        fakePrisonerSearchApi.get(`/prisoner/A1234AB`).reply(200, { ...prisonerSearchApiDetails, prisonId: 'OUT' })

        await expect(prisonerService.getPrisonerDetail('A1234AB', 'user1', ['MDI'], [])).rejects.toMatchObject({
          errorKey: FullPageErrorType.NOT_IN_CASELOAD,
          status: 404,
        })
      })
    })
  })
})
