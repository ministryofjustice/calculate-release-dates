import { Request, Response } from 'express'
import { randomUUID } from 'crypto'
import { Controller } from '../../controller'
import { ApprovedDatesJourney } from '../../../@types/journeys'
import CalculateReleaseDatesService from '../../../services/calculateReleaseDatesService'
import ApprovedDatesUrls from '../approvedDateUrls'

export default class StartApprovedDatesJourney implements Controller {
  constructor(private readonly calculateReleaseDatesService: CalculateReleaseDatesService) {}

  private MAX_JOURNEYS = 5

  GET = async (req: Request<{ nomsId: string }>, res: Response): Promise<void> => {
    const nomsId = req.params.nomsId as string
    const { username } = res.locals.user
    const inputs = await this.calculateReleaseDatesService.getApprovedDatesInputs(nomsId, username)
    if (inputs.approvedDatesAvailable) {
      const journey: ApprovedDatesJourney = {
        id: randomUUID(),
        lastTouched: new Date().toISOString(),
        nomsId,
        preliminaryCalculationRequestId: inputs.calculatedReleaseDates.calculationRequestId,
        datesToSave: inputs.previousApprovedDates.map(it => ({ type: it.dateType, date: it.date })),
        datesBeingAdded: [],
      }
      if (!req.session.approvedDatesJourneys) {
        req.session.approvedDatesJourneys = {}
      }
      req.session.approvedDatesJourneys[journey.id] = journey
      if (Object.entries(req.session.approvedDatesJourneys).length > this.MAX_JOURNEYS) {
        Object.values(req.session.approvedDatesJourneys)
          .sort(
            (a: ApprovedDatesJourney, b: ApprovedDatesJourney) =>
              new Date(b.lastTouched).getTime() - new Date(a.lastTouched).getTime(),
          )
          .slice(this.MAX_JOURNEYS)
          .forEach(journeyToRemove => delete req.session.approvedDatesJourneys![journeyToRemove.id])
      }
      return res.redirect(ApprovedDatesUrls.reviewCalculatedDates(nomsId, journey.id))
    }
    return res.redirect(`/calculation/${nomsId}/reason?isAddDatesFlow=true`)
  }
}
