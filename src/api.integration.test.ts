import assert from 'node:assert/strict'
import test from 'node:test'

import getPort from 'get-port'
import { Low, Memory } from 'lowdb'

import { createApp } from './app.ts'
import type { Data } from './service.ts'

const port = await getPort()
const db = new Low<Data>(new Memory<Data>(), {})
db.data = {
  posts: [
    { id: '1', title: 'First post', views: 10 },
    { id: '2', title: 'Second post', views: 20 },
  ],
  comments: [{ id: '1', postId: '1', text: 'First comment' }],
}

const server = createApp(db).listen(port)
test.after(() => server.close())

function request(path: string, init?: RequestInit) {
  return fetch(`http://localhost:${port}${path}`, init)
}

test('API integration', async (t) => {
  await t.test('GET filters and embeds resources', async () => {
    const response = await request('/posts?views:gt=10&_embed=comments')

    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), [
      { id: '2', title: 'Second post', views: 20, comments: [] },
    ])
  })

  let createdId = ''

  await t.test('POST creates a resource', async () => {
    const response = await request('/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Created post', views: 30 }),
    })
    const body = await response.json()

    assert.equal(response.status, 201)
    assert.equal(body.title, 'Created post')
    assert.equal(body.views, 30)
    assert.equal(typeof body.id, 'string')
    createdId = body.id
  })

  await t.test('PUT replaces and PATCH updates a resource', async () => {
    const putResponse = await request(`/posts/${createdId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Replacement post' }),
    })
    assert.equal(putResponse.status, 200)
    assert.deepEqual(await putResponse.json(), { id: createdId, title: 'Replacement post' })

    const patchResponse = await request(`/posts/${createdId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ views: 40 }),
    })
    assert.equal(patchResponse.status, 200)
    assert.deepEqual(await patchResponse.json(), {
      id: createdId,
      title: 'Replacement post',
      views: 40,
    })
  })

  await t.test('DELETE removes a resource', async () => {
    const deleteResponse = await request(`/posts/${createdId}`, { method: 'DELETE' })
    assert.equal(deleteResponse.status, 200)
    assert.equal((await deleteResponse.json()).id, createdId)

    const getResponse = await request(`/posts/${createdId}`)
    assert.equal(getResponse.status, 404)
    assert.deepEqual(await getResponse.json(), { error: 'Not Found' })
  })

  await t.test('invalid JSON bodies return a client error', async () => {
    const response = await request('/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(['not', 'an', 'object']),
    })

    assert.equal(response.status, 400)
    assert.deepEqual(await response.json(), { error: 'Body must be a JSON object' })
  })
})
