import {requireUser} from '../../utils/auth';import {db} from '../../db/pool'
export default defineEventHandler(async event=>{await requireUser(event);return (await db().query('SELECT id,name,description FROM categories ORDER BY name')).rows})
