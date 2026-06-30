// Fun encouraging messages for the family app
// Bilingual: keys match i18n system

export const encouragements = {
  taskReminder: [
    'heroChallenge',
    'familyMission',
    'superpower',
    'legendStatus',
    'adventureTime',
  ],
  taskCompleted: [
    'heroCompleted',
    'championClean',
    'familyOnFire',
    'goldStar',
    'missionAccomplished',
  ],
  shoppingCreated: [
    'shoppingHero',
    'listReady',
    'adventureAwaits',
  ],
  shoppingDone: [
    'shoppingChampion',
    'fridgeFull',
    'familyFed',
  ],
  greeting: [
    'welcomeBack',
    'heroReturns',
    'readyForAction',
  ],
};

export function getRandomEncouragement(category: keyof typeof encouragements): string {
  const messages = encouragements[category];
  return messages[Math.floor(Math.random() * messages.length)];
}
