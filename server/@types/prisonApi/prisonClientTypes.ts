import type * as Api from './generated/types.gen'

export type PrisonApiPrisoner = Api.InmateDetail
export type PrisonApiUserCaseloads = Api.CaseLoad
export type AnalysedPrisonApiBookingAndSentenceAdjustments = Api.BookingAndSentenceAdjustments
export type PrisonApiOffenderSentenceAndOffences = Api.OffenderSentenceAndOffences
export type PrisonApiOffenderSentenceTerm = Api.OffenderSentenceTerm
export type PrisonApiFixedTermRecallDetails = Api.FixedTermRecallDetails
//  TODO Could be removed with a refactor
//   it was being returned by two apis (prison-api and crd-api) - have refactored prison-api call to use PrisonApiFixedTermRecallDetails
export type PrisonApiReturnToCustodyDate = {
  bookingId: number
  returnToCustodyDate: string
}
