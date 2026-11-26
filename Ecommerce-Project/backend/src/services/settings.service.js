// src/services/settings.service.js
import prisma from '../database/client.js';

export async function getStoreSettings() {
  let settings = await prisma.storeSettings.findUnique({
    where: { key: 'default' },
  });

  if (!settings) {
    settings = await prisma.storeSettings.create({
      data: {
        key: 'default',
        storeName: 'E-commerce Store',
        insideDhakaCharge: 60,
        outsideDhakaCharge: 120,
        currency: 'BDT',
      },
    });
  }

  return settings;
}

export async function updateStoreSettings(data) {
  await getStoreSettings();
  return prisma.storeSettings.update({
    where: { key: 'default' },
    data: {
      ...data,
      storeEmail: data.storeEmail === '' ? null : data.storeEmail,
    },
  });
}

export async function calculateDeliveryCharge(deliveryArea, subtotal = 0) {
  const settings = await getStoreSettings();

  if (
    settings.freeDeliveryMinOrder !== null &&
    Number(subtotal) >= Number(settings.freeDeliveryMinOrder)
  ) {
    return 0;
  }

  return deliveryArea === 'INSIDE_DHAKA'
    ? Number(settings.insideDhakaCharge)
    : Number(settings.outsideDhakaCharge);
}
