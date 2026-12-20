import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'
import { describe, it, beforeAll, afterAll, expect } from 'vitest'

let payload: Payload
const createdUserIds: (number | string)[] = []
const createdPostIds: (number | string)[] = []
const createdMessageIds: (number | string)[] = []

describe('BANLOG RBAC & Editorial CMS Security', () => {
  beforeAll(async () => {
    const payloadConfig = await config
    payload = await getPayload({ config: payloadConfig })
  })

  afterAll(async () => {
    for (const id of createdPostIds) {
      await payload.delete({ collection: 'posts', id, overrideAccess: true }).catch(() => {})
    }
    for (const id of createdMessageIds) {
      await payload.delete({ collection: 'contact-messages', id, overrideAccess: true }).catch(() => {})
    }
    for (const id of createdUserIds) {
      await payload.delete({ collection: 'users', id, overrideAccess: true }).catch(() => {})
    }
  })

  it('prevents a writer from publishing posts or self-approving workflow, while allowing an editor to publish', async () => {
    const suffix = Date.now()
    const admin = await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: {
        name: 'Test Admin',
        email: `admin-${suffix}@banlog.test`,
        password: 'TestPassword123!',
        roles: ['admin'],
      },
    })
    createdUserIds.push(admin.id)

    const writer = await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: {
        name: 'Test Writer',
        email: `writer-${suffix}@banlog.test`,
        password: 'TestPassword123!',
        roles: ['writer'],
      },
    })
    createdUserIds.push(writer.id)

    const editor = await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: {
        name: 'Test Editor',
        email: `editor-${suffix}@banlog.test`,
        password: 'TestPassword123!',
        roles: ['editor'],
      },
    })
    createdUserIds.push(editor.id)

    // Writer tries to create a published + approved post -> must be forced to draft + review
    const writerPost = await payload.create({
      collection: 'posts',
      user: writer,
      overrideAccess: false,
      data: {
        title: `تست دسترسی نویسنده ${suffix}`,
        zone: 'owl-tower',
        format: 'article',
        workflow: 'approved',
        _status: 'published',
      },
    })
    createdPostIds.push(writerPost.id)

    expect(writerPost._status).toBe('draft')
    expect(writerPost.workflow).toBe('review')

    // Unauthenticated public visitor must NOT see the draft
    const publicRead = await payload.find({
      collection: 'posts',
      overrideAccess: false,
      where: { id: { equals: writerPost.id } },
    })
    expect(publicRead.docs.length).toBe(0)

    // Editor CAN approve and publish the post
    const published = await payload.update({
      collection: 'posts',
      id: writerPost.id,
      user: editor,
      overrideAccess: false,
      data: {
        workflow: 'approved',
        _status: 'published',
      },
    })
    expect(published._status).toBe('published')
    expect(published.workflow).toBe('approved')

    // Public visitor CAN now read the published post
    const publicReadAfter = await payload.find({
      collection: 'posts',
      overrideAccess: false,
      where: { id: { equals: writerPost.id } },
    })
    expect(publicReadAfter.docs.length).toBe(1)
  })

  it('allows public contact message submission while blocking unauthenticated reads', async () => {
    const msg = await payload.create({
      collection: 'contact-messages',
      overrideAccess: false,
      data: {
        name: 'مخاطب تست',
        email: 'visitor@banlog.test',
        topic: 'review',
        message: 'لطفاً هدفون جدید را بررسی کنید.',
      },
    })
    createdMessageIds.push(msg.id)
    expect(msg.id).toBeTruthy()

    // Public cannot read contact messages
    await expect(
      payload.find({
        collection: 'contact-messages',
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })
})
