import {
  capitaliseName,
  createSupportLink,
  featureTogglesToConfigItems,
  groupedFixSourceMessages,
  initialiseName,
  removeTags,
  sortDisplayableDates,
} from './utils'
import config from '../config'
import { FixSource } from '../types/ErrorMessages'
import { ValidationMessage } from '../@types/calculateReleaseDates/generated/types.gen'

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
    {
      code: 'INCORRECT_OFFENCE_ENCOURAGING_OR_ASSISTING',
      arguments: new Array<string>(),
      message: 'The offence code CL77036 is a generic conspiracy offence and should not be used.',
      type: 'VALIDATION',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
    },
    {
      code: 'INCORRECT_SUSPENDED_OFFENCE',
      arguments: new Array<string>(),
      message:
        'Replace this offence in NOMIS with the original offence they were sentenced for, then reload this page.',
      type: 'SUSPENDED_OFFENCE',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
    },
    {
      code: 'CONCURRENT_CONSECUTIVE_SENTENCES_NOTIFICATION',
      arguments: new Array<string>(),
      message: 'More than one sentence consecutive to the same sentence',
      type: 'CONCURRENT_CONSECUTIVE',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
    },
    {
      code: 'DUPLICATE_OR_OVERLAPPING_UAL',
      arguments: new Array<string>(),
      message:
        'UAL time can only be added once, it can cannot overlap with other UAL dates. Update UAL in the <a href="%s/%s/unlawfully-at-large/view">Adjustments service</a>.',
      type: 'VALIDATION_FIXABLE_IN_DPS',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
    },
  ]

  const result = groupedFixSourceMessages(validationMessages)

  it('validates group count', () => {
    expect(result.size).toBe(3)
  })

  it('validates group element content', () => {
    expect(result.get(FixSource.ADJUSTMENTS).length).toBe(1)
    expect(result.get(FixSource.ADJUSTMENTS)[0].text).toStrictEqual(
      'The from date for Unlawfully at Large (UAL) must be the first day the prisoner was deemed UAL.',
    )

    expect(result.get(FixSource.ADJUDICATIONS).length).toBe(2)
    expect(result.get(FixSource.ADJUDICATIONS)[0].text).toStrictEqual(
      'The from date for Unlawfully at Large (UAL) must be the first day the prisoner was deemed UAL.',
    )
    expect(result.get(FixSource.ADJUDICATIONS)[1].text).toStrictEqual(
      'The from date for Restored additional days awarded (RADA) must be the date the additional days were remitted.',
    )

    expect(result.get(FixSource.COURT_CASES).length).toBe(2)
    expect(result.get(FixSource.COURT_CASES)[0].text).toStrictEqual(
      'Sentence starting on 2019-12-12 in Court case CASE001 at Court 1 for offence Rape of a minor must include a fine amount',
    )
    expect(result.get(FixSource.COURT_CASES)[1].text).toStrictEqual(
      'The sentence type for Court case CASE001 at Court 1  for offence Rape of a minor is invalid for the sentence date 2019-12-12 entered.',
    )
  })

  const nullFixSourceValidationMessages: ValidationMessage[] = [
    {
      code: 'INCORRECT_OFFENCE_ENCOURAGING_OR_ASSISTING',
      arguments: new Array<string>(),
      message: 'The offence code CL77036 is a generic conspiracy offence and should not be used.',
      type: 'VALIDATION',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
    },
    {
      code: 'INCORRECT_SUSPENDED_OFFENCE',
      arguments: new Array<string>(),
      message:
        'Replace this offence in NOMIS with the original offence they were sentenced for, then reload this page.',
      type: 'SUSPENDED_OFFENCE',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
    },
    {
      code: 'CONCURRENT_CONSECUTIVE_SENTENCES_NOTIFICATION',
      arguments: new Array<string>(),
      message: 'More than one sentence consecutive to the same sentence',
      type: 'CONCURRENT_CONSECUTIVE',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
    },
    {
      code: 'DUPLICATE_OR_OVERLAPPING_UAL',
      arguments: new Array<string>(),
      message:
        'UAL time can only be added once, it can cannot overlap with other UAL dates. Update UAL in the <a href="%s/%s/unlawfully-at-large/view">Adjustments service</a>.',
      type: 'VALIDATION_FIXABLE_IN_DPS',
      calculationUnsupported: false,
      contentType: 'PLAIN_TEXT',
    },
  ]

  const nullResult = groupedFixSourceMessages(nullFixSourceValidationMessages)

  it('validates null result', () => {
    expect(nullResult).toStrictEqual(new Map())
  })
})
