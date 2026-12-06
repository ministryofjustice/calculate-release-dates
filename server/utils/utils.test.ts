import {
  capitaliseName,
  initialiseName,
  createSupportLink,
  sortDisplayableDates,
  featureTogglesToConfigItems,
  removeTags,
  groupedFixSourceMessages,
} from './utils'
import config from '../config'
import { ErrorMessageType, FixSource } from '../types/ErrorMessages'
import ErrorMessage from '../types/ErrorMessage'
import { ValidationMessage, ValidationMessageContentType } from '../@types/calculateReleaseDates/generated/types.gen'

describe('capitalise name', () => {
  it.each([
    [null, null, ''],
    ['empty string', '', ''],
    ['Lower case', 'robert', 'Robert'],
    ['Upper case', 'ROBERT', 'Robert'],
    ['Mixed case', 'RoBErT', 'Robert'],
    ['Multiple words', 'RobeRT SMiTH', 'Robert Smith'],
    ['Leading spaces', '  RobeRT', '  Robert'],
    ['Trailing spaces', 'RobeRT  ', 'Robert  '],
    ['Hyphenated', 'Robert-John SmiTH-jONes-WILSON', 'Robert-John Smith-Jones-Wilson'],
    ['Otherwise punctuated', "billy-bob o'reilly jr.", "Billy-Bob O'Reilly Jr."],
  ])('%s convertToTitleCase(%s, %s)', (_: string, a: string, expected: string) => {
    expect(capitaliseName(a)).toEqual(expected)
  })
})

describe('initialise name', () => {
  it.each([
    [null, null, null],
    ['Empty string', '', null],
    ['One word', 'robert', 'r. robert'],
    ['Two words', 'Robert James', 'R. James'],
    ['Three words', 'Robert James Smith', 'R. Smith'],
    ['Double barrelled', 'Robert-John Smith-Jones-Wilson', 'R. Smith-Jones-Wilson'],
  ])('%s initialiseName(%s, %s)', (_: string, a: string, expected: string) => {
    expect(initialiseName(a)).toEqual(expected)
  })
})

describe('createSupportLink', () => {
  it.each([
    [
      'No subject or prefix/suffix',
      { linkText: 'contact the team' },
      '<a href="mailto:omu.specialistsupportteam@justice.gov.uk">contact the team</a>',
    ],
    [
      'With subject text',
      { linkText: 'contact the team', emailSubjectText: 'Page not found' },
      '<a href="mailto:omu.specialistsupportteam@justice.gov.uk?subject=Page%20not%20found">contact the team</a>',
    ],
    [
      'With subject and prefix',
      {
        prefixText: 'If you need help, ',
        linkText: 'contact the team',
        emailSubjectText: 'Calculate release dates - Manual entry - Incompatible dates',
      },
      'If you need help, <a href="mailto:omu.specialistsupportteam@justice.gov.uk?subject=Calculate%20release%20dates%20-%20Manual%20entry%20-%20Incompatible%20dates">contact the team</a>',
    ],
    [
      'With subject, prefix, and suffix',
      {
        prefixText: 'If you need help, ',
        linkText: 'contact the team',
        emailSubjectText: 'Calculate release dates - Manual entry - Incompatible dates',
        suffixText: ' for support.',
      },
      'If you need help, <a href="mailto:omu.specialistsupportteam@justice.gov.uk?subject=Calculate%20release%20dates%20-%20Manual%20entry%20-%20Incompatible%20dates">contact the team</a> for support.',
    ],
    [
      'With different email',
      {
        emailAddress: 'CourtCasesandReleaseDates@justice.gov.uk',
        linkText: 'contact Calculate release dates team',
      },
      '<a href="mailto:CourtCasesandReleaseDates@justice.gov.uk">contact Calculate release dates team</a>',
    ],
  ])('%s', (_, options, expected) => {
    expect(createSupportLink(options)).toEqual(expected)
  })
})

describe('sort displayable dates', () => {
  it('should sort dates based on filtered list', () => {
    const dates = [
      { type: 'HDCED', date: '2021-10-03' },
      { type: 'SED', date: '2021-02-03' },
      { type: 'ERSED', date: '2020-02-03' },
      { type: 'CRD', date: '2021-02-04' },
    ]
    const result = sortDisplayableDates(dates)
    expect(dates).toStrictEqual(result)
    expect(dates).toStrictEqual([
      { type: 'SED', date: '2021-02-03' },
      { type: 'CRD', date: '2021-02-04' },
      { type: 'HDCED', date: '2021-10-03' },
      { type: 'ERSED', date: '2020-02-03' },
    ])
  })
})

describe('feature toggles', () => {
  it('all feature toggles should be described', () => {
    const expected = Object.keys(config.featureToggles).length
    expect(featureTogglesToConfigItems()).toHaveLength(expected)
  })
})

describe('removeTags', () => {
  it('removes html tags and tidies whitespace', () => {
    expect(removeTags('Fix it <a href="https://example.com">in the service</a>.')).toBe('Fix it in the service .')
  })

  it('leaves plain text untouched', () => {
    expect(removeTags('No tags here')).toBe('No tags here')
  })
})

describe('groupedFixSourceMessages', () => {
  const validationMessages: ValidationMessage[] = [
    {
      code: 'ADJUSTMENT_AFTER_RELEASE_ADA',
      arguments: new Array<string>(),
      message: 'The from date for Unlawfully at Large (UAL) must be the first day the prisoner was deemed UAL.',
      type: 'VALIDATION',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
      fixSource: 'ADJUDICATIONS',
    },
    {
      code: 'ADJUSTMENT_AFTER_RELEASE_RADA',
      arguments: new Array<string>(),
      message:
        'The from date for Restored additional days awarded (RADA) must be the date the additional days were remitted.',
      type: 'VALIDATION',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
      fixSource: 'ADJUDICATIONS',
    },
    {
      code: 'ADJUSTMENT_FUTURE_DATED_UAL',
      arguments: new Array<string>(),
      message: 'The from date for Unlawfully at Large (UAL) must be the first day the prisoner was deemed UAL.',
      type: 'VALIDATION',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
      fixSource: 'ADJUSTMENTS',
    },
    {
      code: 'A_FINE_SENTENCE_MISSING_FINE_AMOUNT',
      arguments: new Array<string>(),
      message:
        'Sentence starting on 2019-12-12 in Court case CASE001 at Court 1 for offence Rape of a minor must include a fine amount',
      type: 'VALIDATION',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
      fixSource: 'COURT_CASES',
    },
    {
      code: 'EDS18_EDS21_EDSU18_SENTENCE_TYPE_INCORRECT',
      arguments: new Array<string>(),
      message:
        'The sentence type for Court case CASE001 at Court 1  for offence Rape of a minor is invalid for the sentence date 2019-12-12 entered.',
      type: 'VALIDATION',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
      fixSource: 'COURT_CASES',
    },
  ]

  const result = groupedFixSourceMessages(validationMessages)

  it('ensures validation messages are grouped according to fix source', () => {
    expect(result.size).toBe(3)
  })
})
