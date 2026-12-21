import { Request, Response } from 'express'
import logger from '../../logger'
import { ErrorMessages, ErrorMessageType } from '../types/ErrorMessages'
import CalculateReleaseDatesService from '../services/calculateReleaseDatesService'
import { ManualJourneySelectedDate } from '../types/ManualJourney'
import { ManuallyEnteredDate } from '../@types/calculateReleaseDates/calculateReleaseDatesClientTypes'

const saveCalculation = async (
  req: Request,
  res: Response,
  calculateReleaseDatesService: CalculateReleaseDatesService,
  errorUrl: string,
) => {
  const { username, token } = res.locals.user
  const nomsId = req.params.nomsId as string
  const calculationRequestId = Number(req.params.calculationRequestId)
  const approvedDates: ManualJourneySelectedDate[] =
    req.session.selectedApprovedDates != null && req.session.selectedApprovedDates[nomsId] != null
      ? req.session.selectedApprovedDates[nomsId]
      : []

  const newApprovedDates: ManuallyEnteredDate[] = approvedDates
    .filter(d => d.manualEntrySelectedDate)
    .map(d => ({
      dateType: d.manualEntrySelectedDate.dateType,
      date: d.manualEntrySelectedDate.date,
    }))
  try {
    const bookingCalculation = await calculateReleaseDatesService.confirmCalculation(
      username,
      nomsId,
      calculationRequestId,
      {
        calculationFragments: {
          breakdownHtml: '',
        },
        approvedDates: newApprovedDates,
      },
      token,
    )
    res.redirect(`/calculation/${nomsId}/complete/${bookingCalculation.calculationRequestId}`)
  } catch (error) {
    logger.error(error)
    if ((error.status ?? error.responseStatus) === 412) {
      req.flash(
        'serverErrors',
        JSON.stringify({
          messages: [
            {
              text: 'The booking data that was used for this calculation has changed, go back to the Check NOMIS Information screen to see the changes',
              href: `/calculation/${nomsId}/check-information`,
            },
          ],
        } as ErrorMessages),
      )
    } else {
      req.flash(
        'serverErrors',
        JSON.stringify({
          messages: [{ text: 'The calculation could not be saved in NOMIS.' }],
          messageType: ErrorMessageType.SAVE_DATES,
        } as ErrorMessages),
      )
    }
    res.redirect(errorUrl)
  }
}

export default saveCalculation
