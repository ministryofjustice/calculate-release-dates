import { asSystem, AuthenticationClient, RestClient } from '@ministryofjustice/hmpps-rest-client'
import config from '../config'
import { PrisonerSearchPrisoner } from '../@types/prisonerOffenderSearch/prisonerSearchClientTypes'
import logger from '../../logger'

export default class PrisonerSearchApiClient extends RestClient {
  constructor(authenticationClient: AuthenticationClient) {
    super('Prisoner Search API', config.apis.prisonerSearch, logger, authenticationClient)
  }

  async getPrisonerDetail(nomsId: string, username: string): Promise<PrisonerSearchPrisoner> {
    return this.get<PrisonerSearchPrisoner>({ path: `/prisoner/${nomsId}` }, asSystem(username))
  }
}
