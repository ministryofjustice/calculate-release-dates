import {
  AnalysedSentenceAndOffence,
  CalculationUserInputs,
} from '../@types/calculateReleaseDates/calculateReleaseDatesClientTypes'
import ViewRouteSentenceAndOffenceViewModel from './ViewRouteSentenceAndOffenceViewModel'
import { PrisonApiReturnToCustodyDate } from '../@types/prisonApi/prisonClientTypes'
import { CrdsPrisonerDetails } from '../@types/calculateReleaseDates/prisoner'

const stubbedPrisonerData = {
  offenderNo: 'A1234AA',
  firstName: 'Anon',
  lastName: 'Nobody',
  latestLocationId: 'LEI',
  locationDescription: 'Inside - Leeds HMP',
  dateOfBirth: '2000-06-24',
  age: 21,
  activeFlag: true,
  legalStatus: 'REMAND',
  category: 'Cat C',
  imprisonmentStatus: 'LIFE',
  imprisonmentStatusDescription: 'Serving Life Imprisonment',
  religion: 'Christian',
  agencyId: 'LEI',
  assignedLivingUnit: {
    agencyName: 'Foo Prison (HMP)',
    description: 'D-2-003',
  },
} as CrdsPrisonerDetails

const stubbedReturnToCustodyDate = {
  returnToCustodyDate: '2022-04-12',
} as PrisonApiReturnToCustodyDate
const stubbedUserInput = {
  sentenceCalculationUserInputs: [],
} as CalculationUserInputs

const sentenceCalculationType = 'CALCULATION'

describe('ViewRouteSentenceAndOffenceViewModel', () => {
  describe('handles multiple offences to a sentence banner', () => {
    it('shows multiple offences to a sentence banner', () => {
      const sentencesAndOffences = [
        {
          caseSequence: 1,
          isSDSPlus: false,
          hasAnSDSEarlyReleaseExclusion: 'NO',
          sentenceAndOffenceAnalysis: 'SAME',
          lineSequence: 1,
          offence: { indicators: [], offenceCode: '', offenceDescription: '', offenderChargeId: 0 },
          sentenceCalculationType: 'SDS Standard Sentence',
          sentenceCategory: '2003',
          sentenceDate: '',
          sentenceSequence: 1,
          sentenceStatus: '',
          sentenceTypeDescription: '',
          terms: [
            {
              years: 3,
              code: 'AAA',
              days: 0,
              weeks: 0,
              months: 0,
            },
          ],
          bookingId: 123,
          revocationDates: [],
        } as AnalysedSentenceAndOffence,
        {
          caseSequence: 1,
          isSDSPlus: false,
          hasAnSDSEarlyReleaseExclusion: 'NO',
          sentenceAndOffenceAnalysis: 'SAME',
          lineSequence: 1,
          offence: {
            indicators: [],
            offenceCode: '',
            offenceDescription: '',
            offenderChargeId: 0,
            offenceStartDate: '2021-01-04',
            offenceEndDate: '2021-01-05',
          },
          sentenceCalculationType: 'SDS Standard Sentence',
          sentenceCategory: '2003',
          sentenceDate: '',
          sentenceSequence: 1,
          sentenceStatus: '',
          sentenceTypeDescription: '',
          terms: [
            {
              years: 3,
              code: 'AAA',
              days: 0,
              weeks: 0,
              months: 0,
            },
          ],
          bookingId: 123,
          revocationDates: [],
        } as AnalysedSentenceAndOffence,
        {
          caseSequence: 1,
          isSDSPlus: false,
          hasAnSDSEarlyReleaseExclusion: 'NO',
          sentenceAndOffenceAnalysis: 'SAME',
          lineSequence: 1,
          offence: {
            offenderChargeId: 3933639,
            offenceStartDate: '2018-04-01',
            offenceCode: 'FA06003B',
            offenceDescription: 'Aid and abet fraud by abuse of position',
            indicators: [],
          },
          sentenceCalculationType: 'LR_LASPO_DR',
          sentenceCategory: '2003',
          sentenceDate: '2018-06-15',
          sentenceSequence: 5,
          sentenceStatus: '',
          sentenceTypeDescription: '',
          terms: [
            { years: 0, months: 40, weeks: 0, days: 0, code: 'IMP' },
            { years: 0, months: 32, weeks: 0, days: 0, code: 'LIC' },
          ],
          bookingId: 123,
          revocationDates: [],
        } as AnalysedSentenceAndOffence,
      ]
      const model = new ViewRouteSentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        sentencesAndOffences,
        sentenceCalculationType,
        stubbedReturnToCustodyDate,
        null,
      )
      expect(model.hasMultipleOffencesToASentence()).toStrictEqual(true)
      expect(model.getMultipleOffencesToASentence()).toStrictEqual([[1, 1]])
    })
    it('shows multiple offences to a sentence banner', () => {
      const sentencesAndOffences = [
        {
          caseSequence: 1,
          isSDSPlus: false,
          hasAnSDSEarlyReleaseExclusion: 'NO',
          sentenceAndOffenceAnalysis: 'SAME',
          lineSequence: 1,
          offence: {
            indicators: [],
            offenceCode: '',
            offenceDescription: '',
            offenderChargeId: 0,
            offenceEndDate: '2021-02-03',
          },
          sentenceCalculationType: 'SDS Standard Sentence',
          sentenceCategory: '',
          sentenceDate: '',
          sentenceSequence: 1,
          sentenceStatus: '',
          sentenceTypeDescription: '',
          terms: [
            {
              years: 3,
              code: 'AAA',
              days: 0,
              weeks: 0,
              months: 0,
            },
          ],
          bookingId: 123,
          revocationDates: [],
        } as AnalysedSentenceAndOffence,
        {
          caseSequence: 1,
          isSDSPlus: false,
          hasAnSDSEarlyReleaseExclusion: 'NO',
          sentenceAndOffenceAnalysis: 'SAME',
          lineSequence: 2,
          offence: {
            offenceDescription: 'Description',
            indicators: [],
            offenderChargeId: 123,
            offenceStartDate: '2021-01-04',
            offenceEndDate: '2021-01-05',
            offenceCode: 'abc',
          },
          sentenceCalculationType: 'SDS Standard Sentence',
          sentenceCategory: '',
          sentenceDate: '',
          sentenceSequence: 1,
          sentenceStatus: '',
          sentenceTypeDescription: '',
          terms: [
            {
              years: 3,
              code: 'AAA',
              days: 0,
              weeks: 0,
              months: 0,
            },
          ],
          bookingId: 123,
          revocationDates: [],
        } as AnalysedSentenceAndOffence,
        {
          caseSequence: 5,
          isSDSPlus: false,
          hasAnSDSEarlyReleaseExclusion: 'NO',
          sentenceAndOffenceAnalysis: 'SAME',
          lineSequence: 5,
          offence: {
            offenderChargeId: 3933639,
            offenceStartDate: '2018-04-01',
            offenceCode: 'FA06003B',
            offenceDescription: 'Aid and abet fraud by abuse of position',
            indicators: [],
          },
          sentenceCalculationType: 'LR_LASPO_DR',
          sentenceCategory: '',
          sentenceDate: '',
          sentenceSequence: 5,
          sentenceStatus: '',
          sentenceTypeDescription: '',
          terms: [
            { years: 0, months: 40, weeks: 0, days: 0, code: 'IMP' },
            { years: 0, months: 32, weeks: 0, days: 0, code: 'LIC' },
          ],
          bookingId: 123,
          revocationDates: [],
        } as AnalysedSentenceAndOffence,
      ]
      const model = new ViewRouteSentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        sentencesAndOffences,
        sentenceCalculationType,
        stubbedReturnToCustodyDate,
        null,
      )
      expect(model.hasMultipleOffencesToASentence()).toStrictEqual(false)
      expect(model.getMultipleOffencesToASentence()).toStrictEqual([])
    })
  })
})
