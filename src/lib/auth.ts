import { betterAuth } from 'better-auth'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { prisma } from '#/db'
import { polarClient } from './polar'
import { polar, portal, checkout, webhooks } from '@polar-sh/better-auth'

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  user: {
    deleteUser: {
      enabled: true,
      afterDelete: async (user, request) => {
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
              productId: '3bb5445d-5355-42e5-a201-6e056f2a40f4',
              slug: 'Starter',
            },
            {
              productId: '3d6506e2-0102-45af-89c3-3ca0120188f8',
              slug: 'Pro',
            },
            {
              productId: '99386abb-82a2-42b3-b062-40f4b6362803',
              slug: '500-credits',
            },
            {
              productId: '1101ccda-7bed-4156-81a4-ecdd25f24eb2',
              slug: '1000-credits',
            },
            {
              productId: '3df69f35-8891-4399-875d-683aa82e7534',
              slug: '1500-credits',
            },
            {
              productId: '813fa479-0870-4353-8746-0bd3600b672e',
              slug: '2000-credits',
            },
            {
              productId: 'd31cbd8d-ef59-42db-9627-8576c23abe86',
              slug: 'custom-credits',
            },
          ],
          successUrl: process.env.POLAR_SUCCESS_URL,
          authenticatedUsersOnly: true,
        }),
        portal(),

        //TODO: webhook configure
        //
      ],
    }),
    tanstackStartCookies(),
  ],
})
