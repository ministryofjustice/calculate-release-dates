// this maps only the fields we originally required from the old NOMIS API but maintains it's shape to prevent
// having to perform riskier refactoring of a lot of nunjucks templates. It could eventually be replaced with a
// more modern representation for CPR or Prisoner Search
export type CrdsPrisonerDetails = {
  offenderNo?: string | null
  bookingId?: number
  firstName?: string | null
  middleName?: string | null
  lastName?: string | null
  dateOfBirth?: string | null
  agencyId?: string | null
  imprisonmentStatus?: string | null
  imprisonmentStatusDescription?: string | null
  assignedLivingUnit?: CrdsAssignedLivingUnit | null
}

export type CrdsAssignedLivingUnit = {
  agencyName?: string | null
  description?: string | null
}
