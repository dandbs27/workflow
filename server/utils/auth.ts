import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'
import type { SessionUser, Role } from '../../shared/types/domain'
import { db } from '../db/pool'
const COOKIE='workflow_session'
export const hashToken=(token:string)=>createHash('sha256').update(token).digest('hex')
export function verifyPassword(password:string, stored:string){const [salt,hex]=stored.split(':');if(!salt||!hex)return false;const actual=scryptSync(password,salt,64);const expected=Buffer.from(hex,'hex');return actual.length===expected.length&&timingSafeEqual(actual,expected)}
export async function currentUser(event:H3Event):Promise<SessionUser|null>{const token=getCookie(event,COOKIE);if(!token)return null;const result=await db().query(`SELECT u.id,u.name,u.email,u.role,u.customer_id AS "customerId",u.active FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now() AND u.active=true`,[hashToken(token)]);return result.rows[0]??null}
export async function requireUser(event:H3Event){const user=await currentUser(event);if(!user)throw createError({statusCode:401,statusMessage:'Требуется авторизация'});return user}
export function requireRole(user:SessionUser, allowed:Role[]){if(!allowed.includes(user.role))throw createError({statusCode:403,statusMessage:'Недостаточно прав для выполнения операции'})}
export async function createSession(event:H3Event,userId:number){const token=randomBytes(32).toString('hex');await db().query(`INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '7 days')`,[hashToken(token),userId]);setCookie(event,COOKIE,token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:60*60*24*7})}
export async function destroySession(event:H3Event){const token=getCookie(event,COOKIE);if(token)await db().query('DELETE FROM sessions WHERE token_hash=$1',[hashToken(token)]);deleteCookie(event,COOKIE,{path:'/'})}
