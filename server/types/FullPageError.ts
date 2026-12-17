import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

export class FullPageError extends Error {
  errorKey!: FullPageErrorType

  status!: number

  nomsId?: string

  prisonerDetails?: CrdsPrisonerDetails

  static notInCaseLoadError(prisonerDetails?: CrdsPrisonerDetails): FullPageError {
    const error = new FullPageError('Prisoner is not in caseload')
    error.errorKey = FullPageErrorType.NOT_IN_CASELOAD
    error.status = 404
    error.prisonerDetails = prisonerDetails
    return error
  }

  static noSentences(bookingId: number): FullPageError {
    const errorMessage = `Prisoner with booking ID ${bookingId} has no sentences`
    const error = new FullPageError(errorMessage)
    error.errorKey = FullPageErrorType.NO_SENTENCES
    error.status = 400
    return error
  }

  static noCalculationSubmitted(nomsId: string, prisonerDetails: CrdsPrisonerDetails): FullPageError {
    const error = new FullPageError('Prisoner has no calculation submitted')
    error.errorKey = FullPageErrorType.NO_CALCULATION_SUBMITTED
    error.status = 404
    error.nomsId = nomsId
    error.prisonerDetails = prisonerDetails
    return error
  }

  static notFoundError(): FullPageError {
    const error = new FullPageError('Not found')
    error.errorKey = FullPageErrorType.NOT_FOUND
    error.status = 404
    return error
  }
}

export enum FullPageErrorType {
  NOT_IN_CASELOAD,
  NO_SENTENCES,
  NO_CALCULATION_SUBMITTED,
  NOT_FOUND,
}
