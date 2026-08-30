import { betterAuth } from 'better-auth'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { prisma } from '#/db'
import { polarClient } from './polar'
import { polar, portal, checkout, webhooks, usage } from '@polar-sh/better-auth'
import { resend } from './email/resend'
import { VerificationEmail } from '#/features/email/components/verification-email'
import { ForgotPasswordEmail } from '#/features/email/components/reset-password'

const FREE_SUB = 'e72ea33c-6d64-4847-a2e8-62b30a1d0222'

export const auth = betterAuth({
  trustedOrigins: [
    'localhost:3000',
    process.env.BETTER_AUTH_URL as string,
    'https://etymologizable-jaiden-unstuttering.ngrok-free.dev',
  ],
  baseURL: {
    allowedHosts: [
      'localhost:3000',
      process.env.BETTER_AUTH_URL as string,
      'https://etymologizable-jaiden-unstuttering.ngrok-free.dev',
    ],
  },
  advanced: {
    crossSubDomainCookies: {
      enabled: true,
    },
  },
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    maxPasswordLength: 24,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 600,
    sendResetPassword: async ({ user, token }) => {
      void resend.emails.send({
        from: 'Acme <onboarding@resend.dev>',
        to: user.email,
        subject: 'Reset your password',
        react: ForgotPasswordEmail({ token, user }),
      })
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    expiresIn: 600,
    sendVerificationEmail: async ({ user, url }) => {
      void resend.emails.send({
        from: 'Acme <onboarding@resend.dev>',
        to: user.email,
        subject: 'Verify your email address',
        react: VerificationEmail({ url, user }),
      })
    },
  },

  user: {
    deleteUser: {
      enabled: true,
      afterDelete: async (user) => {
        await polarClient.customers.deleteExternal({
          externalId: user.id,
        })
      },
    },
  },
  plugins: [
    polar({
      client: polarClient,
      createCustomerOnSignUp: true,
      use: [
        checkout({
          products: [
            {
              productId: 'e72ea33c-6d64-4847-a2e8-62b30a1d0222',
              slug: 'Free',
            },
            {
              productId: '3bb5445d-5355-42e5-a201-6e056f2a40f4',
              slug: 'Starter',
            },
            {
              productId: '3d6506e2-0102-45af-89c3-3ca0120188f8',
              slug: 'Pro',
            },
            {
              productId: '99386abb-82a2-42b3-b062-40f4b6362803',
              slug: '400-credits',
            },
            {
              productId: '1101ccda-7bed-4156-81a4-ecdd25f24eb2',
              slug: '800-credits',
            },
            {
              productId: '3df69f35-8891-4399-875d-683aa82e7534',
              slug: '1200-credits',
            },
            {
              productId: '813fa479-0870-4353-8746-0bd3600b672e',
              slug: '1600-credits',
            },
            {
              productId: 'd31cbd8d-ef59-42db-9627-8576c23abe86',
              slug: 'custom-credits',
            },
          ],
          successUrl:
            process.env.POLAR_SUCCESS_URL || 'http://localhost:3000/dashboard',
          authenticatedUsersOnly: true,
        }),
        portal(),
        usage(),
        webhooks({
          secret: process.env.POLAR_WEBHOOK_SECRET as string,
          onCustomerCreated: async (payload) => {
            await polarClient.subscriptions.create({
              customerId: payload.data.id,
              productId: FREE_SUB,
            })
          },
          onSubscriptionUpdated: async (payload) => {
            const customerId = payload.data.customerId
            const updatedProductId = payload.data.productId

            if (updatedProductId === FREE_SUB) {
              const state = await polarClient.customers.getState({
                id: customerId,
              })
              const otherSubs = state.activeSubscriptions.filter(
                (subs) =>
                  subs.productId !== updatedProductId &&
                  subs.productId !== payload.data.productId,
              )

              for (const sub of otherSubs) {
                await polarClient.subscriptions.update({
                  id: sub.id,
                  subscriptionUpdate: {
                    cancelAtPeriodEnd: true,
                  },
                })
              }
            }
          },
          onSubscriptionRevoked: async (payload) => {
            const productId = payload.data.productId
            const customerId = payload.data.customerId

            if (productId === FREE_SUB) return

            await polarClient.subscriptions.create({
              productId: FREE_SUB,
              customerId,
            })
          },
        }),
      ],
    }),
    tanstackStartCookies(),
  ],
})
