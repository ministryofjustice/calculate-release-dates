import { Express } from 'express'
import request from 'supertest'
import * as cheerio from 'cheerio'
import CalculateReleaseDatesService from '../../services/calculateReleaseDatesService'
import { appWithAllRoutes } from '../testutils/appSetup'
import SessionSetup from '../testutils/sessionSetup'
import PrisonerService from '../../services/prisonerService'
import {
  PrisonAPIAssignedLivingUnit,
  PrisonApiPrisoner,
  PrisonApiReturnToCustodyDate,
  PrisonApiSentenceDetail,
} from '../../@types/prisonApi/prisonClientTypes'
import { expectMiniProfileNoLocation } from '../testutils/layoutExpectations'
import {
  AnalysedAdjustment,
  AnalysedSentenceAndOffence,
  CalculationSentenceUserInput,
  CalculationUserInputs,
  ValidationMessage,
} from '../../@types/calculateReleaseDates/calculateReleaseDatesClientTypes'
import CheckInformationService from '../../services/checkInformationService'
import UserInputService from '../../services/userInputService'
import { ErrorMessageType, FixSource } from '../../types/ErrorMessages'
import SentenceAndOffenceViewModel from '../../models/SentenceAndOffenceViewModel'
import trimHtml from '../testutils/testUtils'
import { FullPageError } from '../../types/FullPageError'
import { CcrdServiceDefinitions } from '../../@types/courtCasesReleaseDatesApi/types'
import CourtCasesReleaseDatesService from '../../services/courtCasesReleaseDatesService'
import ErrorMessage from '../../types/ErrorMessage'

jest.mock('../../services/calculateReleaseDatesService')
jest.mock('../../services/prisonerService')
jest.mock('../../services/checkInformationService')
jest.mock('../../services/userInputService')
jest.mock('../../services/courtCasesReleaseDatesService')

describe('CheckInformationController', () => {
  let app: Express
  const sessionSetup = new SessionSetup()

  const calculateReleaseDatesService = new CalculateReleaseDatesService(
    null,
    null,
  ) as jest.Mocked<CalculateReleaseDatesService>
  const prisonerService = new PrisonerService(null, null) as jest.Mocked<PrisonerService>
  const checkInformationService = new CheckInformationService(null, null) as jest.Mocked<CheckInformationService>
  const userInputService = new UserInputService() as jest.Mocked<UserInputService>
  const courtCasesReleaseDatesService = new CourtCasesReleaseDatesService(
    null,
  ) as jest.Mocked<CourtCasesReleaseDatesService>

  const stubbedEmptyMessages: ValidationMessage[] = []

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
    sentenceDetail: {
      sentenceStartDate: '12/12/2019',
      additionalDaysAwarded: 4,
      tariffDate: '12/12/2030',
      releaseDate: '12/12/2028',
      conditionalReleaseDate: '12/12/2025',
      confirmedReleaseDate: '12/12/2026',
      sentenceExpiryDate: '16/12/2030',
      licenceExpiryDate: '16/12/2030',
    } as PrisonApiSentenceDetail,
    assignedLivingUnit: {
      agencyName: 'Foo Prison (HMP)',
      description: 'D-2-003',
    } as PrisonAPIAssignedLivingUnit,
  } as PrisonApiPrisoner

  const stubbedSentencesAndOffences = [
    {
      terms: [
        {
          years: 3,
        },
      ],
      sentenceTypeDescription: 'SDS Standard Sentence',
      caseSequence: 1,
      lineSequence: 1,
      caseReference: 'CASE001',
      courtDescription: 'Court 1',
      sentenceSequence: 1,
      offence: { offenceEndDate: '2021-02-03' },
      sentenceAndOffenceAnalysis: 'NEW',
      isSDSPlus: true,
      hasAnSDSEarlyReleaseExclusion: 'NO',
    } as AnalysedSentenceAndOffence,
    {
      terms: [
        {
          years: 3,
        },
      ],
      sentenceTypeDescription: 'SDS Standard Sentence',
      caseSequence: 1,
      lineSequence: 1,
      caseReference: 'CASE001',
      courtDescription: 'Court 1',
      sentenceSequence: 1,
      offence: { offenceStartDate: '2021-01-04', offenceEndDate: '2021-01-05' },
      sentenceAndOffenceAnalysis: 'NEW',
      isSDSPlus: true,
      hasAnSDSEarlyReleaseExclusion: 'NO',
    } as AnalysedSentenceAndOffence,
    {
      terms: [
        {
          years: 3,
        },
      ],
      sentenceTypeDescription: 'SDS Standard Sentence',
      caseSequence: 1,
      lineSequence: 1,
      caseReference: 'CASE001',
      courtDescription: 'Court 1',
      sentenceSequence: 1,
      offence: { offenceStartDate: '2021-03-06' },
      sentenceAndOffenceAnalysis: 'NEW',
      isSDSPlus: true,
      hasAnSDSEarlyReleaseExclusion: 'NO',
    } as AnalysedSentenceAndOffence,
    {
      terms: [
        {
          years: 3,
        },
      ],
      sentenceTypeDescription: 'SDS Standard Sentence',
      caseSequence: 1,
      lineSequence: 1,
      caseReference: 'CASE001',
      courtDescription: 'Court 1',
      sentenceSequence: 1,
      offence: {
        offenceDescription: 'Rape of a minor',
        offenceStartDate: '2021-01-07',
        offenceEndDate: '2021-01-07',
      },
      sentenceAndOffenceAnalysis: 'NEW',
      isSDSPlus: true,
      hasAnSDSEarlyReleaseExclusion: 'NO',
    } as AnalysedSentenceAndOffence,
    {
      terms: [
        {
          years: 3,
        },
      ],
      sentenceTypeDescription: 'SDS Standard Sentence',
      caseSequence: 1,
      lineSequence: 1,
      caseReference: 'CASE001',
      courtDescription: 'Court 1',
      sentenceSequence: 1,
      offence: {},
      sentenceAndOffenceAnalysis: 'NEW',
      isSDSPlus: true,
      hasAnSDSEarlyReleaseExclusion: 'NO',
    } as AnalysedSentenceAndOffence,
    {
      terms: [
        {
          years: 2,
        },
      ],
      caseSequence: 2,
      lineSequence: 2,
      caseReference: 'CASE002',
      courtDescription: 'Court 2',
      sentenceSequence: 2,
      consecutiveToSequence: 1,
      sentenceTypeDescription: 'SDS Standard Sentence',
      offence: { offenceEndDate: '2021-02-03' },
      sentenceAndOffenceAnalysis: 'NEW',
      isSDSPlus: false,
      hasAnSDSEarlyReleaseExclusion: 'NO',
    } as AnalysedSentenceAndOffence,
    {
      sentenceSequence: 3,
      lineSequence: 3,
      caseSequence: 3,
      courtDescription: 'Preston Crown Court',
      sentenceStatus: 'A',
      sentenceCategory: '2020',
      sentenceCalculationType: '14FTR_ORA',
      sentenceTypeDescription: 'ORA 14 Day Fixed Term Recall',
      sentenceDate: '2021-09-03',
      terms: [
        {
          years: 0,
          months: 2,
          weeks: 0,
          days: 0,
        },
      ],
      offence: {
        offenderChargeId: 1,
        offenceStartDate: '2020-01-01',
        offenceCode: 'RL05016',
        offenceDescription: 'Access / exit by unofficial route - railway bye-law',
      },
      sentenceAndOffenceAnalysis: 'NEW',
      isSDSPlus: false,
      hasAnSDSEarlyReleaseExclusion: 'NO',
      revocationDates: ['2022-02-14', '2022-04-02'],
    } as AnalysedSentenceAndOffence,
    {
      sentenceSequence: 3,
      lineSequence: 3,
      caseSequence: 3,
      courtDescription: 'Preston Crown Court',
      sentenceStatus: 'A',
      sentenceCategory: '2020',
      sentenceCalculationType: '14FTR_ORA',
      sentenceTypeDescription: 'ORA 14 Day Fixed Term Recall',
      sentenceDate: '2021-09-03',
      terms: [
        {
          years: 0,
          months: 2,
          weeks: 0,
          days: 0,
        },
      ],
      offence: {
        offenderChargeId: 2,
        offenceStartDate: '2020-01-01',
        offenceCode: 'RL05017',
        offenceDescription: 'Access / exit by unofficial route - railway bye-law',
      },
      sentenceAndOffenceAnalysis: 'NEW',
      isSDSPlus: false,
      hasAnSDSEarlyReleaseExclusion: 'NO',
      revocationDates: ['2022-02-14', '2022-04-02'],
    } as AnalysedSentenceAndOffence,
    {
      sentenceSequence: 4,
      lineSequence: 4,
      caseSequence: 4,
      courtDescription: 'Amersham Crown Court',
      sentenceStatus: 'A',
      sentenceCategory: '2020',
      sentenceCalculationType: 'EDSU18',
      sentenceTypeDescription: 'EDS Sec 254 Sentencing Code (U18)',
      sentenceDate: '2022-08-08',
      terms: [
        {
          years: 6,
          months: 0,
          weeks: 0,
          days: 0,
          code: 'IMP',
        },
        {
          years: 9,
          months: 0,
          weeks: 0,
          days: 0,
          code: 'IMP',
        },
        {
          years: 2,
          months: 0,
          weeks: 0,
          days: 0,
          code: 'LIC',
        },
        {
          years: 3,
          months: 0,
          weeks: 0,
          days: 0,
          code: 'LIC',
        },
      ],
      offence: {
        offenderChargeId: 3933291,
        offenceStartDate: '2022-08-07',
        offenceCode: 'TH68013A',
        offenceDescription: 'Attempt theft of motor vehicle',
        indicators: ['D', '50', '51'],
      },
      sentenceAndOffenceAnalysis: 'NEW',
      isSDSPlus: false,
      hasAnSDSEarlyReleaseExclusion: 'NO',
    } as AnalysedSentenceAndOffence,
    {
      bookingId: 1203025,
      sentenceSequence: 4,
      lineSequence: 4,
      caseSequence: 4,
      courtDescription: 'Abergavenny Magistrates Court',
      sentenceStatus: 'A',
      sentenceCategory: '2020',
      sentenceCalculationType: 'A/FINE',
      sentenceTypeDescription: 'Imprisonment in Default of Fine',
      sentenceDate: '2022-10-01',
      terms: [{ years: 0, months: 0, weeks: 0, days: 90, code: 'IMP' }],
      offence: {
        offenderChargeId: 3933385,
        offenceStartDate: '2022-01-01',
        offenceCode: 'WC81161',
        offenceDescription: 'Keep / confine bird in small cage / receptacle',
        indicators: ['99'],
      },
      fineAmount: 3000,
      sentenceAndOffenceAnalysis: 'NEW',
      isSDSPlus: false,
      hasAnSDSEarlyReleaseExclusion: 'NO',
    } as AnalysedSentenceAndOffence,
    {
      bookingId: 1203780,
      sentenceSequence: 5,
      lineSequence: 5,
      caseSequence: 5,
      courtDescription: 'Aldershot and Farnham County Court',
      sentenceStatus: 'A',
      sentenceCategory: '2003',
      sentenceCalculationType: 'LR_LASPO_DR',
      sentenceTypeDescription: 'LR - EDS LASPO Discretionary Release',
      sentenceDate: '2018-06-15',
      terms: [
        { years: 0, months: 40, weeks: 0, days: 0, code: 'IMP' },
        { years: 0, months: 32, weeks: 0, days: 0, code: 'LIC' },
      ],
      offence: {
        offenderChargeId: 3933639,
        offenceStartDate: '2018-04-01',
        offenceCode: 'FA06003B',
        offenceDescription: 'Aid and abet fraud by abuse of position',
        indicators: [],
      },
      sentenceAndOffenceAnalysis: 'SAME',
      isSDSPlus: false,
      hasAnSDSEarlyReleaseExclusion: 'NO',
    } as AnalysedSentenceAndOffence,
  ]
  const stubbedUserInput = {
    sentenceCalculationUserInputs: [
      {
        userInputType: 'ORIGINAL',
        userChoice: true,
        offenceCode: 'RL05016',
        sentenceSequence: 3,
      } as CalculationSentenceUserInput,
    ],
  } as CalculationUserInputs

  const stubbedAdjustmentsForPrisoner = [
    {
      sentenceSequence: 1,
      adjustmentType: 'UNUSED_REMAND',
      days: 2,
      fromDate: '2021-02-01',
      toDate: '2021-02-02',
      status: 'ACTIVE',
    },
    {
      adjustmentType: 'RESTORATION_OF_ADDITIONAL_DAYS_AWARDED',
      days: 2,
      fromDate: '2021-03-07',
      toDate: '2021-03-08',
      status: 'ACTIVE',
    },
  ] as AnalysedAdjustment[]

  const stubbedReturnToCustodyDate = {
    returnToCustodyDate: '2022-04-12',
  } as PrisonApiReturnToCustodyDate

  const serviceDefinitionsNoThingsToDo = {
    services: {
      overview: {
        href: 'http://localhost:8000/prisoner/AB1234AB/overview',
        text: 'Overview',
        thingsToDo: {
          things: [],
          count: 0,
        },
        maintenanceAlert: {
          enabled: false,
          message: 'placeholder',
        },
      },
      adjustments: {
        href: 'http://localhost:8002/AB1234AB',
        text: 'Adjustments',
        thingsToDo: {
          things: [],
          count: 0,
        },
        maintenanceAlert: {
          enabled: false,
          message: 'placeholder',
        },
      },
      courtCases: {
        href: 'http://localhost:8002/AB1234AB',
        text: 'Court cases',
        thingsToDo: {
          things: [],
          count: 0,
        },
        maintenanceAlert: {
          enabled: false,
          message: 'placeholder',
        },
      },
      recalls: {
        href: 'http://localhost:8002/AB1234AB',
        text: 'Recalls',
        thingsToDo: {
          things: [],
          count: 0,
        },
        maintenanceAlert: {
          enabled: false,
          message: 'placeholder',
        },
      },
      releaseDates: {
        href: 'http://localhost:8004?prisonId=AB1234AB',
        text: 'Release dates and calculations',
        thingsToDo: {
          things: [],
          count: 0,
        },
        maintenanceAlert: {
          enabled: false,
          message: 'placeholder',
        },
      },
    },
    maintenanceAlert: {
      enabled: false,
      message: 'placeholder',
    },
  } as CcrdServiceDefinitions

  beforeEach(() => {
    sessionSetup.sessionDoctor = req => {
      req.session.isAddDatesFlow = {}
      req.session.isAddDatesFlow.A1234AA = false
    }

    app = appWithAllRoutes({
      services: {
        calculateReleaseDatesService,
        prisonerService,
        checkInformationService,
        userInputService,
        courtCasesReleaseDatesService,
      },
      sessionSetup,
    })
  })

  afterEach(() => {
    jest.resetAllMocks()
  })

  describe('GET', () => {
    it('Cannot GET when not in caseload', async () => {
      prisonerService.getPrisonerDetail.mockImplementation(() => {
        throw FullPageError.notInCaseLoadError()
      })
      prisonerService.checkPrisonerAccess.mockImplementation(() => {
        throw FullPageError.notInCaseLoadError()
      })

      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(404)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain('The details for this person cannot be found')
        })
    })

    it('GET /calculation/:nomsId/check-information should return detail about the prisoner with the EDS card view', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)
      userInputService.isSecondCheck.mockReturnValue(false)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        null,
        stubbedAdjustmentsForPrisoner,
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          trimHtml(res)
          expect(res.text).toContain('sentence-card')
          expect(res.text).toContain('A1234AA')
          expect(res.text).toContain('This calculation will include 11')
          expect(res.text).toContain('sentences from NOMIS.')
          expect(res.text).toContain('Court case 1')
          expect(res.text).toContain('Committed on 03 February 2021')
          expect(res.text).toContain('Committed from 04 January 2021 to 05 January 2021')
          expect(res.text).toContain('Committed on 06 March 2021')
          expect(res.text).toContain('Offence date not entered')
          expect(res.text).toContain('Committed on 07 January 2021')
          expect(res.text).toContain('SDS Standard Sentence')
          expect(res.text).toContain('Court case 2')
          expect(res.text).toContain('Consecutive to court case 1 NOMIS line number 1')
          expect(res.text).toContain('href="/calculation/A1234AA/reason"')
          expect(res.text).toContain('CASE001')
          expect(res.text).toContain('Court 1')
          expect(res.text).toContain('Revocation date')
          expect(res.text).toContain('02 April 2022')
          expect(res.text).toContain('Return to custody')
          expect(res.text).toContain('12 April 2022')
          expect(res.text).toContain('SDS+')
          const custodialMatches = (res.text.match(/Custodial term/g) || []).length
          expect(custodialMatches).toBe(3)
          const LicenceMatches = (res.text.match(/Licence period/g) || []).length
          expect(LicenceMatches).toBe(3)
          expect(res.text).not.toContain('98765')
          expect(res.text).toContain('CJA code')
          expect(res.text).toContain('2020')
          expect(res.text).toContain('Imprisonment in Default of Fine')
          expect(res.text).toContain('£3,000.00')
          expect(res.text).toContain('LR - EDS LASPO Discretionary Release')
          expect(res.text).not.toContain('987654')
          expect(res.text).toContain('Include an Early removal scheme eligibility date (ERSED) in this calculation')

          const $ = cheerio.load(res.text)
          expect($('[data-qa=cancel-link]').first().attr('href')).toStrictEqual(
            '/calculation/A1234AA/cancelCalculation?redirectUrl=/calculation/A1234AA/check-information',
          )
          expect($('[data-qa=rada-table]')).toHaveLength(1)
          // All but 1 sentences are flagged as 'NEW'
          expect($('.govuk-tag.govuk-tag--moj-blue:contains("NEW")')).toHaveLength(10)
          expect($('.new-sentence-card')).toHaveLength(10)
          expect($('.sentence-card')).toHaveLength(1)
          // 5 offences in the only SDS+ sentence
          expect($('.moj-badge.moj-badge--small:contains("SDS+")')).toHaveLength(5)
          expect($('.new-sentence-card:contains("Rape of a minor")').text()).toContain('SDS+')
        })
    })

    it('GET /calculation/:nomsId/check-information should show return to custody date for FTRs if known', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        null,
        stubbedAdjustmentsForPrisoner,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          const $ = cheerio.load(res.text)
          expect($('th:contains("Return to custody")').eq(0).next().text().trim()).toStrictEqual('12 April 2022')
        })
    })

    it('GET /calculation/:nomsId/check-information should show Not provided for return to custody date for FTRs if unknown', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        null,
        null,
        stubbedAdjustmentsForPrisoner,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          const $ = cheerio.load(res.text)
          expect($('th:contains("Return to custody")').eq(0).next().text().trim()).toStrictEqual('Not entered')
        })
    })

    it('GET /calculation/:nomsId/check-information should show exclusions', () => {
      const sentencesAndOffencesWithSDSDescriptions = [
        {
          terms: [
            {
              years: 3,
            },
          ],
          sentenceTypeDescription: 'SDS Standard Sentence',
          caseSequence: 1,
          lineSequence: 1,
          caseReference: 'CASE001',
          courtDescription: 'Court 1',
          sentenceSequence: 1,
          offence: { offenceEndDate: '2021-02-03', offenceDescription: 'SXOFFENCE' },
          sentenceAndOffenceAnalysis: 'NEW',
          isSDSPlus: true,
          hasAnSDSEarlyReleaseExclusion: 'SEXUAL',
          sdsDescriptions: {
            sds40ExclusionDescription: 'Sexual (if sentenced after blah)',
            sdsPlusDisplayName: 'SDS+',
          },
        } as AnalysedSentenceAndOffence,
        {
          terms: [
            {
              years: 3,
            },
          ],
          sentenceTypeDescription: 'SDS Standard Sentence',
          caseSequence: 1,
          lineSequence: 2,
          caseReference: 'CASE001',
          courtDescription: 'Court 1',
          sentenceSequence: 1,
          offence: {
            offenceStartDate: '2021-01-04',
            offenceEndDate: '2021-01-05',
            offenceDescription: 'PMOFFENCE',
          },
          sentenceAndOffenceAnalysis: 'NEW',
          isSDSPlus: false,
          hasAnSDSEarlyReleaseExclusion: 'NO',
          sdsDescriptions: {
            progressionModelDoesNotApplyDescription: 'Would be S250+',
          },
        } as AnalysedSentenceAndOffence,
        {
          terms: [
            {
              years: 3,
            },
          ],
          sentenceTypeDescription: 'SDS Standard Sentence',
          caseSequence: 1,
          lineSequence: 3,
          caseReference: 'CASE001',
          courtDescription: 'Court 1',
          sentenceSequence: 1,
          offence: { offenceStartDate: '2021-03-06', offenceDescription: 'No exclusion offence' },
          sentenceAndOffenceAnalysis: 'NEW',
          isSDSPlus: true,
          hasAnSDSEarlyReleaseExclusion: 'NO',
          sdsDescriptions: {},
        } as AnalysedSentenceAndOffence,
      ]

      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        sentencesAndOffencesWithSDSDescriptions,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        null,
        [],
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          const $ = cheerio.load(res.text)
          const sexualOffenceCard = $('.new-sentence-card:contains("SXOFFENCE")')
          expect(sexualOffenceCard.find('[data-qa=sds-40-early-release-exclusion]').text()).toContain(
            'Sexual (if sentenced after blah)',
          )
          expect(sexualOffenceCard.find('[data-qa=sds-progression-model-does-not-apply]')).toHaveLength(0)
          expect(sexualOffenceCard.find('[data-qa=sds-progression-model-offence-exclusion]')).toHaveLength(0)

          const progressionModelOffenceCard = $('.new-sentence-card:contains("PMOFFENCE")')
          expect(progressionModelOffenceCard.find('[data-qa=sds-40-early-release-exclusion]')).toHaveLength(0)
          expect(progressionModelOffenceCard.find('[data-qa=sds-progression-model-does-not-apply]').text()).toContain(
            'Would be S250+',
          )

          const noExclusionCard = $('.new-sentence-card:contains("No exclusion offence")')
          expect(noExclusionCard.find('[data-qa=sds-40-early-release-exclusion]')).toHaveLength(0)
          expect(noExclusionCard.find('[data-qa=sds-progression-model-does-not-apply]')).toHaveLength(0)
        })
    })

    it('GET /calculation/:nomsId/check-information should show progression model does not apply and offence exclusions', () => {
      const sentencesAndOffencesWithSDSDescriptions = [
        {
          terms: [
            {
              years: 3,
            },
          ],
          sentenceTypeDescription: 'SDS Standard Sentence',
          caseSequence: 1,
          lineSequence: 1,
          caseReference: 'CASE001',
          courtDescription: 'Court 1',
          sentenceSequence: 1,
          offence: { offenceEndDate: '2021-02-03', offenceDescription: 'PMOFFENCE' },
          sentenceAndOffenceAnalysis: 'NEW',
          isSDSPlus: true,
          hasAnSDSEarlyReleaseExclusion: 'NO',
          sdsDescriptions: {
            progressionModelDoesNotApplyDescription: 'Some reason does not apply',
            progressionModelExcludedOffenceDescription: 'Some PM excluded offence',
          },
        } as AnalysedSentenceAndOffence,
      ]

      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        sentencesAndOffencesWithSDSDescriptions,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        null,
        [],
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          const $ = cheerio.load(res.text)
          const progressionModelOffenceCard = $('.new-sentence-card:contains("PMOFFENCE")')
          expect(progressionModelOffenceCard.find('[data-qa=sds-40-early-release-exclusion]')).toHaveLength(0)
          expect(progressionModelOffenceCard.find('[data-qa=sds-progression-model-does-not-apply]').text()).toContain(
            'Some reason does not apply',
          )
          expect(
            progressionModelOffenceCard.find('[data-qa=sds-progression-model-offence-exclusion]').text(),
          ).toContain('Some PM excluded offence')
        })
    })

    it('GET /calculation/:noms/check-information should display mini profile and correct title', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        null,
        [],
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          const $ = cheerio.load(res.text)
          expect($('[data-qa=now-crd-title]').text()).toStrictEqual('Now calculate release dates')
          expectMiniProfileNoLocation(res.text, { name: 'Nobody, Anon', dob: '24/06/2000', prisonNumber: 'A1234AA' })
        })
    })

    it('GET /calculation/:nomsId/check-information if there is no reason in the session yet redirect to start of journey', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(false)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        null,
        [],
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(302)
        .expect('Location', '/calculation/A1234AA/reason')
    })

    it('GET /calculation/:nomsId/check-information correct offence title, back button should return to dps start page if no calc questions', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      prisonerService.getReturnToCustodyDate.mockResolvedValue(stubbedReturnToCustodyDate)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        null,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        null,
        [],
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          const $ = cheerio.load(res.text)
          expect($('[data-qa=RL05016-title]').text()).toStrictEqual(
            'RL05016 - Access / exit by unofficial route - railway bye-law',
          )
          expect(res.text).toContain('/calculation/A1234AA/reason')
        })
    })

    it('GET /calculation/:nomsId/check-information should return detail about the prisoner without adjustments', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        null,
        [],
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          const $ = cheerio.load(res.text)
          expect($('[data-qa=additions-heading]')).toHaveLength(0)
          expect($('[data-qa=deductions-heading]')).toHaveLength(0)
        })
    })

    it('GET /calculation/:nomsId/check-information should display errors when they exist', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        {
          messages: [{ text: 'An error occurred with the nomis information' }],
          messageType: ErrorMessageType.VALIDATION,
        },
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information?hasErrors=true')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain('An error occurred with the nomis information')
          expect(res.text).toContain('Update these details in NOMIS and then')
        })
    })

    it('GET /calculation/:nomsId/check-information should display HTML errors with VALIDATION_FIXABLE_IN_DPS type', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        {
          messages: [
            { html: 'Some bad adjustments exists <a href="/foo" data-qa="error-message-test-link">Click here</a>' },
          ],
          messageType: ErrorMessageType.VALIDATION_FIXABLE_IN_DPS,
        },
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information?hasErrors=true')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          const $ = cheerio.load(res.text)
          const link = $('[data-qa=error-message-test-link]').eq(0)
          //  show header but not reload this page footer
          expect(res.text).toContain('There is a problem')
          expect(link.text().trim()).toStrictEqual('Click here')
          expect(link.attr('href')).toStrictEqual('/foo')
          expect(res.text).not.toContain('Update these details in NOMIS and then')
        })
    })

    it('GET /calculation/:nomsId/check-information should display errors with INVALID_OFFENCE type', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        {
          messages: [{ html: 'Offence XXABC supply drugs is invalid' }, { html: 'Offence XX123 murder is invalid' }],
          messageType: ErrorMessageType.INVALID_OFFENCE,
        },
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information?hasErrors=true')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain('This calculation contains invalid offences')
          expect(res.text).toContain('Offence XXABC supply drugs is invalid')
          expect(res.text).toContain('Offence XX123 murder is invalid')
          expect(res.text).toContain(
            'Check the warrant information and update the offence code in the Court Cases tab.',
          )
        })
    })

    it('GET /calculation/:nomsId/check-information should show unsupported navigation and no ERSED if the calc is unsupported', () => {
      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        true,
        stubbedReturnToCustodyDate,
        null,
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          const $ = cheerio.load(res.text)
          expect($('[data-qa=manual-entry]')).toHaveLength(1)
          expect($('[data-qa=calculate-release-dates]')).toHaveLength(0)
          expect($('#ersed')).toHaveLength(0)
        })
    })

    it('GET /calculation/:nomsId/check-information should show supported navigation and ERSED if the calc is supported', () => {
      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        null,
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      userInputService.isCalculationReasonSet.mockReturnValue(true)
      userInputService.isSecondCheck.mockReturnValue(false)

      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          const $ = cheerio.load(res.text)
          expect($('[data-qa=manual-entry]')).toHaveLength(0)
          expect($('[data-qa=calculate-release-dates]')).toHaveLength(1)
          expect($('#ersed')).toHaveLength(1)
        })
    })

    it('GET /calculation/:nomsId/check-information should not display errors once they have been resolved', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue([] as never)
      userInputService.isCalculationReasonSet.mockReturnValue(true)
      userInputService.isSecondCheck.mockReturnValue(false)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        { messages: [] } as never,
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information?hasErrors=true')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).not.toContain('Update these details in NOMIS and then')
        })
    })

    it('GET /calculation/:nomsId/check-information should display notification if sentence has multiple offences', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue([] as never)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        null,
        false,
        null,
        { messages: [] } as never,
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information?hasErrors=true')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain(
            'Court case 1 NOMIS line number 1 has multiple offences against the sentence. Each sentence must have only one offence. This service has automatically applied a new sentence for each offence.',
          )
          expect(res.text).toContain(
            'Court case 3 NOMIS line number 3 has multiple offences against the sentence. Each sentence must have only one offence. This service has automatically applied a new sentence for each offence.',
          )
        })
    })

    it('GET /calculation/:nomsId/check-information should not display notification if no sentence is SDS+', () => {
      const sentenceAndOffencesWithNoSDSPlus = [
        {
          bookingId: 1203780,
          sentenceSequence: 5,
          lineSequence: 5,
          caseSequence: 5,
          courtDescription: 'Aldershot and Farnham County Court',
          sentenceStatus: 'A',
          sentenceCategory: '2003',
          sentenceCalculationType: 'LR_LASPO_DR',
          sentenceTypeDescription: 'LR - EDS LASPO Discretionary Release',
          sentenceDate: '2018-06-15',
          terms: [
            { years: 0, months: 40, weeks: 0, days: 0, code: 'IMP' },
            { years: 0, months: 32, weeks: 0, days: 0, code: 'LIC' },
          ],
          offence: {
            offenderChargeId: 3933639,
            offenceStartDate: '2018-04-01',
            offenceCode: 'FA06003B',
            offenceDescription: 'Aid and abet fraud by abuse of position',
            indicators: [],
          },
          sentenceAndOffenceAnalysis: 'SAME',
          isSDSPlus: false,
          hasAnSDSEarlyReleaseExclusion: 'NO',
        } as AnalysedSentenceAndOffence,
      ]

      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        sentenceAndOffencesWithNoSDSPlus,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        null,
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          const $ = cheerio.load(res.text)
          expect($('[data-qa=sds-plus-notification-banner]')).toHaveLength(0)
        })
    })

    it('GET /calculation/:nomsId/check-information should display error page for case load errors.', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      checkInformationService.checkInformation.mockImplementation(() => {
        throw FullPageError.notInCaseLoadError(stubbedPrisonerData)
      })
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(404)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain('The details for this person cannot be found.')
          expect(res.text).toContain('is not in your case load')
        })
    })
    it('GET /calculation/:nomsId/check-information should display error page for no sentences.', () => {
      userInputService.getCalculationUserInputForPrisoner.mockReturnValue(stubbedUserInput)
      prisonerService.getPrisonerDetail.mockResolvedValue(stubbedPrisonerData)
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue([] as never)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      checkInformationService.checkInformation.mockImplementation(() => {
        throw FullPageError.noSentences(stubbedPrisonerData.bookingId)
      })
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(400)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain('There is a problem')
          expect(res.text).toContain('The calculation must include at least one active sentence.')
        })
    })

    it('GET /calculation/:nomsId/check-information should display ADJUSTMENT_FUTURE_DATED_UAL (Adjustments) Validation Fix Source link', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const fixSources = new Map<FixSource, ErrorMessage[]>()
      fixSources.set(FixSource.ADJUSTMENTS, [
        {
          text: 'The from date for Unlawfully at Large (UAL) must be the first day the prisoner was deemed UAL.',
        },
      ])

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        {
          messages: [],
          messageType: ErrorMessageType.VALIDATION,
          fixSources,
        },
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/AB1234AB/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain(
            'The from date for Unlawfully at Large (UAL) must be the first day the prisoner was deemed UAL.',
          )
          expect(res.text).toContain(
            '<a href="http://localhost:8002/AB1234AB">Update these details in the Adjustments tab</a>',
          )
          expect(res.text).not.toContain('Update these details in NOMIS')
        })
    })

    it('GET /calculation/:nomsId/check-information should display ADJUSTMENT_FUTURE_DATED_ADA (Adjudications) Validation Fix Source link', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const fixSources = new Map<FixSource, ErrorMessage[]>()
      fixSources.set(FixSource.ADJUDICATIONS, [
        {
          text: 'The from date for Additional days awarded (ADA) should be the date of the adjudication hearing.',
        },
      ])

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        {
          messages: [],
          messageType: ErrorMessageType.VALIDATION,
          fixSources,
        },
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/A1234AA/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain(
            'The from date for Additional days awarded (ADA) should be the date of the adjudication hearing.',
          )
          expect(res.text).toContain(
            '<a href="http://127.0.0.1:3000/manage-adjudications/adjudication-history/A1234AA">Update these details in Adjudications</a>',
          )
          expect(res.text).not.toContain('Update these details in NOMIS')
        })
    })

    it('GET /calculation/:nomsId/check-information should display A_FINE_SENTENCE_MISSING_FINE_AMOUNT (Court Cases) Validation Fix Source link', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const fixSources = new Map<FixSource, ErrorMessage[]>()
      fixSources.set(FixSource.COURT_CASES, [
        {
          text: 'Sentence starting on 2019-12-12 in Court case CASE001 at Court 1 for offence Rape of a minor must include a fine amount',
        },
      ])

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        {
          messages: [],
          messageType: ErrorMessageType.VALIDATION,
          fixSources,
        },
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/AB1234AB/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain(
            'Sentence starting on 2019-12-12 in Court case CASE001 at Court 1 for offence Rape of a minor must include a fine amount',
          )
          expect(res.text).toContain(
            '<a href="http://localhost:8002/AB1234AB">Update these details in the Court cases tab</a>',
          )
          expect(res.text).not.toContain('Update these details in NOMIS')
        })
    })

    it('GET /calculation/:nomsId/check-information should display multiple grouped (Court Cases) Validation Fix Source links', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const fixSources = new Map<FixSource, ErrorMessage[]>()
      fixSources.set(FixSource.COURT_CASES, [
        {
          text: 'Sentence starting on 2019-12-12 in Court case CASE001 at Court 1 for offence Rape of a minor must include a fine amount',
        },
        {
          text: 'The sentence type for Court case CASE001 at Court 1  for offence Rape of a minor is invalid for the sentence date 2019-12-12 entered.',
        },
      ])

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        {
          messages: [],
          messageType: ErrorMessageType.VALIDATION,
          fixSources,
        },
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/AB1234AB/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain(
            'Sentence starting on 2019-12-12 in Court case CASE001 at Court 1 for offence Rape of a minor must include a fine amount',
          )
          expect(res.text).toContain(
            'The sentence type for Court case CASE001 at Court 1  for offence Rape of a minor is invalid for the sentence date 2019-12-12 entered.',
          )
          expect(res.text).toContain(
            '<a href="http://localhost:8002/AB1234AB">Update these details in the Court cases tab</a>',
          )
          expect(res.text).not.toContain('Update these details in NOMIS')
        })
    })

    it('GET /calculation/:nomsId/check-information should display FTR_SENTENCES_CONFLICT_WITH_EACH_OTHER (Recalls) Validation Fix Source link', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const fixSources = new Map<FixSource, ErrorMessage[]>()
      fixSources.set(FixSource.RECALLS, [
        {
          text: 'The fixed term recalls in this calculation must all be the same, either 14, 28 or 56 days.',
        },
      ])

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        {
          messages: [],
          messageType: ErrorMessageType.VALIDATION,
          fixSources,
        },
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/AB1234AB/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain(
            'The fixed term recalls in this calculation must all be the same, either 14, 28 or 56 days.',
          )
          expect(res.text).toContain(
            '<a href="http://localhost:8002/AB1234AB">Update these details in the Recalls tab</a>',
          )
          expect(res.text).not.toContain('Update these details in NOMIS')
        })
    })

    it('GET /calculation/:nomsId/check-information should display multiple grouped (Recalls) Validation Fix Source links', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const fixSources = new Map<FixSource, ErrorMessage[]>()
      fixSources.set(FixSource.RECALLS, [
        {
          text: 'The fixed term recalls in this calculation must all be the same, either 14, 28 or 56 days.',
        },
        {
          text: 'A 14-day fixed term recall has been selected. Based on the sentence information, this should be a 28-day fixed term recall.',
        },
      ])

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        {
          messages: [],
          messageType: ErrorMessageType.VALIDATION,
          fixSources,
        },
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/AB1234AB/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain(
            'The fixed term recalls in this calculation must all be the same, either 14, 28 or 56 days.',
          )
          expect(res.text).toContain(
            'A 14-day fixed term recall has been selected. Based on the sentence information, this should be a 28-day fixed term recall.',
          )
          expect(res.text).toContain(
            '<a href="http://localhost:8002/AB1234AB">Update these details in the Recalls tab</a>',
          )
          expect(res.text).not.toContain('Update these details in NOMIS')
        })
    })

    it('GET /calculation/:nomsId/check-information should display multiple grouped (Adjustments, Recalls and NOMIS) Validation Fix Source links', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const fixSources = new Map<FixSource, ErrorMessage[]>()
      fixSources.set(FixSource.ADJUSTMENTS, [
        {
          text: 'The from date for Unlawfully at Large (UAL) must be the first day the prisoner was deemed UAL.',
        },
        {
          text: 'Some other validation message as there is currently only one Adjustments related error message.',
        },
      ])
      fixSources.set(FixSource.RECALLS, [
        {
          text: 'A 14-day fixed term recall has been selected. Based on the sentence information, this should be a 28-day fixed term recall.',
        },
        {
          text: 'A return to custody date must be entered for a fixed term recall sentence.',
        },
      ])

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        {
          messages: [{ text: 'This is a NOMIS related error message' }],
          messageType: ErrorMessageType.VALIDATION,
          fixSources,
        },
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/AB1234AB/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain(
            'The from date for Unlawfully at Large (UAL) must be the first day the prisoner was deemed UAL.',
          )
          expect(res.text).toContain(
            'Some other validation message as there is currently only one Adjustments related error message.',
          )
          expect(res.text).toContain(
            '<a href="http://localhost:8002/AB1234AB">Update these details in the Adjustments tab</a>',
          )
          expect(res.text).toContain(
            'A 14-day fixed term recall has been selected. Based on the sentence information, this should be a 28-day fixed term recall.',
          )
          expect(res.text).toContain('A return to custody date must be entered for a fixed term recall sentence.')
          expect(res.text).toContain(
            '<a href="http://localhost:8002/AB1234AB">Update these details in the Recalls tab</a>',
          )
          expect(res.text).toContain('This is a NOMIS related error message')
          expect(res.text).toContain('Update these details in NOMIS and then')
        })
    })

    it('GET /calculation/:nomsId/check-information should display unknown FixSource error messages', () => {
      calculateReleaseDatesService.getUnsupportedSentenceOrCalculationMessages.mockResolvedValue(stubbedEmptyMessages)
      userInputService.isCalculationReasonSet.mockReturnValue(true)

      const fixSources = new Map<FixSource, ErrorMessage[]>()
      fixSources.set(null, [
        {
          text: 'The from date for Unlawfully at Large (UAL) must be the first day the prisoner was deemed UAL.',
        },
        {
          text: 'Some other validation message as there is currently only one Adjustments related error message.',
        },
      ])

      const model = new SentenceAndOffenceViewModel(
        stubbedPrisonerData,
        stubbedUserInput,
        stubbedSentencesAndOffences,
        false,
        true,
        false,
        stubbedReturnToCustodyDate,
        {
          messages: [],
          messageType: ErrorMessageType.VALIDATION,
          fixSources,
        },
        [],
        serviceDefinitionsNoThingsToDo,
      )
      checkInformationService.checkInformation.mockResolvedValue(model)
      return request(app)
        .get('/calculation/AB1234AB/check-information')
        .expect(200)
        .expect('Content-Type', /html/)
        .expect(res => {
          expect(res.text).toContain(
            'The from date for Unlawfully at Large (UAL) must be the first day the prisoner was deemed UAL.',
          )
          expect(res.text).toContain(
            'Some other validation message as there is currently only one Adjustments related error message.',
          )
          expect(res.text).toContain('Update these details in the null tab')
        })
    })
  })

  describe('POST', () => {
    it('POST /calculation/:nomsId/check-information should redirect to summary if no previous SLED', () => {
      prisonerService.getPrisonerDetail.mockResolvedValue(stubbedPrisonerData)
      calculateReleaseDatesService.validateBackend.mockResolvedValue([])
      userInputService.getCalculationUserInputForPrisoner.mockReturnValue(stubbedUserInput)
      calculateReleaseDatesService.calculatePreliminaryReleaseDates.mockResolvedValue({
        calculationRequestId: 123,
        dates: {},
        effectiveSentenceLength: null,
        prisonerId: 'A1234AA',
        calculationReference: 'ABC123',
        bookingId: 123,
        calculationStatus: 'PRELIMINARY',
        calculationType: 'CALCULATED',
      })
      calculateReleaseDatesService.getCalculationRequestModel.mockReturnValue({
        calculationReasonId: 1,
        otherReasonDescription: 'other',
        calculationUserInputs: stubbedUserInput,
      })

      return request(app)
        .post('/calculation/A1234AA/check-information')
        .type('form')
        .send({ ersed: 'true' })
        .expect(302)
        .expect('Location', '/calculation/A1234AA/summary/123')
        .expect(res => {
          expect(res.redirect).toBeTruthy()
          expect(calculateReleaseDatesService.validateBackend).toHaveBeenCalledWith(
            expect.anything(),
            { ...stubbedUserInput, calculateErsed: true },
            expect.anything(),
          )
          expect(calculateReleaseDatesService.calculatePreliminaryReleaseDates).toHaveBeenCalledWith(
            'A1234AA',
            {
              ...{
                calculationReasonId: 1,
                otherReasonDescription: 'other',
                calculationUserInputs: { ...stubbedUserInput, calculateErsed: true },
              },
            },
            expect.anything(),
          )
        })
    })

    it('POST /calculation/:nomsId/check-information should redirect to previous SLED intercept if preliminary calc used one', () => {
      prisonerService.getPrisonerDetail.mockResolvedValue(stubbedPrisonerData)
      calculateReleaseDatesService.validateBackend.mockResolvedValue([])
      userInputService.getCalculationUserInputForPrisoner.mockReturnValue(stubbedUserInput)
      calculateReleaseDatesService.calculatePreliminaryReleaseDates.mockResolvedValue({
        calculationRequestId: 123,
        dates: {},
        effectiveSentenceLength: null,
        prisonerId: 'A1234AA',
        calculationReference: 'ABC123',
        bookingId: 123,
        calculationStatus: 'PRELIMINARY',
        calculationType: 'CALCULATED',
        usedPreviouslyRecordedSLED: {
          previouslyRecordedSLEDCalculationRequestId: 999,
          previouslyRecordedSLEDDate: '2025-03-16',
          calculatedDate: '2025-02-15',
        },
      })
      calculateReleaseDatesService.getCalculationRequestModel.mockReturnValue({
        calculationReasonId: 1,
        otherReasonDescription: 'other',
        calculationUserInputs: stubbedUserInput,
      })

      return request(app)
        .post('/calculation/A1234AA/check-information')
        .type('form')
        .send({ ersed: 'true' })
        .expect(302)
        .expect('Location', '/calculation/A1234AA/previously-recorded-sled-intercept/123')
    })

    it('POST /calculation/:nomsId/check-information should redirect if validation fails', () => {
      prisonerService.getPrisonerDetail.mockResolvedValue(stubbedPrisonerData)
      userInputService.getCalculationUserInputForPrisoner.mockReturnValue(stubbedUserInput)
      calculateReleaseDatesService.validateBackend.mockResolvedValue([
        {
          code: 'A_FINE_SENTENCE_MISSING_FINE_AMOUNT',
          type: 'VALIDATION',
          message: 'Missing fine amount',
          calculationUnsupported: false,
        } as ValidationMessage,
      ])

      return request(app)
        .post('/calculation/A1234AA/check-information')
        .expect(302)
        .expect(res => {
          expect(res.redirect).toBeTruthy()
        })
    })
  })
  it('POST /calculation/:nomsId/check-information should redirect to manual entry when there is a unsupported SDS40 recall error', () => {
    prisonerService.getPrisonerDetail.mockResolvedValue(stubbedPrisonerData)
    userInputService.getCalculationUserInputForPrisoner.mockReturnValue(stubbedUserInput)
    calculateReleaseDatesService.validateBackend.mockResolvedValue([
      {
        code: 'UNSUPPORTED_SDS40_RECALL_SENTENCE_TYPE',
        type: 'MANUAL_ENTRY_JOURNEY_REQUIRED',
        message: 'SDS40 Unsupported recall type',
        calculationUnsupported: true,
      } as ValidationMessage,
    ])
    calculateReleaseDatesService.validateBookingForManualEntry.mockResolvedValue({ messages: [] })

    return request(app)
      .post('/calculation/A1234AA/check-information')
      .type('form')
      .send({})
      .expect(302)
      .expect('Location', '/calculation/A1234AA/manual-entry')
      .expect(res => {
        expect(res.redirect).toBeTruthy()
      })
  })

  it('POST /calculation/:nomsId/check-information should redirect to check-information when there is a unsupported error but also manual entry has validation errors', () => {
    prisonerService.getPrisonerDetail.mockResolvedValue(stubbedPrisonerData)
    userInputService.getCalculationUserInputForPrisoner.mockReturnValue(stubbedUserInput)
    calculateReleaseDatesService.validateBackend.mockResolvedValue([
      {
        code: 'UNSUPPORTED_SDS40_RECALL_SENTENCE_TYPE',
        type: 'MANUAL_ENTRY_JOURNEY_REQUIRED',
        message: 'SDS40 Unsupported recall type',
        calculationUnsupported: true,
      } as ValidationMessage,
    ])
    calculateReleaseDatesService.validateBookingForManualEntry.mockResolvedValue({
      messages: [{ text: 'Missing start or end dates' }],
      messageType: ErrorMessageType.VALIDATION,
    })

    return request(app)
      .post('/calculation/A1234AA/check-information')
      .type('form')
      .send({})
      .expect(302)
      .expect('Location', '/calculation/A1234AA/check-information')
      .expect(res => {
        expect(res.redirect).toBeTruthy()
      })
  })

  it('POST /calculation/:nomsId/check-information should redirect to consec concurrent intercept if that is the only error', () => {
    prisonerService.getPrisonerDetail.mockResolvedValue(stubbedPrisonerData)
    userInputService.getCalculationUserInputForPrisoner.mockReturnValue(stubbedUserInput)
    calculateReleaseDatesService.validateBackend.mockResolvedValue([
      {
        code: 'CONCURRENT_CONSECUTIVE_SENTENCES_DURATION',
        type: 'CONCURRENT_CONSECUTIVE',
        message: '5 years 3 months 2 weeks 1 days',
        calculationUnsupported: false,
      } as ValidationMessage,
    ])

    return request(app)
      .post('/calculation/A1234AA/check-information')
      .type('form')
      .send({})
      .expect(302)
      .expect(
        'Location',
        '/calculation/A1234AA/concurrent-consecutive?duration=5%20years%203%20months%202%20weeks%201%20days',
      )
      .expect(res => {
        expect(res.redirect).toBeTruthy()
      })
  })

  it('Cannot POST when not in caseload', () => {
    prisonerService.getPrisonerDetail.mockImplementation(() => {
      throw FullPageError.notInCaseLoadError()
    })
    prisonerService.checkPrisonerAccess.mockImplementation(() => {
      throw FullPageError.notInCaseLoadError()
    })

    return request(app)
      .post('/calculation/A1234AA/check-information')
      .type('form')
      .send({})
      .expect(404)
      .expect('Content-Type', /html/)
      .expect(res => {
        expect(res.text).toContain('The details for this person cannot be found')
      })
  })
})
