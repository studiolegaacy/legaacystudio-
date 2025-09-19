import { PrismaClient, Role } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@leegacystudio.com' },
    update: {},
    create: {
      email: 'admin@leegacystudio.com',
      name: 'Admin LEEGACY',
      role: Role.ADMIN
    }
  })

  // Create staff user
  const staffUser = await prisma.user.upsert({
    where: { email: 'staff@leegacystudio.com' },
    update: {},
    create: {
      email: 'staff@leegacystudio.com',
      name: 'Staff LEEGACY',
      role: Role.STAFF
    }
  })

  // Create default studio settings
  await prisma.studioSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      studioName: 'LEEGACY Studio',
      email: 'contact@leegacystudio.com',
      phone: '+33 1 23 45 67 89',
      address: '123 Rue de la Musique, 75001 Paris',
      accentColorHex: '#E22121',
      pricePerHourCents: 4000,
      cancellationPolicy: 'Annulation gratuite jusqu\'à 24h avant le rendez-vous',
      openingHours: 'Lun-Ven: 10h-18h\nSam: 10h-16h\nDim: Fermé'
    }
  })

  // Create engineers
  const engineers = [
    {
      displayName: 'Ghost',
      bio: 'Ingénieur son expérimenté, spécialisé dans l\'enregistrement hip-hop et trap.',
      colorHex: '#FF6B6B',
      avatarUrl: ''
    },
    {
      displayName: 'Bony',
      bio: 'Producteur et mixeur, passionné par les sonorités urbaines.',
      colorHex: '#4ECDC4',
      avatarUrl: ''
    },
    {
      displayName: 'May',
      bio: 'Ingénieur du son créative, expertise en post-production.',
      colorHex: '#45B7D1',
      avatarUrl: ''
    },
    {
      displayName: 'Waza',
      bio: 'Spécialiste mastering et sound design.',
      colorHex: '#96CEB4',
      avatarUrl: ''
    }
  ]

  const createdEngineers = []
  for (const engineer of engineers) {
    const created = await prisma.engineer.upsert({
      where: { displayName: engineer.displayName },
      update: {},
      create: engineer
    })
    createdEngineers.push(created)
  }

  // Create default weekly availability templates (Mon-Fri 10:00-18:00)
  for (const engineer of createdEngineers) {
    for (let weekday = 1; weekday <= 5; weekday++) { // Monday to Friday
      await prisma.availabilityTemplate.upsert({
        where: {
          engineerId_weekday: {
            engineerId: engineer.id,
            weekday
          }
        },
        update: {},
        create: {
          engineerId: engineer.id,
          weekday,
          startTime: '10:00',
          endTime: '18:00'
        }
      })
    }
  }

  // Create sample announcement
  await prisma.announcement.create({
    data: {
      title: 'Bienvenue au LEEGACY Studio',
      contentMd: `# Bienvenue au LEEGACY Studio

Nous sommes ravis de vous accueillir dans notre studio d'enregistrement professionnel.

## Nos services
- Enregistrement haute qualité
- Mix et mastering
- Production musicale
- Post-production

Pour toute réservation, contactez-nous via l'application ou par téléphone.`,
      pinned: true,
      important: true,
      publishInApp: true
    }
  })

  console.log('Database seeded successfully!')
  console.log('Admin user:', adminUser.email)
  console.log('Staff user:', staffUser.email)
  console.log('Engineers created:', createdEngineers.length)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })






