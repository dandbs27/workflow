import { requestPatchSchema } from '../../../shared/utils/validation'
import { requireUser, requireRole } from '../../utils/auth'
import { db } from '../../db/pool'
import { assertCanManageRequest } from '../../services/requests/permissions'
import { canTransitionStatus } from '../../../shared/utils/request-workflow'
import { escalationReasonIsValid } from '../../../shared/utils/operations'
export default defineEventHandler(async event => {
 const me=await requireUser(event); const id=Number(getRouterParam(event,'id'))
 if(!Number.isInteger(id)||id<1) throw createError({statusCode:400,statusMessage:'Некорректный ID заявки'})
 const body=await readBody(event); const reason=body?.escalationReason
 const clean={...body}; delete clean.escalationReason
 const parsed=requestPatchSchema.safeParse(clean); if(!parsed.success) throw createError({statusCode:400,statusMessage:'Некорректные данные заявки'})
 const d=parsed.data; const client=await db().connect()
 try { await client.query('BEGIN'); const found=await client.query('SELECT * FROM requests WHERE id=$1 FOR UPDATE',[id]); const row=found.rows[0]
  if(!row) throw createError({statusCode:404,statusMessage:'Заявка не найдена'}); assertCanManageRequest(me,row)
  if(me.role==='Agent'&&('assigneeId'in d||'title'in d||'description'in d)) throw createError({statusCode:403,statusMessage:'Agent не может менять исполнителя и административные поля'})
  if(d.status&&d.status!==row.status&&!canTransitionStatus(row.status,d.status)) throw createError({statusCode:409,statusMessage:`Недопустимый переход статуса: ${row.status} → ${d.status}`})
  if(d.status==='Эскалирована'&&row.status!=='Эскалирована'&&!escalationReasonIsValid(reason)) throw createError({statusCode:400,statusMessage:'Для эскалации укажите причину от 10 до 1000 символов'})
  if(reason!==undefined&&d.status!=='Эскалирована') throw createError({statusCode:400,statusMessage:'Причину эскалации можно передать только при эскалации'})
  let assignee=row.assignee_id
  if('assigneeId'in d){requireRole(me,['Admin','Operator']);if(d.assigneeId!==null){const u=await client.query("SELECT id,active,role FROM users WHERE id=$1",[d.assigneeId]);if(!u.rowCount||!u.rows[0].active||u.rows[0].role!=='Agent')throw createError({statusCode:409,statusMessage:'Нельзя назначить неактивного пользователя или пользователя без роли Agent'})}assignee=d.assigneeId}
  const status=d.status??row.status, priority=d.priority??row.priority, title=d.title??row.title, description=d.description??row.description
  const due=priority!==row.priority ? (await client.query("SELECT now()+(minutes*interval '1 minute') AS due_at FROM sla_policies WHERE priority=$1",[priority])).rows[0]?.due_at : row.due_at
  await client.query('UPDATE requests SET status=$1,priority=$2,assignee_id=$3,title=$4,description=$5,due_at=$6,escalation_reason=CASE WHEN $7 THEN $8 ELSE escalation_reason END,escalated_at=CASE WHEN $7 THEN now() ELSE escalated_at END,updated_at=now() WHERE id=$9',[status,priority,assignee,title,description,due,status==='Эскалирована'&&row.status!=='Эскалирована',typeof reason==='string'?reason.trim():null,id])
  const changes=[]; if(d.status)changes.push(`Статус изменён: ${row.status} → ${status}`); if(d.priority)changes.push(`Приоритет изменён: ${row.priority} → ${priority}`); if('assigneeId'in d)changes.push('Исполнитель изменён'); if(d.title||d.description)changes.push('Данные заявки обновлены')
  for(const msg of changes) await client.query('INSERT INTO request_events(request_id,user_id,message) VALUES($1,$2,$3)',[id,me.id,msg])
  if('assigneeId'in d&&assignee&&assignee!==row.assignee_id) await client.query("INSERT INTO notifications(user_id,request_id,kind,title,body) VALUES($1,$2,'assigned','Назначена заявка',$3)",[assignee,id,`Вам назначена заявка: ${title}`])
  if(status==='Эскалирована'&&row.status!=='Эскалирована'){const recipients=[...new Set([row.created_by,assignee].filter(Boolean))];for(const userId of recipients)await client.query("INSERT INTO notifications(user_id,request_id,kind,title,body) VALUES($1,$2,'escalated','Заявка эскалирована',$3)",[userId,id,`Причина: ${String(reason).trim()}`])}
  await client.query('COMMIT'); return {ok:true,id,status,priority,assigneeId:assignee,escalationReason:status==='Эскалирована'?(reason||row.escalation_reason):row.escalation_reason}
 } catch(e){await client.query('ROLLBACK');throw e} finally{client.release()}
})
