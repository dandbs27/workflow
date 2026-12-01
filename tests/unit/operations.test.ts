import { describe,it,expect } from 'vitest'
import { ATTACHMENT_POLICY,DEFAULT_SLA_MINUTES,escalationReasonIsValid,isAllowedAttachment,slaDueAt,slaIsApproaching } from '../../shared/utils/operations'
describe('Level 8 business rules',()=>{
 it('provides configured defaults for every priority',()=>{expect(Object.keys(DEFAULT_SLA_MINUTES)).toHaveLength(4);expect(DEFAULT_SLA_MINUTES['Критический']).toBe(240)})
 it('requires a meaningful escalation reason',()=>{expect(escalationReasonIsValid('Причина эскалации')).toBe(true);expect(escalationReasonIsValid('нет')).toBe(false);expect(escalationReasonIsValid(' '.repeat(11))).toBe(false)})
 it('enforces attachment type and size limits',()=>{expect(isAllowedAttachment('application/pdf',1024,'report.pdf',new Uint8Array([0x25,0x50,0x44,0x46,0x2d]))).toBe(true);expect(isAllowedAttachment('application/x-msdownload',1024)).toBe(false);expect(isAllowedAttachment('image/png',ATTACHMENT_POLICY.maxFileBytes+1)).toBe(false);expect(isAllowedAttachment('application/pdf',1024,'payload.pdf',new Uint8Array([0x4d,0x5a]))).toBe(false)})
 it('calculates SLA due date and approaching window',()=>{const now=new Date('2026-01-01T00:00:00Z');expect(slaDueAt(now,'Высокий',60).toISOString()).toBe('2026-01-01T01:00:00.000Z');expect(slaIsApproaching(new Date(now.getTime()+30*60000),now)).toBe(true);expect(slaIsApproaching(new Date(now.getTime()+90*60000),now)).toBe(false)})
})
