import { requestStatuses } from '#shared/types/domain'
import type { RequestStatus } from '#shared/types/domain'
import { canTransitionStatus } from '#shared/utils/request-workflow'

export const allRequestStatuses: RequestStatus[] = [...requestStatuses]
export { canTransitionStatus as canTransitionRequestStatus }
