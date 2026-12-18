import { SuperAgentRequest } from 'superagent'
import { stubFor } from './wiremock'
import { PrisonerSearchPrisoner } from '../../server/@types/prisonerOffenderSearch/prisonerSearchClientTypes'

export default {
  stubGetPrisonerDetails: (): SuperAgentRequest => {
    const prisonerDetails: PrisonerSearchPrisoner = {
      prisonerNumber: 'A1234AB',
      bookingId: '1234',
      firstName: 'Marvin',
      lastName: 'Haggler',
      dateOfBirth: '1965-02-03',
      prisonId: 'MDI',
      imprisonmentStatusDescription: 'Some Status',
      prisonName: 'Foo Prison (HMP)',
      cellLocation: 'D-2-003',
    }
    return stubFor({
      request: {
        method: 'GET',
        urlPattern: '/prison-search-api/prisoner/A1234AB',
      },
      response: {
        status: 200,
        headers: { 'Content-Type': 'application/json;charset=UTF-8' },
        jsonBody: prisonerDetails,
      },
    })
  },
}
