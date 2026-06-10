import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const defaultTasks = [
  {
    slug: 'joining-day-checklist',
    title: 'Joining Day Checklist',
    description: 'Complete all mandatory joining day forms, submit emergency details, and confirm identity verification.',
    stage: 'JOINING_DAY',
    sequenceOrder: 1,
    reviewType: 'AUTO_COMPLETE',
    submissionType: 'NONE',
    dueDaysFromStageStart: 1,
    isMandatory: true,
  },
  {
    slug: 'manager-connect',
    title: 'Manager Connect Meeting',
    description: 'Set up an introductory meeting with your manager. Align on initial expectations, role alignment, and key responsibilities.',
    stage: 'JOINING_DAY',
    sequenceOrder: 2,
    reviewType: 'MANAGER_CONFIRMED',
    submissionType: 'NONE',
    dueDaysFromStageStart: 2,
    isMandatory: true,
  },
  {
    slug: 'org-values',
    title: 'Org Values Reflection',
    description: 'Read the culture deck and write a short reflection on how you align with the core values of NavGurukul.',
    stage: 'WARM_ONBOARDING',
    sequenceOrder: 3,
    reviewType: 'MANUAL_REVIEW',
    submissionType: 'TEXT',
    dueDaysFromStageStart: 5,
    isMandatory: true,
  },
  {
    slug: 'process-principles',
    title: 'Process Principles',
    description: 'Understand the main process principles of our operations and complete the feedback/reflection questionnaire.',
    stage: 'WARM_ONBOARDING',
    sequenceOrder: 4,
    reviewType: 'MANUAL_REVIEW',
    submissionType: 'TEXT',
    dueDaysFromStageStart: 5,
    isMandatory: true,
  },
  {
    slug: 'buddy-connect',
    title: 'Buddy Connect Meeting',
    description: 'Meet with your assigned buddy. Ask any informal questions about campus life, workspace culture, and operational routines.',
    stage: 'WARM_ONBOARDING',
    sequenceOrder: 5,
    reviewType: 'BUDDY_CONFIRMED',
    submissionType: 'NONE',
    dueDaysFromStageStart: 3,
    isMandatory: true,
  },
  {
    slug: 'alumni-conversations',
    title: 'Alumni Conversations',
    description: 'Converse with a couple of NavGurukul alumni to understand their journey, struggles, and growth stories.',
    stage: 'WARM_ONBOARDING',
    sequenceOrder: 6,
    reviewType: 'AUTO_COMPLETE',
    submissionType: 'TEXT',
    dueDaysFromStageStart: 7,
    isMandatory: false,
  },
  {
    slug: 'org-verticals',
    title: 'Org Verticals Overview',
    description: 'Review the organizational structure and various program verticals across our campuses.',
    stage: 'WARM_ONBOARDING',
    sequenceOrder: 7,
    reviewType: 'AUTO_COMPLETE',
    submissionType: 'NONE',
    dueDaysFromStageStart: 7,
    isMandatory: false,
  },
  {
    slug: 'ai-fluency',
    title: 'AI Fluency Challenge',
    description: 'Submit your solution for the AI Fluency onboarding challenge demonstrating prompt engineering skills.',
    stage: 'INDUCTION_CHALLENGE',
    sequenceOrder: 8,
    reviewType: 'MANUAL_REVIEW',
    submissionType: 'LINK',
    dueDaysFromStageStart: 10,
    isMandatory: true,
  },
  {
    slug: 'campus-visit',
    title: 'Campus Visit',
    description: 'Visit the designated NavGurukul residential campus to complete your practical onboarding induction.',
    stage: 'INDUCTION_CHALLENGE',
    sequenceOrder: 9,
    reviewType: 'MANUAL_REVIEW',
    submissionType: 'TEXT',
    dueDaysFromStageStart: 14,
    isMandatory: true,
  },
];

async function main() {
  console.log('Seeding default tasks...');
  for (const task of defaultTasks) {
    const upserted = await prisma.task.upsert({
      where: { slug: task.slug },
      update: {
        title: task.title,
        description: task.description,
        stage: task.stage,
        sequenceOrder: task.sequenceOrder,
        reviewType: task.reviewType,
        submissionType: task.submissionType,
        dueDaysFromStageStart: task.dueDaysFromStageStart,
        isMandatory: task.isMandatory,
      },
      create: task,
    });
    console.log(`Upserted task: ${upserted.slug}`);
  }
  console.log('Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
