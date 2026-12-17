import nock from 'nock'
import { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'
import config from '../config'
import PrisonerService from '../services/prisonerService'
import { FullPageErrorType } from '../types/FullPageError'
import PrisonApiClient from './prisonApiClient'
import PrisonerSearchApiClient from './prisonerSearchApiClient'
import { PrisonApiPrisoner } from '../@types/prisonApi/prisonClientTypes'

const mockAuthenticationClient: jest.Mocked<AuthenticationClient> = {
  getToken: jest.fn().mockResolvedValue('test-system-token'),
} as unknown as jest.Mocked<AuthenticationClient>

const prisonApiClient = new PrisonApiClient(mockAuthenticationClient)
const prisonerSearchApiClient = new PrisonerSearchApiClient(mockAuthenticationClient)
const prisonerService = new PrisonerService(prisonerSearchApiClient, prisonApiClient)

const stubbedPrisonerData = {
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
} as PrisonApiPrisoner

const caseloads = ['MDI']

describe('Prison API client tests', () => {
  let fakeApi: nock.Scope

  beforeEach(() => {
    config.apis.prisonApi.url = 'http://localhost:8100'
    config.featureToggles.usePrisonerSearch = false
    fakeApi = nock(config.apis.prisonApi.url)
  })

  afterEach(() => {
    nock.cleanAll()
    config.featureToggles.usePrisonerSearch = true
  })

  describe('Prisoner detail', () => {
    it('Get prisoner detail', async () => {
      fakeApi.get('/api/offenders/AA1234A', '').reply(200, stubbedPrisonerData)
      const data = await prisonerService.getPrisonerDetail('AA1234A', 'user1', caseloads, [])
      expect(data).toEqual({
        agencyId: 'MDI',
        bookingId: 123,
        dateOfBirth: '24/06/2000',
        firstName: 'Anon',
        imprisonmentStatus: 'LIFE',
        imprisonmentStatusDescription: 'Serving Life Imprisonment',
        lastName: 'Nobody',
        offenderNo: 'A1234AA',
      })
      expect(nock.isDone()).toBe(true)
    })

    it('Not found', async () => {
      fakeApi.get('/api/offenders/AA1234A', '').reply(404)
      try {
        await prisonerService.getPrisonerDetail('AA1234A', 'user1', caseloads, [])
      } catch (e) {
        expect(e.errorKey).toBe(FullPageErrorType.NOT_IN_CASELOAD)
        expect(e.status).toBe(404)
      }
      expect(nock.isDone()).toBe(true)
    })
  })
})
