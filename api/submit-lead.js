/* global process */
import { submitLeadRequest } from '../server/submitLead.js'

export default async function handler(req, res) {
  const result = await submitLeadRequest({
    method: req.method,
    headers: req.headers,
    body: req.body,
    env: process.env,
  })

  Object.entries(result.headers || {}).forEach(([key, value]) => {
    res.setHeader(key, value)
  })

  res.status(result.status).send(result.body)
}
